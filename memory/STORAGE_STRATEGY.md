# Estratégia de Storage — Plataforma Rogério Barcelos

## Decisão
Uploads de mídia de imóveis usarão o **object storage da infraestrutura Emergent** (playbook disponível via integration_expert no próximo módulo). O filesystem local do container NÃO é persistente em produção e não será usado para armazenar arquivos.

## Nesta etapa (fundação)
- Nenhum upload implementado (nem imagem, nem vídeo).
- Nenhum serviço externo instalado.
- A coleção `property_media` já está preparada para URLs persistentes:
  - `url` validada como HTTPS obrigatório;
  - `type` restrito a `image` nesta versão (vídeo em etapa futura);
  - `sizeBytes` opcional com limite de 10 MB;
  - `order`, `altText` e `thumbnail` para galeria e SEO/acessibilidade;
  - mídia sempre vinculada ao `propertyId` do próprio imóvel.

## Próximo módulo (upload)
1. Obter playbook de object storage via integration_expert.
2. Endpoint admin `POST /api/admin/properties/{id}/media/upload` gerando URL persistente.
3. Excluir mídia remove também o objeto do storage.
4. Lazy loading e dimensões responsivas no catálogo público.
