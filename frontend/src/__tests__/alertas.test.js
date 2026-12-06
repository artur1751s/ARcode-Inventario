import { beforeEach, describe, expect, it } from "vitest";
import { mostrarAlerta, mostrarConfirmacion } from "../services/alertas.js";

// jsdom no implementa <dialog>: se simula lo minimo que usa el servicio
beforeEach(() => {
    document.body.innerHTML = "";
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    HTMLDialogElement.prototype.close = function (valor) {
        this.returnValue = valor ?? this.returnValue;
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
    };
});

describe("alertas personalizadas", () => {
    it("muestra el mensaje y el titulo segun el tipo", () => {
        mostrarAlerta("Sesión caducada", "aviso");
        const dialogo = document.querySelector("dialog");
        expect(dialogo.className).toContain("alerta-aviso");
        expect(dialogo.querySelector("h2").textContent).toBe("Sesión cerrada");
        expect(dialogo.querySelector("p").textContent).toBe("Sesión caducada");
    });
    it("no interpreta HTML dentro del mensaje", () => {
        mostrarAlerta("<img src=x onerror=alert(1)>");
        expect(document.querySelector("dialog p img")).toBeNull();
    });
    it("la promesa se resuelve al cerrar y el dialogo se elimina", async () => {
        const promesa = mostrarAlerta("Listo");
        document.querySelector("dialog").close("aceptar");
        expect(await promesa).toBe("aceptar");
        expect(document.querySelector("dialog")).toBeNull();
    });
    it("la confirmacion devuelve true solo si se acepta", async () => {
        const si = mostrarConfirmacion("¿Eliminar?");
        document.querySelector("dialog").close("aceptar");
        expect(await si).toBe(true);
        const no = mostrarConfirmacion("¿Eliminar?");
        document.querySelector("dialog").close("volver");
        expect(await no).toBe(false);
    });
});
