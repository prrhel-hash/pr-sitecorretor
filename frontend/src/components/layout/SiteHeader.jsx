import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Wordmark } from "../brand/Wordmark";
import { WhatsAppButton } from "../brand/WhatsAppButton";

const NAV = [
  { label: "Início", to: "/", testId: "nav-inicio" },
  { label: "Imóveis", to: "/imoveis", testId: "nav-imoveis" },
  { label: "Sobre", to: "/#sobre", testId: "nav-sobre" },
  { label: "Contato", to: "/#contato", testId: "nav-contato" },
];

export const SiteHeader = () => {
  const [open, setOpen] = useState(false);
  return (
    <header
      data-testid="site-header"
      className="sticky top-0 z-50 border-b border-white/5 bg-navy/95 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" aria-label="Página inicial — Rogério Barcelos" data-testid="header-logo-link">
          <Wordmark />
        </Link>
        <nav aria-label="Navegação principal" className="hidden items-center gap-9 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              data-testid={item.testId}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75 transition-colors duration-300 hover:text-accentsoft"
            >
              {item.label}
            </Link>
          ))}
          <WhatsAppButton label="WhatsApp" testId="header-whatsapp-button" className="!px-5 !py-2.5" />
        </nav>
        <button
          type="button"
          data-testid="mobile-menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((v) => !v)}
          className="text-white md:hidden"
        >
          {open ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          data-testid="mobile-menu"
          aria-label="Navegação móvel"
          className="border-t border-white/5 bg-navy px-5 pb-6 pt-2 md:hidden"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              data-testid={`mobile-${item.testId}`}
              onClick={() => setOpen(false)}
              className="block border-b border-white/5 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/85 transition-colors duration-300 hover:text-accentsoft"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-5">
            <WhatsAppButton label="WhatsApp" testId="mobile-whatsapp-button" className="w-full justify-center" />
          </div>
        </nav>
      )}
    </header>
  );
};
