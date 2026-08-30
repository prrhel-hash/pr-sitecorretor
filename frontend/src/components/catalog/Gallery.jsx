import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ORIGIN = process.env.REACT_APP_BACKEND_URL;

export const Gallery = ({ media, title }) => {
  const [index, setIndex] = useState(0);
  if (!media.length) {
    return (
      <div className="flex aspect-[16/10] w-full items-center justify-center bg-deepblue text-xs uppercase tracking-widest text-white/40" data-testid="gallery-empty">
        Sem fotos
      </div>
    );
  }
  const current = media[Math.min(index, media.length - 1)];
  return (
    <div data-testid="property-gallery">
      <div className="relative overflow-hidden bg-deepblue">
        <img
          key={current.id}
          src={`${ORIGIN}${current.url}`}
          alt={current.altText || `${title} — foto ${index + 1}`}
          className="aspect-[16/10] w-full object-cover"
          loading="eager"
          decoding="async"
          data-testid="gallery-main-image"
        />
        {media.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + media.length) % media.length)}
              aria-label="Foto anterior"
              data-testid="gallery-prev"
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-navy/70 p-2.5 text-white transition-colors duration-300 hover:bg-accent hover:text-navy"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % media.length)}
              aria-label="Próxima foto"
              data-testid="gallery-next"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-navy/70 p-2.5 text-white transition-colors duration-300 hover:bg-accent hover:text-navy"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="absolute bottom-3 right-3 bg-navy/80 px-2.5 py-1 text-xs text-white/80" data-testid="gallery-counter">
              {index + 1} / {media.length}
            </span>
          </>
        )}
      </div>
      {media.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Miniaturas da galeria">
          {media.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === index}
              data-testid={`gallery-thumb-${i}`}
              className={`shrink-0 overflow-hidden border-2 transition-colors duration-300 ${i === index ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <img src={`${ORIGIN}${m.url}`} alt="" loading="lazy" decoding="async" className="h-16 w-24 bg-deepblue object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
