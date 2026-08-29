const SIZES = { sm: "h-12", md: "h-16", lg: "h-28" };

// Logomarca oficial RB. Dourada = principal; branca = secundária (área admin).
// Não redesenhar nem substituir — usar somente os arquivos oficiais em /assets.
export const Wordmark = ({
  variant = "gold",
  size = "sm",
  loading = "eager",
  className = "",
}) => (
  <img
    src={`/assets/logo-${variant}.png`}
    alt="Rogério Barcelos — Corretor de Imóveis, CRECI 13.601"
    data-testid="brand-wordmark"
    loading={loading}
    decoding="async"
    className={`${SIZES[size]} w-auto ${className}`}
  />
);
