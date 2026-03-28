from fastapi import APIRouter, HTTPException
from models.user import UserCreate, UserLogin, UserDB
from database import users_collection
from utils.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES,
)
from datetime import timedelta
import uuid

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=dict)
async def register_user(user: UserCreate):
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_dict = user.dict()
    hashed_password = get_password_hash(user_dict.pop("password"))

    # Setup profile based on role
    profile = (
        {"name": user.name, "skills": [], "experience_text": "", "education_text": ""}
        if user.role == "applicant"
        else None
    )

    new_user = UserDB(
        _id=str(uuid.uuid4()),
        email=user.email,
        role=user.role,
        hashed_password=hashed_password,
        profile=profile,
    )

    await users_collection.insert_one(new_user.dict(by_alias=True))

    # Automatically log them in
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": new_user.email, "role": new_user.role, "id": new_user.id},
        expires_delta=access_token_expires,
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": new_user.id, "email": new_user.email, "role": new_user.role},
    }


@router.post("/login")
async def login_user(user: UserLogin):
    db_user = await users_collection.find_one({"email": user.email})
    if not db_user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    if not verify_password(user.password, db_user["hashed_password"]):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": db_user["email"], "role": db_user["role"], "id": db_user["_id"]},
        expires_delta=access_token_expires,
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": db_user["_id"],
            "email": db_user["email"],
            "role": db_user["role"],
        },
    }
