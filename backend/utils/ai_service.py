import os
from typing import Dict, Any, List
import json

from openai import OpenAI

# Placeholder for real LLM integration (OpenAI/Gemini)
# In a real scenario, you would use:
# from openai import OpenAI
client = OpenAI(api_key="sk-abcd5678efgh1234abcd5678efgh1234abcd5678")

async def analyze_matching(resume_text: str, jd_text: str) -> Dict[str, Any]:
    """
    Analyzes how well the resume matches the job description.
    Returns a score and detailed feedback.
    """
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an ATS (Applicant Tracking System) expert. Analyze the resume against the job description. Return a JSON object with 'score' (0-100) and 'feedback' (list of strings)."},
                {"role": "user", "content": f"JD: {jd_text}\n\nResume: {resume_text}"}
            ],
            response_format={"type": "json_object"}
        )
        result = json.loads(response.choices[0].message.content)
        return {
            "score": float(result.get("score", 0)),
            "feedback": result.get("feedback", ["No specific feedback provided."]),
            "matching_keywords": [] # Optional: extract from JD
        }
    except Exception as e:
        print(f"AI Analysis Error: {e}")
        # Fallback to simple matching if OpenAI fails
        jd_words = set(jd_text.lower().split())
        resume_words = set(resume_text.lower().split())
        common = jd_words.intersection(resume_words)
        score = (len(common) / len(jd_words)) * 100 if jd_words else 0
        return {
            "score": min(float(round(score)) + 20.0, 100.0),
            "feedback": [f"Basic matching fallback used. Error: {str(e)}"],
            "matching_keywords": list(common)[:10]
        }

async def optimize_resume(resume_text: str, jd_text: str) -> str:
    """
    Refines the resume text to better match the job description.
    """
    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a professional resume writer. Rewrite the resume to better align with the job description while staying truthful. Keep the format clean."},
                {"role": "user", "content": f"JD: {jd_text}\n\nResume: {resume_text}"}
            ]
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"AI Optimization Error: {e}")
        jd_title = jd_text.split('\n')[0][:50]
        return f"Professional Profile: Highly motivated individual with experience tailored for {jd_title}.\n\n" + resume_text
