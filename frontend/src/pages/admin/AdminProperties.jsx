import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, Star } from "lucide-react";
import { api, formatApiErrorDetail } from "../../admin/api";

const ORIGIN = process.env.REACT_APP_BACKEND_URL;
const STATUS_LABELS = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
  alugado: "Alugado",
  oculto: "Oculto",
};
const PURPOSE_LABELS = { buy: "Comprar", rent: "Alugar", invest: "Investir" };

export default function AdminProperties() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [purpose, setPurpose] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const params = {};
      if (q) params.q = q;
      if (status) params.status = status;
      if (purpose) params.purpose = purpose;
      const { data } = await api.get("/admin/properties", { params });
      setItems(data);
    } catch {
      setError("Não foi possível carregar os imóveis.");
    }
  }, [q, status, purpose]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const update = async (id, payload) => {
    setError("");
    try {
      await api.put(`/admin/properties/${id}`, payload);
      await load();
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    }
  };

  const remove = async (id) => {
    setError("");
    try {
      await api.delete(`/admin/properties/${id}`, { params: { confirm: true } });
      setConfirmId(null);
      await load();
    } catch {
      setError("Não foi possível excluir o imóvel.");
    }
  };

  const inputCls = "border border-navy/15 bg-white px-4 py-2.5 text-sm text-navy outline-none transition-colors duration-300 focus:border-accent";

  return (
    <div data-testid="admin-properties">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl text-navy sm:text-3xl">Imóveis</h1>
          <p className="mt-2 text-sm text-navy/55">Cadastro, mídia e publicação dos anúncios.</p>
        </div>
        <Link
          to="/admin/imoveis/novo"
          data-testid="properties-new-button"
          className="inline-flex items-center gap-2 bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-navy transition-colors duration-300 hover:bg-accentsoft"
        >
          <Plus size={15} strokeWidth={2} aria-hidden="true" /> Novo imóvel
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          data-testid="properties-search-input"
          placeholder="Buscar por título, cidade, bairro ou código..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className={`${inputCls} flex-1`}
        />
        <select data-testid="properties-filter-status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls} aria-label="Filtrar por status">
          <option value="">Todos os status</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select data-testid="properties-filter-purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} className={inputCls} aria-label="Filtrar por finalidade">
          <option value="">Todas as finalidades</option>
          {Object.entries(PURPOSE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {error && <p role="alert" data-testid="properties-error" className="mt-6 border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-navy">{error}</p>}
      {!items && !error && <p className="mt-6 text-sm text-navy/50" data-testid="properties-loading">Carregando...</p>}

      {items && items.length === 0 && (
        <div className="mt-8 border border-dashed border-deepblue/25 bg-white p-10 text-center" data-testid="properties-empty-state">
          <p className="font-serif text-lg text-navy">Nenhum imóvel encontrado.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-navy/55">
            Cadastre o primeiro anúncio pelo botão <strong>Novo imóvel</strong> ou ajuste a busca e os filtros.
          </p>
        </div>
      )}

      {items && items.length > 0 && (
        <div className="mt-8 overflow-x-auto border border-navy/10 bg-white" data-testid="properties-table">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-xs uppercase tracking-[0.16em] text-navy/50">
                <th className="px-4 py-4 font-semibold">Imóvel</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-4 py-4 font-semibold">Publicação</th>
                <th className="px-4 py-4 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-navy/5 align-middle last:border-0" data-testid={`property-row-${item.slug}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.coverUrl ? (
                        <img src={`${ORIGIN}${item.coverUrl}`} alt="" className="h-12 w-16 bg-deepblue object-cover" loading="lazy" />
                      ) : (
                        <div className="flex h-12 w-16 items-center justify-center bg-mist text-[9px] uppercase tracking-wider text-navy/40">Sem foto</div>
                      )}
                      <div>
                        <p className="font-medium text-navy">{item.title}</p>
                        <p className="text-xs text-navy/50">
                          {[item.internalCode, item.neighborhood || item.city, PURPOSE_LABELS[item.purpose]].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      data-testid={`status-select-${item.id}`}
                      value={item.status}
                      onChange={(e) => update(item.id, { status: e.target.value })}
                      className="border border-navy/15 px-2 py-1.5 text-xs text-navy outline-none focus:border-accent"
                      aria-label={`Status de ${item.title}`}
                    >
                      {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider ${item.published ? "bg-accent/15 text-deepblue" : "bg-navy/5 text-navy/50"}`} data-testid={`published-badge-${item.id}`}>
                        {item.published ? "Publicado" : "Rascunho"}
                      </span>
                      <button
                        type="button"
                        data-testid={`feature-toggle-${item.id}`}
                        onClick={() => update(item.id, { featured: !item.featured })}
                        aria-pressed={item.featured}
                        title={item.featured ? "Remover destaque" : "Destacar"}
                        className={`p-1.5 transition-colors duration-300 ${item.featured ? "text-accent" : "text-navy/30 hover:text-accent"}`}
                      >
                        <Star size={16} strokeWidth={1.75} fill={item.featured ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                      <Link to={`/admin/imoveis/${item.id}/editar`} data-testid={`edit-${item.id}`} className="inline-flex items-center gap-1 text-deepblue hover:text-accent">
                        <Pencil size={13} aria-hidden="true" /> Editar
                      </Link>
                      <button type="button" data-testid={`publish-toggle-${item.id}`} onClick={() => update(item.id, { published: !item.published })} className="text-deepblue hover:text-accent">
                        {item.published ? "Despublicar" : "Publicar"}
                      </button>
                      {confirmId === item.id ? (
                        <>
                          <button type="button" data-testid={`delete-confirm-${item.id}`} onClick={() => remove(item.id)} className="bg-red-700 px-2 py-1 text-white hover:bg-red-800">
                            Confirmar exclusão
                          </button>
                          <button type="button" onClick={() => setConfirmId(null)} className="text-navy/50 hover:text-navy">Cancelar</button>
                        </>
                      ) : (
                        <button type="button" data-testid={`delete-${item.id}`} onClick={() => setConfirmId(item.id)} className="text-red-700 hover:text-red-800">
                          Excluir
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
