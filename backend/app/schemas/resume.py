from pydantic import BaseModel


class ResumeAnalysisResponse(BaseModel):
    ats_score: float
    extracted_skills: list[str]
    extracted_projects: list[str]
    missing_keywords: list[str]
    generated_questions: list[str]
    recommendations: list[str]


class CompanyPrepRequest(BaseModel):
    company: str
    skill_ids: list[int] = []
