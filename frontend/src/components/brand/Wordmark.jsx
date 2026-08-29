import { BRAND } from "../../constants/brand";

// [LOGO RB — AGUARDANDO ASSET OFICIAL]
// Quando o monograma oficial for enviado, substituir este wordmark por <img>.
// Não redesenhar nem criar logo alternativa.
export const Wordmark = ({ tone = "light", showRole = false }) => {
  const nameColor = tone === "light" ? "text-white" : "text-navy";
  const subColor = tone === "light" ? "text-champagne/80" : "text-deepblue/70";
  return (
    <span
      data-testid="brand-wordmark"
      data-asset-pending="logo-rb-oficial"
      className="inline-flex flex-col leading-none"
    >
      <span className={`font-serif text-xl tracking-wide ${nameColor}`}>
        Rogério <span className="text-gold">Barcelos</span>
      </span>
      {showRole && (
        <span
          className={`mt-1 text-[10px] font-medium uppercase tracking-[0.22em] ${subColor}`}
        >
          {BRAND.role} · CRECI {BRAND.creci}
        </span>
      )}
    </span>
  );
};
