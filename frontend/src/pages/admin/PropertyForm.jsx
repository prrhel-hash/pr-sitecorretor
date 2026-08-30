import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, Circle, ExternalLink } from "lucide-react";
import { api, formatApiErrorDetail } from "../../admin/api";
import { MediaManager } from "./MediaManager";
import { VideoManager } from "./VideoManager";
import { STATUS_LABELS } from "../../constants/catalog";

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
  featured: false, price: "", priceOnRequest: false, condominiumFee: "", iptu: "",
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

const Section = ({ title, children, id }) => (
  <section id={id} className="border border-navy/10 bg-white p-6 sm:p-8">
    <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{title}</h2>
    <div className="mt-6 grid gap-5 sm:grid-cols-2">{children}</div>
  </section>
);

const ActionBar = ({ position, published, saving, onDraft, onPublish, onCancel }) => (
  <div
    data-testid={`action-bar-${position}`}
    className={
      position === "top"
        ? "sticky top-20 z-20 -mx-5 flex flex-wrap items-center gap-3 border-b border-navy/10 bg-mist/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8 lg:top-0"
        : "flex flex-wrap items-center gap-3 border-t border-navy/10 pt-6"
    }
  >
    <button
      type="button"
      onClick={onPublish}
      disabled={saving}
      data-testid={`action-publish-${position}`}
      className="bg-accent px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-navy transition-colors duration-300 hover:bg-accentsoft disabled:opacity-60"
    >
      {saving ? "Salvando..." : published ? "Atualizar anúncio" : "Publicar anúncio"}
    </button>
    <button
      type="button"
      onClick={onDraft}
      disabled={saving}
      data-testid={`action-draft-${position}`}
      className="border border-navy/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-navy transition-colors duration-300 hover:border-accent hover:text-accent disabled:opacity-60"
    >
      Salvar rascunho
    </button>
    <button
      type="button"
      onClick={onCancel}
      data-testid={`action-cancel-${position}`}
      className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-navy/50 transition-colors duration-300 hover:text-navy"
    >
      Cancelar
    </button>
  </div>
);

