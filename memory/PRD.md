# PRD — Plataforma Imobiliária Rogério Barcelos

## Problem statement original
Landing page / evolução da plataforma imobiliária de Rogério Barcelos (Corretor de Imóveis, CRECI 13.601, Campo Grande-MS, WhatsApp 67982132978). Primeiro passo: auditoria somente leitura + registro de Brand Brief técnico, sem novas telas ou funcionalidades. Regras de marca: paleta azul-marinho #071A2D, azul #0D304D, dourado #C9A44C, champagne #E5C875, branco #FFFFFF, cinza #F4F5F6; luxo contemporâneo/editorial premium; não redesenhar o monograma RB; não inventar conteúdo; não usar preto/laranja; scroll normal; mobile first.

## Arquitetura
- Frontend: React 19 + Tailwind + shadcn/ui (porta 3000)
- Backend: FastAPI + Motor/MongoDB (porta 8001, prefixo /api)
- Banco: MongoDB (MONGO_URL/DB_NAME via env)
- Docs de marca/auditoria: /app/memory/BRAND_BRIEF.md, /app/memory/AUDIT.md

## Personas
- Visitante/interessado em imóveis em Campo Grande-MS (compra/venda)
- Rogério Barcelos (corretor, futuro admin do painel)

## Requisitos centrais (estáticos)
- Identidade visual conforme Brand Brief (paleta, tipografia serifada+sans, dourado discreto)
- Nome correto: Rogério Barcelos (B de bola); CRECI 13.601
- Contato real: WhatsApp (67) 98213-2978
- Nenhum conteúdo inventado; placeholders identificados
- Mobile first, acessibilidade, performance, lazy loading, estados de loading/vazio/erro

## Implementado
- 2026-07: Auditoria somente leitura registrada em /app/memory/AUDIT.md (stack, rotas, componentes, banco, auth, storage, envs, integrações, riscos, assets faltantes)
- 2026-07: Brand Brief técnico registrado em /app/memory/BRAND_BRIEF.md (identidade, paleta com tokens HSL, direção visual, regras invioláveis, dados de contato canônicos, assets pendentes)
- Nenhuma tela, rota, modelo ou dado novo criado. Nenhuma dependência instalada.
- 2026-07: Landing page premium pública na rota `/` (hero editorial navy, posicionamento, categorias Comprar/Alugar/Investir, sobre com placeholders identificados, captação, CTA final, footer com CRECI e WhatsApp). Tema de marca aplicado (cores + Fraunces/Manrope). Rotas provisórias /imoveis, /encontrar-imovel, /agendar identificadas como próxima etapa. Componentes reutilizáveis em components/brand, components/layout, components/home. Sem novas dependências, sem banco, sem auth.
- 2026-07: Fundação de dados e administração. Auth JWT (e-mail/senha) com cookies httpOnly, brute-force lockout, admin seedado via ADMIN_EMAIL/ADMIN_PASSWORD (env, fora do código). Coleções: users, properties, property_media, site_settings, login_attempts. Entidades Property/PropertyMedia/SiteSettings com regras no servidor: slug normalizado e único, validação de publicação (título, slug, finalidade, tipo, cidade, descrição, preço ou priceOnRequest, mídia principal), status oculto nunca público, delete exige confirm=true, mídia HTTPS/imagem/10MB vinculada ao próprio imóvel. Painel /admin protegido: login, dashboard com contagens reais, lista de imóveis (estado vazio), configurações editáveis, logout. Endpoints públicos /api/properties e /api/settings/public prontos. Estratégia de storage documentada em /app/memory/STORAGE_STRATEGY.md (object storage Emergent no próximo módulo; sem upload agora). Sem novas dependências.
- 2026-07: Nova identidade visual integrada: logo horizontal oficial (principal) no header/footer/admin, logo 1:1 no Hero ao lado da nova foto oficial do topo, ícone oficial como favicon. Paleta atualizada: navy #081422, laranja #FF8E00 (CTAs/detalhes) e #FFB36B substituem a identidade dourada (tokens centralizados em tailwind.config.js e index.css). Foto anterior mantida exclusivamente na seção Sobre. Conflito do token `accent` com o tema shadcn resolvido (DEFAULT: #FF8E00).
- 2026-07: Correções de UX: logo 1:1 do Hero realinhada no esquadro (selo navy rente ao canto do filete), scroll sempre ao topo ao recarregar/navegar (ScrollToTop + scrollRestoration manual), link "Área do corretor" no rodapé para acesso ao /admin.
- 2026-07: Catálogo público /imoveis e detalhe /imoveis/[slug]. Endpoint público com filtros combináveis no servidor (q, purpose, type, city, neighborhood, minPrice/maxPrice — mantém sob consulta visível, bedrooms/suites/parkingSpaces, minArea/maxArea), ordenação (recent/price_asc/price_desc) e paginação. Regra pública: published=true + status != oculto + ≥1 mídia ativa. Frontend: cards com dados reais e selos (Destaque/Reservado/Vendido/Alugado), filtros refletidos na URL com chips ativos e limpar, drawer mobile de filtros, skeleton/vazio/erro/retry, carregar mais. Detalhe: galeria acessível com miniaturas, vídeo externo sob demanda (embed YouTube/Vimeo só após clique), CTA WhatsApp com título do imóvel via SiteSettings, modal "Tenho interesse" (próxima etapa), placeholder de mapa, SEO por imóvel (title/description/OG/canonical), 404 para slug inválido. exactAddress nunca exposto. lista com busca (título/cidade/bairro/código) e filtros de status/finalidade, ações de publicar/destacar/status/excluir com confirmação, formulário em seções (identificação, preço BRL, localização com endereço exato privado, características, conteúdo, vídeo por URL externa), upload de fotos no object storage Emergent (10MB, jpg/png/webp, validação Pillow), ordenação/foto principal/texto alternativo, pré-visualização do anúncio, checklist de publicação. Regra de vídeo configurável (requireVideoToPublish, padrão false). Novos endpoints: upload/order/main/update de mídia, GET /api/media/{path} público, filtros em GET /admin/properties.

## Backlog priorizado
### P0
- Landing page pública: hero editorial, sobre o corretor, contato/WhatsApp, footer com CRECI
- Aplicar tema de marca (tokens de cor no Tailwind/index.css, fontes Google)
- Receber e integrar assets oficiais (monograma RB, foto do corretor)
### P1
- Vitrine de imóveis (lista + detalhe) com dados reais fornecidos pelo cliente
- Captação de leads (formulário -> WhatsApp/e-mail)
### P2
- Área administrativa com auth (gestão de imóveis, leads, conteúdo de marca)
- Object storage para imagens de imóveis
- SEO/OG tags, analytics

## Próximas tarefas
1. Monograma RB e foto oficial do corretor recebidos e integrados; cliente ainda envia fotos de imóveis
2. Construir landing page conforme BRAND_BRIEF.md
3. Aplicar tokens de marca no tema Tailwind
