import os
import bcrypt
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from sqlalchemy import text

from database.connection import engine, Base, SessionLocal
from models import User, Book, Category, IssuedBook, Favorite
from models.user import UserRole
from routes.auth import router as auth_router
from routes.books import router as books_router
from routes.categories import router as categories_router
from routes.users import router as users_router
from routes.issues import router as issues_router
from routes.dashboard import router as dashboard_router
from routes.favorites import router as favorites_router

load_dotenv()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def seed_admin(db):
    """Seed the default admin user if not exists."""
    admin_email = os.getenv("ADMIN_EMAIL", "admin@library.com")
    admin_password = os.getenv("ADMIN_PASSWORD", "Admin@123")
    admin_name = os.getenv("ADMIN_NAME", "Library Admin")

    existing = db.query(User).filter(User.email == admin_email).first()
    if not existing:
        admin = User(
            name=admin_name,
            email=admin_email,
            password=hash_password(admin_password),
            role=UserRole.admin,
        )
        db.add(admin)
        db.commit()
        print(f"[OK] Admin user seeded: {admin_email}")
    else:
        print(f"[INFO] Admin user already exists: {admin_email}")


def seed_categories(db):
    """Seed default book categories."""
    default_categories = [
        "Fiction", "Non-Fiction", "Science", "Technology",
        "History", "Mathematics", "Literature", "Biography",
        "Self-Help", "Philosophy", "Computer Science", "Engineering",
    ]
    for cat_name in default_categories:
        existing = db.query(Category).filter(Category.category_name == cat_name).first()
        if not existing:
            db.add(Category(category_name=cat_name))
    db.commit()
    print("[OK] Default categories seeded")