export default function PropertyForm() {
  const { propertyId } = useParams();
  const isEdit = Boolean(propertyId);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(EMPTY);
  const [media, setMedia] = useState([]);
  const [slug, setSlug] = useState("");
  const [published, setPublished] = useState(false);
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(location.state?.publishError || "");
  const [success, setSuccess] = useState("");
  const [showPublishedBanner, setShowPublishedBanner] = useState(searchParams.get("publicado") === "1");
  const [loading, setLoading] = useState(isEdit);
  const [photoUploads, setPhotoUploads] = useState({ pending: 0, failed: 0 });
  const [videoUpload, setVideoUpload] = useState({ pending: 0, failed: 0 });

  const images = useMemo(() => media.filter((m) => m.type === "image"), [media]);
  const videos = useMemo(() => media.filter((m) => m.type === "video"), [media]);
  const requireVideo = Boolean(settings?.requireVideoToPublish);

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
      setPublished(Boolean(data.published));
      setMedia(data.media || []);
    } catch {
      setError("Não foi possível carregar o imóvel.");
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api.get("/admin/settings").then((res) => setSettings(res.data)).catch(() => {});
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const checklist = useMemo(() => [
    { key: "title", label: "Título preenchido", done: Boolean(form.title.trim()), target: "field-title" },
    { key: "type", label: "Tipo selecionado", done: Boolean(form.propertyType), target: "field-type" },
    { key: "purpose", label: "Finalidade selecionada", done: Boolean(form.purpose), target: "field-purpose" },
    { key: "price", label: "Preço ou 'Preço sob consulta'", done: form.priceOnRequest || Boolean(moneyToNumber(form.price)), target: "field-price" },
    { key: "city", label: "Cidade preenchida", done: Boolean(form.city.trim()), target: "field-city" },
    { key: "location", label: "Bairro ou localização pública", done: Boolean(form.neighborhood.trim() || form.locationSummary.trim()), target: "field-neighborhood" },
    { key: "description", label: "Descrição preenchida", done: Boolean(form.description.trim()), target: "field-description" },
    { key: "photo", label: isEdit ? "Pelo menos uma foto (a primeira vira a principal)" : "Foto principal (salve o rascunho para enviar fotos)", done: isEdit && images.length > 0, target: "media-section" },
    ...(requireVideo
      ? [{ key: "video", label: "Vídeo (upload ou link externo)", done: Boolean(form.videoUrl.trim()) || videos.length > 0, target: "video-section" }]
      : []),
  ], [form, images, videos, isEdit, requireVideo]);

  const missing = checklist.filter((c) => !c.done);

  const focusItem = (item) => {
    const el = document.getElementById(item.target);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      if (typeof el.focus === "function") el.focus({ preventScroll: true });
    }
  };

  const buildPayload = () => ({
    title: form.title.trim(),
    internalCode: form.internalCode.trim() || undefined,
    propertyType: form.propertyType,
    purpose: form.purpose,
    status: form.status,
    featured: form.featured,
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
  });

  const uploadsPending = photoUploads.pending + videoUpload.pending;
  const uploadsFailed = photoUploads.failed + videoUpload.failed;

  const saveRecord = async () => {
    const payload = { ...buildPayload(), published: false };
    if (isEdit) {
      await api.put(`/admin/properties/${propertyId}`, payload);
      return propertyId;
    }
    const { data } = await api.post("/admin/properties", payload);
    return data.id;
  };

  const onSaveDraft = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const id = await saveRecord();
      if (isEdit) {
        setSuccess("Rascunho salvo.");
        await load();
      } else {
        navigate(`/admin/imoveis/${id}/editar`, { replace: true });
      }
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  const onPublish = async () => {
    setError("");
    setSuccess("");
    if (uploadsPending > 0) {
      setError("Aguarde os uploads em andamento terminarem antes de publicar.");
      return;
    }
    if (uploadsFailed > 0) {
      setError("Há arquivos com falha no envio. Reenvie ou remova-os antes de publicar.");
      focusItem({ target: uploadsFailed === photoUploads.failed ? "media-section" : "video-section" });
      return;
    }
    if (missing.length > 0) {
      setError(`Para publicar, resolva as pendências: ${missing.map((m) => m.label.toLowerCase()).join("; ")}.`);
      focusItem(missing[0]);
      return;
    }
    setSaving(true);
    try {
      const id = await saveRecord();
      await api.put(`/admin/properties/${id}`, { published: true });
      setPublished(true);
      if (isEdit) {
        setShowPublishedBanner(true);
        await load();
      } else {
        navigate(`/admin/imoveis/${id}/editar?publicado=1`, { replace: true });
      }
    } catch (err) {
      const detail = formatApiErrorDetail(err.response?.data?.detail);
      if (isEdit) {
        setError(detail);
      } else {
        // rascunho foi criado; segue para a edição para completar pendências (ex.: fotos)
        const id = err.config?.url?.includes("/admin/properties") ? null : null;
        setError(detail);
      }
      const first = missing[0];
      if (first) focusItem(first);
    } finally {
      setSaving(false);
    }
  };

  const onUnpublish = async () => {
    setSaving(true);
    setError("");
    try {
      await api.put(`/admin/properties/${propertyId}`, { published: false });
      setPublished(false);
      setShowPublishedBanner(false);
      setSuccess("Anúncio despublicado. Ele não aparece mais no site público.");
      await load();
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
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-serif text-2xl text-navy sm:text-3xl" data-testid="form-heading">
          {isEdit ? "Editar imóvel" : "Cadastrar imóvel"}
        </h1>
        {isEdit && (
          <>
            <span className="bg-navy/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy/60" data-testid="form-status-chip">
              {STATUS_LABELS[form.status]}
            </span>
            <span className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${published ? "bg-accent text-navy" : "bg-navy/5 text-navy/50"}`} data-testid="form-published-chip">
              {published ? "Publicado" : "Rascunho"}
            </span>
          </>
        )}
      </div>
      {isEdit && slug && (
        <p className="mt-1 text-xs text-navy/45">Endereço público: /imoveis/{slug}</p>
      )}

      <div className="mt-6">
        <ActionBar position="top" published={published} saving={saving} onDraft={onSaveDraft} onPublish={onPublish} onCancel={() => navigate("/admin/imoveis")} />
      </div>

      {showPublishedBanner && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-accent/40 bg-accent/10 px-5 py-4" data-testid="publish-success" role="status">
          <p className="text-sm font-medium text-navy">Anúncio publicado e pronto para aparecer no catálogo.</p>
          {slug && (
            <Link to={`/imoveis/${slug}`} target="_blank" data-testid="view-ad-link" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-deepblue hover:text-accent">
              Ver anúncio <ExternalLink size={13} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}

      {error && <p role="alert" data-testid="form-error" className="mt-6 border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-navy">{error}</p>}
      {success && <p role="status" data-testid="form-success" className="mt-6 border border-navy/10 bg-white px-4 py-3 text-sm text-deepblue">{success}</p>}

      <form onSubmit={(e) => e.preventDefault()} className="mt-6 grid items-start gap-6 lg:grid-cols-3" data-testid="property-form">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Identificação">
            <div className="sm:col-span-2">
              <Field label="Título do anúncio *">
                <input id="field-title" data-testid="field-title" required value={form.title} onChange={(e) => set("title", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Código interno" hint="Opcional, uso interno.">
              <input id="f-code" data-testid="field-internal-code" value={form.internalCode} onChange={(e) => set("internalCode", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Tipo de imóvel *">
              <select id="field-type" data-testid="field-type" value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)} className={inputCls}>
                {TYPE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Finalidade *">
              <select id="field-purpose" data-testid="field-purpose" value={form.purpose} onChange={(e) => set("purpose", e.target.value)} className={inputCls}>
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
              <input id="field-price" data-testid="field-price" inputMode="numeric" placeholder="0,00" value={form.price} onChange={(e) => set("price", moneyMask(e.target.value))} disabled={form.priceOnRequest} className={`${inputCls} disabled:opacity-50`} />
            </Field>
            <label className="flex items-center gap-3 self-end pb-2 text-sm text-navy/80">
              <input type="checkbox" id="field-price-on-request" data-testid="field-price-on-request" checked={form.priceOnRequest} onChange={(e) => set("priceOnRequest", e.target.checked)} className="h-4 w-4 accent-[#FF8E00]" />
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
              <input id="field-city" data-testid="field-city" value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Estado *">
              <input id="f-state" data-testid="field-state" maxLength={2} value={form.state} onChange={(e) => set("state", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Bairro">
              <input id="field-neighborhood" data-testid="field-neighborhood" value={form.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} className={inputCls} />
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
                <textarea id="field-description" data-testid="field-description" rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputCls} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Diferenciais e características" hint="Um por linha. Ex.: Piscina / Churrasqueira / Suíte master.">
                <textarea id="f-features" data-testid="field-features" rows={4} value={form.features} onChange={(e) => set("features", e.target.value)} className={inputCls} />
              </Field>
            </div>
          </Section>

          <Section title="Fotos do imóvel" id="media-section">
            <div className="sm:col-span-2">
              {isEdit ? (
                <MediaManager propertyId={propertyId} media={images} onRefresh={load} onPendingChange={setPhotoUploads} />
              ) : (
                <p className="border border-dashed border-deepblue/25 bg-mist/60 px-5 py-6 text-sm text-navy/55" data-testid="media-create-first-note">
                  Salve o rascunho primeiro para liberar o upload de fotos. A foto principal é obrigatória para publicar.
                </p>
              )}
            </div>
          </Section>

          <Section title="Vídeo do imóvel" id="video-section">
            <div className="sm:col-span-2">
              {isEdit ? (
                <VideoManager
                  propertyId={propertyId}
                  videos={videos}
                  videoUrl={form.videoUrl}
                  onVideoUrlChange={(v) => set("videoUrl", v)}
                  onRefresh={load}
                  onPendingChange={setVideoUpload}
                  maxMb={settings?.videoMaxSizeMb || 100}
                />
              ) : (
                <p className="border border-dashed border-deepblue/25 bg-mist/60 px-5 py-6 text-sm text-navy/55" data-testid="video-create-first-note">
                  Salve o rascunho primeiro para liberar o envio de vídeo. {requireVideo ? "O vídeo é obrigatório para publicar (regra ativa nas Configurações)." : "O vídeo é opcional."}
                </p>
              )}
              {isEdit && (
                <p className="mt-3 text-xs text-navy/45">
                  {requireVideo ? "Vídeo obrigatório para publicar (regra ativa nas Configurações)." : "Vídeo opcional."} O link externo é salvo junto com o anúncio.
                </p>
              )}
            </div>
          </Section>

          <ActionBar position="bottom" published={published} saving={saving} onDraft={onSaveDraft} onPublish={onPublish} onCancel={() => navigate("/admin/imoveis")} />
        </div>

        <aside className="space-y-6">
          <div className="border border-navy/10 bg-white p-6" data-testid="publish-panel">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Checklist de publicação</h2>
            <ul className="mt-4 space-y-2" data-testid="publish-checklist">
              {checklist.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => focusItem(item)}
                    data-testid={`checklist-${item.key}`}
                    className="flex w-full items-center gap-2.5 text-left text-xs text-navy/70 transition-colors duration-200 hover:text-accent"
                  >
                    {item.done ? (
                      <Check size={14} strokeWidth={2.5} className="shrink-0 text-accent" aria-hidden="true" />
                    ) : (
                      <Circle size={14} strokeWidth={1.75} className="shrink-0 text-navy/30" aria-hidden="true" />
                    )}
                    <span className={item.done ? "text-navy/80" : "text-navy/55"}>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
            {missing.length === 0 ? (
              <p className="mt-4 border border-accent/30 bg-accent/5 px-3 py-2 text-xs font-medium text-navy" data-testid="publish-ready">Tudo pronto para publicar.</p>
            ) : (
              <p className="mt-4 text-xs text-navy/50">{missing.length} pendência{missing.length > 1 ? "s" : ""} para publicar.</p>
            )}
            <p className="mt-4 text-xs leading-relaxed text-navy/45">
              Rascunhos e imóveis com status Oculto nunca aparecem no site público.
            </p>
            {published && (
              <button type="button" onClick={onUnpublish} disabled={saving} data-testid="unpublish-button" className="mt-4 text-xs font-semibold uppercase tracking-wider text-red-700 hover:text-red-800">
                Despublicar anúncio
              </button>
            )}
          </div>

          <div className="border border-navy/10 bg-white p-6" data-testid="preview-card">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Pré-visualização</h2>
            <div className="mt-4 border border-navy/10">
              {images[0] ? (
                <img src={`${ORIGIN}${images[0].url}`} alt={images[0].altText || "Foto principal do imóvel"} className="aspect-[4/3] w-full bg-deepblue object-cover" />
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
        </aside>
      </form>
    </div>
  );
}
