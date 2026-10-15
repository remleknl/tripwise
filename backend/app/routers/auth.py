from datetime import datetime, timezone
import sqlite3
import time
from typing import Optional

from fastapi import APIRouter, Header, HTTPException

from ..core.config import settings
from ..core.database import get_connection
import requests as http_requests

from ..schemas.plan import (
    AuthRequest,
    AuthResponse,
    GoogleAuthRequest,
    PasswordChangeRequest,
    ProfileUpdateRequest,
    RefreshTokenRequest,
    UserResponse,
)
from ..services.auth import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)


router = APIRouter(prefix="/api/auth", tags=["auth"])


ACCESS_TOKEN_TTL = 60 * 15
REFRESH_TOKEN_TTL = 60 * 60 * 24 * 14


def _row_to_user(row):
    return UserResponse(
        id=row["id"],
        name=row["name"],
        email=row["email"],
        created_at=row["created_at"],
        has_password=bool(row["password_hash"]),
    )


def _create_session(conn, user_id: int) -> str:
    refresh_token = create_refresh_token()
    conn.execute(
        """
        INSERT INTO auth_sessions (user_id, refresh_token_hash, expires_at, revoked_at, created_at)
        VALUES (?, ?, ?, NULL, ?)
        """,
        (
            user_id,
            hash_refresh_token(refresh_token),
            int(time.time()) + REFRESH_TOKEN_TTL,
            datetime.now(timezone.utc).isoformat(),
        ),
    )
    return refresh_token


def _build_auth_response(conn, user: UserResponse) -> AuthResponse:
    refresh_token = _create_session(conn, user.id)
    return AuthResponse(
        access_token=create_access_token(user.id, user.email, expires_in_seconds=ACCESS_TOKEN_TTL),
        refresh_token=refresh_token,
        user=user,
    )


def get_current_user_row(authorization: Optional[str]):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")

    token = authorization.removeprefix("Bearer ").strip()
    try:
        payload = decode_access_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=401, detail=str(exc)) from exc

    user_id = payload.get("sub")

    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=401, detail="User not found")
    return row


@router.post("/register", response_model=AuthResponse)
def register(payload: AuthRequest):
    if not payload.name or not payload.name.strip():
        raise HTTPException(status_code=400, detail="Name is required")

    created_at = datetime.now(timezone.utc).isoformat()

    try:
        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO users (name, email, password_hash, created_at)
                VALUES (?, ?, ?, ?)
                """,
                (
                    payload.name.strip(),
                    payload.email.strip().lower(),
                    hash_password(payload.password),
                    created_at,
                ),
            )
            conn.commit()
            user_id = cursor.lastrowid
            row = conn.execute(
                "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
                (user_id,),
            ).fetchone()
            user = _row_to_user(row)
            auth_response = _build_auth_response(conn, user)
            conn.commit()
    except sqlite3.IntegrityError as exc:
        raise HTTPException(status_code=400, detail="Email already exists") from exc

    return auth_response


@router.post("/login", response_model=AuthResponse)
def login(payload: AuthRequest):
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, name, email, password_hash, created_at
            FROM users
            WHERE email = ?
            """,
            (payload.email.strip().lower(),),
        ).fetchone()

        if row is None or not verify_password(payload.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        user = _row_to_user(row)
        auth_response = _build_auth_response(conn, user)
        conn.commit()

    return auth_response


@router.post("/refresh", response_model=AuthResponse)
def refresh_token(payload: RefreshTokenRequest):
    refresh_hash = hash_refresh_token(payload.refresh_token)

    with get_connection() as conn:
        session_row = conn.execute(
            """
            SELECT id, user_id, expires_at, revoked_at
            FROM auth_sessions
            WHERE refresh_token_hash = ?
            """,
            (refresh_hash,),
        ).fetchone()

        if session_row is None or session_row["revoked_at"] is not None:
            raise HTTPException(status_code=401, detail="Invalid refresh token")
        if session_row["expires_at"] < int(time.time()):
            raise HTTPException(status_code=401, detail="Refresh token expired")

        row = conn.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
            (session_row["user_id"],),
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=401, detail="User not found")

        conn.execute(
            "UPDATE auth_sessions SET revoked_at = ? WHERE id = ?",
            (datetime.now(timezone.utc).isoformat(), session_row["id"]),
        )
        user = _row_to_user(row)
        auth_response = _build_auth_response(conn, user)
        conn.commit()

    return auth_response


@router.post("/logout")
def logout(payload: RefreshTokenRequest):
    refresh_hash = hash_refresh_token(payload.refresh_token)

    with get_connection() as conn:
        cursor = conn.execute(
            """
            UPDATE auth_sessions
            SET revoked_at = ?
            WHERE refresh_token_hash = ? AND revoked_at IS NULL
            """,
            (datetime.now(timezone.utc).isoformat(), refresh_hash),
        )
        conn.commit()

    if cursor.rowcount == 0:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    return {"status": "logged_out"}


@router.get("/me", response_model=UserResponse)
def me(authorization: Optional[str] = Header(default=None)):
    return _row_to_user(get_current_user_row(authorization))


@router.patch("/me", response_model=UserResponse)
def update_profile(payload: ProfileUpdateRequest, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)
    name = payload.name.strip()
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Name is too short")

    with get_connection() as conn:
        conn.execute("UPDATE users SET name = ? WHERE id = ?", (name, user["id"]))
        conn.commit()
        row = conn.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
            (user["id"],),
        ).fetchone()

    return _row_to_user(row)


@router.post("/change-password")
def change_password(payload: PasswordChangeRequest, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)

    with get_connection() as conn:
        row = conn.execute(
            "SELECT password_hash FROM users WHERE id = ?",
            (user["id"],),
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=401, detail="User not found")
        if not verify_password(payload.current_password, row["password_hash"]):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        if payload.current_password == payload.new_password:
            raise HTTPException(status_code=400, detail="New password must be different")

        conn.execute(
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (hash_password(payload.new_password), user["id"]),
        )
        conn.commit()

    return {"status": "password_updated"}


@router.post("/google", response_model=AuthResponse)
def google_auth(payload: GoogleAuthRequest):
    resp = http_requests.get(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        headers={"Authorization": f"Bearer {payload.access_token}"},
        timeout=10,
    )
    if not resp.ok:
        raise HTTPException(status_code=401, detail="Invalid Google token")

    idinfo = resp.json()
    google_id = idinfo.get("id")
    email = (idinfo.get("email") or "").strip().lower()
    name = idinfo.get("name") or email.split("@")[0]

    if not google_id or not email:
        raise HTTPException(status_code=401, detail="Google account missing required fields")
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as conn:
        # Find by google_id first, then fall back to email match
        row = conn.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE google_id = ?",
            (google_id,),
        ).fetchone()

        if row is None:
            row = conn.execute(
                "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
                (email,),
            ).fetchone()
            if row is not None:
                # Existing email account — link google_id
                conn.execute(
                    "UPDATE users SET google_id = ? WHERE id = ?",
                    (google_id, row["id"]),
                )
            else:
                # New user
                cursor = conn.execute(
                    "INSERT INTO users (name, email, password_hash, google_id, created_at) VALUES (?, ?, ?, ?, ?)",
                    (name, email, "", google_id, created_at),
                )
                conn.commit()
                row = conn.execute(
                    "SELECT id, name, email, password_hash, created_at FROM users WHERE id = ?",
                    (cursor.lastrowid,),
                ).fetchone()

        user = _row_to_user(row)
        auth_response = _build_auth_response(conn, user)
        conn.commit()

    return auth_response
