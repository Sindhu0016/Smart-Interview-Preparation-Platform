from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.auth.dependencies import get_admin_user
from app.database import get_db
from app.models.coding import CodingChallenge, CodingSubmission
from app.models.mock_interview import MockInterview
from app.models.progress import Progress
from app.models.user import User
from app.schemas.auth import UserResponse

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users", response_model=list[UserResponse])
def list_users(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return db.query(User).order_by(User.id).all()


@router.get("/stats")
def platform_stats(db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    return {
        "total_users": db.query(User).count(),
        "total_students": db.query(User).filter(User.role == "student").count(),
        "coding_challenges": db.query(CodingChallenge).count(),
        "coding_submissions": db.query(CodingSubmission).count(),
        "mock_interviews": db.query(MockInterview).count(),
        "progress_records": db.query(Progress).count(),
        "active_users": db.query(Progress.user_id).distinct().count(),
    }
