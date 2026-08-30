import { X } from "lucide-react";
import { PURPOSE_LABELS, TYPE_LABELS } from "../../constants/catalog";

export const FILTER_KEYS = [
  "q", "purpose", "type", "city", "neighborhood",
  "minPrice", "maxPrice", "bedrooms", "suites", "parkingSpaces", "minArea", "maxArea",
];

export const FILTER_LABELS = {
  q: "Busca",
  purpose: "Finalidade",
  type: "Tipo",
  city: "Cidade",
  neighborhood: "Bairro",
  minPrice: "Preço mín.",
  maxPrice: "Preço máx.",
  bedrooms: "Quartos",
  suites: "Suítes",
  parkingSpaces: "Vagas",
  minArea: "Área mín.",
  maxArea: "Área máx.",
};

const inputCls = "mt-2 w-full border border-navy/15 bg-white px-4 py-2.5 text-sm text-navy outline-none transition-colors duration-300 focus:border-accent";
const labelCls = "block text-xs font-semibold uppercase tracking-[0.14em] text-navy/60";
const NUM_PLUS = [["1", "1+"], ["2", "2+"], ["3", "3+"], ["4", "4+"]];

const FilterFields = ({ searchParams, onChange }) => (
  <>
    <div>
      <label htmlFor="flt-q" className={labelCls}>Buscar</label>
      <input id="flt-q" data-testid="filter-q" type="search" placeholder="Título, cidade, bairro..." value={searchParams.get("q") || ""} onChange={(e) => onChange("q", e.target.value)} className={inputCls} />
    </div>
    <div>
      <span className={labelCls} id="flt-purpose-label">Finalidade</span>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="flt-purpose-label">
        {Object.entries(PURPOSE_LABELS).map(([v, l]) => {
          const active = searchParams.get("purpose") === v;
          return (
            <button
              key={v}
              type="button"
              data-testid={`filter-purpose-${v}`}
              aria-pressed={active}
              onClick={() => onChange("purpose", active ? "" : v)}
              className={`border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${active ? "border-accent bg-accent text-navy" : "border-navy/20 text-navy/70 hover:border-accent hover:text-accent"}`}
            >
              {l}
            </button>
          );
        })}
      </div>
    </div>
    <div>
      <label htmlFor="flt-type" className={labelCls}>Tipo de imóvel</label>
      <select id="flt-type" data-testid="filter-type" value={searchParams.get("type") || ""} onChange={(e) => onChange("type", e.target.value)} className={inputCls}>
        <option value="">Todos</option>
        {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label htmlFor="flt-city" className={labelCls}>Cidade</label>
        <input id="flt-city" data-testid="filter-city" value={searchParams.get("city") || ""} onChange={(e) => onChange("city", e.target.value)} className={inputCls} />
      </div>
      <div>
        <label htmlFor="flt-neighborhood" className={labelCls}>Bairro</label>
        <input id="flt-neighborhood" data-testid="filter-neighborhood" value={searchParams.get("neighborhood") || ""} onChange={(e) => onChange("neighborhood", e.target.value)} className={inputCls} />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label htmlFor="flt-minprice" className={labelCls}>Preço mín. (R$)</label>
        <input id="flt-minprice" data-testid="filter-min-price" inputMode="numeric" value={searchParams.get("minPrice") || ""} onChange={(e) => onChange("minPrice", e.target.value.replace(/\D/g, ""))} className={inputCls} />
      </div>
      <div>
        <label htmlFor="flt-maxprice" className={labelCls}>Preço máx. (R$)</label>
        <input id="flt-maxprice" data-testid="filter-max-price" inputMode="numeric" value={searchParams.get("maxPrice") || ""} onChange={(e) => onChange("maxPrice", e.target.value.replace(/\D/g, ""))} className={inputCls} />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-3">
      {[["bedrooms", "Quartos"], ["suites", "Suítes"], ["parkingSpaces", "Vagas"]].map(([key, label]) => (
        <div key={key}>
          <label htmlFor={`flt-${key}`} className={labelCls}>{label}</label>
          <select id={`flt-${key}`} data-testid={`filter-${key}`} value={searchParams.get(key) || ""} onChange={(e) => onChange(key, e.target.value)} className={inputCls}>
            <option value="">—</option>
            {NUM_PLUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      ))}
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label htmlFor="flt-minarea" className={labelCls}>Área mín. (m²)</label>
        <input id="flt-minarea" data-testid="filter-min-area" inputMode="decimal" value={searchParams.get("minArea") || ""} onChange={(e) => onChange("minArea", e.target.value.replace(/[^\d]/g, ""))} className={inputCls} />
      </div>
      <div>
        <label htmlFor="flt-maxarea" className={labelCls}>Área máx. (m²)</label>
        <input id="flt-maxarea" data-testid="filter-max-area" inputMode="decimal" value={searchParams.get("maxArea") || ""} onChange={(e) => onChange("maxArea", e.target.value.replace(/[^\d]/g, ""))} className={inputCls} />
      </div>
    </div>
  </>
);

export const FilterPanel = ({ searchParams, onChange, onClear, activeCount, drawerOpen, onCloseDrawer }) => (
  <>
    <aside className="hidden lg:block" data-testid="filter-panel-desktop">
      <div className="sticky top-28 space-y-6 border border-navy/10 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Filtros</h2>
          {activeCount > 0 && (
            <button type="button" onClick={onClear} data-testid="clear-filters-button" className="text-xs font-semibold uppercase tracking-wider text-navy/50 hover:text-accent">
              Limpar ({activeCount})
            </button>
          )}
        </div>
        <FilterFields searchParams={searchParams} onChange={onChange} />
      </div>
    </aside>
    {drawerOpen && (
      <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros de imóveis" data-testid="filter-drawer">
        <div className="absolute inset-0 bg-navy/60" onClick={onCloseDrawer} aria-hidden="true" />
        <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-navy/10 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Filtros</h2>
            <button type="button" onClick={onCloseDrawer} data-testid="filter-drawer-close" aria-label="Fechar filtros" className="p-2 text-navy">
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
            <FilterFields searchParams={searchParams} onChange={onChange} />
          </div>
          <div className="flex gap-3 border-t border-navy/10 px-5 py-4">
            <button type="button" onClick={onClear} data-testid="clear-filters-drawer" className="flex-1 border border-navy/20 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy/70">
              Limpar
            </button>
            <button type="button" onClick={onCloseDrawer} data-testid="filter-drawer-apply" className="flex-1 bg-accent px-4 py-3 text-xs font-semibold uppercase tracking-wider text-navy">
              Ver resultados
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);
