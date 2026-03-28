from pydantic import BaseModel, Field
from typing import List
from datetime import datetime


class JobBase(BaseModel):
    title: str
    company: str
    description: str
    required_skills: List[str] = []
    is_active: bool = True


class JobCreate(JobBase):
    pass


class JobDB(JobBase):
    id: str = Field(alias="_id")
    hr_id: str  # Reference to the HR user who created it
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {datetime: lambda v: v.isoformat()}


class JobEnriched(JobDB):
    applicants_count: int = 0
