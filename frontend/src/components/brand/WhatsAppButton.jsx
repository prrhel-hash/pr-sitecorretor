import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "../../constants/brand";

const VARIANTS = {
  gold: "bg-gold text-navy hover:bg-champagne",
  outline:
    "border border-champagne/60 text-champagne hover:bg-champagne/10 hover:border-champagne",
  navy: "bg-navy text-white hover:bg-deepblue",
};

export const WhatsAppButton = ({
  label = "Falar com Rogério",
  message,
  variant = "gold",
  testId = "whatsapp-cta",
  className = "",
}) => (
  <a
    data-testid={testId}
    href={whatsappUrl(message)}
    target="_blank"
    rel="noopener noreferrer"
    className={`inline-flex items-center gap-2.5 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 ${VARIANTS[variant]} ${className}`}
  >
    <MessageCircle size={17} strokeWidth={1.75} aria-hidden="true" />
    <span>{label}</span>
  </a>
);
