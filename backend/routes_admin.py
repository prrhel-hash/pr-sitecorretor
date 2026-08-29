from fastapi import APIRouter, Depends, HTTPException

from database import db
from models import (
    PROPERTY_PURPOSES,
    PropertyCreate,
    PropertyMediaCreate,
    PropertyUpdate,
    SiteSettingsUpdate,
    new_id,
    normalize_slug,
    now_iso,
)
from security import get_current_admin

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
}


async def seed_settings() -> None:
    await db.site_settings.update_one(
        {"id": SETTINGS_ID}, {"$setOnInsert": DEFAULT_SETTINGS}, upsert=True
    )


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


async def assert_publishable(data: dict) -> None:
    missing = [
        field
        for field in ("title", "slug", "purpose", "propertyType", "city", "description")
        if not data.get(field)
    ]
    if not data.get("priceOnRequest") and not data.get("price"):
        missing.append("price")
    media_count = await db.property_media.count_documents(
        {"propertyId": data["id"], "type": "image"}
    )
    if media_count == 0:
        missing.append("mídia principal")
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
        "mediaTotal": await db.property_media.count_documents({}),
    }


@router.get("/settings")
async def get_settings():
    settings = await db.site_settings.find_one({"id": SETTINGS_ID}, {"_id": 0})
    return settings or DEFAULT_SETTINGS


@router.put("/settings")
async def update_settings(payload: SiteSettingsUpdate):
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="Nenhum campo para atualizar.")
    await db.site_settings.update_one({"id": SETTINGS_ID}, {"$set": updates}, upsert=True)
    return await db.site_settings.find_one({"id": SETTINGS_ID}, {"_id": 0})


@router.get("/properties")
async def list_properties():
    items = await db.properties.find({}, {"_id": 0}).sort("createdAt", -1).to_list(500)
    for item in items:
        item["mediaCount"] = await db.property_media.count_documents(
            {"propertyId": item["id"]}
        )
    return items


@router.post("/properties", status_code=201)
async def create_property(payload: PropertyCreate):
    data = payload.model_dump()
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
        await db.property_media.find({"propertyId": property_id}, {"_id": 0})
        .sort("order", 1)
        .to_list(100)
    )
    return prop


@router.put("/properties/{property_id}")
async def update_property(property_id: str, payload: PropertyUpdate):
    prop = await db.properties.find_one({"id": property_id}, {"_id": 0})
    if not prop:
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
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
    await db.property_media.delete_many({"propertyId": property_id})
    return {"ok": True}


@router.post("/properties/{property_id}/media", status_code=201)
async def add_media(property_id: str, payload: PropertyMediaCreate):
    if not await db.properties.find_one({"id": property_id}):
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    data = payload.model_dump()
    data["url"] = str(data["url"])
    data["thumbnail"] = str(data["thumbnail"]) if data["thumbnail"] else None
    data["id"] = new_id()
    data["propertyId"] = property_id
    data["createdAt"] = now_iso()
    await db.property_media.insert_one(data)
    return clean(data)


@router.delete("/properties/{property_id}/media/{media_id}")
async def delete_media(property_id: str, media_id: str):
    media = await db.property_media.find_one({"id": media_id})
    if not media or media.get("propertyId") != property_id:
        raise HTTPException(status_code=404, detail="Mídia não encontrada neste imóvel.")
    await db.property_media.delete_one({"id": media_id})
    return {"ok": True}
