from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class UserBase(BaseModel):
    email: str
    role: str  # "applicant" or "hr"


class ApplicantProfile(BaseModel):
    name: str
    skills: List[str] = []
    experience_text: Optional[str] = None
    education_text: Optional[str] = None
    resume_url: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    email: Optional[str] = None


class UserDB(UserBase):
    id: str = Field(alias="_id")
    hashed_password: str
    profile: Optional[ApplicantProfile] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class UserCreate(UserBase):
    password: str
    name: str


class UserLogin(BaseModel):
    email: str
    password: str
