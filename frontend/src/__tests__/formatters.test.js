import { describe, expect, it } from "vitest";
import { getErrorMessage, money } from "../utils/formatters.js";

describe("money", () => {
    it("da formato de pesos sin decimales", () => {
        expect(money(1500)).toMatch(/^\$1[.,\s]?500$/);
    });
    it("trata valores vacios como cero", () => {
        expect(money(undefined)).toBe("$0");
        expect(money(null)).toBe("$0");
    });
});

describe("getErrorMessage", () => {
    it("devuelve el mensaje del error", () => {
        expect(getErrorMessage(new Error("falló"))).toBe("falló");
    });
    it("usa un mensaje por defecto si no hay texto", () => {
        expect(getErrorMessage(new Error(""))).toBe("No se pudo completar la operación.");
    });
});
