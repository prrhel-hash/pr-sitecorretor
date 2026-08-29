# Auth Testing Playbook — Rogério Barcelos

## Credenciais
Ver /app/memory/test_credentials.md. Admin seedado a partir de ADMIN_EMAIL / ADMIN_PASSWORD no backend/.env (fora do código-fonte).

## Endpoints
- POST /api/auth/login {email, password} -> usuário + cookies httpOnly (access 15min, refresh 7d)
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/refresh

## Testes rápidos
```bash
curl -c /tmp/cookies.txt -X POST $API/api/auth/login -H "Content-Type: application/json" -d '{"email":"<admin>","password":"<senha>"}'
curl -b /tmp/cookies.txt $API/api/auth/me
curl -b /tmp/cookies.txt $API/api/admin/dashboard
curl -X POST $API/api/auth/login -H "Content-Type: application/json" -d '{"email":"<admin>","password":"errada"}'  # espera 401 genérico
```

## Verificação MongoDB
```bash
mongosh test_database --eval 'db.users.find({role:"admin"},{password_hash:1}).forEach(printjson)'
```
Hash bcrypt deve começar com `$2b$`. Índices: users.email (unique), properties.slug (unique), login_attempts.identifier.

## Regras de negócio a validar
- Publicar sem título/slug/finalidade/tipo/cidade/descrição/mídia -> 422.
- Publicar sem preço e sem priceOnRequest -> 422.
- DELETE sem ?confirm=true -> 400.
- Catálogo público nunca lista published=false nem status=oculto.
- Mídia de outro imóvel não pode ser apagada via rota de outro propertyId -> 404.
