# ============================================================
# routes/auth_routes.py — Authentication API Endpoints
# ============================================================

import random
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr

from utils.auth import get_password_hash, verify_password, create_access_token, get_current_user
from services.email_service import send_otp_email
from services.mongo_service import users_collection

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

class RegisterRequest(BaseModel):
    full_name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class VerifyOtpRequest(BaseModel):
    email: EmailStr
    otp: str

class ResendOtpRequest(BaseModel):
    email: EmailStr

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


def _user_to_dict(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "full_name": user["full_name"],
        "is_active": user.get("is_active", False),
        "created_at": user.get("created_at").isoformat() if user.get("created_at") else None,
    }


@router.post("/register")
async def register(request: RegisterRequest):
    """Register a new user account (inactive) and generate/send OTP."""
    email = request.email.lower()
    existing_user = await users_collection.find_one({"email": email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    hashed_password = get_password_hash(request.password)
    otp = f"{random.randint(100000, 999999)}"
    otp_expires_at = datetime.utcnow() + timedelta(minutes=10)

    new_user = {
        "email": email,
        "full_name": request.full_name,
        "hashed_password": hashed_password,
        "is_active": False,
        "otp": otp,
        "otp_expires_at": otp_expires_at,
        "created_at": datetime.utcnow(),
    }

    result = await users_collection.insert_one(new_user)
    new_user["_id"] = result.inserted_id

    send_otp_email(to_email=email, full_name=request.full_name, otp=otp)

    return {
        "status": "otp_sent",
        "email": email,
        "message": "Verification code has been sent to your email. Please enter it to activate your account."
    }


@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(request: VerifyOtpRequest):
    """Verify OTP and activate user account, returning standard auth token."""
    email = request.email.lower()
    user = await users_collection.find_one({"email": email})

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is already active"
        )

    if not user.get("otp_expires_at") or user["otp_expires_at"] < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification code has expired. Please request a new one."
        )

    if user.get("otp") != request.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification code. Please check and try again."
        )

    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"is_active": True, "otp": None, "otp_expires_at": None}}
    )

    access_token = create_access_token(data={"sub": str(user["_id"])})
    user["is_active"] = True
    user["otp"] = None
    user["otp_expires_at"] = None

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": _user_to_dict(user)
    }


@router.post("/resend-otp")
async def resend_otp(request: ResendOtpRequest):
    """Regenerate and resend account activation OTP code."""
    email = request.email.lower()
    user = await users_collection.find_one({"email": email})

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is already active. You can log in."
        )

    otp = f"{random.randint(100000, 999999)}"
    otp_expires_at = datetime.utcnow() + timedelta(minutes=10)

    await users_collection.update_one(
        {"_id": user["_id"]},
        {"$set": {"otp": otp, "otp_expires_at": otp_expires_at}}
    )

    send_otp_email(to_email=email, full_name=user["full_name"], otp=otp)

    return {
        "status": "otp_sent",
        "email": email,
        "message": "A new verification code has been sent to your email."
    }


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    """Authenticate a user and return a JWT token."""
    email = request.email.lower()
    user = await users_collection.find_one({"email": email})

    if not user or not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.get("is_active"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="account_not_active"
        )

    access_token = create_access_token(data={"sub": str(user["_id"])})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": _user_to_dict(user)
    }


@router.get("/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get the currently logged-in user details."""
    return {
        "status": "success",
        "data": _user_to_dict(current_user)
    }
