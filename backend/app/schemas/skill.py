from pydantic import BaseModel


class SkillResponse(BaseModel):
    id: int
    skill_name: str

    class Config:
        from_attributes = True


class SelectSkillsRequest(BaseModel):
    skill_ids: list[int]
