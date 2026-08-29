# Auditoria somente leitura — Plataforma Rogério Barcelos
Data: 2026-07. Escopo: levantamento do estado atual. Nenhum arquivo de código foi alterado.

## 1. Stack utilizada
- Backend: Python 3 + FastAPI 0.110.1, Uvicorn, Motor (MongoDB async), Pydantic 2, python-dotenv. Gerenciado por supervisor na porta 8001.
- Frontend: React 19 (CRA + craco), react-router-dom 7, Tailwind CSS 3.4, shadcn/ui (Radix), axios, framer-motion, lucide-react, sonner. Porta 3000.
- Banco: MongoDB local (MONGO_URL), banco test_database (DB_NAME).
- Roteamento de infra: prefixo /api direciona ao backend; demais rotas ao frontend.

## 2. Estrutura de pastas
- /app/backend: server.py (único arquivo de código), requirements.txt, .env, pytest.ini.
- /app/frontend: src/{App.js, App.css, index.js, index.css, components/ui/*, hooks/use-toast.js, lib/utils.js, constants/testIds/*}, public/index.html, tailwind.config.js, craco.config.js, postcss.config.js, package.json.
- /app/memory, /app/tests, /app/test_reports, /app/scripts (pastas de suporte).

## 3. Rotas existentes
Backend (todas com prefixo /api):
- GET /api/ -> {"message": "Hello World"}
- POST /api/status -> cria registro de status (template)
- GET /api/status -> lista registros de status (template)
Frontend:
- GET / -> página "Home" de template (logo Emergent + chamada ao /api/)
Não existem rotas públicas de imóveis nem rotas administrativas. Não há área /admin.

## 4. Componentes principais
- App.js com componente Home embutido (única tela).
- Biblioteca shadcn/ui completa em src/components/ui (botão, card, dialog, form, tabela, etc.) — disponível, ainda não utilizada por telas reais.
- Sem componentes de domínio (imóvel, corretor, contato, painel).

## 5. Tabelas, entidades e migrações
- Coleção única no código: status_checks (id uuid, client_name, timestamp) — apenas do template.
- Banco em produção local: vazio, nenhuma coleção com dados (status_checks = 0 documentos).
- Não há migrações, seeds ou modelos de domínio (imóveis, leads, usuários, configurações de marca).

## 6. Autenticação atual
- Nenhuma. Não há login, sessão, JWT em uso, usuários seed ou middleware de auth.
- Dependências de auth já instaladas (bcrypt, passlib, pyjwt, python-jose) mas sem uso.

## 7. Armazenamento de imagens e arquivos
- Nenhum. Não há upload, pasta de assets de marca ou integração com object storage.
- /app/frontend/public contém apenas index.html.

## 8. Variáveis de ambiente
backend/.env: MONGO_URL, DB_NAME, CORS_ORIGINS.
frontend/.env: REACT_APP_BACKEND_URL, WDS_SOCKET_PORT, ENABLE_HEALTH_CHECK.
Não há variáveis de marca, contato, WhatsApp, storage ou integrações externas.

## 9. Integrações configuradas
- Nenhuma integração ativa. emergentintegrations está em requirements.txt (disponível para LLMs/storage), sem uso no código.
- Sem WhatsApp, e-mail, CRM, mapas, portais imobiliários ou analytics configurados.

## 10. Problemas, erros ou funcionalidades incompletas
- A aplicação é o template inicial: não existe ainda a plataforma imobiliária de Rogério Barcelos.
- Página inicial exibe marca/link da Emergent (placeholder a substituir futuramente).
- Nenhum asset oficial (monograma RB, foto do corretor, imagens de imóveis) presente.
- index.css usa fontes de sistema genéricas; paleta de marca não está no tema.
- Testes: diretório /app/tests praticamente vazio; sem testes de domínio.

## 11. O que deve ser preservado
- Convenção de prefixo /api e uso de MONGO_URL/DB_NAME/REACT_APP_BACKEND_URL via env.
- Conjunto shadcn/ui + Tailwind + tokens CSS em index.css (base para o tema de marca).
- Estrutura supervisor/ports (8001 backend, 3000 frontend).
- requirements.txt e package.json: apenas adicionar, nunca reescrever.

## 12. Riscos de alterar o projeto atual
- Baixo risco estrutural (projeto jovem, sem dados persistentes), porém:
  - Alterar portas, prefixo /api ou chaves de .env quebra o roteamento do Kubernetes.
  - Reescrever requirements.txt/package.json (em vez de adicionar) quebra o ambiente.
  - Usar npm em vez de yarn corrompe o lockfile.
  - Criar dados fictícios persistentes no banco contaminaria o lançamento da marca.
  - Substituir o template sem Brand Brief poderia fixar identidade visual errada (preto/laranja) — mitigado pelo registro do BRAND_BRIEF.md.

## Assets oficiais faltantes (a fornecer pelo cliente)
- Monograma RB oficial (SVG/PNG, versões clara e escura).
- Foto profissional do corretor Rogério Barcelos.
- Imagens de imóveis/cidade (Campo Grande-MS) autorizadas para uso.
- E-mail profissional, Instagram e endereço (não informados — não inventar).
- Logotipo em favicon/OG image.
