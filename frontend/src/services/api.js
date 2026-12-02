const API = "/api";

export async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
        credentials: "include",
        ...options,
        headers: {
            ...(options.body instanceof FormData
                ? {}
                : { "Content-Type": "application/json" }),
            ...options.headers,
        },
    });

    if (response.status === 401) {
        if (
            !path.includes("/clientes/login") &&
            !path.includes("/clientes/register")
        )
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