import re
import unicodedata
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from pydantic import AnyHttpUrl, BaseModel, Field, field_validator

PROPERTY_STATUSES = {"disponivel", "reservado", "vendido", "alugado", "oculto"}
PROPERTY_PURPOSES = {"buy", "rent", "invest"}
MEDIA_TYPES = {"image"}
MAX_MEDIA_BYTES = 10 * 1024 * 1024


def new_id() -> str:
    return str(uuid.uuid4())


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def normalize_slug(value: str) -> str:
    text = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()


class PropertyCreate(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    slug: Optional[str] = Field(default=None, max_length=180)
    propertyType: str = Field(min_length=2, max_length=60)
    purpose: str
    status: str = "disponivel"
    price: Optional[float] = Field(default=None, ge=0)
    priceOnRequest: bool = False
    condominiumFee: Optional[float] = Field(default=None, ge=0)
    iptu: Optional[float] = Field(default=None, ge=0)
    bedrooms: int = Field(default=0, ge=0)
    suites: int = Field(default=0, ge=0)
    bathrooms: int = Field(default=0, ge=0)
    parkingSpaces: int = Field(default=0, ge=0)
    area: Optional[float] = Field(default=None, ge=0)
    builtArea: Optional[float] = Field(default=None, ge=0)
    locationSummary: str = Field(default="", max_length=160)
    neighborhood: str = Field(default="", max_length=120)
    city: str = Field(default="", max_length=120)
    state: str = Field(default="MS", max_length=2)
    description: str = Field(default="", max_length=5000)
    features: List[str] = Field(default_factory=list)
    featured: bool = False
    published: bool = False

    @field_validator("purpose")
    @classmethod
    def valid_purpose(cls, v):
        if v not in PROPERTY_PURPOSES:
            raise ValueError("Finalidade inválida.")
        return v

    @field_validator("status")
    @classmethod
    def valid_status(cls, v):
        if v not in PROPERTY_STATUSES:
            raise ValueError("Status inválido.")
        return v


class PropertyUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=160)
    slug: Optional[str] = Field(default=None, max_length=180)
    propertyType: Optional[str] = Field(default=None, min_length=2, max_length=60)
    purpose: Optional[str] = None
    status: Optional[str] = None
    price: Optional[float] = Field(default=None, ge=0)
    priceOnRequest: Optional[bool] = None
    condominiumFee: Optional[float] = Field(default=None, ge=0)
    iptu: Optional[float] = Field(default=None, ge=0)
    bedrooms: Optional[int] = Field(default=None, ge=0)
    suites: Optional[int] = Field(default=None, ge=0)
    bathrooms: Optional[int] = Field(default=None, ge=0)
    parkingSpaces: Optional[int] = Field(default=None, ge=0)
    area: Optional[float] = Field(default=None, ge=0)
    builtArea: Optional[float] = Field(default=None, ge=0)
    locationSummary: Optional[str] = Field(default=None, max_length=160)
    neighborhood: Optional[str] = Field(default=None, max_length=120)
    city: Optional[str] = Field(default=None, max_length=120)
    state: Optional[str] = Field(default=None, max_length=2)
    description: Optional[str] = Field(default=None, max_length=5000)
    features: Optional[List[str]] = None
    featured: Optional[bool] = None
    published: Optional[bool] = None

    @field_validator("purpose")
    @classmethod
    def valid_purpose(cls, v):
        if v is not None and v not in PROPERTY_PURPOSES:
            raise ValueError("Finalidade inválida.")
        return v

    @field_validator("status")
    @classmethod
    def valid_status(cls, v):
        if v is not None and v not in PROPERTY_STATUSES:
            raise ValueError("Status inválido.")
        return v


class PropertyMediaCreate(BaseModel):
    type: str
    url: AnyHttpUrl
    thumbnail: Optional[AnyHttpUrl] = None
    altText: str = Field(default="", max_length=200)
    order: int = Field(default=0, ge=0)
    sizeBytes: Optional[int] = Field(default=None, ge=0)

    @field_validator("type")
    @classmethod
    def valid_type(cls, v):
        if v not in MEDIA_TYPES:
            raise ValueError("Tipo de mídia inválido. Apenas imagem nesta versão.")
        return v

    @field_validator("url", "thumbnail")
    @classmethod
    def https_only(cls, v):
        if v is not None and v.scheme != "https":
            raise ValueError("URL de mídia deve ser HTTPS.")
        return v

    @field_validator("sizeBytes")
    @classmethod
    def valid_size(cls, v):
        if v is not None and v > MAX_MEDIA_BYTES:
            raise ValueError("Arquivo de mídia excede 10 MB.")
        return v


class SiteSettingsUpdate(BaseModel):
    brandName: Optional[str] = Field(default=None, min_length=2, max_length=120)
    role: Optional[str] = Field(default=None, max_length=120)
    creci: Optional[str] = Field(default=None, max_length=40)
    city: Optional[str] = Field(default=None, max_length=120)
    state: Optional[str] = Field(default=None, max_length=60)
    whatsapp: Optional[str] = Field(default=None, min_length=10, max_length=15)
    email: Optional[str] = Field(default=None, max_length=160)
    instagram: Optional[str] = Field(default=None, max_length=200)
    bio: Optional[str] = Field(default=None, max_length=3000)
    businessHours: Optional[str] = Field(default=None, max_length=200)
    timezone: Optional[str] = Field(default=None, max_length=60)
    seoTitle: Optional[str] = Field(default=None, max_length=160)
    seoDescription: Optional[str] = Field(default=None, max_length=300)

    @field_validator("whatsapp")
    @classmethod
    def digits_only(cls, v):
        if v is not None and not v.isdigit():
            raise ValueError("WhatsApp deve conter apenas dígitos com DDI e DDD.")
        return v
