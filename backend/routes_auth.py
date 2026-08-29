from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr

from database import db
from security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_admin,
    is_locked,
    register_failure,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["auth"])

GENERIC_ERROR = "E-mail ou senha inválidos."


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


def _set_cookies(response: Response, user_id: str, email: str) -> None:
    response.set_cookie(
        "access_token", create_access_token(user_id, email),
        httponly=True, secure=True, samesite="lax", max_age=900, path="/",
    )
    response.set_cookie(
        "refresh_token", create_refresh_token(user_id),
        httponly=True, secure=True, samesite="lax", max_age=604800, path="/",
    )


@router.post("/login")
async def login(payload: LoginPayload, request: Request, response: Response):
    email = payload.email.strip().lower()
    identifier = f"{request.client.host}:{email}"
    if await is_locked(identifier):
        raise HTTPException(status_code=401, detail=GENERIC_ERROR)
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        await register_failure(identifier)
        raise HTTPException(status_code=401, detail=GENERIC_ERROR)
    await db.login_attempts.delete_one({"identifier": identifier})
    _set_cookies(response, user["id"], email)
    return {
        "id": user["id"],
        "email": email,
        "name": user.get("name"),
        "role": user.get("role"),
        "permissions": user.get("permissions", []),
    }


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@router.get("/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


@router.post("/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="Não autenticado.")
    try:
        payload = decode_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Sessão inválida.")
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Sessão inválida.")
    user = await db.users.find_one({"id": payload["sub"]})
    if not user:
        raise HTTPException(status_code=401, detail="Sessão inválida.")
    response.set_cookie(
        "access_token", create_access_token(user["id"], user["email"]),
        httponly=True, secure=True, samesite="lax", max_age=900, path="/",
    )
    return {"ok": True}
