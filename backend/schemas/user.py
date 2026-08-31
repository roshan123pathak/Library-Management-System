from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None


class UserListResponse(BaseModel):
    users: List[UserOut]
    total: int
    page: int
    pages: int
