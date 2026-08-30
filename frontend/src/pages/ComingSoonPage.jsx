import { Link } from "react-router-dom";
import { WhatsAppButton } from "../components/brand/WhatsAppButton";

export default function ComingSoonPage({ title, note }) {
  return (
    <section
      data-testid="coming-soon-page"
      className="relative overflow-hidden bg-navy text-white"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,164,76,0.12),transparent_55%)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-3xl px-5 py-28 text-center sm:px-8 sm:py-36">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
          Próxima etapa
        </p>
        <h1 className="mt-5 font-serif text-3xl sm:text-5xl" data-testid="coming-soon-title">
          {title}
        </h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-white/65" data-testid="coming-soon-note">
          {note} Enquanto isso, fale diretamente com o corretor.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <WhatsAppButton label="Falar com Rogério" testId="coming-soon-whatsapp-button" />
          <Link
            to="/"
            data-testid="coming-soon-home-link"
            className="inline-flex items-center justify-center border border-accentsoft/60 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-accentsoft transition-colors duration-300 hover:border-accentsoft hover:bg-accentsoft/10"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </section>
  );
}
