const SIZES = { sm: "h-12 sm:h-14", md: "h-14", lg: "h-20 sm:h-24" };

// Logomarca oficial horizontal RB (versão principal da marca).
// Complementos oficiais: logo-quadrada.jpg (1:1, hero) e icone-rb.png (espaços pequenos).
// Não redesenhar, recolorir ou deformar os assets oficiais.
export const Wordmark = ({ size = "sm", loading = "eager", className = "" }) => (
  <img
    src="/assets/logo-horizontal.jpg"
    alt="Rogério Barcelos — Corretor de Imóveis, CRECI 13.601"
    data-testid="brand-wordmark"
    width="1100"
    height="431"
    loading={loading}
    decoding="async"
    className={`${SIZES[size]} w-auto ${className}`}
  />
);
