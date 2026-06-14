import random
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_admin_user, get_current_user
from app.database import get_db
from app.models.coding import CodingChallenge, CodingSubmission
from app.models.progress import Progress
from app.models.user import User
from app.schemas.coding import (
    CodingChallengeResponse,
    StartChallengeRequest,
    SubmitCodeRequest,
    SubmitCodeResponse,
)
from app.services.judge0_service import run_code
from app.services.openai_service import generate_coding_challenge, JUDGE0_LANGUAGE_IDS, LANGUAGE_STARTERS

router = APIRouter(prefix="/coding", tags=["Coding"])

SUPPORTED_LANGUAGES = ["python", "javascript", "java", "cpp", "c"]


@router.get("/languages")
def list_languages():
    return {"languages": SUPPORTED_LANGUAGES, "language_ids": JUDGE0_LANGUAGE_IDS}


@router.post("/start-challenge", response_model=CodingChallengeResponse)
def start_challenge(
    data: StartChallengeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lang = data.language.lower()
    if lang not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unsupported language")

    previous = (
        db.query(CodingChallenge.title)
        .filter(CodingChallenge.language == lang)
        .order_by(CodingChallenge.id.desc())
        .limit(20)
        .all()
    )
    previous_titles = [p.title for p in previous]

    if data.use_ai:
        challenge_data = generate_coding_challenge(lang, data.difficulty, previous_titles)
        return CodingChallengeResponse(**challenge_data)

    db_challenges = (
        db.query(CodingChallenge)
        .filter(CodingChallenge.language == lang, CodingChallenge.difficulty == data.difficulty)
        .all()
    )
    if not db_challenges:
        db_challenges = db.query(CodingChallenge).filter(CodingChallenge.language == lang).all()
    if not db_challenges:
        challenge_data = generate_coding_challenge(lang, data.difficulty, previous_titles)
        return CodingChallengeResponse(**challenge_data)

    chosen = random.choice(db_challenges)
    return CodingChallengeResponse(
        id=chosen.id,
        title=chosen.title,
        description=chosen.description,
        difficulty=chosen.difficulty,
        language=chosen.language or lang,
        starter_code=chosen.starter_code or LANGUAGE_STARTERS.get(lang, ""),
        language_id=JUDGE0_LANGUAGE_IDS.get(lang, 71),
        ai_generated=False,
    )


@router.get("/problems", response_model=list[CodingChallengeResponse])
def list_problems(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    """Admin only — students use /start-challenge for hidden random challenges."""
    return db.query(CodingChallenge).order_by(CodingChallenge.id).all()


@router.post("/submit", response_model=SubmitCodeResponse)
async def submit_code(
    data: SubmitCodeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    challenge_id = data.challenge_id
    title = data.title or "Coding Challenge"
    test_cases = None

    if challenge_id:
        challenge = db.query(CodingChallenge).filter(CodingChallenge.id == challenge_id).first()
        if challenge:
            test_cases = challenge.test_cases
            title = challenge.title

    result = await run_code(data.code, data.language_id, test_cases)

    if challenge_id:
        submission = CodingSubmission(
            user_id=current_user.id,
            challenge_id=challenge_id,
            code=data.code,
            passed=result["passed"],
        )
        db.add(submission)

    if result["passed"]:
        db.add(
            Progress(
                user_id=current_user.id,
                question_attempted=f"Coding — {data.language} ({title})",
                score=10.0,
                activity_type="coding",
            )
        )

    db.commit()
    return SubmitCodeResponse(**result)
