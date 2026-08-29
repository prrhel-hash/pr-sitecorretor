import { Link } from "react-router-dom";
import { WhatsAppButton } from "../brand/WhatsAppButton";

// Área visual preparada para futura imagem oficial do hero.
// Enquanto o asset não existir: composição abstrata apenas com CSS.
export const Hero = () => (
  <section
    data-testid="hero-section"
    className="relative overflow-hidden bg-navy text-white"
  >
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,164,76,0.16),transparent_55%)]" aria-hidden="true" />
    <div className="absolute -right-40 top-1/2 hidden h-[560px] w-[560px] -translate-y-1/2 rounded-full border border-gold/20 lg:block" aria-hidden="true" />
    <div className="absolute -right-24 top-1/2 hidden h-[380px] w-[380px] -translate-y-1/2 rounded-full border border-champagne/15 lg:block" aria-hidden="true" />
    <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-gold/40 to-transparent" aria-hidden="true" />
    <div className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32 lg:py-40">
      <p className="reveal text-xs font-semibold uppercase tracking-[0.3em] text-gold">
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
          className="inline-flex items-center justify-center border border-champagne/60 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-champagne transition-colors duration-300 hover:border-champagne hover:bg-champagne/10"
        >
          Ver Imóveis
        </Link>
        <WhatsAppButton label="Falar com Rogério" testId="hero-whatsapp-button" />
      </div>
    </div>
  </section>
);
