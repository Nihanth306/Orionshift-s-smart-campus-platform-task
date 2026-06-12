from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    GEMINI_API_KEY: str

    class Config:
        env_file = ".env"
        extra = "forbid"  # Forbid any extra fields not defined in the model

settings = Settings()