from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from auth.dependencies import require_role
from models.user import User
from models.category import Category
from schemas.category import CategoryCreate, CategoryOut

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.post("/", response_model=CategoryOut, status_code=201)
def add_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Create a new category (admin only)."""
    existing = db.query(Category).filter(Category.category_name == data.category_name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists")

    category = Category(category_name=data.category_name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.get("/", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    """Get all categories."""
    return db.query(Category).order_by(Category.category_name).all()


@router.delete("/{category_id}")
def remove_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Delete a category (admin only)."""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    db.delete(category)
    db.commit()
    return {"message": "Category deleted successfully"}
