from pydantic_settings import BaseSettings
from functools import lru_cache
from typing import List

class Settings(BaseSettings):
    APP_NAME: str = "ElecFlow"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = True
    
    # SQLite pour dev sans Docker ; PostgreSQL en prod
    DATABASE_URL: str = "sqlite+aiosqlite:///./elecflow.db"
    
    REDIS_URL: str = "redis://localhost:6379/0"
    
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8000"
    ]
    
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_ACCESS_KEY: str = "minioadmin"
    MINIO_SECRET_KEY: str = "minioadmin"
    MINIO_BUCKET: str = "elecflow-files"
    
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"
    
    DEFAULT_LANGUAGE: str = "fr"
    SUPPORTED_LANGUAGES: List[str] = ["fr", "nl", "en"]
    DEFAULT_REGULATION: str = "RGIE"
    SUPPORTED_REGULATIONS: List[str] = ["RGIE", "NFC-15-100", "NEN-1010"]
    
    MAX_PROJECTS_FREE: int = 3
    MAX_PROJECTS_PRO: int = 50
    
    class Config:
        env_file = ".env"
        case_sensitive = True

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()
