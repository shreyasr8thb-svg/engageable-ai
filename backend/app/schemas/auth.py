"""Authentication schemas."""

from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=4, max_length=128)


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: str = Field(default="Behavioral Therapist", max_length=64)
    clinic_name: str = Field(default="EngageAble Support Center", max_length=160)


class TherapistOut(BaseModel):
    id: str
    email: str
    name: str
    role: str
    clinic_name: str
    is_demo: bool = False


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    therapist: TherapistOut
    mode: str = "local"


class GoogleAuthRequest(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=1, max_length=120)
    firebase_uid: str = Field(..., min_length=2, max_length=128)
    photo_url: Optional[str] = None
