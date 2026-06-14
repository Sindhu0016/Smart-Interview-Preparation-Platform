from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.skill import Skill
from app.models.user import User
from app.schemas.resume import CompanyPrepRequest, ResumeAnalysisResponse
from app.services.openai_service import analyze_resume, company_specific_questions

router = APIRouter(prefix="/resume", tags=["Resume & Advanced"])


@router.post("/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    content = await file.read()
    resume_text = content.decode("utf-8", errors="ignore")
    result = analyze_resume(resume_text)
    return ResumeAnalysisResponse(**result)


@router.post("/company-prep")
def company_prep(
    data: CompanyPrepRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skills = []
    if data.skill_ids:
        skill_rows = db.query(Skill).filter(Skill.id.in_(data.skill_ids)).all()
        skills = [s.skill_name for s in skill_rows]

    questions = company_specific_questions(data.company, skills)
    return {"company": data.company, "questions": questions}
