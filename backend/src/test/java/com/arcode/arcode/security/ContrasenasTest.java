package com.arcode.arcode.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class ContrasenasTest {

    @Test
    void cifrarNoGuardaLaContrasenaEnTextoPlano() {
        String cifrada = Contrasenas.cifrar("Clave1234*");
        assertTrue(Contrasenas.estaCifrada(cifrada));
        assertFalse(cifrada.contains("Clave1234*"));
    }

    @Test
    void dosCifradosDeLaMismaContrasenaSonDistintosPorLaSal() {
        assertNotEquals(Contrasenas.cifrar("Clave1234*"), Contrasenas.cifrar("Clave1234*"));
    }

    @Test
    void coincideConLaContrasenaCorrecta() {
        assertTrue(Contrasenas.coincide("Clave1234*", Contrasenas.cifrar("Clave1234*")));
    }

    @Test
    void noCoincideConUnaContrasenaIncorrecta() {
        assertFalse(Contrasenas.coincide("otra", Contrasenas.cifrar("Clave1234*")));
    }

    @Test
    void aceptaContrasenasAntiguasEnTextoPlano() {
        assertTrue(Contrasenas.coincide("vieja123", "vieja123"));
        assertFalse(Contrasenas.estaCifrada("vieja123"));
    }

    @Test
    void valoresNulosNuncaCoinciden() {
        assertFalse(Contrasenas.coincide(null, "x"));
        assertFalse(Contrasenas.coincide("x", null));
        assertFalse(Contrasenas.estaCifrada(null));
    }

    @Test
    void elFormatoGuardadoTieneCuatroPartes() {
        assertEquals(4, Contrasenas.cifrar("Clave1234*").split("\\$").length);
    }
}
