from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_admin_user, get_current_user
from app.database import get_db
from app.models.skill import Skill, UserSkill
from app.models.user import User
from app.schemas.skill import SelectSkillsRequest, SkillResponse

router = APIRouter(prefix="/skills", tags=["Skills"])


@router.get("", response_model=list[SkillResponse])
def list_skills(db: Session = Depends(get_db)):
    return db.query(Skill).order_by(Skill.skill_name).all()


@router.post("", response_model=SkillResponse)
def add_skill(skill_name: str, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    existing = db.query(Skill).filter(Skill.skill_name == skill_name).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Skill already exists")

    skill = Skill(skill_name=skill_name)
    db.add(skill)
    db.commit()
    db.refresh(skill)
    return skill


@router.post("/select", response_model=list[SkillResponse])
def select_skills(
    data: SelectSkillsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(UserSkill).filter(UserSkill.user_id == current_user.id).delete()

    selected = []
    for skill_id in data.skill_ids:
        skill = db.query(Skill).filter(Skill.id == skill_id).first()
        if skill:
            db.add(UserSkill(user_id=current_user.id, skill_id=skill_id))
            selected.append(skill)

    db.commit()
    return selected


@router.get("/my", response_model=list[SkillResponse])
def my_skills(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user_skills = db.query(UserSkill).filter(UserSkill.user_id == current_user.id).all()
    return [us.skill for us in user_skills]
