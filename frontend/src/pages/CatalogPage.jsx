import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { PropertyCard } from "../components/catalog/PropertyCard";
import { FilterPanel, FILTER_KEYS, FILTER_LABELS } from "../components/catalog/FilterPanel";
import { usePageMeta } from "../hooks/usePageMeta";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  usePageMeta({
    title: "Imóveis — Rogério Barcelos | Corretor de Imóveis em Campo Grande-MS",
    description: "Imóveis para comprar, alugar ou investir em Campo Grande-MS com atendimento personalizado de Rogério Barcelos, CRECI 13.601.",
    canonical: `${window.location.origin}/imoveis`,
  });

  const paramsKey = searchParams.toString();
  const activeFilters = FILTER_KEYS.filter((k) => searchParams.get(k));

  const buildParams = (page) => {
    const params = { page, limit: 12, sort: searchParams.get("sort") || "recent" };
    FILTER_KEYS.forEach((k) => {
      const v = searchParams.get(k);
      if (v) params[k] = v;
    });
    return params;
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.get(`${API}/properties`, { params: buildParams(1) });
      setItems(data.items);
      setMeta(data);
    } catch {
      setError("Não foi possível carregar os imóveis.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = async () => {
    setLoadingMore(true);
    setError("");
    try {
      const next = (meta?.page || 1) + 1;
      const { data } = await axios.get(`${API}/properties`, { params: buildParams(next) });
      setItems((prev) => [...prev, ...data.items]);
      setMeta(data);
    } catch {
      setError("Não foi possível carregar mais imóveis.");
    } finally {
      setLoadingMore(false);
    }
  };

  const setFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    if (searchParams.get("sort")) next.set("sort", searchParams.get("sort"));
    setSearchParams(next);
  };

  return (
    <div data-testid="catalog-page">
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Imóveis</p>
          <h1 className="mt-4 max-w-2xl font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl" data-testid="catalog-title">
            Encontre o imóvel ideal para o seu próximo capítulo.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
            Seleção de imóveis com atendimento consultivo em Campo Grande-MS. Use os filtros para refinar a busca.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-4">
        <FilterPanel
          searchParams={searchParams}
          onChange={setFilter}
          onClear={clearFilters}
          activeCount={activeFilters.length}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
        />

        <div className="lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-navy/60" data-testid="results-count">
              {loading ? "Carregando..." : meta ? `${meta.total} imóve${meta.total === 1 ? "l" : "is"} encontrado${meta.total === 1 ? "" : "s"}` : ""}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                data-testid="open-filters-button"
                className="inline-flex items-center gap-2 border border-navy/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy lg:hidden"
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                Filtros{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
              </button>
              <label htmlFor="catalog-sort" className="sr-only">Ordenar</label>
              <select
                id="catalog-sort"
                data-testid="catalog-sort"
                value={searchParams.get("sort") || "recent"}
                onChange={(e) => setFilter("sort", e.target.value === "recent" ? "" : e.target.value)}
                className="border border-navy/15 bg-white px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy outline-none focus:border-accent"
              >
                <option value="recent">Mais recentes</option>
                <option value="price_asc">Menor preço</option>
                <option value="price_desc">Maior preço</option>
              </select>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2" data-testid="active-filters">
              {activeFilters.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key, "")}
                  data-testid={`active-filter-${key}`}
                  className="inline-flex items-center gap-1.5 border border-accent/50 bg-accent/10 px-3 py-1.5 text-xs font-medium text-navy transition-colors duration-300 hover:bg-accent/20"
                >
                  {FILTER_LABELS[key]}: {searchParams.get(key)}
                  <X size={12} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="mt-8 border border-accent/40 bg-accent/5 p-8 text-center" data-testid="catalog-error" role="alert">
              <p className="text-sm text-navy">{error}</p>
              <button
                type="button"
                onClick={load}
                data-testid="catalog-retry-button"
                className="mt-4 inline-flex items-center gap-2 bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-accentsoft"
              >
                <RotateCcw size={14} aria-hidden="true" /> Tentar novamente
              </button>
            </div>
          )}

          {loading && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="catalog-loading">
              {[0, 1, 2].map((i) => (
                <div key={i} className="animate-pulse border border-navy/10 bg-white">
                  <div className="aspect-[4/3] bg-mist" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-3/4 bg-mist" />
                    <div className="h-3 w-1/2 bg-mist" />
                    <div className="h-3 w-1/3 bg-mist" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="mt-8 border border-dashed border-deepblue/25 bg-white p-12 text-center" data-testid="catalog-empty">
              <p className="font-serif text-xl text-navy">Nenhum imóvel encontrado.</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-navy/55">
                {activeFilters.length > 0
                  ? "Nenhum anúncio corresponde aos filtros atuais. Ajuste ou limpe os filtros."
                  : "Os primeiros anúncios estão sendo preparados. Fale com Rogério para conhecer as oportunidades."}
              </p>
              {activeFilters.length > 0 && (
                <button type="button" onClick={clearFilters} data-testid="clear-filters-empty" className="mt-5 bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-accentsoft">
                  Limpar filtros
                </button>
              )}
            </div>
          )}

          {!loading && items.length > 0 && (
            <>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" data-testid="catalog-grid">
                {items.map((p) => <PropertyCard key={p.id} property={p} />)}
              </div>
              {meta && meta.page < meta.pages && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    data-testid="load-more-button"
                    className="border border-navy/20 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy transition-colors duration-300 hover:border-accent hover:text-accent disabled:opacity-60"
                  >
                    {loadingMore ? "Carregando..." : "Carregar mais imóveis"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
