from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth

app = FastAPI(title="Resume Builder & ATS Analyzer API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
from routers.applicant import router as applicant_router
from routers.hr import router as hr_router
from routers.ai_scoring import router as ai_router

app.include_router(applicant_router)
app.include_router(hr_router)
app.include_router(ai_router)


@app.get("/")
def read_root():
    return {"message": "Welcome to Resume Builder & ATS Analyzer API"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
