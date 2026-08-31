import math


def paginate(query, page: int = 1, per_page: int = 10):
    """Apply pagination to a SQLAlchemy query and return (items, total, pages)."""
    total = query.count()
    pages = math.ceil(total / per_page) if total > 0 else 1
    items = query.offset((page - 1) * per_page).limit(per_page).all()
    return items, total, pages
