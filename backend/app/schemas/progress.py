from pydantic import BaseModel
from datetime import datetime


class ActivityItem(BaseModel):
    question_attempted: str
    score: float
    activity_type: str
    date: datetime


class DashboardResponse(BaseModel):
    questions_attempted: int
    coding_challenges_solved: int
    accuracy: float
    interview_readiness: float
    mock_interviews_completed: int
    recent_activity: list[ActivityItem]
    skill_scores: dict[str, float]
    recommendations: list[str]
