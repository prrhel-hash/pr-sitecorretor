import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../admin/api";

const STATUS_LABELS = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
  alugado: "Alugado",
  oculto: "Oculto",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((res) => setStats(res.data))
      .catch(() => setError("Não foi possível carregar as contagens."));
  }, []);

  const cards = stats
    ? [
        { label: "Imóveis cadastrados", value: stats.propertiesTotal, testId: "stat-total" },
        { label: "Publicados", value: stats.propertiesPublished, testId: "stat-published" },
        { label: "Em destaque", value: stats.propertiesFeatured, testId: "stat-featured" },
        { label: "Mídias", value: stats.mediaTotal, testId: "stat-media" },
      ]
    : [];

  return (
    <div data-testid="admin-dashboard">
      <h1 className="font-serif text-2xl text-navy sm:text-3xl">Dashboard</h1>
      <p className="mt-2 text-sm text-navy/55">Visão geral da plataforma.</p>
      {error && <p role="alert" data-testid="dashboard-error" className="mt-6 text-sm text-red-700">{error}</p>}
      {!stats && !error && <p className="mt-6 text-sm text-navy/50" data-testid="dashboard-loading">Carregando...</p>}
      {stats && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {cards.map((card) => (
              <div key={card.testId} data-testid={card.testId} className="border border-navy/10 bg-white p-6">
                <p className="font-serif text-3xl text-navy">{card.value}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-navy/50">{card.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 border border-navy/10 bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Por status</h2>
            <ul className="mt-4 space-y-2">
              {Object.entries(stats.propertiesByStatus).map(([status, count]) => (
                <li key={status} className="flex items-center justify-between border-b border-navy/5 pb-2 text-sm last:border-0" data-testid={`stat-status-${status}`}>
                  <span className="text-navy/70">{STATUS_LABELS[status]}</span>
                  <span className="font-serif text-lg text-navy">{count}</span>
                </li>
              ))}
            </ul>
          </div>
          {stats.propertiesTotal === 0 && (
            <div className="mt-8 border border-dashed border-deepblue/25 bg-white p-8 text-center" data-testid="dashboard-empty-state">
              <p className="font-serif text-lg text-navy">Nenhum imóvel cadastrado ainda.</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-navy/55">
                O cadastro completo de imóveis será a próxima etapa. Enquanto isso, revise as{" "}
                <Link to="/admin/configuracoes" className="text-deepblue underline underline-offset-4 hover:text-accent">configurações do site</Link>.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
