import { WhatsAppButton } from "../brand/WhatsAppButton";
import { BRAND } from "../../constants/brand";

export const AboutSection = () => (
  <section id="sobre" data-testid="about-section" className="bg-mist">
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 md:grid-cols-5">
      <div className="md:col-span-2">
        <div className="relative overflow-hidden bg-deepblue shadow-[0_32px_64px_-32px_rgba(7,26,45,0.45)]">
          <img
            src="/assets/rogerio-barcelos.jpg"
            alt="Rogério Barcelos — Corretor de Imóveis, CRECI 13.601"
            data-testid="about-photo"
            loading="lazy"
            decoding="async"
            width="900"
            height="1200"
            className="aspect-[3/4] w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-4 border border-accentsoft/25" aria-hidden="true" />
        </div>
      </div>
      <div className="md:col-span-3">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
          Sobre
        </p>
        <h2 className="mt-4 font-serif text-3xl text-navy sm:text-4xl">
          {BRAND.name}
        </h2>
        <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-deepblue/80" data-testid="about-credentials">
          {BRAND.role} · CRECI {BRAND.creci} · {BRAND.city}-{BRAND.state}
        </p>
        <div
          data-testid="about-bio-placeholder"
          data-content-pending="biografia-aprovada"
          className="mt-8 border border-dashed border-deepblue/25 bg-white/60 px-6 py-5 text-sm italic text-deepblue/60"
        >
          [BIOGRAFIA APROVADA — AGUARDANDO CONTEÚDO]
        </div>
        <div className="mt-8">
          <WhatsAppButton label="Conversar com Rogério" testId="about-whatsapp-button" variant="navy" />
        </div>
      </div>
    </div>
  </section>
);
