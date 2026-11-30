export async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  if (response.status === 401 && url !== "/api/clientes/login") {
    window.location.replace("/clientes/login");
    throw new Error("La sesión expiró. Inicia sesión nuevamente.");
  }

  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    let message = `Error HTTP: ${response.status}`;
    try {
      message = contentType.includes("application/json")
        ? (await response.json()).message || message
        : (await response.text()) || message;
    } catch {
      // Se conserva el mensaje HTTP cuando el servidor no devuelve un cuerpo.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json") ? response.json() : response.text();
}

export const jsonOptions = (method, data) => ({
  method,
  body: JSON.stringify(data)
});