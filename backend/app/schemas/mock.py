from pydantic import BaseModel
from datetime import datetime


class MockInterviewResponse(BaseModel):
    id: int
    score: float
    technical_score: float
    communication_score: float
    confidence_score: float
    feedback: str | None = None
    created_at: datetime | None = None

    class Config:
        from_attributes = True


class StartInterviewRequest(BaseModel):
    skill_id: int | None = None
    difficulty: str = "medium"


class SubmitAnswerRequest(BaseModel):
    question: str
    answer: str
    skill_id: int | None = None
