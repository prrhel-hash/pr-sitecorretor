import io
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from starlette.concurrency import run_in_threadpool

from database import db
from models import (
    ALLOWED_IMAGE_EXTENSIONS,
    ALLOWED_VIDEO_EXTENSIONS,
    DEFAULT_VIDEO_MAX_MB,
    MAX_MEDIA_BYTES,
    MediaOrderPayload,
    MediaUpdatePayload,
    PropertyCreate,
    PropertyMediaCreate,
    PropertyUpdate,
    SiteSettingsUpdate,
    new_id,
    normalize_slug,
    now_iso,
)
from security import get_current_admin
from storage import APP_NAME, put_object

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(get_current_admin)])

SETTINGS_ID = "site"

DEFAULT_SETTINGS = {
    "id": SETTINGS_ID,
    "brandName": "Rogério Barcelos",
    "role": "Corretor de Imóveis",
    "creci": "13.601",
    "city": "Campo Grande",
    "state": "MS",
    "whatsapp": "5567982132978",
    "email": None,
    "instagram": None,
    "bio": None,
    "businessHours": None,
    "timezone": "America/Campo_Grande",
    "seoTitle": "Rogério Barcelos — Corretor de Imóveis | Campo Grande-MS",
    "seoDescription": "Atendimento personalizado para quem busca comprar, vender ou investir em imóveis em Campo Grande-MS.",
    "requireVideoToPublish": False,
    "videoMaxSizeMb": DEFAULT_VIDEO_MAX_MB,
}

IMAGE_MEDIA = {"type": "image", "is_deleted": {"$ne": True}}
VIDEO_MEDIA = {"type": "video", "is_deleted": {"$ne": True}}
ALL_ACTIVE_MEDIA = {"is_deleted": {"$ne": True}}

IMAGE_FORMATS = {
    "JPEG": ("jpg", "image/jpeg"),
    "PNG": ("png", "image/png"),
    "WEBP": ("webp", "image/webp"),
}

VIDEO_MIME_BY_EXT = {"mp4": "video/mp4", "webm": "video/webm", "mov": "video/quicktime"}


async def seed_settings() -> None:
    await db.site_settings.update_one(
        {"id": SETTINGS_ID}, {"$setOnInsert": DEFAULT_SETTINGS}, upsert=True
    )


async def get_settings_doc() -> dict:
    return await db.site_settings.find_one({"id": SETTINGS_ID}) or DEFAULT_SETTINGS


