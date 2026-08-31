from pydantic import BaseModel
from typing import Optional


class CategoryCreate(BaseModel):
    category_name: str


class CategoryOut(BaseModel):
    id: int
    category_name: str

    model_config = {"from_attributes": True}
