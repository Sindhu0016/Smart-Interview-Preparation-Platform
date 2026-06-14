from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.mock_interview import MockInterview
from app.models.progress import Progress
from app.models.skill import Skill
from app.models.user import User
from app.schemas.mock import MockInterviewResponse, StartInterviewRequest, SubmitAnswerRequest
from app.services.openai_service import evaluate_answer, generate_unique_interview_question

router = APIRouter(prefix="/mock-interview", tags=["Mock Interview"])


@router.post("/start")
def start_interview(
    data: StartInterviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skill_name = None
    if data.skill_id:
        skill = db.query(Skill).filter(Skill.id == data.skill_id).first()
        if not skill:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")
        skill_name = skill.skill_name

    previous = (
        db.query(MockInterview.question)
        .filter(MockInterview.user_id == current_user.id)
        .order_by(MockInterview.created_at.desc())
        .limit(15)
        .all()
    )
    previous_questions = [p.question for p in previous]

    question = generate_unique_interview_question(skill_name, data.difficulty, previous_questions)
    return {"question": question}


@router.post("/submit-answer", response_model=MockInterviewResponse)
def submit_answer(
    data: SubmitAnswerRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    evaluation = evaluate_answer(data.question, data.answer)

    interview = MockInterview(
        user_id=current_user.id,
        question=data.question,
        answer=data.answer,
        feedback=evaluation.get("feedback", ""),
        score=float(evaluation.get("score", 0)),
        technical_score=float(evaluation.get("technical_score", 0)),
        communication_score=float(evaluation.get("communication_score", 0)),
        confidence_score=float(evaluation.get("confidence_score", 0)),
    )
    db.add(interview)

    skill_label = "Mock Interview"
    if data.skill_id:
        skill = db.query(Skill).filter(Skill.id == data.skill_id).first()
        if skill:
            skill_label = f"Mock Interview — {skill.skill_name}"

    db.add(
        Progress(
            user_id=current_user.id,
            question_attempted=skill_label,
            score=float(evaluation.get("score", 0)),
            activity_type="mock_interview",
        )
    )

    db.commit()
    db.refresh(interview)
    return MockInterviewResponse.model_validate(interview)


@router.get("/history", response_model=list[MockInterviewResponse])
def interview_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(MockInterview)
        .filter(MockInterview.user_id == current_user.id)
        .order_by(MockInterview.created_at.desc())
        .limit(20)
        .all()
    )
    return [MockInterviewResponse.model_validate(r) for r in rows]
