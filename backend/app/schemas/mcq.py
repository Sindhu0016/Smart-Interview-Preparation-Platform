from pydantic import BaseModel


class McqStartRequest(BaseModel):
    skill_id: int
    category: str = "concept"  # concept | coding
    difficulty: str = "medium"


class McqQuestionResponse(BaseModel):
    question_id: str
    question: str
    options: list[str]
    category: str
    skill: str
    difficulty: str


class McqSubmitRequest(BaseModel):
    question_id: str
    question: str
    selected_index: int
    category: str
    skill: str


class McqSubmitResponse(BaseModel):
    correct: bool
    score: float
    explanation: str
