from typing import Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from database import db
from models import PROPERTY_PURPOSES
from storage import get_object

router = APIRouter(tags=["public"])

# exactAddress é privado e NUNCA entra na projeção pública.
PUBLIC_FIELDS = {
    "_id": 0,
    "id": 1,
    "title": 1,
    "slug": 1,
    "propertyType": 1,
    "purpose": 1,
    "status": 1,
    "price": 1,
    "priceOnRequest": 1,
    "condominiumFee": 1,
    "iptu": 1,
    "bedrooms": 1,
    "suites": 1,
    "bathrooms": 1,
    "parkingSpaces": 1,
    "area": 1,
    "builtArea": 1,
    "locationSummary": 1,
    "neighborhood": 1,
    "city": 1,
    "state": 1,
    "description": 1,
    "features": 1,
    "videoUrl": 1,
    "featured": 1,
    "createdAt": 1,
}

PUBLIC_SETTINGS_FIELDS = (
    "brandName", "role", "creci", "city", "state", "whatsapp",
    "email", "instagram", "bio", "businessHours", "seoTitle", "seoDescription",
)

ACTIVE_MEDIA = {"type": "image", "is_deleted": {"$ne": True}}


def public_query() -> dict:
    return {"published": True, "status": {"$ne": "oculto"}}


@router.get("/settings/public")
async def public_settings():
    settings = await db.site_settings.find_one({"id": "site"}, {"_id": 0})
    if not settings:
        raise HTTPException(status_code=404, detail="Configurações não encontradas.")
    return {key: settings.get(key) for key in PUBLIC_SETTINGS_FIELDS}


@router.get("/media/{path:path}")
async def serve_media(path: str):
    record = await db.property_media.find_one(
        {"storage_path": path, "is_deleted": {"$ne": True}}
    )
    if not record:
        raise HTTPException(status_code=404, detail="Mídia não encontrada.")
    try:
        data, content_type = get_object(path)
    except Exception:
        raise HTTPException(status_code=404, detail="Mídia não encontrada.")
    return Response(
        content=data,
        media_type=record.get("contentType", content_type),
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )


@router.get("/properties")
async def list_public_properties(purpose: Optional[str] = None):
    query = public_query()
    if purpose:
        if purpose not in PROPERTY_PURPOSES:
            raise HTTPException(status_code=422, detail="Finalidade inválida.")
        query["purpose"] = purpose
    items = await db.properties.find(query, PUBLIC_FIELDS).sort("createdAt", -1).to_list(200)
    if items:
        ids = [item["id"] for item in items]
        media = await db.property_media.find(
            {"propertyId": {"$in": ids}, **ACTIVE_MEDIA}, {"_id": 0}
        ).to_list(1000)
        covers = {}
        for m in sorted(media, key=lambda x: x.get("order", 0)):
            covers.setdefault(m["propertyId"], m["url"])
        for item in items:
            item["coverUrl"] = covers.get(item["id"])
    return items


@router.get("/properties/{slug}")
async def get_public_property(slug: str):
    query = {**public_query(), "slug": slug}
    prop = await db.properties.find_one(query, PUBLIC_FIELDS)
    if not prop:
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    prop["media"] = (
        await db.property_media.find(
            {"propertyId": prop["id"], **ACTIVE_MEDIA}, {"_id": 0, "propertyId": 0}
        )
        .sort("order", 1)
        .to_list(100)
    )
    return prop
