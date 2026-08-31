from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from models.book import Book
from models.user import User
from models.issued_book import IssuedBook, IssueStatus


def get_dashboard_stats(db: Session) -> dict:
    """Get dashboard statistics for admin panel."""
    total_books = db.query(func.count(Book.id)).scalar()
    total_users = db.query(func.count(User.id)).filter(User.role == "student").scalar()

    today = date.today()

    books_issued_today = (
        db.query(func.count(IssuedBook.id))
        .filter(IssuedBook.issue_date == today, IssuedBook.status == IssueStatus.approved)
        .scalar()
    )

    overdue_books = (
        db.query(func.count(IssuedBook.id))
        .filter(
            IssuedBook.status == IssueStatus.approved,
            IssuedBook.due_date < today,
        )
        .scalar()
    )

    returned_books = (
        db.query(func.count(IssuedBook.id))
        .filter(IssuedBook.status == IssueStatus.returned)
        .scalar()
    )

    pending_requests = (
        db.query(func.count(IssuedBook.id))
        .filter(IssuedBook.status == IssueStatus.pending)
        .scalar()
    )

    currently_issued = (
        db.query(func.count(IssuedBook.id))
        .filter(IssuedBook.status == IssueStatus.approved)
        .scalar()
    )

    return {
        "total_books": total_books or 0,
        "total_users": total_users or 0,
        "books_issued_today": books_issued_today or 0,
        "overdue_books": overdue_books or 0,
        "returned_books": returned_books or 0,
        "pending_requests": pending_requests or 0,
        "currently_issued": currently_issued or 0,
    }


def get_recent_activity(db: Session, limit: int = 10) -> list[dict]:
    """Get recent issue/return/request activity."""
    recent = (
        db.query(IssuedBook)
        .order_by(IssuedBook.created_at.desc())
        .limit(limit)
        .all()
    )

    activities = []
    for issue in recent:
        user_name = issue.user.name if issue.user else "Unknown"
        book_title = issue.book.title if issue.book else "Unknown"
        status = issue.status.value

        if status == "pending":
            action = f"{user_name} requested '{book_title}'"
        elif status == "approved":
            action = f"'{book_title}' issued to {user_name}"
        elif status == "returned":
            action = f"{user_name} returned '{book_title}'"
        elif status == "rejected":
            action = f"Request by {user_name} for '{book_title}' was rejected"
        else:
            action = f"{user_name} — {book_title} ({status})"

        activities.append({
            "id": issue.id,
            "action": action,
            "status": status,
            "timestamp": issue.created_at.isoformat() if issue.created_at else None,
        })

    return activities


def get_student_dashboard(db: Session, user_id: int) -> dict:
    """Get dashboard data for a specific student."""
    today = date.today()

    currently_issued = (
        db.query(IssuedBook)
        .filter(
            IssuedBook.user_id == user_id,
            IssuedBook.status == IssueStatus.approved,
        )
        .all()
    )

    pending_requests = (
        db.query(func.count(IssuedBook.id))
        .filter(
            IssuedBook.user_id == user_id,
            IssuedBook.status == IssueStatus.pending,
        )
        .scalar()
    )

    total_returned = (
        db.query(func.count(IssuedBook.id))
        .filter(
            IssuedBook.user_id == user_id,
            IssuedBook.status == IssueStatus.returned,
        )
        .scalar()
    )

    overdue = [
        issue for issue in currently_issued
        if issue.due_date and issue.due_date < today
    ]

    issued_books_data = []
    for issue in currently_issued:
        days_remaining = (issue.due_date - today).days if issue.due_date else None
        issued_books_data.append({
            "issue_id": issue.id,
            "book_id": issue.book_id,
            "book_title": issue.book.title if issue.book else "Unknown",
            "book_author": issue.book.author if issue.book else "Unknown",
            "issue_date": issue.issue_date.isoformat() if issue.issue_date else None,
            "due_date": issue.due_date.isoformat() if issue.due_date else None,
            "days_remaining": days_remaining,
            "is_overdue": days_remaining is not None and days_remaining < 0,
        })

    return {
        "currently_issued_count": len(currently_issued),
        "pending_requests": pending_requests or 0,
        "total_returned": total_returned or 0,
        "overdue_count": len(overdue),
        "issued_books": issued_books_data,
    }
