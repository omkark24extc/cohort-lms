from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.roles import has_permission
from app.core.security import decode_token
from app.db.session import get_db
from app.models import User

bearer = HTTPBearer()


def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer),
                     db: Session = Depends(get_db)) -> User:
    uid = decode_token(creds.credentials)
    user = db.get(User, uid) if uid else None
    if not user:
        raise HTTPException(401, "Not authenticated")
    return user


def require_permission(permission: str):
    """Approved users only, and the role hashmap must grant the permission."""
    def checker(user: User = Depends(get_current_user)) -> User:
        if user.status != "approved":
            raise HTTPException(403, "Account under review")
        if not has_permission(user.role, permission):
            raise HTTPException(403, "Not allowed")
        return user
    return checker
