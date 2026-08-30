export const BRAND = {
  name: "Rogério Barcelos",
  role: "Corretor de Imóveis",
  creci: "13.601",
  city: "Campo Grande",
  state: "MS",
  whatsappNumber: "5567982132978",
  whatsappDisplay: "(67) 98213-2978",
  email: null,
  instagram: null,
};

export const DEFAULT_WHATSAPP_MESSAGE =
  "Olá, Rogério. Gostaria de conversar sobre imóveis.";

export const whatsappUrl = (message = DEFAULT_WHATSAPP_MESSAGE, number = BRAND.whatsappNumber) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
