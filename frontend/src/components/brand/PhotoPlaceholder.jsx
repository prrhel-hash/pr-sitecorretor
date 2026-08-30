const isDev = process.env.NODE_ENV === "development";

// [FOTO OFICIAL — AGUARDANDO ASSET] placeholder neutro, sem rosto gerado.
// O rótulo só aparece em desenvolvimento; em produção exibe bloco visual neutro.
export const PhotoPlaceholder = ({ className = "" }) => (
  <div
    data-testid="about-photo-placeholder"
    data-asset-pending="foto-corretor-oficial"
    role="img"
    aria-label="Retrato oficial de Rogério Barcelos — aguardando asset"
    className={`relative flex aspect-[3/4] items-center justify-center overflow-hidden bg-deepblue ${className}`}
  >
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(201,164,76,0.14),transparent_60%)]" />
    <div className="absolute inset-4 border border-accentsoft/15" />
    {isDev && (
      <span className="relative px-6 text-center text-[10px] font-semibold uppercase tracking-[0.25em] text-accentsoft/60">
        [Foto oficial — aguardando asset]
      </span>
    )}
  </div>
);
