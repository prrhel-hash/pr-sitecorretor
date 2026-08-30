import { useRef, useState } from "react";
import { ExternalLink, Film, Trash2, Upload, X } from "lucide-react";
import { api, formatApiErrorDetail } from "../../admin/api";

const ORIGIN = process.env.REACT_APP_BACKEND_URL;

export const VideoManager = ({
  propertyId,
  videos,
  videoUrl,
  onVideoUrlChange,
  onRefresh,
  onPendingChange,
  maxMb = 100,
}) => {
  const inputRef = useRef(null);
  const [mode, setMode] = useState(videos.length > 0 ? "upload" : "link");
  const [upload, setUpload] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState("");

  const current = videos[0] || null;

  const setPending = (u) => {
    setUpload(u);
    onPendingChange?.({ pending: u && !u.error ? 1 : 0, failed: u?.error ? 1 : 0 });
  };

  const uploadFile = async (file) => {
    const fd = new FormData();
    fd.append("file", file);
    try {
      await api.post(`/admin/properties/${propertyId}/media/upload-video`, fd, {
        onUploadProgress: (e) =>
          setUpload((prev) =>
            prev ? { ...prev, progress: Math.round((e.loaded * 100) / (e.total || file.size)) } : prev
          ),
      });
      setPending(null);
      onRefresh();
    } catch (err) {
      const message = err.response
        ? formatApiErrorDetail(err.response.data?.detail)
        : "Falha de conexão durante o envio. Verifique sua internet e tente novamente.";
      setPending({ file, name: file.name, size: file.size, progress: 0, error: message });
    }
  };

  const onPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPending({ file, name: file.name, size: file.size, progress: 0 });
    uploadFile(file);
    e.target.value = "";
  };

  const removeVideo = async () => {
    setError("");
    try {
      await api.delete(`/admin/properties/${propertyId}/media/${current.id}`);
      setConfirmRemove(false);
      onRefresh();
    } catch {
      setError("Não foi possível remover o vídeo.");
    }
  };

  return (
    <div data-testid="video-manager">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Origem do vídeo">
        <button
          type="button"
          data-testid="video-mode-upload"
          aria-pressed={mode === "upload"}
          onClick={() => setMode("upload")}
          className={`border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${mode === "upload" ? "border-accent bg-accent text-navy" : "border-navy/20 text-navy/70 hover:border-accent"}`}
        >
          Enviar arquivo de vídeo
        </button>
        <button
          type="button"
          data-testid="video-mode-link"
          aria-pressed={mode === "link"}
          onClick={() => setMode("link")}
          className={`border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${mode === "link" ? "border-accent bg-accent text-navy" : "border-navy/20 text-navy/70 hover:border-accent"}`}
        >
          Usar link de vídeo
        </button>
      </div>

      {mode === "upload" && (
        <div className="mt-4">
          {current ? (
            <div className="border border-navy/10 bg-white p-4" data-testid="video-current">
              <video controls preload="none" src={`${ORIGIN}${current.url}`} className="aspect-video w-full bg-navy" data-testid="video-player-preview" />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="truncate text-xs text-navy/55">
                  {current.originalFilename} · {(current.sizeBytes / 1024 / 1024).toFixed(2)} MB
                </p>
                {confirmRemove ? (
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={removeVideo} data-testid="video-remove-confirm" className="bg-red-700 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                      Confirmar remoção
                    </button>
                    <button type="button" onClick={() => setConfirmRemove(false)} className="text-xs text-navy/50">Cancelar</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmRemove(true)} data-testid="video-remove-button" className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-red-700 hover:text-red-800">
                    <Trash2 size={13} aria-hidden="true" /> Remover
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                data-testid="video-add-button"
                className="flex w-full flex-col items-center justify-center gap-2 border border-dashed border-deepblue/30 bg-mist/60 px-6 py-8 text-center transition-colors duration-300 hover:border-accent"
              >
                <Film size={20} strokeWidth={1.5} className="text-deepblue" aria-hidden="true" />
                <span className="text-sm font-semibold uppercase tracking-[0.14em] text-navy">Enviar arquivo de vídeo</span>
                <span className="text-xs text-navy/50">MP4, WebM ou MOV — até {maxMb} MB. Um vídeo por imóvel.</span>
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={onPick}
                data-testid="video-upload-input"
                aria-label="Selecionar arquivo de vídeo"
              />
            </>
          )}

          {upload && (
            <div className="mt-3 flex items-center gap-3 border border-navy/10 bg-white p-3" data-testid="video-upload-status">
              <Upload size={16} className="shrink-0 text-deepblue" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-navy">{upload.name}</p>
                <p className="text-[10px] text-navy/45">{(upload.size / 1024 / 1024).toFixed(2)} MB</p>
                {upload.error ? (
                  <p className="mt-1 text-xs text-red-700" role="alert" data-testid="video-upload-error">{upload.error}</p>
                ) : (
                  <div className="mt-2 h-1.5 bg-navy/10">
                    <div className="h-full bg-accent transition-[width] duration-200" style={{ width: `${upload.progress}%` }} />
                  </div>
                )}
              </div>
              {upload.error ? (
                <div className="flex shrink-0 items-center gap-2">
                  <button type="button" onClick={() => { setPending({ ...upload, error: null, progress: 0 }); uploadFile(upload.file); }} data-testid="video-upload-retry" className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Tentar novamente
                  </button>
                  <button type="button" onClick={() => setPending(null)} aria-label="Descartar vídeo da fila" data-testid="video-upload-cancel" className="p-1 text-navy/40 hover:text-red-700">
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <span className="shrink-0 text-xs text-navy/60">{upload.progress}%</span>
              )}
            </div>
          )}
        </div>
      )}

      {mode === "link" && (
        <div className="mt-4">
          <input
            id="f-video"
            data-testid="field-video-url"
            type="url"
            placeholder="https:// (YouTube, Vimeo, Drive público...)"
            value={videoUrl}
            onChange={(e) => onVideoUrlChange(e.target.value)}
            className="w-full border border-navy/15 bg-white px-4 py-2.5 text-sm text-navy outline-none transition-colors duration-300 focus:border-accent"
          />
          <p className="mt-1.5 text-xs text-navy/45">O link nunca carrega automaticamente na listagem pública.</p>
          {videoUrl && (
            <a href={videoUrl} target="_blank" rel="noopener noreferrer" data-testid="video-preview-link" className="mt-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-deepblue hover:text-accent">
              <ExternalLink size={13} aria-hidden="true" /> Abrir prévia do vídeo
            </a>
          )}
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-red-700" data-testid="video-error">{error}</p>}
    </div>
  );
};
