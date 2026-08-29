# Brand Brief Técnico — Rogério Barcelos
Registro técnico de marca para a evolução da plataforma imobiliária. Documento de referência para todas as futuras telas, componentes, textos e integrações. Nenhuma tela foi construída neste registro.

## 1. Identidade
- Marca: Rogério Barcelos (com B de bola — grafia obrigatória em todos os textos, metadados e alt texts).
- Cargo: Corretor de Imóveis.
- CRECI: 13.601 (exibir junto ao nome em rodapé, assinaturas e páginas de contato, conforme exigência do Conselho).
- Cidade: Campo Grande, Mato Grosso do Sul, Brasil.
- Telefone / WhatsApp: +55 67 98213-2978 (formato de link: https://wa.me/5567982132978).
- Idioma: pt-BR.

## 2. Paleta oficial
| Token sugerido | Cor | Hex | Uso |
|---|---|---|---|
| navy | Azul-marinho | #071A2D | Fundos principais, header, hero, footer |
| blue | Azul secundário | #0D304D | Fundos secundários, cards escuros, gradientes discretos com navy |
| gold | Dourado | #C9A44C | CTAs, detalhes, ícones de destaque, linhas/divisores discretos |
| champagne | Dourado claro | #E5C875 | Hover de CTAs, destaques suaves sobre fundo escuro |
| white | Branco | #FFFFFF | Texto sobre navy, fundos claros |
| gray-light | Cinza claro | #F4F5F6 | Fundos de seções alternadas, superfícies neutras |

Conversão HSL para tokens Tailwind (index.css / tailwind.config.js) quando o tema for aplicado:
- navy #071A2D -> hsl(210 73% 10%)
- blue #0D304D -> hsl(206 71% 18%)
- gold #C9A44C -> hsl(40 53% 54%)
- champagne #E5C875 -> hsl(44 66% 65%)
- white #FFFFFF -> hsl(0 0% 100%)
- gray-light #F4F5F6 -> hsl(210 8% 96%)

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
Recebidos do cliente (2026-07):
- Logomarca oficial RB — versão dourada (PRINCIPAL): /app/frontend/public/assets/logo-gold.png (900px, otimizada)
- Logomarca oficial RB — versão branca (SECUNDÁRIA): /app/frontend/public/assets/logo-white.png (900px, otimizada)
- Favicon derivado do monograma oficial sobre navy: /app/frontend/public/assets/favicon-rb.png
- Retrato oficial do corretor: /app/frontend/public/assets/rogerio-barcelos.jpg (900x1200, 3:4, otimizada)

Ainda pendentes (não gerar, apenas aguardar):
- Fotos de imóveis e de Campo Grande-MS com direito de uso.
- Imagem Open Graph.
- E-mail profissional, Instagram e endereço (se houver).

## 7. Aplicação futura prevista (fora do escopo deste registro)
Landing page pública (hero editorial, destaques de imóveis, sobre o corretor, contato/WhatsApp) e área administrativa (gestão de imóveis, leads e conteúdo de marca). Toda tela futura deve respeitar as seções 2, 3 e 4 deste brief.
