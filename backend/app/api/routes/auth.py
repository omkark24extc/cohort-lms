from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.roles import ROLE_CONFIG
from app.core.security import (create_token, new_totp_secret, qr_data_uri,
                               totp_uri, verify_totp)
from app.db.session import get_db
from app.models import User
from app.schemas.user import CodeIn, EmailIn, ProfileIn

router = APIRouter(prefix="/auth", tags=["auth"])


def payload(u: User) -> dict:
    cfg = ROLE_CONFIG[u.role]
    return {"id": u.id, "email": u.email, "name": f"{u.first_name} {u.last_name}".strip(),
            "role": u.role, "status": u.status, "redirect": cfg["redirect"],
            "permissions": sorted(cfg["permissions"])}


def session(u: User) -> dict:
    return {"token": create_token(u.id), "user": payload(u)}


@router.post("/signup/start")
def signup_start(body: EmailIn, db: Session = Depends(get_db)):
    email = body.email.lower()
    user = db.query(User).filter(User.email == email).first()
    if user and user.totp_enabled:
        raise HTTPException(409, "Account already exists. Please log in.")
    if not user:
        user = User(email=email)
        db.add(user)
    # Auto-promote Super Admin
    if email == settings.SUPER_ADMIN_EMAIL.lower():
        user.role = "super_admin"
        user.status = "approved"
    user.totp_secret = new_totp_secret()
    db.commit()
    uri = totp_uri(user.totp_secret, email)
    return {"qr": qr_data_uri(uri), "secret": user.totp_secret}


@router.post("/signup/verify")
def signup_verify(body: CodeIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == body.email.lower()).first()
    if not user or not user.totp_secret or not verify_totp(user.totp_secret, body.code):
        raise HTTPException(400, "Invalid code")
    user.totp_enabled = True
    db.commit()
    return session(user)


@router.post("/signup/profile")
def signup_profile(body: ProfileIn, user: User = Depends(get_current_user),
                   db: Session = Depends(get_db)):
    if user.status != "incomplete":
        raise HTTPException(400, "Profile already submitted")

    if not (body.agree_terms and body.agree_privacy):
        raise HTTPException(400, "You must accept the Terms and Privacy Policy")

    for k, v in body.model_dump(exclude={"agree_terms", "agree_privacy"}).items():
        setattr(user, k, v)

    user.role = user.role or "member"
    user.status = "pending"
    db.commit()
    return session(user)

@router.post("/login")
def login(body: CodeIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.email == body.email.lower()
    ).first()

    if not user or not user.totp_enabled:
        raise HTTPException(401, "Invalid login credentials")

    if not user.totp_secret or not verify_totp(
        user.totp_secret, body.code
    ):
        raise HTTPException(401, "Invalid authenticator code")

    return session(user)


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return payload(user)