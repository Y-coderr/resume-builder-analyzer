from fastapi import APIRouter, Depends, HTTPException
from database import applications_collection, jobs_collection
from utils.auth import get_current_hr
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import Any, Optional
import spacy

router = APIRouter(prefix="/ai", tags=["ai"])

# Load English NLP model. Note: In production, download via `python -m spacy download en_core_web_sm`
try:
    nlp: Optional[Any] = spacy.load("en_core_web_sm")
except OSError:
    # Fallback or initialization required
    nlp = None


def compute_ats_score(resume_text: str, jd_text: str) -> float:
    if not resume_text or not jd_text:
        return 0.0

    documents = [jd_text, resume_text]
    tfidf_vectorizer = TfidfVectorizer(stop_words="english")
    tfidf_matrix = tfidf_vectorizer.fit_transform(documents)

    # Compute cosine similarity
    similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
    score = similarity[0][0] * 100
    return round(score, 2)


def generate_resume_suggestions(resume_text: str, required_skills: list) -> list:
    if not nlp:
        return [
            "NLP model not loaded. Please run: python -m spacy download en_core_web_sm"
        ]

    suggestions = []
    resume_doc = nlp(resume_text.lower())
    [token.text for token in resume_doc]

    missing_skills = []
    for skill in required_skills:
        if skill.lower() not in resume_text.lower():
            missing_skills.append(skill)

    if missing_skills:
        suggestions.append(
            f"Consider adding the following keywords to match the JD: {', '.join(missing_skills)}."
        )
    else:
        suggestions.append("Great job! Your resume contains all the required keywords.")

    return suggestions


@router.post("/score/{application_id}")
async def score_application(
    application_id: str, current_hr: dict = Depends(get_current_hr)
):
    application = await applications_collection.find_one({"_id": application_id})
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await jobs_collection.find_one({"_id": application["job_id"]})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    ats_score = compute_ats_score(application["resume_text"], job["description"])
    feedback = generate_resume_suggestions(
        application["resume_text"], job["required_skills"]
    )

    await applications_collection.update_one(
        {"_id": application_id},
        {"$set": {"ats_score": ats_score, "ai_feedback": {"suggestions": feedback}}},
    )

    return {"ats_score": ats_score, "feedback": feedback}
