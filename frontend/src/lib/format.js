export const formatBRL = (n) =>
  n != null
    ? Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })
    : null;

export const formatArea = (n) => (n != null ? `${Number(n).toLocaleString("pt-BR")} m²` : null);
