import { useEffect, useState } from "react";
import { api, formatApiErrorDetail } from "../../admin/api";

const FIELDS = [
  { key: "brandName", label: "Nome da marca" },
  { key: "role", label: "Cargo" },
  { key: "creci", label: "CRECI" },
  { key: "city", label: "Cidade" },
  { key: "state", label: "Estado" },
  { key: "whatsapp", label: "WhatsApp (somente dígitos, com DDI e DDD)", helper: "Número oficial confirmado: 5567982132978. Altere apenas com autorização." },
  { key: "email", label: "E-mail (opcional)" },
  { key: "instagram", label: "Instagram — URL (opcional)" },
  { key: "businessHours", label: "Horários de atendimento (opcional)" },
  { key: "timezone", label: "Timezone" },
  { key: "seoTitle", label: "Título SEO global" },
  { key: "seoDescription", label: "Descrição SEO global", textarea: true },
  { key: "videoMaxSizeMb", label: "Tamanho máximo de vídeo (MB)", helper: "Limite aplicado ao upload de vídeo dos imóveis. Padrão: 100 MB." },
  { key: "bio", label: "Biografia (opcional)", textarea: true },
];

export default function AdminSettings() {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/admin/settings")
      .then((res) => setForm(res.data))
      .catch(() => setStatus("Não foi possível carregar as configurações."));
  }, []);

  const onChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const payload = { ...form };
      delete payload.id;
      const { data } = await api.put("/admin/settings", payload);
      setForm(data);
      setStatus("Configurações salvas.");
    } catch (err) {
      setStatus(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div data-testid="admin-settings">
      <h1 className="font-serif text-2xl text-navy sm:text-3xl">Configurações</h1>
      <p className="mt-2 text-sm text-navy/55">Dados oficiais da marca exibidos no site.</p>
      {!form && <p className="mt-6 text-sm text-navy/50" data-testid="settings-loading">Carregando...</p>}
      {form && (
        <form onSubmit={onSubmit} className="mt-8 max-w-2xl border border-navy/10 bg-white p-6 sm:p-8" data-testid="settings-form">
          {FIELDS.map((field) => (
            <div key={field.key} className="mb-5">
              <label htmlFor={`settings-${field.key}`} className="block text-xs font-semibold uppercase tracking-[0.16em] text-navy/60">
                {field.label}
              </label>
              {field.textarea ? (
                <textarea
                  id={`settings-${field.key}`}
                  data-testid={`settings-${field.key}`}
                  rows={3}
                  value={form[field.key] || ""}
                  onChange={(e) => onChange(field.key, e.target.value)}
                  className="mt-2 w-full border border-navy/15 px-4 py-3 text-sm text-navy outline-none transition-colors duration-300 focus:border-accent"
                />
              ) : (
                <input
                  id={`settings-${field.key}`}
                  data-testid={`settings-${field.key}`}
                  type="text"
                  value={form[field.key] || ""}
                  onChange={(e) => onChange(field.key, e.target.value)}
                  className="mt-2 w-full border border-navy/15 px-4 py-3 text-sm text-navy outline-none transition-colors duration-300 focus:border-accent"
                />
              )}
              {field.helper && <p className="mt-1.5 text-xs text-navy/45">{field.helper}</p>}
            </div>
          ))}
          {status && (
            <p role="status" data-testid="settings-status" className="mb-5 border border-navy/10 bg-mist px-4 py-3 text-sm text-navy/75">
              {status}
            </p>
          )}
          <label className="mb-6 flex items-start gap-3 border border-navy/10 bg-mist/60 px-4 py-4 text-sm text-navy/80">
            <input
              type="checkbox"
              data-testid="settings-require-video"
              checked={Boolean(form.requireVideoToPublish)}
              onChange={(e) => onChange("requireVideoToPublish", e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#FF8E00]"
            />
            <span>
              <strong className="block text-xs font-semibold uppercase tracking-[0.14em] text-navy/70">Exigir vídeo para publicar</strong>
              <span className="mt-1 block text-xs text-navy/55">
                Quando ativo, o anúncio só pode ser publicado com um vídeo (arquivo enviado ou link externo).
              </span>
            </span>
          </label>
          <button
            type="submit"
            data-testid="settings-save-button"
            disabled={saving}
            className="bg-navy px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:bg-deepblue disabled:opacity-60"
          >
            {saving ? "Salvando..." : "Salvar configurações"}
          </button>
        </form>
      )}
    </div>
  );
}
