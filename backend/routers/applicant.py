from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Body
from typing import List, Optional
from models.user import ApplicantProfile
from models.job import JobDB
from models.application import ApplicationCreate, ApplicationDB
from database import users_collection, jobs_collection, applications_collection
from utils.auth import get_current_applicant
from utils.ai_service import analyze_matching, optimize_resume
import pdfplumber
import uuid
from datetime import datetime
import os
import shutil

router = APIRouter(prefix="/applicant", tags=["applicant"])


@router.get("/jobs", response_model=List[JobDB])
async def get_all_jobs(current_user: dict = Depends(get_current_applicant)):
    cursor = jobs_collection.find({"is_active": True}).sort("created_at", -1)
    jobs = await cursor.to_list(length=100)
    return jobs


@router.get("/job/{job_id}", response_model=JobDB)
async def get_job_details(job_id: str, current_user: dict = Depends(get_current_applicant)):
    job = await jobs_collection.find_one({"_id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.get("/profile", response_model=ApplicantProfile)
async def get_profile(current_user: dict = Depends(get_current_applicant)):
    return current_user.get("profile", {})


@router.put("/profile", response_model=ApplicantProfile)
async def update_profile(
    profile: ApplicantProfile, current_user: dict = Depends(get_current_applicant)
):
    await users_collection.update_one(
        {"_id": current_user["_id"]}, {"$set": {"profile": profile.dict()}}
    )
    return profile


import os
import shutil

@router.post("/parse-resume")
async def parse_resume(
    file: UploadFile = File(...), current_user: dict = Depends(get_current_applicant)
):
    if not file.filename or not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    # Save file
    upload_dir = "uploads"
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)
    
    file_extension = os.path.splitext(file.filename)[1]
    filename = f"{current_user['_id']}_resume{file_extension}"
    file_path = os.path.join(upload_dir, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:  # type: ignore
            for page in pdf.pages:
                text += page.extract_text() + "\n"
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read PDF: {str(e)}")

    return {"parsed_text": text, "filename": filename}


@router.post("/apply", response_model=ApplicationDB)
async def apply_to_job(
    job_id: str = Form(...),
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_applicant)
):
    # 1. Check if job exists
    job = await jobs_collection.find_one({"_id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # 2. Save resume
    upload_dir = "uploads"
    if not os.path.exists(upload_dir):
        os.makedirs(upload_dir)
    
    file_extension = os.path.splitext(file.filename)[1] if file.filename else ".pdf"
    application_id = str(uuid.uuid4())
    filename = f"app_{application_id}{file_extension}"
    file_path = os.path.join(upload_dir, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # 3. Parse text for AI
    resume_text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                resume_text += page.extract_text() + "\n"
    except Exception:
        resume_text = "Text extraction failed."

    # 4. AI Analysis for immediate feedback
    analysis = await analyze_matching(resume_text, job["description"])
    ats_score = analysis.get("score", 0)

    # 5. Create application
    applicant_name = current_user.get("profile", {}).get("name", "Applicant")
    
    application_data = {
        "_id": application_id,
        "job_id": job_id,
        "applicant_id": str(current_user["_id"]),
        "applicant_name": applicant_name,
        "resume_text": resume_text,
        "resume_filename": filename,
        "ats_score": ats_score,
        "ai_feedback": analysis,
        "status": "pending",
        "applied_at": datetime.utcnow()
    }
    
    await applications_collection.insert_one(application_data)
    return application_data


@router.post("/analyze-matching")
async def analyze_match(
    job_id: str = Body(..., embed=True),
    resume_text: str = Body(..., embed=True),
    current_user: dict = Depends(get_current_applicant)
):
    job = await jobs_collection.find_one({"_id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    analysis = await analyze_matching(resume_text, job["description"])
    return analysis


@router.post("/optimize-resume")
async def optimize_res(
    job_id: str = Body(..., embed=True),
    resume_text: str = Body(..., embed=True),
    current_user: dict = Depends(get_current_applicant)
):
    job = await jobs_collection.find_one({"_id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
        
    optimized_text = await optimize_resume(resume_text, job["description"])
    return {"optimized_text": optimized_text}
