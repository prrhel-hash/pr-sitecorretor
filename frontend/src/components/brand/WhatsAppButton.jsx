import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "../../constants/brand";

const VARIANTS = {
  accent: "bg-accent text-navy hover:bg-accentsoft",
  outline:
    "border border-accentsoft/60 text-accentsoft hover:bg-accentsoft/10 hover:border-accentsoft",
  navy: "bg-navy text-white hover:bg-deepblue",
};

export const WhatsAppButton = ({
  label = "Falar com Rogério",
  message,
  variant = "accent",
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
