import enum
from datetime import datetime, date
from typing import Optional
# pyrefly: ignore [missing-import]
from sqlalchemy import Integer, ForeignKey, Date, Enum, DateTime, func
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database.connection import Base


class IssueStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    returned = "returned"
    rejected = "rejected"
    overdue = "overdue"


class IssuedBook(Base):
    __tablename__ = "issued_books"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False)
    book_id: Mapped[int] = mapped_column(Integer, ForeignKey("books.id"), nullable=False)
    issue_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    return_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[IssueStatus] = mapped_column(
        Enum(IssueStatus), default=IssueStatus.pending, nullable=False
    )
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime, server_default=func.now())

    # Relationships
    user: Mapped[Optional["User"]] = relationship(  # type: ignore[name-defined]
        "User", back_populates="issued_books"
    )
    book: Mapped[Optional["Book"]] = relationship(  # type: ignore[name-defined]
        "Book", back_populates="issued_books"
    )

    def __repr__(self):
        return f"<IssuedBook(id={self.id}, user={self.user_id}, book={self.book_id}, status='{self.status}')>"
