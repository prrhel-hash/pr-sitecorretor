import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { api, formatApiErrorDetail } from "../../admin/api";
import { MediaManager } from "./MediaManager";

const ORIGIN = process.env.REACT_APP_BACKEND_URL;
const TYPE_OPTIONS = [
  ["casa", "Casa"], ["apartamento", "Apartamento"], ["terreno", "Terreno"],
  ["comercial", "Comercial"], ["cobertura", "Cobertura"], ["sitio-chacara", "Sítio/Chácara"], ["outros", "Outros"],
];
const PURPOSE_OPTIONS = [["buy", "Comprar"], ["rent", "Alugar"], ["invest", "Investir"]];
const STATUS_OPTIONS = [
  ["disponivel", "Disponível"], ["reservado", "Reservado"], ["vendido", "Vendido"],
  ["alugado", "Alugado"], ["oculto", "Oculto"],
];

const moneyMask = (value) => {
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return "";
  return (Number(digits) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
const moneyToNumber = (value) => {
  const digits = String(value).replace(/\D/g, "");
  return digits ? Number(digits) / 100 : null;
};
const numberToMoney = (n) =>
  n != null ? Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";

const EMPTY = {
  title: "", internalCode: "", propertyType: "casa", purpose: "buy", status: "disponivel",
  featured: false, published: false, price: "", priceOnRequest: false, condominiumFee: "", iptu: "",
  city: "Campo Grande", state: "MS", neighborhood: "", locationSummary: "", exactAddress: "",
  bedrooms: 0, suites: 0, bathrooms: 0, parkingSpaces: 0, area: "", builtArea: "",
  description: "", features: "", videoUrl: "",
};

const inputCls = "mt-2 w-full border border-navy/15 bg-white px-4 py-2.5 text-sm text-navy outline-none transition-colors duration-300 focus:border-accent";
const labelCls = "block text-xs font-semibold uppercase tracking-[0.14em] text-navy/60";

const Field = ({ label, hint, children }) => (
  <div>
    <span className={labelCls}>{label}</span>
    {children}
    {hint && <p className="mt-1.5 text-xs text-navy/45">{hint}</p>}
  </div>
);

const Section = ({ title, children }) => (
  <section className="border border-navy/10 bg-white p-6 sm:p-8">
    <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{title}</h2>
    <div className="mt-6 grid gap-5 sm:grid-cols-2">{children}</div>
  </section>
);

export default function PropertyForm() {
  const { propertyId } = useParams();
  const isEdit = Boolean(propertyId);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [media, setMedia] = useState([]);
  const [slug, setSlug] = useState("");
  const [requireVideo, setRequireVideo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(isEdit);

  const load = useCallback(async () => {
    if (!propertyId) return;
    try {
      const { data } = await api.get(`/admin/properties/${propertyId}`);
      setForm({
        ...EMPTY,
        ...data,
        price: numberToMoney(data.price),
        condominiumFee: numberToMoney(data.condominiumFee),
        iptu: numberToMoney(data.iptu),
        area: data.area ?? "",
        builtArea: data.builtArea ?? "",
        features: (data.features || []).join("\n"),
        videoUrl: data.videoUrl || "",
        internalCode: data.internalCode || "",
        exactAddress: data.exactAddress || "",
      });
      setSlug(data.slug);
      setMedia(data.media || []);
    } catch {
      setError("Não foi possível carregar o imóvel.");
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.get("/admin/settings").then((res) => setRequireVideo(Boolean(res.data.requireVideoToPublish))).catch(() => {});
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const missing = useMemo(() => {
    const list = [];
    if (!form.title.trim()) list.push("título");
    if (!form.propertyType) list.push("tipo de imóvel");
    if (!form.purpose) list.push("finalidade");
    if (!form.priceOnRequest && !moneyToNumber(form.price)) list.push("preço ou 'Preço sob consulta'");
    if (!form.city.trim()) list.push("cidade");
    if (!form.neighborhood.trim() && !form.locationSummary.trim()) list.push("bairro ou localização resumida");
    if (!form.description.trim()) list.push("descrição");
    if (isEdit && media.length === 0) list.push("foto principal");
    if (!isEdit) list.push("foto principal (salve o rascunho primeiro)");
    if (requireVideo && !form.videoUrl.trim()) list.push("vídeo (obrigatório nas configurações)");
    return list;
  }, [form, media, isEdit, requireVideo]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    const payload = {
      title: form.title.trim(),
      internalCode: form.internalCode.trim() || undefined,
      propertyType: form.propertyType,
      purpose: form.purpose,
      status: form.status,
      featured: form.featured,
      published: form.published,
      price: moneyToNumber(form.price),
      priceOnRequest: form.priceOnRequest,
      condominiumFee: moneyToNumber(form.condominiumFee),
      iptu: moneyToNumber(form.iptu),
      bedrooms: Number(form.bedrooms) || 0,
      suites: Number(form.suites) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      parkingSpaces: Number(form.parkingSpaces) || 0,
      area: form.area === "" ? undefined : Number(String(form.area).replace(",", ".")),
      builtArea: form.builtArea === "" ? undefined : Number(String(form.builtArea).replace(",", ".")),
      city: form.city.trim(),
      state: form.state.trim(),
      neighborhood: form.neighborhood.trim(),
      locationSummary: form.locationSummary.trim(),
      exactAddress: form.exactAddress.trim() || undefined,
      description: form.description.trim(),
      features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
      videoUrl: form.videoUrl.trim() || undefined,
    };
    try {
      if (isEdit) {
        await api.put(`/admin/properties/${propertyId}`, payload);
        setSuccess("Imóvel salvo.");
        await load();
      } else {
        const { data } = await api.post("/admin/properties", payload);
        navigate(`/admin/imoveis/${data.id}/editar`, { replace: true });
      }
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-navy/50" data-testid="property-form-loading">Carregando...</p>;

  return (
    <div data-testid="property-form-page">
      <Link to="/admin/imoveis" data-testid="property-back-link" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-navy/60 hover:text-accent">
        <ArrowLeft size={14} aria-hidden="true" /> Voltar para Imóveis
      </Link>
      <h1 className="mt-3 font-serif text-2xl text-navy sm:text-3xl">
        {isEdit ? "Editar imóvel" : "Novo imóvel"}
      </h1>
      {isEdit && slug && (
        <p className="mt-1 text-xs text-navy/45">Endereço público futuro: /imoveis/{slug}</p>
      )}

      <form onSubmit={onSubmit} className="mt-8 grid items-start gap-6 lg:grid-cols-3" data-testid="property-form">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Identificação">
            <div className="sm:col-span-2">
              <Field label="Título do anúncio *">
                <input id="f-title" data-testid="field-title" required value={form.title} onChange={(e) => set("title", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Código interno" hint="Opcional, uso interno.">
              <input id="f-code" data-testid="field-internal-code" value={form.internalCode} onChange={(e) => set("internalCode", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Tipo de imóvel *">
              <select id="f-type" data-testid="field-type" value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)} className={inputCls}>
                {TYPE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Finalidade *">
              <select id="f-purpose" data-testid="field-purpose" value={form.purpose} onChange={(e) => set("purpose", e.target.value)} className={inputCls}>
                {PURPOSE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Status *">
              <select id="f-status" data-testid="field-status" value={form.status} onChange={(e) => set("status", e.target.value)} className={inputCls}>
                {STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <label className="flex items-center gap-3 text-sm text-navy/80">
              <input type="checkbox" data-testid="field-featured" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-[#FF8E00]" />
              Imóvel em destaque
            </label>
          </Section>

          <Section title="Preço">
            <Field label="Preço (R$)">
              <input id="f-price" data-testid="field-price" inputMode="numeric" placeholder="0,00" value={form.price} onChange={(e) => set("price", moneyMask(e.target.value))} disabled={form.priceOnRequest} className={`${inputCls} disabled:opacity-50`} />
            </Field>
            <label className="flex items-center gap-3 self-end pb-2 text-sm text-navy/80">
              <input type="checkbox" data-testid="field-price-on-request" checked={form.priceOnRequest} onChange={(e) => set("priceOnRequest", e.target.checked)} className="h-4 w-4 accent-[#FF8E00]" />
              Preço sob consulta
            </label>
            <Field label="Condomínio (R$)" hint="Opcional.">
              <input id="f-condo" data-testid="field-condominium" inputMode="numeric" value={form.condominiumFee} onChange={(e) => set("condominiumFee", moneyMask(e.target.value))} className={inputCls} />
            </Field>
            <Field label="IPTU (R$)" hint="Opcional.">
              <input id="f-iptu" data-testid="field-iptu" inputMode="numeric" value={form.iptu} onChange={(e) => set("iptu", moneyMask(e.target.value))} className={inputCls} />
            </Field>
          </Section>

          <Section title="Localização">
            <Field label="Cidade *">
              <input id="f-city" data-testid="field-city" value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Estado *">
              <input id="f-state" data-testid="field-state" maxLength={2} value={form.state} onChange={(e) => set("state", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Bairro">
              <input id="f-neighborhood" data-testid="field-neighborhood" value={form.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Localização resumida pública" hint="Ex.: 'Próximo ao Parque das Nações'.">
              <input id="f-locsummary" data-testid="field-location-summary" value={form.locationSummary} onChange={(e) => set("locationSummary", e.target.value)} className={inputCls} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Endereço exato" hint="Campo privado: nunca é exibido no site público.">
                <input id="f-address" data-testid="field-exact-address" value={form.exactAddress} onChange={(e) => set("exactAddress", e.target.value)} className={inputCls} />
              </Field>
            </div>
          </Section>

          <Section title="Características">
            {[["bedrooms", "Quartos"], ["suites", "Suítes"], ["bathrooms", "Banheiros"], ["parkingSpaces", "Vagas"]].map(([key, label]) => (
              <Field key={key} label={label}>
                <input id={`f-${key}`} data-testid={`field-${key}`} type="number" min="0" value={form[key]} onChange={(e) => set(key, e.target.value)} className={inputCls} />
              </Field>
            ))}
            <Field label="Área (m²)">
              <input id="f-area" data-testid="field-area" inputMode="decimal" value={form.area} onChange={(e) => set("area", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Área construída (m²)" hint="Opcional.">
              <input id="f-builtarea" data-testid="field-built-area" inputMode="decimal" value={form.builtArea} onChange={(e) => set("builtArea", e.target.value)} className={inputCls} />
            </Field>
          </Section>

          <Section title="Conteúdo do anúncio">
            <div className="sm:col-span-2">
              <Field label="Descrição *" hint="Texto real do anúncio. Rascunhos podem ficar sem, mas a publicação exige.">
                <textarea id="f-description" data-testid="field-description" rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Diferenciais e características" hint="Um por linha. Ex.: Piscina / Churrasqueira / Suíte master.">
                <textarea id="f-features" data-testid="field-features" rows={4} value={form.features} onChange={(e) => set("features", e.target.value)} className={inputCls} />
              </Field>
            </div>
          </Section>

          <Section title="Fotos do imóvel">
            <div className="sm:col-span-2">
              {isEdit ? (
                <MediaManager propertyId={propertyId} media={media} onRefresh={load} />
              ) : (
                <p className="border border-dashed border-deepblue/25 bg-mist/60 px-5 py-6 text-sm text-navy/55" data-testid="media-create-first-note">
                  Salve o rascunho primeiro para liberar o upload de fotos. A foto principal é obrigatória para publicar.
                </p>
              )}
            </div>
          </Section>

          <Section title="Vídeo do imóvel">
            <div className="sm:col-span-2">
              <Field
                label="URL externa do vídeo"
                hint={requireVideo
                  ? "Obrigatório para publicar (regra ativa nas Configurações). Use link HTTPS (YouTube, Vimeo, Drive público...)."
                  : "Opcional. Use link HTTPS (YouTube, Vimeo, Drive público...). O vídeo não carrega automaticamente na listagem."}
              >
                <input id="f-video" data-testid="field-video-url" type="url" placeholder="https://" value={form.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} className={inputCls} />
              </Field>
              {form.videoUrl && (
                <a href={form.videoUrl} target="_blank" rel="noopener noreferrer" data-testid="video-preview-link" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-deepblue hover:text-accent">
                  <ExternalLink size={13} aria-hidden="true" /> Abrir prévia do vídeo
                </a>
              )}
            </div>
          </Section>
        </div>

        <aside className="space-y-6">
          <div className="border border-navy/10 bg-white p-6" data-testid="publish-panel">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Publicação</h2>
            <label className="mt-5 flex items-center gap-3 text-sm font-medium text-navy">
              <input type="checkbox" data-testid="field-published" checked={form.published} onChange={(e) => set("published", e.target.checked)} className="h-4 w-4 accent-[#FF8E00]" />
              Publicado no site
            </label>
            {missing.length > 0 ? (
              <div className="mt-4 border border-accent/30 bg-accent/5 p-4" data-testid="publish-checklist">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy/70">Para publicar, falta:</p>
                <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-navy/60">
                  {missing.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </div>
            ) : (
              <p className="mt-4 text-xs text-navy/60" data-testid="publish-ready">Tudo pronto para publicar.</p>
            )}
            <p className="mt-4 text-xs leading-relaxed text-navy/45">
              Rascunhos e imóveis com status Oculto nunca aparecem no site público.
            </p>
          </div>

          <div className="border border-navy/10 bg-white p-6" data-testid="preview-card">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Pré-visualização</h2>
            <div className="mt-4 border border-navy/10">
              {media[0] ? (
                <img src={`${ORIGIN}${media[0].url}`} alt={media[0].altText || "Foto principal do imóvel"} className="aspect-[4/3] w-full bg-deepblue object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-mist text-xs uppercase tracking-wider text-navy/40">Sem foto principal</div>
              )}
              <div className="p-4">
                <p className="font-serif text-lg leading-snug text-navy">{form.title || "Título do anúncio"}</p>
                <p className="mt-1 text-xs text-navy/50">{[form.neighborhood, form.city, form.state].filter(Boolean).join(" · ") || "Localização"}</p>
                <p className="mt-3 text-sm font-semibold text-deepblue">
                  {form.priceOnRequest ? "Preço sob consulta" : form.price ? `R$ ${form.price}` : "Preço não informado"}
                </p>
              </div>
            </div>
          </div>

          {error && <p role="alert" data-testid="form-error" className="border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-navy">{error}</p>}
          {success && <p role="status" data-testid="form-success" className="border border-navy/10 bg-white px-4 py-3 text-sm text-deepblue">{success}</p>}
          <button
            type="submit"
            data-testid="property-save-button"
            disabled={saving}
            className="w-full bg-accent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy transition-colors duration-300 hover:bg-accentsoft disabled:opacity-60"
          >
            {saving ? "Salvando..." : isEdit ? "Salvar alterações" : "Salvar rascunho"}
          </button>
        </aside>
      </form>
    </div>
  );
}
