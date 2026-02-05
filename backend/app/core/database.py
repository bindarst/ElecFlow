from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.core.config import settings

_is_sqlite = "sqlite" in settings.DATABASE_URL
_engine_kw: dict = {
    "echo": settings.DEBUG,
}
if _is_sqlite:
    _engine_kw["poolclass"] = StaticPool
else:
    _engine_kw["pool_pre_ping"] = True
    _engine_kw["pool_size"] = 10
    _engine_kw["max_overflow"] = 20
engine = create_async_engine(settings.DATABASE_URL, **_engine_kw)

AsyncSessionLocal = sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
