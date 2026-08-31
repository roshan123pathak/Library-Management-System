from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from models.user import User
from schemas.user import UserOut
from utils.helpers import paginate
from fastapi import HTTPException


def get_all_users(
    db: Session,
    page: int = 1,
    per_page: int = 10,
    search: Optional[str] = None,
    role: Optional[str] = None,
):
    """Get paginated list of users with optional search and role filter."""
    query = db.query(User)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(User.name.ilike(search_term), User.email.ilike(search_term))
        )

    if role:
        query = query.filter(User.role == role)

    query = query.order_by(User.created_at.desc())
    items, total, pages = paginate(query, page, per_page)

    users = [UserOut.model_validate(u) for u in items]
    return users, total, pages


def get_user_by_id(db: Session, user_id: int) -> User:
    """Get a user by ID."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


def update_user_profile(
    db: Session,
    user: User,
    name: Optional[str] = None,
    email: Optional[str] = None,
) -> User:
    """Update user profile fields."""
    if name:
        user.name = name
    if email:
        existing = db.query(User).filter(User.email == email, User.id != user.id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
        user.email = email

    db.commit()
    db.refresh(user)
    return user
