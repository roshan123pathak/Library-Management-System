from typing import Optional, List
# pyrefly: ignore [missing-import]
from sqlalchemy import Integer, String, ForeignKey
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database.connection import Base


class Book(Base):
    __tablename__ = "books"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    author: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    isbn: Mapped[str] = mapped_column(String(20), unique=True, nullable=False)
    publisher: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    category_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("categories.id"), nullable=True)
    publication_year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    language: Mapped[Optional[str]] = mapped_column(String(50), default="English")
    total_copies: Mapped[int] = mapped_column(Integer, default=1)
    available_copies: Mapped[int] = mapped_column(Integer, default=1)
    image: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Relationships
    category: Mapped[Optional["Category"]] = relationship(  # type: ignore[name-defined]
        "Category", back_populates="books"
    )
    issued_books: Mapped[List["IssuedBook"]] = relationship(  # type: ignore[name-defined]
        "IssuedBook", back_populates="book", cascade="all, delete-orphan"
    )
    favorited_by: Mapped[List["Favorite"]] = relationship(  # type: ignore[name-defined]
        "Favorite", back_populates="book", cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<Book(id={self.id}, title='{self.title}')>"
