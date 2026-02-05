import pytest
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import get_db, Base
from app.models.models import User, Project, ElectricalElement, Circuit

TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"

engine = create_async_engine(TEST_DATABASE_URL, echo=False)
TestingSessionLocal = sessionmaker(bind=engine, expire_commit=False, autoflush=False, class_=AsyncSession)

@pytest.fixture
async def test_db():
    async with TestingSessionLocal() as session:
        yield session
        await session.rollback()

@pytest.fixture
async def test_client(test_db):
    from fastapi.testclient import AsyncClient
    from app.main import app
    from app.core.database import get_db
    
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

async def test_health_check():
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

async def test_register_user(test_client):
    response = await test_client.post("/users/register", json={
        "email": "test@example.com",
        "username": "testuser",
        "password": "Test123!",
        "full_name": "Test User"
    })
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["username"] == "testuser"

async def test_login_user(test_client):
    response = await test_client.post("/users/login", json={
        "username": "test@example.com",
        "password": "Test123!"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "user" in data

async def test_create_project(test_client):
    response = await test_client.post("/projects", json={
        "name": "Test Project",
        "regulation": "RGIE"
    }, headers={"Authorization": "Bearer test_token"})
    assert response.status_code in [200, 401]

async def test_validate_project():
    pass
