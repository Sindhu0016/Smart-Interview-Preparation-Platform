from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # SQLite by default — no Docker/MySQL required. Use MySQL URL in .env if you prefer.
    database_url: str = "sqlite:///./interview_prep.db"
    secret_key: str = "change-me-in-production"
    openai_api_key: str = ""
    judge0_api_url: str = "https://judge0-ce.p.rapidapi.com"
    judge0_api_key: str = ""
    access_token_expire_minutes: int = 1440
    algorithm: str = "HS256"

    class Config:
        env_file = ".env"


settings = Settings()
