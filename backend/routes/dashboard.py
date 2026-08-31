from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from auth.dependencies import get_current_user, require_role
from models.user import User
from services.dashboard_service import get_dashboard_stats, get_recent_activity, get_student_dashboard

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def dashboard_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Get admin dashboard statistics."""
    return get_dashboard_stats(db)


@router.get("/recent-activity")
def recent_activity(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Get recent activity for admin dashboard."""
    return get_recent_activity(db, limit)


@router.get("/student")
def student_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get student's dashboard data."""
    return get_student_dashboard(db, current_user.id)
