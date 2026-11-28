from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./cohort.db"
    SECRET_KEY: str = "change-me"
    ACCESS_TOKEN_MINUTES: int = 480
    SUPER_ADMIN_EMAIL: str = ""  # this email becomes Super Admin on signup
    CORS_ORIGINS: str = "http://localhost:5173"

    class Config:
        env_file = ".env"


settings = Settings()
