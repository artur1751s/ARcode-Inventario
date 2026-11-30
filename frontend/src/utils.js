export const moneda = valor => new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", maximumFractionDigits: 0
}).format(Number(valor) || 0);

export const numero = valor => new Intl.NumberFormat("es-CO").format(Number(valor) || 0);

export function tipoEstado(estado = "") {
  const texto = String(estado).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/\b(cancel|anulad)/.test(texto)) return "cancelado";
  if (/\bpendiente|\b(no|sin) (entreg|complet|finaliz)/.test(texto)) return "pendiente";
  if (/\b(entregad|complet|finaliz)/.test(texto)) return "entregado";
  if (/\b(proceso|enviad|envio|camino|prepara|transito|despach)/.test(texto)) return "proceso";
  return "otro";
}

export const estadoPedidoClass = estado => `badge badge-${tipoEstado(estado)}`;