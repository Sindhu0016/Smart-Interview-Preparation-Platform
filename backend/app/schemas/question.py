from pydantic import BaseModel


class GenerateQuestionsRequest(BaseModel):
    skill_id: int
    difficulty: str = "medium"
    count: int = 10


class QuestionResponse(BaseModel):
    id: int | None = None
    skill_id: int | None = None
    question: str
    difficulty: str

    class Config:
        from_attributes = True
