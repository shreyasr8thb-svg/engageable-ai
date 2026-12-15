"""Authentication routes: local therapist login, registration, and one-click demo login."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.seed import hash_password
from app.database.session import get_db
from app.models.entities import Therapist
from app.schemas.auth import AuthResponse, GoogleAuthRequest, LoginRequest, RegisterRequest, TherapistOut
from app.services.auth_service import (
    create_access_token,
    register_therapist,
    require_therapist,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _to_out(t: Therapist) -> TherapistOut:
    return TherapistOut(
        id=t.id,
        email=t.email,
        name=t.name,
        role=t.role,
        clinic_name=t.clinic_name,
        is_demo=t.is_demo,
    )


@router.post("/login", response_model=AuthResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    th = db.query(Therapist).filter(Therapist.email == req.email.lower().strip()).first()
    if not th or not verify_password(req.password, th.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return AuthResponse(access_token=create_access_token(th), therapist=_to_out(th))


@router.post("/register", response_model=AuthResponse)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    th = register_therapist(db, req.name, req.email, req.password, req.role, req.clinic_name)
    return AuthResponse(access_token=create_access_token(th), therapist=_to_out(th))


@router.post("/demo-login", response_model=AuthResponse)
def demo_login(db: Session = Depends(get_db)):
    th = db.query(Therapist).filter(Therapist.email == "demo@engageable.ai").first()
    if not th:
        raise HTTPException(status_code=404, detail="Demo therapist account not found")
    return AuthResponse(access_token=create_access_token(th), therapist=_to_out(th), mode="demo")


@router.post("/google-session", response_model=AuthResponse)
def google_session(req: GoogleAuthRequest, db: Session = Depends(get_db)):
    email = req.email.lower().strip()
    th = db.query(Therapist).filter(Therapist.email == email).first()
    if not th:
        th = Therapist(
            email=email,
            name=req.name.strip(),
            password_hash=hash_password(f"google_oauth_{req.firebase_uid}"),
            role="Google Authenticated Therapist",
            clinic_name="EngageAble AI Cloud",
            is_demo=False,
        )
        db.add(th)
        db.commit()
        db.refresh(th)
    return AuthResponse(access_token=create_access_token(th), therapist=_to_out(th), mode="google")


@router.get("/me", response_model=TherapistOut)
def me(therapist: Therapist = Depends(require_therapist)):
    return _to_out(therapist)
