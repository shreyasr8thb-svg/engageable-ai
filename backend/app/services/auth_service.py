"""Therapist authentication and JWT session utilities."""

from datetime import datetime, timedelta, timezone
import hashlib
import hmac
from typing import Optional
from fastapi import Depends, HTTPException, Header
import jwt
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database.seed import hash_password
from app.database.session import get_db
from app.models.entities import Therapist


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algo, salt, digest = stored_hash.split("$", 2)
        if algo != "pbkdf2_sha256":
            return False
        candidate = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000).hex()
        return hmac.compare_digest(candidate, digest)
    except Exception:
        return False


def create_access_token(therapist: Therapist) -> str:
    settings = get_settings()
    exp = datetime.now(timezone.utc) + timedelta(minutes=settings.token_expire_minutes)
    payload = {
        "sub": therapist.id,
        "email": therapist.email,
        "name": therapist.name,
        "exp": exp,
    }
    return jwt.encode(payload, settings.auth_secret, algorithm="HS256")


def decode_token(token: str) -> Optional[dict]:
    settings = get_settings()
    try:
        return jwt.decode(token, settings.auth_secret, algorithms=["HS256"])
    except Exception:
        return None


def get_optional_therapist(
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
) -> Optional[Therapist]:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_token(token)
    if not payload:
        return None
    return db.get(Therapist, payload.get("sub"))


def require_therapist(
    therapist: Optional[Therapist] = Depends(get_optional_therapist),
) -> Therapist:
    if not therapist:
        raise HTTPException(status_code=401, detail="Authentication required")
    return therapist


def register_therapist(
    db: Session,
    name: str,
    email: str,
    password: str,
    role: str = "Behavioral Therapist",
    clinic_name: str = "EngageAble Support Center",
) -> Therapist:
    existing = db.query(Therapist).filter(Therapist.email == email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email is already registered")
    th = Therapist(
        email=email.lower().strip(),
        name=name.strip(),
        password_hash=hash_password(password),
        role=role,
        clinic_name=clinic_name,
        is_demo=False,
    )
    db.add(th)
    db.commit()
    db.refresh(th)
    return th
