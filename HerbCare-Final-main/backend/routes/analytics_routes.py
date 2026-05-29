# ============================================================
# routes/analytics_routes.py — Historical Analytics Endpoints
# ============================================================

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from database import get_db
from models.prediction import Prediction
from models.weather import WeatherRecord, AlertRecord
from models.user import User
from utils.auth import get_current_user, get_current_user_optional
from utils.logger import logger

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/predictions/summary")
async def get_predictions_summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    **Aggregated prediction statistics for the current user.**
    """
    # Total counts scoped to the current user
    total_result = await db.execute(
        select(func.count(Prediction.id)).where(Prediction.user_id == current_user.id)
    )
    total = total_result.scalar_one_or_none() or 0

    healthy_result = await db.execute(
        select(func.count(Prediction.id)).where(
            Prediction.user_id == current_user.id,
            Prediction.is_healthy == True
        )
    )
    healthy_count = healthy_result.scalar_one_or_none() or 0

    # Latest 20 predictions for this user
    recent_result = await db.execute(
        select(Prediction)
        .where(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .limit(20)
    )
    recent = [p.to_dict() for p in recent_result.scalars().all()]

    return {
        "status": "success",
        "data": {
            "total_predictions": total,
            "healthy_count": healthy_count,
            "unhealthy_count": total - healthy_count,
            "health_rate_pct": round((healthy_count / total * 100), 1) if total > 0 else 0,
            "recent_predictions": recent,
        },
    }


@router.get("/weather/summary")
async def get_weather_summary(db: AsyncSession = Depends(get_db)):
    """Aggregated weather observation statistics."""
    total_result = await db.execute(select(func.count(WeatherRecord.id)))
    total = total_result.scalar_one_or_none() or 0

    recent_result = await db.execute(
        select(WeatherRecord).order_by(WeatherRecord.fetched_at.desc()).limit(20)
    )
    recent = [r.to_dict() for r in recent_result.scalars().all()]

    return {
        "status": "success",
        "data": {
            "total_weather_records": total,
            "recent_records": recent,
        },
    }


@router.get("/alerts/history")
async def get_alert_history(
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    """Retrieve alert records from the database (user-scoped if authenticated)."""
    query = select(AlertRecord).order_by(AlertRecord.triggered_at.desc()).limit(limit)
    if current_user:
        query = select(AlertRecord).where(
            AlertRecord.user_id == current_user.id
        ).order_by(AlertRecord.triggered_at.desc()).limit(limit)
    result = await db.execute(query)
    alerts = [a.to_dict() for a in result.scalars().all()]
    return {"status": "success", "count": len(alerts), "data": alerts}


@router.get("/stress/distribution")
async def get_stress_distribution(db: AsyncSession = Depends(get_db)):
    """Return count of weather records by stress level for chart display."""
    result = await db.execute(
        select(WeatherRecord.stress_level, func.count(WeatherRecord.id))
        .group_by(WeatherRecord.stress_level)
    )
    rows = result.all()
    distribution = {row[0] or "Unknown": row[1] for row in rows}
    return {"status": "success", "data": distribution}
