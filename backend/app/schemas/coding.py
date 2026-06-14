from pydantic import BaseModel


class StartChallengeRequest(BaseModel):
    language: str = "python"
    difficulty: str = "medium"
    use_ai: bool = True


class CodingChallengeResponse(BaseModel):
    id: int | None = None
    title: str
    description: str
    difficulty: str
    language: str = "python"
    starter_code: str | None = None
    language_id: int = 71
    ai_generated: bool = False

    class Config:
        from_attributes = True


class SubmitCodeRequest(BaseModel):
    challenge_id: int | None = None
    title: str | None = None
    code: str
    language_id: int = 71
    language: str = "python"


class SubmitCodeResponse(BaseModel):
    passed: bool
    message: str
    output: str | None = None
