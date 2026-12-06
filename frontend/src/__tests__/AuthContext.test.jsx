import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { api } from "../services/api.js";
import { hayAvisoExpiracion } from "../services/sesion.js";

vi.mock("../services/api.js", () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
});
afterEach(() => vi.restoreAllMocks());

describe("AuthContext", () => {
    it("empieza sin usuario", () => {
        const { result } = renderHook(() => useAuth(), { wrapper });
        expect(result.current.user).toBeNull();
    });
    it("iniciarSesion guarda el usuario y devuelve el mensaje", async () => {
        api.post.mockResolvedValue("Autenticación satisfactoria");
        api.get.mockResolvedValue({ nombre: "Ana", correo: "ana@correo.co" });
        const { result } = renderHook(() => useAuth(), { wrapper });
        let mensaje;
        await act(async () => {
            mensaje = await result.current.iniciarSesion("ana@correo.co", "Clave1234*");
        });
        expect(mensaje).toBe("Autenticación satisfactoria");
        expect(api.post).toHaveBeenCalledWith("/clientes/login", { correo: "ana@correo.co", contrasena: "Clave1234*" });
        await waitFor(() => expect(result.current.user.correo).toBe("ana@correo.co"));
    });
    it("si el login falla no queda usuario", async () => {
        api.post.mockRejectedValue(new Error("Contraseña incorrecta"));
        const { result } = renderHook(() => useAuth(), { wrapper });
        await expect(result.current.iniciarSesion("a@b.co", "x")).rejects.toThrow("Contraseña incorrecta");
        expect(result.current.user).toBeNull();
    });
    it("cerrarSesion limpia el usuario aunque falle la peticion", async () => {
        api.get.mockResolvedValue({ nombre: "Ana", correo: "ana@correo.co" });
        api.post.mockRejectedValue(new Error("sin red"));
        const { result } = renderHook(() => useAuth(), { wrapper });
        await act(() => result.current.cargarUsuario());
        expect(result.current.user).not.toBeNull();
        await act(() => result.current.cerrarSesion());
        expect(result.current.user).toBeNull();
        expect(hayAvisoExpiracion()).toBe(false);
    });
    it("useAuth fuera del proveedor lanza un error claro", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        expect(() => renderHook(() => useAuth())).toThrow("useAuth debe usarse dentro de <AuthProvider>");
    });
});
