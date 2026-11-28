from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.core.roles import ROLE_CONFIG
from app.db.session import get_db
from app.models import User
from app.schemas.user import RoleIn

router = APIRouter(prefix="/users", tags=["users"])


def row(u: User) -> dict:
    return {"id": u.id, "email": u.email, "name": f"{u.first_name} {u.last_name}".strip(),
            "role": u.role, "status": u.status, "who_you_are": u.who_you_are,
            "institution": u.institution, "country": u.country, "city": u.city}


@router.get("")
def list_users(status: str | None = None, db: Session = Depends(get_db),
               _: User = Depends(require_permission("approve_users"))):
    q = db.query(User).filter(User.status != "incomplete")
    if status:
        q = q.filter(User.status == status)
    return [row(u) for u in q.order_by(User.created_at.desc())]


def _decide(user_id: int, new_status: str, db: Session):
    u = db.get(User, user_id)
    if not u or u.status != "pending":
        raise HTTPException(404, "No pending user with that id")
    u.status = new_status
    db.commit()
    return row(u)


@router.post("/{user_id}/approve")
def approve(user_id: int, db: Session = Depends(get_db),
            _: User = Depends(require_permission("approve_users"))):
    return _decide(user_id, "approved", db)


@router.post("/{user_id}/reject")
def reject(user_id: int, db: Session = Depends(get_db),
           _: User = Depends(require_permission("approve_users"))):
    return _decide(user_id, "rejected", db)


@router.patch("/{user_id}/role")
def change_role(user_id: int, body: RoleIn, db: Session = Depends(get_db),
                me: User = Depends(require_permission("change_roles"))):
    if body.role not in ROLE_CONFIG:
        raise HTTPException(400, "Unknown role")
    if user_id == me.id:
        raise HTTPException(400, "You cannot change your own role")
    u = db.get(User, user_id)
    if not u:
        raise HTTPException(404, "User not found")
    u.role = body.role
    db.commit()
    return row(u)
