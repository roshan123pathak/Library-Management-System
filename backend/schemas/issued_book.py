from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional, List


class IssueRequest(BaseModel):
    book_id: int


class IssueOut(BaseModel):
    id: int
    user_id: int
    book_id: int
    user_name: Optional[str] = None
    book_title: Optional[str] = None
    issue_date: Optional[date] = None
    due_date: Optional[date] = None
    return_date: Optional[date] = None
    status: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class IssueListResponse(BaseModel):
    issues: List[IssueOut]
    total: int
    page: int
    pages: int
