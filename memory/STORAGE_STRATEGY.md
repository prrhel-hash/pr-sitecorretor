# Estratégia de Storage — Plataforma Rogério Barcelos

## Status: IMPLEMENTADO (2026-07)
Uploads de fotos de imóveis usam o **object storage da infraestrutura Emergent** (`/objstore`), via `backend/storage.py`. O filesystem local NÃO é usado para persistir arquivos.

- Chave: EMERGENT_LLM_KEY em backend/.env; storage_key session-scoped inicializada no startup.
- Caminhos: `rogerio-barcelos/properties/{propertyId}/{uuid}.{ext}`.
- Backend: `POST /api/admin/properties/{id}/media/upload` (autenticado) valida extensão (jpg/jpeg/png/webp), MIME (image/*), tamanho (10 MB) e integridade via Pillow.
- Leitura pública: `GET /api/media/{path}` serve o objeto com cache imutável; mídia com `is_deleted=True` retorna 404.
- Sem delete API no storage: soft-delete (`is_deleted`) no MongoDB evita mídia órfã pública ao excluir foto ou imóvel.
- Vídeo: NÃO usa storage — apenas URL externa HTTPS validada (`videoUrl` no imóvel). Decisão econômica e estável, documentada. O vídeo nunca carrega automaticamente na listagem.
- Regra de publicação de vídeo: configurável em SiteSettings (`requireVideoToPublish`, padrão **false** = vídeo opcional para publicar).
