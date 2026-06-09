from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from datetime import datetime

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MOCK_JOBS = [
    {
        "title": "Software Engineer",
        "company": "Google",
        "location": "Mountain View, CA",
        "job_url": "https://careers.google.com/jobs/results/1",
        "date_posted": "2026-06-01"
    },
    {
        "title": "Senior Frontend Developer",
        "company": "Netflix",
        "location": "Los Gatos, CA",
        "job_url": "https://jobs.netflix.com/jobs/1",
        "date_posted": "2026-06-05"
    },
    {
        "title": "Backend Systems Engineer",
        "company": "Stripe",
        "location": "San Francisco, CA",
        "job_url": "https://stripe.com/jobs",
        "date_posted": "2026-06-08"
    },
    {
        "title": "Full Stack Developer",
        "company": "Vercel",
        "location": "Remote",
        "job_url": "https://vercel.com/careers",
        "date_posted": "2026-06-09"
    },
    {
        "title": "React Native Developer",
        "company": "Uber",
        "location": "New York, NY",
        "job_url": "https://uber.com/careers",
        "date_posted": "2026-06-07"
    }
]

@app.get("/search")
def search_jobs(term: Optional[str] = Query(default=""), location: Optional[str] = Query(default="")):
    try:
        if not term:
            return {"data": []}
            
        term_lower = term.lower()
        # Filter jobs by term (matching either title or company)
        filtered_jobs = [job for job in MOCK_JOBS if term_lower in job["title"].lower() or term_lower in job["company"].lower()]
        
        return {"data": filtered_jobs}
    except Exception as e:
        print(f"Error serving mock data: {e}")
        return {"data": []}
