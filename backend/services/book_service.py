from typing import Optional
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
# pyrefly: ignore [missing-import]
from sqlalchemy import or_
from models.book import Book
from schemas.book import BookCreate, BookUpdate, BookOut
from utils.helpers import paginate
# pyrefly: ignore [missing-import]
from fastapi import HTTPException, status


def create_book(db: Session, book_data: BookCreate) -> Book:
    """Create a new book entry."""
    # Check for duplicate ISBN
    existing = db.query(Book).filter(Book.isbn == book_data.isbn).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A book with this ISBN already exists",
        )

    # If available_copies not set, default to total_copies
    data = book_data.model_dump()
    if data.get("available_copies") is None:
        data["available_copies"] = data["total_copies"]

    book = Book(**data)
    db.add(book)
    db.commit()
    db.refresh(book)
    return book


def update_book(db: Session, book_id: int, book_data: BookUpdate) -> Book:
    """Update an existing book."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    update_data = book_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(book, key, value)

    db.commit()
    db.refresh(book)
    return book


def delete_book(db: Session, book_id: int) -> dict:
    """Delete a book by ID."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    db.delete(book)
    db.commit()
    return {"message": "Book deleted successfully"}


def get_book(db: Session, book_id: int) -> BookOut:
    """Get a single book with category name."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    return _book_to_out(book)


def get_books(
    db: Session,
    page: int = 1,
    per_page: int = 10,
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    available: Optional[bool] = None,
    sort: str = "latest",
):
    """Get paginated list of books with search, filter, and sort."""
    query = db.query(Book)

    # Search by title or author
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Book.title.ilike(search_term),
                Book.author.ilike(search_term),
            )
        )

    # Filter by category
    if category_id:
        query = query.filter(Book.category_id == category_id)

    # Filter by availability
    if available is True:
        query = query.filter(Book.available_copies > 0)
    elif available is False:
        query = query.filter(Book.available_copies == 0)

    # Sort
    if sort == "latest":
        query = query.order_by(Book.id.desc())
    elif sort == "title_asc":
        query = query.order_by(Book.title.asc())
    elif sort == "title_desc":
        query = query.order_by(Book.title.desc())
    elif sort == "year":
        query = query.order_by(Book.publication_year.desc())
    else:
        query = query.order_by(Book.id.desc())

    items, total, pages = paginate(query, page, per_page)

    books = [_book_to_out(book) for book in items]
    return books, total, pages


def _book_to_out(book: Book) -> BookOut:
    """Convert a Book model to BookOut schema with category name."""
    category_name = book.category.category_name if book.category else None
    return BookOut(
        id=book.id,
        title=book.title,
        author=book.author,
        isbn=book.isbn,
        publisher=book.publisher,
        category_id=book.category_id,
        category_name=category_name,
        publication_year=book.publication_year,
        language=book.language,
        total_copies=book.total_copies,
        available_copies=book.available_copies,
        image=book.image,
    )