def seed_sample_books(db):
    """Seed sample books for demonstration."""
    # Only seed if no books exist
    if db.query(Book).count() > 0:
        print("[INFO] Books already exist, skipping sample data")
        return

    # Get category IDs
    categories = {c.category_name: c.id for c in db.query(Category).all()}

    sample_books = [
        {
            "title": "Clean Code",
            "author": "Robert C. Martin",
            "isbn": "9780132350884",
            "publisher": "Prentice Hall",
            "category_id": categories.get("Technology"),
            "publication_year": 2008,
            "language": "English",
            "total_copies": 5,
            "available_copies": 5,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41xShlnTZTL._SX376_BO1,204,203,200_.jpg",
        },
        {
            "title": "Introduction to Algorithms",
            "author": "Thomas H. Cormen",
            "isbn": "9780262033848",
            "publisher": "MIT Press",
            "category_id": categories.get("Computer Science"),
            "publication_year": 2009,
            "language": "English",
            "total_copies": 3,
            "available_copies": 3,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41T0iBxY8FL._SX440_BO1,204,203,200_.jpg",
        },
        {
            "title": "The Great Gatsby",
            "author": "F. Scott Fitzgerald",
            "isbn": "9780743273565",
            "publisher": "Scribner",
            "category_id": categories.get("Fiction"),
            "publication_year": 1925,
            "language": "English",
            "total_copies": 4,
            "available_copies": 4,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41iers+HLSL._SX326_BO1,204,203,200_.jpg",
        },
        {
            "title": "A Brief History of Time",
            "author": "Stephen Hawking",
            "isbn": "9780553380163",
            "publisher": "Bantam Books",
            "category_id": categories.get("Science"),
            "publication_year": 1988,
            "language": "English",
            "total_copies": 3,
            "available_copies": 3,
            "image": "https://images-na.ssl-images-amazon.com/images/I/51+GySc8ExL._SX326_BO1,204,203,200_.jpg",
        },
        {
            "title": "Sapiens: A Brief History of Humankind",
            "author": "Yuval Noah Harari",
            "isbn": "9780062316097",
            "publisher": "Harper",
            "category_id": categories.get("History"),
            "publication_year": 2015,
            "language": "English",
            "total_copies": 6,
            "available_copies": 6,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41yu2qDRb8L._SX331_BO1,204,203,200_.jpg",
        },
        {
            "title": "Design Patterns",
            "author": "Erich Gamma",
            "isbn": "9780201633610",
            "publisher": "Addison-Wesley",
            "category_id": categories.get("Computer Science"),
            "publication_year": 1994,
            "language": "English",
            "total_copies": 2,
            "available_copies": 2,
            "image": "https://images-na.ssl-images-amazon.com/images/I/51szD9HC9pL._SX395_BO1,204,203,200_.jpg",
        },
        {
            "title": "Atomic Habits",
            "author": "James Clear",
            "isbn": "9780735211292",
            "publisher": "Avery",
            "category_id": categories.get("Self-Help"),
            "publication_year": 2018,
            "language": "English",
            "total_copies": 7,
            "available_copies": 7,
            "image": "https://images-na.ssl-images-amazon.com/images/I/51-nXsSRfZL._SX329_BO1,204,203,200_.jpg",
        },
        {
            "title": "To Kill a Mockingbird",
            "author": "Harper Lee",
            "isbn": "9780061120084",
            "publisher": "Harper Perennial",
            "category_id": categories.get("Literature"),
            "publication_year": 1960,
            "language": "English",
            "total_copies": 5,
            "available_copies": 5,
            "image": "https://images-na.ssl-images-amazon.com/images/I/51IXWZzlgSL._SX330_BO1,204,203,200_.jpg",
        },
        {
            "title": "The Pragmatic Programmer",
            "author": "David Thomas, Andrew Hunt",
            "isbn": "9780135957059",
            "publisher": "Addison-Wesley",
            "category_id": categories.get("Technology"),
            "publication_year": 2019,
            "language": "English",
            "total_copies": 4,
            "available_copies": 4,
            "image": "https://images-na.ssl-images-amazon.com/images/I/51cUVaBWZzL._SX380_BO1,204,203,200_.jpg",
        },
        {
            "title": "Thinking, Fast and Slow",
            "author": "Daniel Kahneman",
            "isbn": "9780374533557",
            "publisher": "Farrar, Straus and Giroux",
            "category_id": categories.get("Philosophy"),
            "publication_year": 2011,
            "language": "English",
            "total_copies": 3,
            "available_copies": 3,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41shZGS-G+L._SX326_BO1,204,203,200_.jpg",
        },
        {
            "title": "Steve Jobs",
            "author": "Walter Isaacson",
            "isbn": "9781451648539",
            "publisher": "Simon & Schuster",
            "category_id": categories.get("Biography"),
            "publication_year": 2011,
            "language": "English",
            "total_copies": 3,
            "available_copies": 3,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41a4aGvSdPL._SX332_BO1,204,203,200_.jpg",
        },
        {
            "title": "Engineering Mathematics",
            "author": "K.A. Stroud",
            "isbn": "9781352010275",
            "publisher": "Red Globe Press",
            "category_id": categories.get("Engineering"),
            "publication_year": 2020,
            "language": "English",
            "total_copies": 4,
            "available_copies": 4,
            "image": "https://images-na.ssl-images-amazon.com/images/I/41YkMBceLqL._SX394_BO1,204,203,200_.jpg",
        },
    ]

    for book_data in sample_books:
        db.add(Book(**book_data))

    db.commit()
    print(f"[OK] {len(sample_books)} sample books seeded")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    # Create all tables
    Base.metadata.create_all(bind=engine)
    print("[OK] Database tables created")

    # Seed data
    db = SessionLocal()
    try:
        seed_admin(db)
        seed_categories(db)
        seed_sample_books(db)
    finally:
        db.close()

    yield  # App runs here

    print("[INFO] Application shutting down")


# Create FastAPI app
app = FastAPI(
    title="Smart Library Management System",
    description="A production-level Library Management System API",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware — allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(books_router)
app.include_router(categories_router)
app.include_router(users_router)
app.include_router(issues_router)
app.include_router(dashboard_router)
app.include_router(favorites_router)


@app.get("/")
def root():
    return {
        "message": "Smart Library Management System API",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
