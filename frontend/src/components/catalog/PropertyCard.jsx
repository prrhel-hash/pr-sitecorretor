import { Link } from "react-router-dom";
import { BedDouble, Bath, Car, Maximize, Star } from "lucide-react";
import { STATUS_BADGES } from "../../constants/catalog";
import { formatArea, formatBRL } from "../../lib/format";

const ORIGIN = process.env.REACT_APP_BACKEND_URL;

const Fact = ({ icon: Icon, value, label }) =>
  value ? (
    <span className="inline-flex items-center gap-1.5 text-xs text-navy/60" title={label}>
      <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
      {value}
      <span className="sr-only">{label}</span>
    </span>
  ) : null;

export const PropertyCard = ({ property }) => {
  const p = property;
  const location = [p.neighborhood, p.city].filter(Boolean).join(", ") || p.locationSummary;
  return (
    <Link
      to={`/imoveis/${p.slug}`}
      data-testid={`property-card-${p.slug}`}
      className="group flex flex-col border border-navy/10 bg-white transition-shadow duration-300 hover:shadow-[0_24px_48px_-24px_rgba(8,20,34,0.35)]"
    >
      <div className="relative overflow-hidden">
        {p.coverUrl ? (
          <img
            src={`${ORIGIN}${p.coverUrl}`}
            alt={`${p.title} — ${location}`}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full bg-deepblue object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center bg-deepblue text-xs uppercase tracking-widest text-white/40">
            Sem foto
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {STATUS_BADGES[p.status] && (
            <span className="bg-navy/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accentsoft" data-testid={`status-badge-${p.slug}`}>
              {STATUS_BADGES[p.status]}
            </span>
          )}
          {p.featured && (
            <span className="inline-flex items-center gap-1 bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy" data-testid={`featured-badge-${p.slug}`}>
              <Star size={11} fill="currentColor" aria-hidden="true" /> Destaque
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-lg leading-snug text-navy transition-colors duration-300 group-hover:text-deepblue">
          {p.title}
        </h3>
        <p className="mt-1 text-xs uppercase tracking-wider text-navy/50">{location}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Fact icon={BedDouble} value={p.bedrooms} label="Quartos" />
          <Fact icon={Bath} value={p.bathrooms} label="Banheiros" />
          <Fact icon={Car} value={p.parkingSpaces} label="Vagas" />
          <Fact icon={Maximize} value={formatArea(p.area)} label="Área" />
          {p.suites > 0 && <span className="text-xs text-navy/60">{p.suites} suíte{p.suites > 1 ? "s" : ""}</span>}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-navy/10 pt-4">
          <p className="text-sm font-bold text-deepblue" data-testid={`price-${p.slug}`}>
            {p.priceOnRequest ? "Preço sob consulta" : formatBRL(p.price) || "Preço sob consulta"}
          </p>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Ver detalhes
          </span>
        </div>
      </div>
    </Link>
  );
};
