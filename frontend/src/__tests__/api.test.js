import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../services/api.js";
import { hayAvisoExpiracion, marcarSesionActiva } from "../services/sesion.js";

const respuesta = (cuerpo, { status = 200, tipo = "application/json" } = {}) =>
    new Response(
        status === 204 ? null : typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
        { status, headers: { "content-type": tipo } },
    );

beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
    // jsdom no permite redirigir de verdad
    Object.defineProperty(window, "location", {
        value: { replace: vi.fn() },
        writable: true,
    });
});
afterEach(() => vi.unstubAllGlobals());

describe("cliente HTTP", () => {
    it("GET devuelve el JSON y envia las cookies", async () => {
        fetch.mockResolvedValue(respuesta([{ id: 1 }]));
        const datos = await api.get("/productos");
        expect(datos).toEqual([{ id: 1 }]);
        expect(fetch.mock.calls[0][0]).toBe("/api/productos");
        expect(fetch.mock.calls[0][1].credentials).toBe("include");
    });
    it("POST envia el cuerpo como JSON", async () => {
        fetch.mockResolvedValue(respuesta({ ok: true }));
        await api.post("/productos", { nombre: "Cafe" });
        const opciones = fetch.mock.calls[0][1];
        expect(opciones.method).toBe("POST");
        expect(opciones.body).toBe(JSON.stringify({ nombre: "Cafe" }));
    });
    it("PUT y DELETE usan el metodo correcto", async () => {
        fetch.mockResolvedValue(respuesta("", { status: 204 }));
        await api.put("/productos/1", {});
        const resultado = await api.delete("/productos/1");
        expect(fetch.mock.calls[0][1].method).toBe("PUT");
        expect(fetch.mock.calls[1][1].method).toBe("DELETE");
        expect(resultado).toBeNull();
    });
    it("devuelve texto cuando la respuesta no es JSON", async () => {
        fetch.mockResolvedValue(respuesta("Autenticación satisfactoria", { tipo: "text/plain" }));
        expect(await api.post("/clientes/login", {})).toBe("Autenticación satisfactoria");
    });
    it("lanza el mensaje del servidor en errores HTTP", async () => {
        fetch.mockResolvedValue(respuesta("Ese correo ya está registrado", { status: 409, tipo: "text/plain" }));
        await expect(api.post("/clientes/register", {})).rejects.toThrow("Ese correo ya está registrado");
    });
    it("avisa cuando no hay conexion con el servidor", async () => {
        fetch.mockRejectedValue(new TypeError("fallo de red"));
        await expect(api.get("/productos")).rejects.toThrow("No se pudo conectar con el servidor");
    });
    it("un 401 con sesion activa redirige al login y deja el aviso", async () => {
        marcarSesionActiva();
        fetch.mockResolvedValue(respuesta("", { status: 401, tipo: "text/plain" }));
        await expect(api.get("/pedidos")).rejects.toThrow("Tu sesión ha expirado");
        expect(window.location.replace).toHaveBeenCalledWith("/login");
        expect(hayAvisoExpiracion()).toBe(true);
    });
    it("un 401 en el login no redirige: es contraseña incorrecta", async () => {
        fetch.mockResolvedValue(respuesta("Contraseña incorrecta", { status: 401, tipo: "text/plain" }));
        await expect(api.post("/clientes/login", {})).rejects.toThrow("Contraseña incorrecta");
        expect(window.location.replace).not.toHaveBeenCalled();
    });
});
