import { beforeEach, describe, expect, it } from "vitest";
import {
    hayAvisoExpiracion,
    limpiarAvisoExpiracion,
    marcarSesionActiva,
    olvidarSesion,
    registrarExpiracion,
} from "../services/sesion.js";

beforeEach(() => sessionStorage.clear());

describe("aviso de sesion cerrada", () => {
    it("no hay aviso si nunca se inicio sesion", () => {
        registrarExpiracion();
        expect(hayAvisoExpiracion()).toBe(false);
    });
    it("hay aviso si la sesion expira estando activa", () => {
        marcarSesionActiva();
        registrarExpiracion();
        expect(hayAvisoExpiracion()).toBe(true);
    });
    it("el aviso se mantiene hasta limpiarlo", () => {
        marcarSesionActiva();
        registrarExpiracion();
        expect(hayAvisoExpiracion()).toBe(true);
        expect(hayAvisoExpiracion()).toBe(true);
        limpiarAvisoExpiracion();
        expect(hayAvisoExpiracion()).toBe(false);
    });
    it("cerrar sesion a proposito no genera aviso", () => {
        marcarSesionActiva();
        olvidarSesion();
        registrarExpiracion();
        expect(hayAvisoExpiracion()).toBe(false);
    });
});
