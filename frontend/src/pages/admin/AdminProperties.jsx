import { useEffect, useState } from "react";
import { api } from "../../admin/api";

const STATUS_LABELS = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
  alugado: "Alugado",
  oculto: "Oculto",
};

export default function AdminProperties() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/properties")
      .then((res) => setItems(res.data))
      .catch(() => setError("Não foi possível carregar os imóveis."));
  }, []);

  return (
    <div data-testid="admin-properties">
      <h1 className="font-serif text-2xl text-navy sm:text-3xl">Imóveis</h1>
      <p className="mt-2 text-sm text-navy/55">
        Base de dados pronta. O cadastro completo (formulário e upload de fotos) será a próxima etapa.
      </p>
      {error && <p role="alert" data-testid="properties-error" className="mt-6 text-sm text-red-700">{error}</p>}
      {!items && !error && <p className="mt-6 text-sm text-navy/50" data-testid="properties-loading">Carregando...</p>}
      {items && items.length === 0 && (
        <div className="mt-8 border border-dashed border-deepblue/25 bg-white p-10 text-center" data-testid="properties-empty-state">
          <p className="font-serif text-lg text-navy">Nenhum imóvel cadastrado.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-navy/55">
            Quando o cadastro for liberado, os imóveis reais aparecerão aqui com status, publicação e mídias.
          </p>
        </div>
      )}
      {items && items.length > 0 && (
        <div className="mt-8 overflow-x-auto border border-navy/10 bg-white" data-testid="properties-table">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/10 text-xs uppercase tracking-[0.16em] text-navy/50">
                <th className="px-5 py-4 font-semibold">Título</th>
                <th className="px-5 py-4 font-semibold">Cidade</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 font-semibold">Publicado</th>
                <th className="px-5 py-4 font-semibold">Mídias</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-navy/5 last:border-0" data-testid={`property-row-${item.slug}`}>
                  <td className="px-5 py-4 font-medium text-navy">{item.title}</td>
                  <td className="px-5 py-4 text-navy/65">{item.city || "—"}</td>
                  <td className="px-5 py-4 text-navy/65">{STATUS_LABELS[item.status] || item.status}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold uppercase tracking-wider ${item.published ? "bg-accent/15 text-deepblue" : "bg-navy/5 text-navy/50"}`}>
                      {item.published ? "Sim" : "Não"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-navy/65">{item.mediaCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
