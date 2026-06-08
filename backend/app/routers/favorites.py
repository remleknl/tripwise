from datetime import datetime, timezone
import sqlite3
from typing import Optional

from fastapi import APIRouter, Header, HTTPException, Query

from ..core.database import get_connection
from ..routers.auth import get_current_user_row
from ..schemas.plan import FavoritePlace, FavoritePlaceRequest


router = APIRouter(prefix="/api/favorites", tags=["favorites"])


def _row_to_favorite(row):
    return FavoritePlace(
        id=row["id"],
        name=row["name"],
        lat=row["lat"],
        lon=row["lon"],
        kinds=row["kinds"],
        created_at=row["created_at"],
    )


@router.get("", response_model=list[FavoritePlace])
def list_favorites(
    authorization: Optional[str] = Header(default=None),
    q: str = Query(default=""),
):
    user = get_current_user_row(authorization)
    search = f"%{q.strip().lower()}%"
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, name, lat, lon, kinds, created_at
            FROM favorite_places
            WHERE user_id = ?
            AND (? = '' OR lower(name) LIKE ? OR lower(ifnull(kinds, '')) LIKE ?)
            ORDER BY id DESC
            """,
            (user["id"], q.strip(), search, search),
        ).fetchall()

    return [_row_to_favorite(row) for row in rows]


@router.post("", response_model=FavoritePlace)
def create_favorite(payload: FavoritePlaceRequest, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)
    created_at = datetime.now(timezone.utc).isoformat()

    try:
        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO favorite_places (user_id, name, lat, lon, kinds, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (user["id"], payload.name, payload.lat, payload.lon, payload.kinds, created_at),
            )
            conn.commit()
            favorite_id = cursor.lastrowid
    except sqlite3.IntegrityError as exc:
        raise HTTPException(status_code=400, detail="Place is already in favorites") from exc

    return FavoritePlace(
        id=favorite_id,
        name=payload.name,
        lat=payload.lat,
        lon=payload.lon,
        kinds=payload.kinds,
        created_at=created_at,
    )


@router.delete("/{favorite_id}")
def delete_favorite(favorite_id: int, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)
    with get_connection() as conn:
        cursor = conn.execute(
            "DELETE FROM favorite_places WHERE id = ? AND user_id = ?",
            (favorite_id, user["id"]),
        )
        conn.commit()

    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")

    return {"status": "deleted"}
