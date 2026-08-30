# Brand Brief Técnico — Rogério Barcelos
Registro técnico de marca para a evolução da plataforma imobiliária. Documento de referência para todas as futuras telas, componentes, textos e integrações. Nenhuma tela foi construída neste registro.

## 1. Identidade
- Marca: Rogério Barcelos (com B de bola — grafia obrigatória em todos os textos, metadados e alt texts).
- Cargo: Corretor de Imóveis.
- CRECI: 13.601 (exibir junto ao nome em rodapé, assinaturas e páginas de contato, conforme exigência do Conselho).
- Cidade: Campo Grande, Mato Grosso do Sul, Brasil.
- Telefone / WhatsApp: +55 67 98213-2978 (formato de link: https://wa.me/5567982132978).
- Idioma: pt-BR.

## 2. Paleta oficial (ATUALIZADA 2026-07 — nova logomarca)
A nova logomarca é a fonte principal da identidade. Cores observadas nos assets oficiais (validação final dos códigos exatos será feita pelo proprietário da marca):
| Token | Cor | Hex | Uso |
|---|---|---|---|
| navy | Azul-marinho | #081422 | Fundos principais, header, hero, footer (casa com o fundo da logo) |
| blue | Azul secundário | #0D304D | Fundos secundários, cards escuros |
| accent | Laranja da marca | #FF8E00 | CTAs e detalhes (nunca como fundo dominante) |
| accentsoft | Laranja claro | #FFB36B | Hover de CTAs, detalhes suaves sobre fundo escuro |
| white | Branco | #FFFFFF | Texto sobre navy, fundos claros |
| gray-light | Cinza claro | #F4F5F6 | Fundos de seções alternadas |

A identidade dourada anterior (#C9A44C / #E5C875) foi DESCONTINUADA: não usar dourado antigo em botões, linhas, títulos ou ornamentos.

Tokens centralizados em: frontend/tailwind.config.js (colors) e frontend/src/index.css (variáveis --brand-*).

## 3. Direção visual
- Estilo: luxo contemporâneo, editorial premium, moderno, confiável, consultivo e acessível.
- Tipografia: títulos com serifada elegante contemporânea; interface e corpo de texto com sans-serif limpa. Carregar via Google Fonts somente quando as telas forem construídas (font-display: swap, preconnect).
- Composição: priorizar imagens grandes (full-bleed em hero e cards de imóveis), espaço negativo generoso, detalhes dourados discretos (linhas finas, sublinhados, ícones), microinterações leves (hover, fade, translate suaves) e sensação cinematográfica.
- Mobile first, acessibilidade (contraste AA, foco visível, aria labels), performance, lazy loading de imagens e estados de carregamento/vazio/erro em todas as listas futuras.

## 4. Regras invioláveis
1. Não redesenhar nem substituir o monograma RB; enquanto o asset oficial não existir, usar placeholder identificado (ex.: selo tipográfico "RB" em dourado sobre navy, marcado como placeholder).
2. Não inventar conteúdo: proibido criar telefone, WhatsApp, e-mail, Instagram, endereço, biografia, depoimentos, métricas ou dados de imóveis. Conteúdo ausente -> placeholder identificado ou campo configurável no painel administrativo futuro.
3. Não usar preto e laranja como identidade principal.
4. Não gerar nova logo nem rosto/retrato artificial do corretor.
5. Não exagerar em animações; não transformar rolagem em slideshow nem bloquear o scroll nativo.
6. Preservar performance: lazy loading, imagens otimizadas, animações com transform/opacity apenas.
7. Não criar ícones genéricos de casa, chave, telhado ou prédio para substituir o monograma RB.
8. Não criar dados fictícios persistentes no banco.

## 5. Dados de contato canônicos (fonte única)
Quando implementado, centralizar em configuração (ex.: coleção settings ou constante de marca) — nunca duplicar hardcoded:
- brand.name: "Rogério Barcelos"
- brand.role: "Corretor de Imóveis"
- brand.creci: "13.601"
- brand.city: "Campo Grande"
- brand.state: "Mato Grosso do Sul"
- brand.whatsapp: "5567982132978"
- brand.whatsapp_display: "(67) 98213-2978"
- brand.whatsapp_url: "https://wa.me/5567982132978"

## 6. Assets
Identidade ATUALIZADA (2026-07) — nova logomarca oficial com FUNDO TRANSPARENTE:
- Logo horizontal (PRINCIPAL — header desktop/mobile em destaque h-14/h-16, footer, área admin): /app/frontend/public/assets/logo-horizontal.png
- Logo 1:1 (reforço editorial no Hero, junto à foto do topo): /app/frontend/public/assets/logo-quadrada.png
- Ícone da marca redondo (espaços pequenos — favicon): /app/frontend/public/assets/icone-rb.png
- Foto oficial do topo (EXCLUSIVA do Hero): /app/frontend/public/assets/hero-rogerio.jpg
- Foto anterior (EXCLUSIVA da seção Sobre Rogério): /app/frontend/public/assets/rogerio-barcelos.jpg

Regras: não redesenhar, recolorir, deformar ou recortar partes da marca; não misturar nem trocar as duas fotos; a logo 1:1 não substitui a horizontal no header; o ícone só em espaços pequenos.

Ainda pendentes (não gerar, apenas aguardar):
- Fotos de imóveis e de Campo Grande-MS com direito de uso.
- Imagem Open Graph.
- E-mail profissional, Instagram e endereço (se houver).

## 7. Aplicação futura prevista (fora do escopo deste registro)
Landing page pública (hero editorial, destaques de imóveis, sobre o corretor, contato/WhatsApp) e área administrativa (gestão de imóveis, leads e conteúdo de marca). Toda tela futura deve respeitar as seções 2, 3 e 4 deste brief.
