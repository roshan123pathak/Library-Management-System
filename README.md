# 📚 Smart Library Management System

A production-level full-stack Library Management System built as a final-year major project.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite, Tailwind CSS v3, Axios, React Router v6 |
| Backend | FastAPI, SQLAlchemy ORM, Pydantic v2 |
| Auth | JWT (python-jose), Bcrypt (passlib) |
| Database | MySQL |

---

## 🚀 Quick Start

### Step 1 — Setup MySQL

Create the database:
```sql
CREATE DATABASE library_db;
```

### Step 2 — Configure Backend

Edit `backend/.env` and set your MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=library_db
JWT_SECRET_KEY=your-super-secret-key-change-in-production-abc123xyz
ADMIN_EMAIL=admin@library.com
ADMIN_PASSWORD=Admin@123
```

### Step 3 — Start the Backend

```bash
cd backend
# Activate virtual environment
.\venv\Scripts\Activate.ps1       # Windows PowerShell
# or
.\venv\Scripts\activate.bat       # Windows CMD

# Run the FastAPI server
uvicorn main:app --reload --port 8000
```

The backend starts at: **http://localhost:8000**
Interactive API docs: **http://localhost:8000/docs**

### Step 4 — Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend starts at: **http://localhost:5173**

---

## 🔑 Default Admin Credentials

| Field | Value |
|-------|-------|
| Email | `admin@library.com` |
| Password | `Admin@123` |

> Change these in `backend/.env` before production deployment.

---

## 📁 Project Structure

```
Library Management System/
├── backend/                    # FastAPI application
│   ├── main.py                 # App entry point + startup seeding
│   ├── .env                    # Environment variables
│   ├── requirements.txt        # Python dependencies
│   ├── auth/                   # JWT handler + FastAPI dependencies
│   ├── database/               # SQLAlchemy engine + session
│   ├── models/                 # ORM models (User, Book, Category, etc.)
│   ├── schemas/                # Pydantic request/response models
│   ├── routes/                 # FastAPI route handlers
│   ├── services/               # Business logic layer
│   └── utils/                  # Shared utilities
│
└── frontend/                   # React + Vite application
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx             # Root router setup
        ├── main.jsx            # App entry point
        ├── context/            # Auth + Theme React contexts
        ├── components/         # Shared UI components
        ├── layouts/            # Admin / Student / Public layouts
        ├── pages/              # All page components
        │   ├── public/         # Home, Login, Signup
        │   ├── admin/          # Dashboard, Books, Users, Reports
        │   └── student/        # Dashboard, Books, Favorites, History, Profile
        ├── services/           # Axios API service wrappers
        ├── hooks/              # Custom React hooks
        └── utils/              # Constants and helpers
```

---

## 🌟 Features

### Admin Panel
- Secure JWT login
- Dashboard with live statistics
- Book CRUD with image URLs, category assignment
- Category management
- User account overview
- Issue request approval / rejection
- Return tracking
- Overdue book reports

### Student Portal
- Register and Login
- Browse catalog with search, filter by category, availability sort
- Request book issues (one-click)
- View pending and active loans with due dates
- Renew books (7-day extension)
- Save books to favorites
- Full issue history with status badges
- Profile update

---

## 🗃️ Database Tables

| Table | Description |
|-------|-------------|
| `users` | Students and Admin accounts |
| `books` | Book catalog with copies |
| `categories` | Lookup for book genres |
| `issued_books` | Tracks pending/approved/returned issues |
| `favorites` | Student saved books |

---

## 🔒 API Routes Overview

| Module | Base Path | Auth |
|--------|-----------|------|
| Auth | `/api/auth/` | Public |
| Books | `/api/books/` | Public (read) / Admin (write) |
| Categories | `/api/categories/` | Public (read) / Admin (write) |
| Users | `/api/users/` | Authenticated |
| Issues | `/api/issues/` | Authenticated |
| Dashboard | `/api/dashboard/` | Authenticated |
| Favorites | `/api/favorites/` | Authenticated |

---

## 📝 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
