import { registrarExpiracion } from "./sesion.js";

// Por defecto se usa el proxy de Vite ("/api"). Para llamar directo al backend
// (y que se aplique CORS) define VITE_API_URL=http://localhost:8080/api en frontend/.env.development
const API = import.meta.env.VITE_API_URL || "/api";

export async function request(path, options = {}) {
    let response;

    try {
        response = await fetch(`${API}${path}`, {
            credentials: "include",
            ...options,
            headers: {
                ...(options.body instanceof FormData
                    ? {}
                    : { "Content-Type": "application/json" }),
                ...options.headers,
            },
        });
    } catch {
        // fetch solo falla si no hay conexion o el servidor esta apagado
        throw new Error(
            "No se pudo conectar con el servidor. Inténtalo de nuevo en unos segundos.",
        );
    }

    // En el login y el registro el 401 trae el motivo (correo o contraseña incorrectos)
    const esAutenticacion =
        path.includes("/clientes/login") || path.includes("/clientes/register");

    if (response.status === 401 && !esAutenticacion) {
        registrarExpiracion();
        window.location.replace("/login");
        throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
    }

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Error HTTP: ${response.status}`);
    }

    if (response.status === 204) return null;
    const type = response.headers.get("content-type") || "";
    return type.includes("application/json")
        ? response.json()
        : response.text();
}

export const api = {
    get: (path) => request(path),
    post: (path, data) => request(path, {
        method: "POST",
        body: typeof data === "string" ? data : JSON.stringify(data),
    }),

    put: (path, data) => request(path, {
        method: "PUT",
        body: typeof data === "string" ? data : JSON.stringify(data),
    }),
    
    delete: (path) => request(path, { method: "DELETE" }),
};