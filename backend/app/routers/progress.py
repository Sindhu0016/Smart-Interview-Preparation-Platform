from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.coding import CodingSubmission
from app.models.mock_interview import MockInterview
from app.models.progress import Progress
from app.models.skill import Skill, UserSkill
from app.models.user import User
from app.schemas.progress import ActivityItem, DashboardResponse
from app.services.openai_service import get_learning_recommendations

router = APIRouter(prefix="/progress", tags=["Progress"])


@router.get("/dashboard", response_model=DashboardResponse)
def dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    progress_records = (
        db.query(Progress).filter(Progress.user_id == current_user.id).order_by(Progress.date.desc()).all()
    )

    questions_attempted = len([p for p in progress_records if p.activity_type in ("question", "mock_interview")])
    coding_solved = db.query(CodingSubmission).filter(
        CodingSubmission.user_id == current_user.id,
        CodingSubmission.passed == True,
    ).count()
    mock_completed = db.query(MockInterview).filter(MockInterview.user_id == current_user.id).count()

    scores = [p.score for p in progress_records if p.score > 0]
    accuracy = round(sum(scores) / len(scores), 1) if scores else 0.0

    interview_readiness = min(100.0, round(
        (accuracy * 0.5) + (min(coding_solved, 20) * 2) + (min(mock_completed, 10) * 3),
        1,
    ))

    recent = [
        ActivityItem(
            question_attempted=p.question_attempted,
            score=p.score,
            activity_type=p.activity_type,
            date=p.date,
        )
        for p in progress_records[:10]
    ]

    user_skills = db.query(UserSkill).filter(UserSkill.user_id == current_user.id).all()
    skill_scores: dict[str, float] = {}
    weak_skills: list[str] = []

    for us in user_skills:
        skill_name = us.skill.skill_name
        skill_progress = [p for p in progress_records if skill_name.lower() in p.question_attempted.lower()]
        if skill_progress:
            avg = sum(p.score for p in skill_progress) / len(skill_progress)
        else:
            avg = 50.0
        skill_scores[skill_name] = round(avg, 1)
        if avg < 60:
            weak_skills.append(skill_name)

    recommendations = get_learning_recommendations(weak_skills)

    return DashboardResponse(
        questions_attempted=questions_attempted,
        coding_challenges_solved=coding_solved,
        accuracy=accuracy,
        interview_readiness=interview_readiness,
        mock_interviews_completed=mock_completed,
        recent_activity=recent,
        skill_scores=skill_scores,
        recommendations=recommendations,
    )
