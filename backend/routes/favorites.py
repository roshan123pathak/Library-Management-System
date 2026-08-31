from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from auth.dependencies import get_current_user
from models.user import User
from models.favorite import Favorite
from models.book import Book
from schemas.book import BookOut
from services.book_service import _book_to_out

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])


@router.post("/{book_id}", status_code=201)
def add_favorite(
    book_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a book to favorites."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    existing = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.book_id == book_id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Book already in favorites")

    fav = Favorite(user_id=current_user.id, book_id=book_id)
    db.add(fav)
    db.commit()
    return {"message": "Added to favorites"}


@router.delete("/{book_id}")
def remove_favorite(
    book_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Remove a book from favorites."""
    fav = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.book_id == book_id)
        .first()
    )
    if not fav:
        raise HTTPException(status_code=404, detail="Favorite not found")

    db.delete(fav)
    db.commit()
    return {"message": "Removed from favorites"}


@router.get("/", response_model=List[BookOut])
def list_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get current user's favorite books."""
    favorites = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id)
        .all()
    )

    books = []
    for fav in favorites:
        if fav.book:
            books.append(_book_to_out(fav.book))

    return books


@router.get("/check/{book_id}")
def check_favorite(
    book_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Check if a book is in the user's favorites."""
    fav = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.book_id == book_id)
        .first()
    )
    return {"is_favorite": fav is not None}
