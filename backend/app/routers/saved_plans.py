from datetime import datetime, timezone
import json
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from fastapi import Header

from ..core.database import get_connection
from ..routers.auth import get_current_user_row
from ..schemas.plan import SavedPlan, SavedPlanRequest, SavedPlanSummary


router = APIRouter(prefix="/api/saved-plans", tags=["saved-plans"])


def _row_to_summary(row):
    interests = json.loads(row["interests_json"])
    return SavedPlanSummary(
        id=row["id"],
        title=row["title"],
        city=row["city"],
        interests=interests,
        days=row["days"],
        radius_m=row["radius_m"],
        route_label=row["route_label"],
        created_at=row["created_at"],
    )


@router.get("", response_model=list[SavedPlanSummary])
def list_saved_plans(
    authorization: Optional[str] = Header(default=None),
    q: str = Query(default=""),
    city: str = Query(default=""),
):
    user = get_current_user_row(authorization)
    search = f"%{q.strip().lower()}%"
    city_search = f"%{city.strip().lower()}%"
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, title, city, interests_json, days, radius_m, route_label, created_at
            FROM saved_plans
            WHERE user_id = ?
            AND (? = '' OR lower(title) LIKE ? OR lower(route_label) LIKE ?)
            AND (? = '%%' OR lower(city) LIKE ?)
            ORDER BY id DESC
            """
            ,
            (user["id"], q.strip(), search, search, city_search, city_search),
        ).fetchall()

    return [_row_to_summary(row) for row in rows]


@router.post("", response_model=SavedPlan)
def save_plan(payload: SavedPlanRequest, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)
    title = payload.title.strip() if payload.title else f"{payload.city} gezi plani"
    created_at = datetime.now(timezone.utc).isoformat()

    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO saved_plans (user_id, title, city, interests_json, days, radius_m, route_label, plan_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["id"],
                title,
                payload.city,
                json.dumps(payload.interests, ensure_ascii=True),
                payload.days,
                payload.radius_m,
                payload.route_label,
                payload.plan.model_dump_json(),
                created_at,
            ),
        )
        conn.commit()
        saved_id = cursor.lastrowid

    return SavedPlan(
        id=saved_id,
        title=title,
        city=payload.city,
        interests=payload.interests,
        days=payload.days,
        radius_m=payload.radius_m,
        route_label=payload.route_label,
        created_at=created_at,
        plan=payload.plan,
    )


@router.get("/{saved_plan_id}", response_model=SavedPlan)
def get_saved_plan(saved_plan_id: int, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, title, city, interests_json, days, radius_m, route_label, plan_json, created_at
            FROM saved_plans
            WHERE id = ?
            AND user_id = ?
            """,
            (saved_plan_id, user["id"]),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Saved plan not found")

    return SavedPlan(
        id=row["id"],
        title=row["title"],
        city=row["city"],
        interests=json.loads(row["interests_json"]),
        days=row["days"],
        radius_m=row["radius_m"],
        route_label=row["route_label"],
        created_at=row["created_at"],
        plan=json.loads(row["plan_json"]),
    )


@router.delete("/{saved_plan_id}")
def delete_saved_plan(saved_plan_id: int, authorization: Optional[str] = Header(default=None)):
    user = get_current_user_row(authorization)
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM saved_plans WHERE id = ? AND user_id = ?", (saved_plan_id, user["id"]))
        conn.commit()

    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Saved plan not found")

    return {"status": "deleted"}
