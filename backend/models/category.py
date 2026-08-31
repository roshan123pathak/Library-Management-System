from typing import List
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database.connection import Base


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    category_name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

    # Relationships
    books: Mapped[List["Book"]] = relationship(  # type: ignore[name-defined]
        "Book", back_populates="category"
    )

    def __repr__(self):
        return f"<Category(id={self.id}, name='{self.category_name}'>"
