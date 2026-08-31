from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from auth.dependencies import get_current_user, require_role
from models.user import User
from schemas.book import BookCreate, BookUpdate, BookOut, BookListResponse
from services.book_service import (
    create_book,
    update_book,
    delete_book,
    get_book,
    get_books,
)

router = APIRouter(prefix="/api/books", tags=["Books"])


@router.post("/", response_model=BookOut, status_code=201)
def add_book(
    book_data: BookCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Add a new book (admin only)."""
    book = create_book(db, book_data)
    return get_book(db, book.id)


@router.put("/{book_id}", response_model=BookOut)
def edit_book(
    book_id: int,
    book_data: BookUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Update a book (admin only)."""
    update_book(db, book_id, book_data)
    return get_book(db, book_id)


@router.delete("/{book_id}")
def remove_book(
    book_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Delete a book (admin only)."""
    return delete_book(db, book_id)


@router.get("/", response_model=BookListResponse)
def list_books(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=200),
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    available: Optional[bool] = None,
    sort: str = "latest",
    db: Session = Depends(get_db),
):
    """Get paginated list of books with search, filter, and sort."""
    books, total, pages = get_books(db, page, per_page, search, category_id, available, sort)
    return BookListResponse(books=books, total=total, page=page, pages=pages)


@router.get("/{book_id}", response_model=BookOut)
def book_details(
    book_id: int,
    db: Session = Depends(get_db),
):
    """Get details of a single book (public access)."""
    return get_book(db, book_id)
