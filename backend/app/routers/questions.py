from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_admin_user
from app.database import get_db
from app.models.question import Question
from app.models.skill import Skill
from app.models.user import User
from app.schemas.question import GenerateQuestionsRequest, QuestionResponse
from app.services.openai_service import generate_questions

router = APIRouter(prefix="/questions", tags=["Questions"])


@router.post("/generate", response_model=list[QuestionResponse])
def generate_question_set(
    data: GenerateQuestionsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    skill = db.query(Skill).filter(Skill.id == data.skill_id).first()
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")

    ai_questions = generate_questions(skill.skill_name, data.difficulty, data.count)
    results = []

    for q_text in ai_questions:
        question = Question(skill_id=skill.id, question=q_text, difficulty=data.difficulty)
        db.add(question)
        db.flush()
        results.append(QuestionResponse.model_validate(question))

    db.commit()
    return results
