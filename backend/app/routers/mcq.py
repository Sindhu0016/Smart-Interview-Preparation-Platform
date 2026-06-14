import hashlib
import time
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.progress import Progress
from app.models.skill import Skill
from app.models.user import User
from app.schemas.mcq import (
    McqQuestionResponse,
    McqStartRequest,
    McqSubmitRequest,
    McqSubmitResponse,
)
from app.services.openai_service import generate_mcq

router = APIRouter(prefix="/mcq", tags=["MCQ Quiz"])

# Store explanations keyed by question_id for submit (in-memory per session)
_mcq_cache: dict[str, dict] = {}


@router.post("/start", response_model=McqQuestionResponse)
def start_mcq(
    data: McqStartRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skill = db.query(Skill).filter(Skill.id == data.skill_id).first()
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")

    category = data.category if data.category in ("concept", "coding") else "concept"
    mcq = generate_mcq(skill.skill_name, category, data.difficulty)

    question_id = hashlib.md5(f"{current_user.id}-{time.time()}-{uuid.uuid4()}".encode()).hexdigest()[:12]
    _mcq_cache[question_id] = {
        "correct_index": mcq["correct_index"],
        "explanation": mcq.get("explanation", ""),
    }

    return McqQuestionResponse(
        question_id=question_id,
        question=mcq["question"],
        options=mcq["options"],
        category=category,
        skill=skill.skill_name,
        difficulty=data.difficulty,
    )


@router.post("/submit", response_model=McqSubmitResponse)
def submit_mcq(
    data: McqSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cached = _mcq_cache.get(data.question_id, {})
    correct_index = cached.get("correct_index", -1)
    explanation = cached.get("explanation", "Review the topic and try another question.")

    correct = data.selected_index == correct_index
    score = 10.0 if correct else 0.0

    label = "Concept MCQ" if data.category == "concept" else "Coding MCQ"
    db.add(
        Progress(
            user_id=current_user.id,
            question_attempted=f"{label} — {data.skill}",
            score=score,
            activity_type="mcq",
        )
    )
    db.commit()

    _mcq_cache.pop(data.question_id, None)

    return McqSubmitResponse(correct=correct, score=score, explanation=explanation)
