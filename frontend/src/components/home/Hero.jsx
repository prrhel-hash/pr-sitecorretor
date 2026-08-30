import { Link } from "react-router-dom";
import { WhatsAppButton } from "../brand/WhatsAppButton";

// Hero: logo horizontal fica no header (identificação principal). Aqui entram a
// foto oficial do topo e a logo 1:1 como reforço editorial. Entradas suaves via
// .reveal (CSS), que já respeita prefers-reduced-motion.
export const Hero = () => (
  <section
    data-testid="hero-section"
    className="relative overflow-hidden bg-navy text-white"
  >
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,142,0,0.10),transparent_55%)]" aria-hidden="true" />
    <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-accent/40 to-transparent" aria-hidden="true" />
    <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-12 lg:py-32">
      <div className="lg:col-span-7">
        <p className="reveal text-xs font-semibold uppercase tracking-[0.3em] text-accent">
          Campo Grande — Mato Grosso do Sul
        </p>
        <h1
          data-testid="hero-title"
          className="reveal mt-6 max-w-3xl font-serif text-4xl leading-[1.12] sm:text-5xl lg:text-6xl"
          style={{ animationDelay: "0.12s" }}
        >
          Encontre o imóvel que combina com o seu próximo capítulo.
        </h1>
        <p
          data-testid="hero-subtitle"
          className="reveal mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg"
          style={{ animationDelay: "0.24s" }}
        >
          Atendimento personalizado para quem busca comprar, vender ou investir
          em imóveis.
        </p>
        <div className="reveal mt-10 flex flex-col gap-4 sm:flex-row" style={{ animationDelay: "0.36s" }}>
          <Link
            to="/imoveis"
            data-testid="hero-ver-imoveis-button"
            className="inline-flex items-center justify-center border border-accentsoft/60 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-accentsoft transition-colors duration-300 hover:border-accentsoft hover:bg-accentsoft/10"
          >
            Ver Imóveis
          </Link>
          <WhatsAppButton label="Falar com Rogério" testId="hero-whatsapp-button" />
        </div>
      </div>
      <div className="lg:col-span-5">
        <div
          className="reveal relative mx-auto max-w-sm lg:ml-auto"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="absolute -inset-3 border border-accentsoft/20" aria-hidden="true" />
          <img
            src="/assets/hero-rogerio.jpg"
            alt="Rogério Barcelos, corretor de imóveis, em seu escritório"
            data-testid="hero-photo"
            width="900"
            height="1352"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="aspect-[2/3] w-full object-cover shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]"
          />
          <img
            src="/assets/logo-quadrada.png"
            alt="Marca Rogério Barcelos — versão 1:1"
            data-testid="hero-logo-square"
            width="700"
            height="700"
            loading="lazy"
            decoding="async"
            className="absolute -bottom-3 -left-3 w-24 border border-accentsoft/25 bg-navy p-2.5 drop-shadow-[0_16px_32px_rgba(0,0,0,0.45)] sm:w-32"
          />
        </div>
      </div>
    </div>
  </section>
);
