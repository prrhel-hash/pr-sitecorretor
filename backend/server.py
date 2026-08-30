from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import logging
import os
import uuid
from datetime import datetime, timezone
from typing import List

from fastapi import FastAPI, APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, ConfigDict
from starlette.middleware.cors import CORSMiddleware

from database import client, db
from routes_admin import router as admin_router, seed_settings
from routes_auth import router as auth_router
from routes_public import router as public_router
from security import seed_admin
from storage import init_storage

app = FastAPI()

api_router = APIRouter(prefix="/api")


# Endpoints de verificação do template inicial (legado, mantidos).
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


api_router.include_router(auth_router)
api_router.include_router(admin_router)
api_router.include_router(public_router)
app.include_router(api_router)

frontend_url = os.environ.get("FRONTEND_URL")
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[frontend_url] if frontend_url else os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.error("Erro não tratado: %s", exc)
    return JSONResponse(status_code=500, content={"detail": "Erro interno. Tente novamente."})


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.properties.create_index("slug", unique=True)
    await db.properties.create_index([("published", 1), ("status", 1)])
    await db.property_media.create_index("propertyId")
    await db.property_media.create_index("storage_path")
    await db.login_attempts.create_index("identifier")
    await seed_admin()
    await seed_settings()
    try:
        init_storage()
        logger.info("Object storage inicializado")
    except Exception as exc:
        logger.error("Falha ao inicializar object storage: %s", exc)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)