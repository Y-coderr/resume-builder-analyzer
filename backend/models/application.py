from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime


class ApplicationBase(BaseModel):
    job_id: str
    applicant_id: str


class ApplicationCreate(ApplicationBase):
    resume_text: str  # Text extracted from the resume used to apply


class ApplicationDB(ApplicationBase):
    id: str = Field(alias="_id")
    resume_text: str
    resume_filename: str
    applicant_name: str
    ats_score: Optional[float] = None
    ai_feedback: Optional[Dict[str, Any]] = None
    status: str = "pending"  # pending, reviewed, rejected, accepted
    applied_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {datetime: lambda v: v.isoformat()}
