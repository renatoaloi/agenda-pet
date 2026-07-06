from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.routes import router
from src.application.services import ensure_admin
from src.infrastructure.database import SessionLocal
from src.infrastructure.settings import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    async with SessionLocal() as db:
        await ensure_admin(db, settings.admin_email, settings.admin_password, settings.admin_name)
    yield


settings = get_settings()
app = FastAPI(title="AgendaPet API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)
