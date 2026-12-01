export const money = value => "$" + Number(value || 0).toLocaleString("es-CO", { maximumFractionDigits: 0 });
export const getErrorMessage = error => error.message || "No se pudo completar la operación.";