def clean(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


async def unique_slug(base: str, exclude_id: str = None) -> str:
    slug = base
    counter = 2
    while True:
        query = {"slug": slug}
        if exclude_id:
            query["id"] = {"$ne": exclude_id}
        if not await db.properties.find_one(query):
            return slug
        slug = f"{base}-{counter}"
        counter += 1


async def active_images(property_id: str) -> list:
    return (
        await db.property_media.find(
            {"propertyId": property_id, **IMAGE_MEDIA}, {"_id": 0}
        )
        .sort("order", 1)
        .to_list(200)
    )


def sniff_video_ext(data: bytes) -> str | None:
    """Identifica o container real do vídeo pelos magic bytes."""
    if len(data) > 16 and data[4:8] == b"ftyp":
        brand = data[8:12]
        if brand == b"qt  ":
            return "mov"
        return "mp4"
    if data[:4] == b"\x1a\x45\xdf\xa3":
        return "webm"
    return None


async def assert_publishable(data: dict) -> None:
    settings = await get_settings_doc()
    missing = [
        field
        for field in ("title", "slug", "purpose", "propertyType", "city", "description")
        if not data.get(field)
    ]
    if not data.get("priceOnRequest") and not data.get("price"):
        missing.append("preço ou 'Preço sob consulta'")
    if not data.get("neighborhood") and not data.get("locationSummary"):
        missing.append("bairro ou localização resumida")
    images = await db.property_media.count_documents(
        {"propertyId": data["id"], **IMAGE_MEDIA}
    )
    if images == 0:
        missing.append("foto principal")
    if settings.get("requireVideoToPublish"):
        videos = await db.property_media.count_documents(
            {"propertyId": data["id"], **VIDEO_MEDIA}
        )
        if not data.get("videoUrl") and videos == 0:
            missing.append("vídeo (upload ou link externo)")
    if missing:
        raise HTTPException(
            status_code=422,
            detail=f"Imóvel não pode ser publicado. Ausentes: {', '.join(missing)}.",
        )


@router.get("/dashboard")
async def dashboard():
    properties = db.properties
    return {
        "propertiesTotal": await properties.count_documents({}),
        "propertiesPublished": await properties.count_documents({"published": True}),
        "propertiesFeatured": await properties.count_documents({"featured": True}),
        "propertiesByStatus": {
            status: await properties.count_documents({"status": status})
            for status in ("disponivel", "reservado", "vendido", "alugado", "oculto")
        },
        "mediaTotal": await db.property_media.count_documents(ALL_ACTIVE_MEDIA),
    }


@router.get("/settings")
async def get_settings():
    return clean(dict(await get_settings_doc()))


@router.put("/settings")
async def update_settings(payload: SiteSettingsUpdate):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Nenhum campo para atualizar.")
    await db.site_settings.update_one({"id": SETTINGS_ID}, {"$set": updates}, upsert=True)
    return clean(dict(await get_settings_doc()))


@router.get("/properties")
async def list_properties(q: str = None, status: str = None, purpose: str = None):
    query = {}
    if q:
        regex = {"$regex": q.strip(), "$options": "i"}
        query["$or"] = [
            {"title": regex},
            {"city": regex},
            {"neighborhood": regex},
            {"internalCode": regex},
        ]
    if status:
        query["status"] = status
    if purpose:
        query["purpose"] = purpose
    items = await db.properties.find(query, {"_id": 0}).sort("createdAt", -1).to_list(500)
    if items:
        media = await db.property_media.find(
            {"propertyId": {"$in": [i["id"] for i in items]}, **IMAGE_MEDIA},
            {"_id": 0},
        ).to_list(1000)
        covers = {}
        for m in sorted(media, key=lambda x: x.get("order", 0)):
            covers.setdefault(m["propertyId"], m["url"])
        for item in items:
            item["coverUrl"] = covers.get(item["id"])
    return items


@router.post("/properties", status_code=201)
async def create_property(payload: PropertyCreate):
    data = payload.model_dump()
    data["videoUrl"] = str(data["videoUrl"]) if data.get("videoUrl") else None
    data["id"] = new_id()
    base = normalize_slug(payload.slug or payload.title)
    if not base:
        raise HTTPException(status_code=422, detail="Slug inválido.")
    data["slug"] = await unique_slug(base)
    data["createdAt"] = now_iso()
    data["updatedAt"] = data["createdAt"]
    if data["published"]:
        await assert_publishable(data)
    await db.properties.insert_one(data)
    return clean(data)


@router.get("/properties/{property_id}")
async def get_property(property_id: str):
    prop = await db.properties.find_one({"id": property_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    prop["media"] = (
        await db.property_media.find(
            {"propertyId": property_id, **ALL_ACTIVE_MEDIA}, {"_id": 0}
        )
        .sort("order", 1)
        .to_list(200)
    )
    return prop


@router.put("/properties/{property_id}")
async def update_property(property_id: str, payload: PropertyUpdate):
    prop = await db.properties.find_one({"id": property_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if "videoUrl" in updates:
        updates["videoUrl"] = str(updates["videoUrl"])
    if "slug" in updates:
        base = normalize_slug(updates["slug"])
        if not base:
            raise HTTPException(status_code=422, detail="Slug inválido.")
        updates["slug"] = await unique_slug(base, exclude_id=property_id)
    merged = {**prop, **updates}
    if merged.get("published"):
        await assert_publishable(merged)
    updates["updatedAt"] = now_iso()
    await db.properties.update_one({"id": property_id}, {"$set": updates})
    return await db.properties.find_one({"id": property_id}, {"_id": 0})


@router.delete("/properties/{property_id}")
async def delete_property(property_id: str, confirm: bool = False):
    if not confirm:
        raise HTTPException(
            status_code=400,
            detail="Exclusão requer confirmação explícita (confirm=true).",
        )
    result = await db.properties.delete_one({"id": property_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    # storage não tem delete API: soft-delete evita mídia órfã pública
    await db.property_media.update_many(
        {"propertyId": property_id}, {"$set": {"is_deleted": True}}
    )
    return {"ok": True}


@router.post("/properties/{property_id}/media/upload", status_code=201)
async def upload_media(
    property_id: str,
    file: UploadFile = File(...),
    altText: str = Form(default=""),
):
    if not await db.properties.find_one({"id": property_id}):
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    filename = file.filename or ""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(status_code=422, detail="Formato não permitido. Use JPG, JPEG, PNG ou WebP.")
    data = await file.read()
    if not data:
        raise HTTPException(status_code=422, detail="Arquivo vazio.")
    if len(data) > MAX_MEDIA_BYTES:
        raise HTTPException(status_code=413, detail="O arquivo excede o limite de 10 MB.")
    from PIL import Image

    try:
        probe = Image.open(io.BytesIO(data))
        probe.verify()
        real_format = Image.open(io.BytesIO(data)).format
    except Exception:
        raise HTTPException(status_code=422, detail="Este arquivo não parece ser uma imagem válida.")
    if real_format not in IMAGE_FORMATS:
        raise HTTPException(status_code=422, detail="Formato de imagem não suportado. Use JPG, JPEG, PNG ou WebP.")
    real_ext, real_mime = IMAGE_FORMATS[real_format]
    path = f"{APP_NAME}/properties/{property_id}/{uuid.uuid4()}.{real_ext}"
    try:
        result = await run_in_threadpool(put_object, path, data, real_mime)
    except Exception:
        raise HTTPException(status_code=502, detail="Falha no armazenamento. Tente novamente.")
    order = await db.property_media.count_documents({"propertyId": property_id, **IMAGE_MEDIA})
    doc = {
        "id": new_id(),
        "propertyId": property_id,
        "type": "image",
        "url": f"/api/media/{result['path']}",
        "storage_path": result["path"],
        "originalFilename": filename,
        "contentType": real_mime,
        "sizeBytes": result.get("size", len(data)),
        "altText": altText[:200],
        "order": order,
        "is_deleted": False,
        "createdAt": now_iso(),
    }
    await db.property_media.insert_one(doc)
    return clean(doc)


@router.post("/properties/{property_id}/media/upload-video", status_code=201)
async def upload_video(property_id: str, file: UploadFile = File(...)):
    if not await db.properties.find_one({"id": property_id}):
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    existing = await db.property_media.count_documents({"propertyId": property_id, **VIDEO_MEDIA})
    if existing > 0:
        raise HTTPException(status_code=409, detail="Já existe um vídeo enviado. Remova o atual antes de enviar outro.")
    filename = file.filename or ""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_VIDEO_EXTENSIONS:
        raise HTTPException(status_code=422, detail="Formato não permitido. Use MP4, WebM ou MOV.")
    settings = await get_settings_doc()
    max_bytes = int(settings.get("videoMaxSizeMb") or DEFAULT_VIDEO_MAX_MB) * 1024 * 1024
    data = await file.read()
    if not data:
        raise HTTPException(status_code=422, detail="Arquivo vazio.")
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"O vídeo excede o limite de {settings.get('videoMaxSizeMb') or DEFAULT_VIDEO_MAX_MB} MB.",
        )
    real_ext = sniff_video_ext(data)
    if real_ext is None:
        raise HTTPException(status_code=422, detail="Este arquivo não parece ser um vídeo válido (MP4, WebM ou MOV).")
    if ext == "webm" and real_ext != "webm":
        raise HTTPException(status_code=422, detail="A extensão .webm não corresponde ao conteúdo do arquivo.")
    if ext == "mov" and real_ext not in {"mov", "mp4"}:
        raise HTTPException(status_code=422, detail="A extensão .mov não corresponde ao conteúdo do arquivo.")
    path = f"{APP_NAME}/properties/{property_id}/videos/{uuid.uuid4()}.{ext}"
    try:
        result = await run_in_threadpool(
            put_object, path, data, VIDEO_MIME_BY_EXT[ext]
        )
    except Exception:
        raise HTTPException(status_code=502, detail="Falha no armazenamento. Tente novamente.")
    doc = {
        "id": new_id(),
        "propertyId": property_id,
        "type": "video",
        "url": f"/api/media/{result['path']}",
        "storage_path": result["path"],
        "originalFilename": filename,
        "contentType": VIDEO_MIME_BY_EXT[ext],
        "sizeBytes": result.get("size", len(data)),
        "altText": "Vídeo do imóvel",
        "order": 0,
        "is_deleted": False,
        "createdAt": now_iso(),
    }
    await db.property_media.insert_one(doc)
    return clean(doc)


@router.post("/properties/{property_id}/media", status_code=201)
async def add_external_media(property_id: str, payload: PropertyMediaCreate):
    if not await db.properties.find_one({"id": property_id}):
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    data = payload.model_dump()
    data["url"] = str(data["url"])
    data["thumbnail"] = str(data["thumbnail"]) if data["thumbnail"] else None
    data["id"] = new_id()
    data["propertyId"] = property_id
    data["is_deleted"] = False
    data["createdAt"] = now_iso()
    await db.property_media.insert_one(data)
    return clean(data)


@router.put("/properties/{property_id}/media/order")
async def reorder_media(property_id: str, payload: MediaOrderPayload):
    media = await active_images(property_id)
    owned = {m["id"] for m in media}
    if set(payload.orderedIds) - owned:
        raise HTTPException(status_code=400, detail="Mídia não pertence a este imóvel.")
    for index, media_id in enumerate(payload.orderedIds):
        await db.property_media.update_one(
            {"id": media_id, "propertyId": property_id}, {"$set": {"order": index}}
        )
    return await active_images(property_id)


@router.post("/properties/{property_id}/media/{media_id}/main")
async def set_main_media(property_id: str, media_id: str):
    media = await active_images(property_id)
    if media_id not in {m["id"] for m in media}:
        raise HTTPException(status_code=404, detail="Mídia não encontrada neste imóvel.")
    ordered = [media_id] + [m["id"] for m in media if m["id"] != media_id]
    for index, mid in enumerate(ordered):
        await db.property_media.update_one({"id": mid}, {"$set": {"order": index}})
    return await active_images(property_id)


@router.put("/properties/{property_id}/media/{media_id}")
async def update_media(property_id: str, media_id: str, payload: MediaUpdatePayload):
    media = await db.property_media.find_one(
        {"id": media_id, "propertyId": property_id, "is_deleted": {"$ne": True}}
    )
    if not media:
        raise HTTPException(status_code=404, detail="Mídia não encontrada neste imóvel.")
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        await db.property_media.update_one({"id": media_id}, {"$set": updates})
    return await db.property_media.find_one({"id": media_id}, {"_id": 0})


@router.delete("/properties/{property_id}/media/{media_id}")
async def delete_media(property_id: str, media_id: str):
    media = await db.property_media.find_one({"id": media_id})
    if not media or media.get("propertyId") != property_id:
        raise HTTPException(status_code=404, detail="Mídia não encontrada neste imóvel.")
    await db.property_media.update_one({"id": media_id}, {"$set": {"is_deleted": True}})
    return {"ok": True}
