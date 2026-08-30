import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export const CaptureSection = () => (
  <section data-testid="capture-section" className="bg-deepblue text-white">
    <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-20 sm:px-8 sm:py-28 md:flex-row md:items-center md:justify-between">
      <h2 className="max-w-xl font-serif text-3xl leading-snug sm:text-4xl">
        Está procurando um imóvel específico?
      </h2>
      <Link
        to="/encontrar-imovel"
        data-testid="capture-encontrar-imovel-button"
        className="inline-flex items-center gap-2.5 bg-accent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy transition-colors duration-300 hover:bg-accentsoft"
      >
        <span>Encontrar meu imóvel</span>
        <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </div>
  </section>
);
