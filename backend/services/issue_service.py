from datetime import date, timedelta
from typing import Optional
from sqlalchemy.orm import Session
from models.issued_book import IssuedBook, IssueStatus
from models.book import Book
from models.user import User
from schemas.issued_book import IssueOut
from utils.helpers import paginate
from fastapi import HTTPException, status


LOAN_PERIOD_DAYS = 14
RENEW_PERIOD_DAYS = 7


def request_issue(db: Session, user: User, book_id: int) -> IssuedBook:
    """Student requests to issue a book."""
    book = db.query(Book).filter(Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")

    if book.available_copies <= 0:
        raise HTTPException(status_code=400, detail="No copies available")

    # Check if user already has a pending or active issue for this book
    existing = (
        db.query(IssuedBook)
        .filter(
            IssuedBook.user_id == user.id,
            IssuedBook.book_id == book_id,
            IssuedBook.status.in_([IssueStatus.pending, IssueStatus.approved]),
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=400,
            detail="You already have a pending or active issue for this book",
        )

    issue = IssuedBook(
        user_id=user.id,
        book_id=book_id,
        status=IssueStatus.pending,
    )
    db.add(issue)
    db.commit()
    db.refresh(issue)
    return issue


def approve_issue(db: Session, issue_id: int) -> IssuedBook:
    """Admin approves an issue request."""
    issue = db.query(IssuedBook).filter(IssuedBook.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    if issue.status != IssueStatus.pending:
        raise HTTPException(status_code=400, detail="Issue is not in pending status")

    # Check availability
    book = db.query(Book).filter(Book.id == issue.book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if book.available_copies <= 0:
        raise HTTPException(status_code=400, detail="No copies available")

    # Approve and set dates
    issue.status = IssueStatus.approved
    issue.issue_date = date.today()
    issue.due_date = date.today() + timedelta(days=LOAN_PERIOD_DAYS)

    # Decrement available copies
    book.available_copies -= 1

    db.commit()
    db.refresh(issue)
    return issue


def reject_issue(db: Session, issue_id: int) -> IssuedBook:
    """Admin rejects an issue request."""
    issue = db.query(IssuedBook).filter(IssuedBook.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    if issue.status != IssueStatus.pending:
        raise HTTPException(status_code=400, detail="Issue is not in pending status")

    issue.status = IssueStatus.rejected
    db.commit()
    db.refresh(issue)
    return issue


def return_book(db: Session, issue_id: int) -> IssuedBook:
    """Return a book (marks as returned, increments available copies)."""
    issue = db.query(IssuedBook).filter(IssuedBook.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    if issue.status not in (IssueStatus.approved, IssueStatus.overdue):
        raise HTTPException(status_code=400, detail="Book is not currently issued")

    issue.status = IssueStatus.returned
    issue.return_date = date.today()

    # Increment available copies
    book = db.query(Book).filter(Book.id == issue.book_id).first()
    if book:
        book.available_copies += 1

    db.commit()
    db.refresh(issue)
    return issue


def renew_book(db: Session, issue_id: int, user: User) -> IssuedBook:
    """Renew a book — extend due date by RENEW_PERIOD_DAYS."""
    issue = db.query(IssuedBook).filter(IssuedBook.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    # Only the user who issued or admin can renew
    if issue.user_id != user.id and user.role.value != "admin":
        raise HTTPException(status_code=403, detail="Access denied")

    if issue.status not in (IssueStatus.approved, IssueStatus.overdue):
        raise HTTPException(status_code=400, detail="Book is not currently issued")

    current_due: date = issue.due_date if issue.due_date is not None else date.today()
    issue.due_date = current_due + timedelta(days=RENEW_PERIOD_DAYS)
    if issue.status == IssueStatus.overdue:
        issue.status = IssueStatus.approved

    db.commit()
    db.refresh(issue)
    return issue


def get_user_issues(db: Session, user_id: int, page: int = 1, per_page: int = 10):
    """Get all issues for a specific user."""
    query = (
        db.query(IssuedBook)
        .filter(IssuedBook.user_id == user_id)
        .order_by(IssuedBook.created_at.desc())
    )
    items, total, pages = paginate(query, page, per_page)
    issues = [_issue_to_out(i) for i in items]
    return issues, total, pages


def get_all_issues(
    db: Session,
    page: int = 1,
    per_page: int = 10,
    status_filter: Optional[str] = None,
):
    """Get all issues (admin view) with optional status filter."""
    query = db.query(IssuedBook)

    if status_filter:
        query = query.filter(IssuedBook.status == status_filter)

    query = query.order_by(IssuedBook.created_at.desc())
    items, total, pages = paginate(query, page, per_page)
    issues = [_issue_to_out(i) for i in items]
    return issues, total, pages


def _issue_to_out(issue: IssuedBook) -> IssueOut:
    """Convert IssuedBook model to IssueOut schema with joined names."""
    return IssueOut(
        id=issue.id,
        user_id=issue.user_id,
        book_id=issue.book_id,
        user_name=issue.user.name if issue.user else None,
        book_title=issue.book.title if issue.book else None,
        issue_date=issue.issue_date,
        due_date=issue.due_date,
        return_date=issue.return_date,
        status=issue.status.value,
        created_at=issue.created_at,
    )
