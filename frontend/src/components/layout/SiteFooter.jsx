import { Link } from "react-router-dom";
import { MessageCircle, Mail, Instagram } from "lucide-react";
import { Wordmark } from "../brand/Wordmark";
import { BRAND, whatsappUrl } from "../../constants/brand";

export const SiteFooter = () => (
  <footer id="contato" data-testid="site-footer" className="bg-navy text-white">
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-3">
      <div>
        <Wordmark size="lg" loading="lazy" />
        <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
          {BRAND.role} em {BRAND.city}-{BRAND.state}. Atendimento consultivo
          para compra, venda e investimento em imóveis.
        </p>
      </div>
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Contato
        </h3>
        <ul className="mt-5 space-y-3 text-sm text-white/75">
          <li>
            <a
              data-testid="footer-whatsapp-link"
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors duration-300 hover:text-accentsoft"
            >
              <MessageCircle size={15} strokeWidth={1.75} aria-hidden="true" />
              WhatsApp {BRAND.whatsappDisplay}
            </a>
          </li>
          {BRAND.email && (
            <li>
              <a href={`mailto:${BRAND.email}`} data-testid="footer-email-link" className="inline-flex items-center gap-2 hover:text-accentsoft">
                <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
                {BRAND.email}
              </a>
            </li>
          )}
          {BRAND.instagram && (
            <li>
              <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" data-testid="footer-instagram-link" className="inline-flex items-center gap-2 hover:text-accentsoft">
                <Instagram size={15} strokeWidth={1.75} aria-hidden="true" />
                Instagram
              </a>
            </li>
          )}
          <li className="text-white/50">
            {BRAND.city} — Mato Grosso do Sul
          </li>
        </ul>
      </div>
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Navegação
        </h3>
        <ul className="mt-5 space-y-3 text-sm text-white/75">
          <li><Link to="/" data-testid="footer-nav-inicio" className="transition-colors duration-300 hover:text-accentsoft">Início</Link></li>
          <li><Link to="/imoveis" data-testid="footer-nav-imoveis" className="transition-colors duration-300 hover:text-accentsoft">Imóveis</Link></li>
          <li><Link to="/#sobre" data-testid="footer-nav-sobre" className="transition-colors duration-300 hover:text-accentsoft">Sobre</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8">
        <p className="text-xs text-white/40" data-testid="footer-copyright">
          © {new Date().getFullYear()} {BRAND.name} — {BRAND.role} · CRECI {BRAND.creci} · {BRAND.city}-{BRAND.state}
        </p>
        <Link
          to="/admin"
          data-testid="footer-admin-link"
          className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40 transition-colors duration-300 hover:text-accent"
        >
          Área do corretor
        </Link>
      </div>
    </div>
  </footer>
);
