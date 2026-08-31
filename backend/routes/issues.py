from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database.connection import get_db
from auth.dependencies import get_current_user, require_role
from models.user import User
from schemas.issued_book import IssueRequest, IssueOut, IssueListResponse
from services.issue_service import (
    request_issue,
    approve_issue,
    reject_issue,
    return_book,
    renew_book,
    get_user_issues,
    get_all_issues,
)

router = APIRouter(prefix="/api/issues", tags=["Issues"])


@router.post("/request", response_model=IssueOut, status_code=201)
def create_issue_request(
    data: IssueRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Student requests to issue a book."""
    issue = request_issue(db, current_user, data.book_id)
    return IssueOut(
        id=issue.id,
        user_id=issue.user_id,
        book_id=issue.book_id,
        status=issue.status.value,
        created_at=issue.created_at,
    )


@router.put("/{issue_id}/approve", response_model=IssueOut)
def approve_request(
    issue_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Admin approves a pending issue request."""
    issue = approve_issue(db, issue_id)
    return IssueOut(
        id=issue.id,
        user_id=issue.user_id,
        book_id=issue.book_id,
        user_name=issue.user.name if issue.user else None,
        book_title=issue.book.title if issue.book else None,
        issue_date=issue.issue_date,
        due_date=issue.due_date,
        status=issue.status.value,
        created_at=issue.created_at,
    )


@router.put("/{issue_id}/reject", response_model=IssueOut)
def reject_request(
    issue_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Admin rejects a pending issue request."""
    issue = reject_issue(db, issue_id)
    return IssueOut(
        id=issue.id,
        user_id=issue.user_id,
        book_id=issue.book_id,
        status=issue.status.value,
        created_at=issue.created_at,
    )


@router.put("/{issue_id}/return", response_model=IssueOut)
def return_issued_book(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return a book."""
    issue = return_book(db, issue_id)
    return IssueOut(
        id=issue.id,
        user_id=issue.user_id,
        book_id=issue.book_id,
        issue_date=issue.issue_date,
        due_date=issue.due_date,
        return_date=issue.return_date,
        status=issue.status.value,
        created_at=issue.created_at,
    )


@router.put("/{issue_id}/renew", response_model=IssueOut)
def renew_issued_book(
    issue_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Renew a book (extend due date)."""
    issue = renew_book(db, issue_id, current_user)
    return IssueOut(
        id=issue.id,
        user_id=issue.user_id,
        book_id=issue.book_id,
        issue_date=issue.issue_date,
        due_date=issue.due_date,
        status=issue.status.value,
        created_at=issue.created_at,
    )


@router.get("/my-history", response_model=IssueListResponse)
def my_issue_history(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get current user's issue history."""
    issues, total, pages = get_user_issues(db, current_user.id, page, per_page)
    return IssueListResponse(issues=issues, total=total, page=page, pages=pages)


@router.get("/", response_model=IssueListResponse)
def list_all_issues(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    """Get all issues (admin only) with optional status filter."""
    issues, total, pages = get_all_issues(db, page, per_page, status)
    return IssueListResponse(issues=issues, total=total, page=page, pages=pages)
