import { useState } from "react";
import { ArrowDown, ArrowUp, ImageOff, Star, Trash2, Upload } from "lucide-react";
import { api, formatApiErrorDetail } from "../../admin/api";

const ORIGIN = process.env.REACT_APP_BACKEND_URL;

export const MediaManager = ({ propertyId, media, onRefresh }) => {
  const [uploads, setUploads] = useState([]);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState("");

  const uploadFile = async (file, key) => {
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post(`/admin/properties/${propertyId}/media/upload`, fd, {
        onUploadProgress: (e) =>
          setUploads((prev) =>
            prev.map((u) =>
              u.key === key ? { ...u, progress: Math.round((e.loaded * 100) / (e.total || file.size)) } : u
            )
          ),
      });
      setUploads((prev) => prev.filter((u) => u.key !== key));
      onRefresh();
    } catch (err) {
      setUploads((prev) =>
        prev.map((u) => (u.key === key ? { ...u, error: formatApiErrorDetail(err.response?.data?.detail) } : u))
      );
    }
  };

  const onPick = (e) => {
    Array.from(e.target.files || []).forEach((file) => {
      const key = `${Date.now()}-${file.name}`;
      setUploads((prev) => [...prev, { key, name: file.name, progress: 0, file }]);
      uploadFile(file, key);
    });
    e.target.value = "";
  };

  const move = async (id, dir) => {
    const ids = media.map((m) => m.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setError("");
    try {
      await api.put(`/admin/properties/${propertyId}/media/order`, { orderedIds: ids });
      onRefresh();
    } catch {
      setError("Não foi possível reordenar as fotos.");
    }
  };

  const setMain = async (id) => {
    setError("");
    try {
      await api.post(`/admin/properties/${propertyId}/media/${id}/main`);
      onRefresh();
    } catch {
      setError("Não foi possível definir a foto principal.");
    }
  };

  const saveAlt = async (id, altText) => {
    try {
      await api.put(`/admin/properties/${propertyId}/media/${id}`, { altText });
    } catch {
      setError("Não foi possível salvar o texto alternativo.");
    }
  };

  const remove = async (id) => {
    setError("");
    try {
      await api.delete(`/admin/properties/${propertyId}/media/${id}`);
      setConfirmId(null);
      onRefresh();
    } catch {
      setError("Não foi possível excluir a foto.");
    }
  };

  return (
    <div data-testid="media-manager">
      <label
        data-testid="media-upload-dropzone"
        className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-deepblue/30 bg-mist/60 px-6 py-10 text-center transition-colors duration-300 hover:border-accent"
      >
        <Upload size={22} strokeWidth={1.5} className="text-deepblue" aria-hidden="true" />
        <span className="text-sm font-medium text-navy">Adicionar fotos</span>
        <span className="text-xs text-navy/50">JPG, PNG ou WebP — até 10 MB por arquivo</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={onPick} data-testid="media-upload-input" />
      </label>

      {uploads.map((u) => (
        <div key={u.key} className="mt-3 border border-navy/10 bg-white p-3" data-testid={`upload-${u.key}`}>
          <div className="flex items-center justify-between gap-3 text-xs text-navy/70">
            <span className="truncate">{u.name}</span>
            {u.error ? (
              <button type="button" onClick={() => uploadFile(u.file, u.key)} className="font-semibold uppercase tracking-wider text-accent" data-testid={`upload-retry-${u.key}`}>
                Tentar novamente
              </button>
            ) : (
              <span>{u.progress}%</span>
            )}
          </div>
          {u.error ? (
            <p className="mt-2 text-xs text-red-700" role="alert">{u.error}</p>
          ) : (
            <div className="mt-2 h-1.5 bg-navy/10">
              <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${u.progress}%` }} />
            </div>
          )}
        </div>
      ))}

      {error && <p role="alert" className="mt-4 text-sm text-red-700" data-testid="media-error">{error}</p>}

      {media.length === 0 && uploads.length === 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-navy/50" data-testid="media-empty">
          <ImageOff size={15} aria-hidden="true" /> Nenhuma foto ainda. A foto principal é obrigatória para publicar.
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {media.map((m, index) => (
          <figure key={m.id} className="border border-navy/10 bg-white" data-testid={`media-item-${m.id}`}>
            <div className="relative">
              <img src={`${ORIGIN}${m.url}`} alt={m.altText || "Foto do imóvel"} className="aspect-[4/3] w-full bg-deepblue object-cover" loading="lazy" />
              {index === 0 && (
                <span className="absolute left-2 top-2 bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-navy" data-testid={`media-main-badge-${m.id}`}>
                  Principal
                </span>
              )}
            </div>
            <figcaption className="space-y-2 p-3">
              <input
                type="text"
                defaultValue={m.altText}
                placeholder="Texto alternativo da foto"
                aria-label="Texto alternativo da foto"
                data-testid={`media-alt-${m.id}`}
                onBlur={(e) => e.target.value !== m.altText && saveAlt(m.id, e.target.value)}
                className="w-full border border-navy/15 px-2 py-1.5 text-xs text-navy outline-none focus:border-accent"
              />
              <div className="flex items-center justify-between text-navy/60">
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(m.id, -1)} disabled={index === 0} aria-label="Mover para cima" data-testid={`media-up-${m.id}`} className="p-1 hover:text-accent disabled:opacity-30">
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => move(m.id, 1)} disabled={index === media.length - 1} aria-label="Mover para baixo" data-testid={`media-down-${m.id}`} className="p-1 hover:text-accent disabled:opacity-30">
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => setMain(m.id)} disabled={index === 0} aria-label="Definir como foto principal" data-testid={`media-main-${m.id}`} className={`p-1 ${index === 0 ? "text-accent opacity-40" : "hover:text-accent"}`}>
                    <Star size={14} aria-hidden="true" fill={index === 0 ? "currentColor" : "none"} />
                  </button>
                </div>
                {confirmId === m.id ? (
                  <button type="button" onClick={() => remove(m.id)} data-testid={`media-delete-confirm-${m.id}`} className="bg-red-700 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Confirmar
                  </button>
                ) : (
                  <button type="button" onClick={() => setConfirmId(m.id)} aria-label="Excluir foto" data-testid={`media-delete-${m.id}`} className="p-1 text-red-700 hover:text-red-800">
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};
