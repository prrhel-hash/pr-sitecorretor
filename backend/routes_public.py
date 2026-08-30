import math
import re
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response

from database import db
from models import PROPERTY_PURPOSES, PROPERTY_TYPES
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

SORTS = {
    "recent": [("featured", -1), ("createdAt", -1)],
    "price_asc": [("price", 1)],
    "price_desc": [("price", -1)],
}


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
async def list_public_properties(
    purpose: Optional[str] = None,
    type: Optional[str] = None,
    q: Optional[str] = None,
    city: Optional[str] = None,
    neighborhood: Optional[str] = None,
    minPrice: Optional[float] = Query(default=None, ge=0),
    maxPrice: Optional[float] = Query(default=None, ge=0),
    bedrooms: Optional[int] = Query(default=None, ge=0),
    suites: Optional[int] = Query(default=None, ge=0),
    parkingSpaces: Optional[int] = Query(default=None, ge=0),
    minArea: Optional[float] = Query(default=None, ge=0),
    maxArea: Optional[float] = Query(default=None, ge=0),
    sort: str = "recent",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=48),
):
    if sort not in SORTS:
        raise HTTPException(status_code=422, detail="Ordenação inválida.")
    query = public_query()
    # Regra pública: somente imóveis com pelo menos uma mídia ativa.
    media_ids = await db.property_media.distinct("propertyId", ACTIVE_MEDIA)
    query["id"] = {"$in": media_ids}
    ands = []
    if purpose:
        if purpose not in PROPERTY_PURPOSES:
            raise HTTPException(status_code=422, detail="Finalidade inválida.")
        query["purpose"] = purpose
    if type:
        if type not in PROPERTY_TYPES:
            raise HTTPException(status_code=422, detail="Tipo de imóvel inválido.")
        query["propertyType"] = type
    if q:
        regex = {"$regex": re.escape(q.strip()), "$options": "i"}
        ands.append({"$or": [
            {"title": regex}, {"city": regex}, {"neighborhood": regex}, {"locationSummary": regex},
        ]})
    if city:
        query["city"] = {"$regex": f"^{re.escape(city.strip())}$", "$options": "i"}
    if neighborhood:
        query["neighborhood"] = {"$regex": f"^{re.escape(neighborhood.strip())}$", "$options": "i"}
    price_range = {}
    if minPrice is not None:
        price_range["$gte"] = minPrice
    if maxPrice is not None:
        price_range["$lte"] = maxPrice
    if price_range:
        # 'Preço sob consulta' permanece visível em filtros de preço.
        ands.append({"$or": [{"price": price_range}, {"priceOnRequest": True}]})
    if bedrooms is not None:
        query["bedrooms"] = {"$gte": bedrooms}
    if suites is not None:
        query["suites"] = {"$gte": suites}
    if parkingSpaces is not None:
        query["parkingSpaces"] = {"$gte": parkingSpaces}
    if minArea is not None:
        query.setdefault("area", {})["$gte"] = minArea
    if maxArea is not None:
        query.setdefault("area", {})["$lte"] = maxArea
    if ands:
        query["$and"] = ands
    total = await db.properties.count_documents(query)
    items = (
        await db.properties.find(query, PUBLIC_FIELDS)
        .sort(SORTS[sort])
        .skip((page - 1) * limit)
        .limit(limit)
        .to_list(limit)
    )
    if items:
        media = await db.property_media.find(
            {"propertyId": {"$in": [i["id"] for i in items]}, **ACTIVE_MEDIA}, {"_id": 0}
        ).to_list(1000)
        covers = {}
        for m in sorted(media, key=lambda x: x.get("order", 0)):
            covers.setdefault(m["propertyId"], m["url"])
        for item in items:
            item["coverUrl"] = covers.get(item["id"])
    return {
        "items": items,
        "total": total,
        "page": page,
        "pages": max(1, math.ceil(total / limit)),
    }


@router.get("/properties/{slug}")
async def get_public_property(slug: str):
    query = {**public_query(), "slug": slug}
    prop = await db.properties.find_one(query, PUBLIC_FIELDS)
    if not prop:
        raise HTTPException(status_code=404, detail="Imóvel não encontrado.")
    prop["media"] = (
        await db.property_media.find(
            {"propertyId": prop["id"], "is_deleted": {"$ne": True}, "type": {"$in": ["image", "video"]}},
            {"_id": 0, "propertyId": 0},
        )
        .sort("order", 1)
        .to_list(100)
    )
    return prop
