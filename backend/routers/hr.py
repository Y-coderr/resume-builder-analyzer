from fastapi import APIRouter, Depends, HTTPException
from typing import List
from models.job import JobCreate, JobDB, JobEnriched
from models.application import ApplicationDB
from database import jobs_collection, applications_collection, users_collection
from utils.auth import get_current_hr
import uuid

router = APIRouter(prefix="/hr", tags=["hr"])


@router.post("/job", response_model=JobDB)
async def create_job(job: JobCreate, current_hr: dict = Depends(get_current_hr)):
    new_job = JobDB(_id=str(uuid.uuid4()), hr_id=current_hr["_id"], **job.dict())
    await jobs_collection.insert_one(new_job.dict(by_alias=True))
    return new_job


@router.get("/jobs", response_model=List[JobEnriched])
async def get_hr_jobs(current_hr: dict = Depends(get_current_hr)):
    cursor = jobs_collection.find({"hr_id": current_hr["_id"]}).sort("created_at", -1)
    jobs = await cursor.to_list(length=100)
    
    enriched_jobs = []
    for job in jobs:
        # Count applicants
        count = await applications_collection.count_documents({"job_id": job["_id"]})
        # Map _id manually for the response model
        job_data = JobEnriched(**job, applicants_count=count)
        enriched_jobs.append(job_data)
        
    return enriched_jobs


@router.get("/applications", response_model=List[ApplicationDB])
async def get_all_applications(current_hr: dict = Depends(get_current_hr)):
    """Get all applications for all jobs owned by this HR."""
    # 1. Get all job IDs for this HR
    cursor = jobs_collection.find({"hr_id": current_hr["_id"]}, {"_id": 1})
    jobs = await cursor.to_list(length=500)
    job_ids = [j["_id"] for j in jobs]
    
    # 2. Get applications for these jobs
    cursor = applications_collection.find({"job_id": {"$in": job_ids}}).sort("applied_at", -1)
    applications = await cursor.to_list(length=100)
    
    # Populate missing data for legacy applications
    for app in applications:
        if not app.get("applicant_name"):
            user = await users_collection.find_one({"_id": app["applicant_id"]})
            app["applicant_name"] = user.get("profile", {}).get("name", "Applicant") if user else "Unknown"
        if app.get("ats_score") is None:
            app["ats_score"] = 0
            
    return applications


from fastapi.responses import FileResponse
import os

@router.get("/job/{job_id}/applicants", response_model=List[ApplicationDB])
async def get_job_applicants(job_id: str, current_hr: dict = Depends(get_current_hr)):
    # Verify hr owns the job
    job = await jobs_collection.find_one({"_id": job_id, "hr_id": current_hr["_id"]})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    cursor = applications_collection.find({"job_id": job_id}).sort("ats_score", -1)
    applications = await cursor.to_list(length=100)

    # For legacy data or missing names/scores
    for app in applications:
        if "applicant_name" not in app or not app["applicant_name"]:
            user = await users_collection.find_one({"_id": app["applicant_id"]})
            if user:
                app["applicant_name"] = user.get("profile", {}).get("name", "Unknown")
            else:
                app["applicant_name"] = "Anonymous"
        
        if "ats_score" not in app or app["ats_score"] is None:
            app["ats_score"] = 0
            
        if "resume_filename" not in app:
             app["resume_filename"] = "" # Fallback

    return applications


@router.get("/applicant/{applicant_id}/profile")
async def get_applicant_profile(applicant_id: str, current_hr: dict = Depends(get_current_hr)):
    user = await users_collection.find_one({"_id": applicant_id})
    if not user:
        raise HTTPException(status_code=404, detail="Applicant not found")
    
    return user.get("profile", {})


@router.get("/application/{application_id}")
async def get_application_details(application_id: str, current_hr: dict = Depends(get_current_hr)):
    application = await applications_collection.find_one({"_id": application_id})
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Ensure HR owns the job
    job = await jobs_collection.find_one({"_id": application["job_id"], "hr_id": current_hr["_id"]})
    if not job:
        raise HTTPException(status_code=403, detail="Unauthorized")
        
    return application


@router.get("/download-resume/{filename}")
async def download_resume(filename: str, current_hr: dict = Depends(get_current_hr)):
    file_path = os.path.join("uploads", filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Resume file not found")
    
    return FileResponse(
        path=file_path,
        filename=filename,
        media_type='application/pdf'
    )
