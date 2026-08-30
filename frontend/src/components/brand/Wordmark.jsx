const SIZES = { sm: "h-14 sm:h-16", md: "h-16 sm:h-20", lg: "h-24 sm:h-28" };

// Logomarca oficial horizontal RB (versão principal da marca, fundo transparente).
// Complementos oficiais: logo-quadrada.png (1:1, hero) e icone-rb.png (espaços pequenos).
// Não redesenhar, recolorir ou deformar os assets oficiais.
export const Wordmark = ({ size = "sm", loading = "eager", className = "" }) => (
  <img
    src="/assets/logo-horizontal.png"
    alt="Rogério Barcelos — Corretor de Imóveis, CRECI 13.601"
    data-testid="brand-wordmark"
    width="1100"
    height="404"
    loading={loading}
    decoding="async"
    className={`${SIZES[size]} w-auto ${className}`}
  />
);
