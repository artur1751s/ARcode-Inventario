import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import useData from "../hooks/useData.js";
import { api } from "../services/api.js";
import { mostrarAlerta } from "../services/alertas.js";

vi.mock("../services/api.js", () => ({ api: { get: vi.fn() } }));
vi.mock("../services/alertas.js", () => ({ mostrarAlerta: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe("useData", () => {
    it("carga la lista desde la API", async () => {
        api.get.mockResolvedValue([{ id: 1 }, { id: 2 }]);
        const { result } = renderHook(() => useData("/productos"));
        expect(result.current.loading).toBe(true);
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.data).toHaveLength(2);
        expect(api.get).toHaveBeenCalledWith("/productos");
    });
    it("si la respuesta no es una lista deja un arreglo vacio", async () => {
        api.get.mockResolvedValue({ mensaje: "otra cosa" });
        const { result } = renderHook(() => useData("/productos"));
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.data).toEqual([]);
    });
    it("muestra una alerta de error si la API falla", async () => {
        api.get.mockRejectedValue(new Error("Servidor caído"));
        const { result } = renderHook(() => useData("/productos"));
        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(mostrarAlerta).toHaveBeenCalledWith("Servidor caído", "error");
    });
    it("reload vuelve a consultar", async () => {
        api.get.mockResolvedValue([]);
        const { result } = renderHook(() => useData("/pedidos"));
        await waitFor(() => expect(result.current.loading).toBe(false));
        act(() => result.current.reload());
        await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
    });
});
