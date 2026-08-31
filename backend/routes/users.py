from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from auth.dependencies import get_current_user, require_role
from models.user import User
from schemas.user import UserOut, UserUpdate, UserListResponse
from services.user_service import get_all_users, update_user_profile

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserOut)
def get_profile(current_user: User = Depends(get_current_user)):
    """Get current user's profile."""
    return current_user


@router.put("/me", response_model=UserOut)
def update_profile(
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update current user's profile."""
    user = update_user_profile(db, current_user, data.name, data.email)
    return user


@router.get("/", response_model=UserListResponse)
def list_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    role: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Get paginated list of users (admin only)."""
    users, total, pages = get_all_users(db, page, per_page, search, role)
    return UserListResponse(users=users, total=total, page=page, pages=pages)
