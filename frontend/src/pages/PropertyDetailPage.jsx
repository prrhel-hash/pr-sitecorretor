import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, BedDouble, Bath, Car, Maximize, Check, MapPin, Play, X } from "lucide-react";
import { Gallery } from "../components/catalog/Gallery";
import { WhatsAppButton } from "../components/brand/WhatsAppButton";
import { usePageMeta } from "../hooks/usePageMeta";
import { whatsappUrl, BRAND } from "../constants/brand";
import { STATUS_BADGES, TYPE_LABELS, PURPOSE_LABELS } from "../constants/catalog";
import { formatArea, formatBRL } from "../lib/format";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const ORIGIN = process.env.REACT_APP_BACKEND_URL;

const toEmbedUrl = (url) => {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (u.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed${u.pathname}`;
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
    return null;
  } catch {
    return null;
  }
};

const Fact = ({ icon: Icon, value, label, testId }) =>
  value ? (
    <div className="border border-navy/10 bg-white p-4 text-center" data-testid={testId}>
      <Icon size={18} strokeWidth={1.5} className="mx-auto text-accent" aria-hidden="true" />
      <p className="mt-2 font-serif text-lg text-navy">{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-navy/50">{label}</p>
    </div>
  ) : null;

export default function PropertyDetailPage() {
  const { slug } = useParams();
  const [property, setProperty] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [playVideo, setPlayVideo] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const { data } = await axios.get(`${API}/properties/${slug}`);
      setProperty(data);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else setError("Não foi possível carregar este imóvel.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    axios.get(`${API}/settings/public`).then((res) => setSettings(res.data)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const coverAbsolute = property?.media?.[0] ? `${ORIGIN}${property.media[0].url}` : undefined;
  usePageMeta({
    title: property ? `${property.title} — Rogério Barcelos | Imóveis em Campo Grande-MS` : undefined,
    description: property?.description ? property.description.slice(0, 155) : undefined,
    image: coverAbsolute,
    canonical: property ? `${window.location.origin}/imoveis/${property.slug}` : undefined,
  });

  const interestMessage = useMemo(
    () => (property ? `Olá, Rogério. Tenho interesse neste imóvel: ${property.title}.` : ""),
    [property]
  );
  const number = settings?.whatsapp || BRAND.whatsappNumber;
  const embed = property?.videoUrl ? toEmbedUrl(property.videoUrl) : null;
  const uploadedVideo = property?.media?.find((m) => m.type === "video") || null;
  const galleryMedia = property?.media?.filter((m) => m.type === "image") || [];

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8" data-testid="detail-loading">
        <div className="animate-pulse space-y-6">
          <div className="aspect-[16/10] w-full bg-mist" />
          <div className="h-6 w-2/3 bg-mist" />
          <div className="h-4 w-1/3 bg-mist" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <section className="bg-navy text-white" data-testid="detail-not-found">
        <div className="mx-auto max-w-3xl px-5 py-28 text-center sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">404</p>
          <h1 className="mt-5 font-serif text-3xl sm:text-4xl">Imóvel não encontrado.</h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-white/65">
            Este anúncio pode ter sido vendido, reservado ou removido do catálogo.
          </p>
          <Link to="/imoveis" data-testid="not-found-back-link" className="mt-8 inline-flex items-center gap-2 bg-accent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy hover:bg-accentsoft">
            Ver imóveis disponíveis
          </Link>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-24 text-center" data-testid="detail-error" role="alert">
        <p className="text-sm text-navy">{error}</p>
        <button type="button" onClick={load} data-testid="detail-retry-button" className="mt-5 bg-accent px-6 py-3 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-accentsoft">
          Tentar novamente
        </button>
      </div>
    );
  }

  const p = property;
  const location = [p.neighborhood, p.city, p.state].filter(Boolean).join(", ");

  return (
    <div data-testid="property-detail-page">
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
        <Link to="/imoveis" data-testid="detail-back-link" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-navy/60 hover:text-accent">
          <ArrowLeft size={14} aria-hidden="true" /> Voltar ao catálogo
        </Link>
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-8 sm:px-8 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <Gallery media={galleryMedia} title={p.title} />

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Descrição</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-navy/75 sm:text-base" data-testid="detail-description">
              {p.description}
            </p>
          </div>

          {p.features?.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Diferenciais</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2" data-testid="detail-features">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-navy/75">
                    <Check size={15} strokeWidth={2} className="shrink-0 text-accent" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(p.videoUrl || uploadedVideo) && (
            <div data-testid="video-section">
              <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Vídeo</h2>
              {uploadedVideo && (
                <video
                  controls
                  preload="none"
                  src={`${ORIGIN}${uploadedVideo.url}`}
                  className="mt-4 aspect-video w-full bg-navy"
                  data-testid="video-player"
                />
              )}
              {p.videoUrl && (playVideo && embed ? (
                <div className="mt-4 aspect-video w-full bg-navy">
                  <iframe
                    src={embed}
                    title={`Vídeo do imóvel ${p.title}`}
                    className="h-full w-full"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    data-testid="video-iframe"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => (embed ? setPlayVideo(true) : window.open(p.videoUrl, "_blank", "noopener"))}
                  data-testid="video-load-button"
                  className="mt-4 flex aspect-video w-full flex-col items-center justify-center gap-3 border border-navy/15 bg-navy text-white transition-colors duration-300 hover:border-accent"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-navy">
                    <Play size={22} fill="currentColor" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em]">Assistir vídeo do imóvel</span>
                </button>
              ))}
            </div>
          )}

          <div data-testid="map-placeholder">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Localização</h2>
            <div className="mt-4 flex aspect-[16/7] flex-col items-center justify-center gap-2 border border-dashed border-deepblue/25 bg-mist/60 text-center">
              <MapPin size={20} strokeWidth={1.5} className="text-deepblue/60" aria-hidden="true" />
              <p className="text-sm text-navy/60">{location}</p>
              <p className="text-xs uppercase tracking-wider text-navy/40">Mapa interativo em breve</p>
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28">
          <div className="border border-navy/10 bg-white p-6 sm:p-8" data-testid="detail-summary">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_BADGES[p.status] && (
                <span className="bg-navy px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accentsoft" data-testid="detail-status-badge">
                  {STATUS_BADGES[p.status]}
                </span>
              )}
              <span className="bg-accent/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-deepblue">
                {TYPE_LABELS[p.propertyType]} · {PURPOSE_LABELS[p.purpose]}
              </span>
            </div>
            <h1 className="mt-4 font-serif text-2xl leading-snug text-navy sm:text-3xl" data-testid="detail-title">
              {p.title}
            </h1>
            <p className="mt-2 text-sm text-navy/55" data-testid="detail-location">
              {p.locationSummary ? `${p.locationSummary} — ` : ""}{location}
            </p>
            <p className="mt-5 font-serif text-2xl text-deepblue" data-testid="detail-price">
              {p.priceOnRequest ? "Preço sob consulta" : formatBRL(p.price)}
            </p>
            {(p.condominiumFee || p.iptu) && (
              <p className="mt-1 text-xs text-navy/50">
                {[
                  p.condominiumFee ? `Condomínio ${formatBRL(p.condominiumFee)}` : null,
                  p.iptu ? `IPTU ${formatBRL(p.iptu)}` : null,
                ].filter(Boolean).join(" · ")}
              </p>
            )}
            <div className="mt-6 grid grid-cols-3 gap-2">
              <Fact icon={BedDouble} value={p.bedrooms} label="Quartos" testId="fact-bedrooms" />
              <Fact icon={Bath} value={p.bathrooms} label="Banheiros" testId="fact-bathrooms" />
              <Fact icon={Car} value={p.parkingSpaces} label="Vagas" testId="fact-parking" />
              <Fact icon={Maximize} value={formatArea(p.area)} label="Área" testId="fact-area" />
            </div>
            {p.suites > 0 && <p className="mt-3 text-center text-xs text-navy/55">{p.suites} suíte{p.suites > 1 ? "s" : ""}{p.builtArea ? ` · Área construída ${formatArea(p.builtArea)}` : ""}</p>}
            <div className="mt-7 space-y-3">
              <a
                href={whatsappUrl(interestMessage, number)}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="detail-whatsapp-button"
                className="flex w-full items-center justify-center gap-2.5 bg-accent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy transition-colors duration-300 hover:bg-accentsoft"
              >
                Falar com Rogério
              </a>
              <button
                type="button"
                onClick={() => setInterestOpen(true)}
                data-testid="interest-button"
                className="w-full border border-navy/20 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy transition-colors duration-300 hover:border-accent hover:text-accent"
              >
                Tenho interesse
              </button>
            </div>
            <p className="mt-5 text-center text-xs text-navy/45">CRECI 13.601 · Corretor de Imóveis</p>
          </div>
        </aside>
      </div>

      {interestOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-label="Tenho interesse" data-testid="interest-modal">
          <div className="absolute inset-0 bg-navy/70" onClick={() => setInterestOpen(false)} aria-hidden="true" />
          <div className="relative w-full max-w-md border border-white/10 bg-navy p-8 text-white">
            <button type="button" onClick={() => setInterestOpen(false)} aria-label="Fechar" data-testid="interest-modal-close" className="absolute right-4 top-4 text-white/60 hover:text-accent">
              <X size={20} aria-hidden="true" />
            </button>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Próxima etapa</p>
            <h2 className="mt-3 font-serif text-2xl">Interesse registrado em breve por aqui.</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              O formulário de interesse é a próxima etapa do projeto. Por enquanto, fale diretamente com Rogério pelo WhatsApp — sua mensagem já vai com o nome deste imóvel.
            </p>
            <div className="mt-6">
              <WhatsAppButton label="Continuar no WhatsApp" message={interestMessage} testId="interest-modal-whatsapp" className="w-full justify-center" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
