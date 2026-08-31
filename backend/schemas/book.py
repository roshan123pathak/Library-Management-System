from pydantic import BaseModel
from typing import Optional, List


class BookCreate(BaseModel):
    title: str
    author: str
    isbn: str
    publisher: Optional[str] = None
    category_id: Optional[int] = None
    publication_year: Optional[int] = None
    language: Optional[str] = "English"
    total_copies: int = 1
    available_copies: Optional[int] = None
    image: Optional[str] = None


class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    publisher: Optional[str] = None
    category_id: Optional[int] = None
    publication_year: Optional[int] = None
    language: Optional[str] = None
    total_copies: Optional[int] = None
    available_copies: Optional[int] = None
    image: Optional[str] = None


class BookOut(BaseModel):
    id: int
    title: str
    author: str
    isbn: str
    publisher: Optional[str] = None
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    publication_year: Optional[int] = None
    language: Optional[str] = None
    total_copies: int
    available_copies: int
    image: Optional[str] = None

    model_config = {"from_attributes": True}


class BookListResponse(BaseModel):
    books: List[BookOut]
    total: int
    page: int
    pages: int
