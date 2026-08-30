import { Link } from "react-router-dom";
import { Calendar } from "lucide-react";
import { WhatsAppButton } from "../brand/WhatsAppButton";

export const FinalCta = () => (
  <section data-testid="final-cta-section" className="relative overflow-hidden bg-navy text-white">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(201,164,76,0.14),transparent_55%)]" aria-hidden="true" />
    <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent/50 to-transparent" aria-hidden="true" />
    <div className="relative mx-auto max-w-4xl px-5 py-24 text-center sm:px-8 sm:py-32">
      <h2 className="font-serif text-3xl leading-snug sm:text-4xl lg:text-5xl">
        Seu próximo imóvel pode estar a uma conversa de distância.
      </h2>
      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        <WhatsAppButton label="Falar no WhatsApp" testId="final-whatsapp-button" />
        <Link
          to="/agendar"
          data-testid="final-agendar-button"
          className="inline-flex items-center gap-2.5 border border-accentsoft/60 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-accentsoft transition-colors duration-300 hover:border-accentsoft hover:bg-accentsoft/10"
        >
          <Calendar size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Agendar conversa</span>
        </Link>
      </div>
    </div>
  </section>
);
