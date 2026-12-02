package com.arcode.arcode.security;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

// Cifrado de contraseñas con PBKDF2, incluido en Java
public final class Contrasenas {
    private static final String PREFIJO = "pbkdf2$";
    private static final int ITERACIONES = 600_000;

    private Contrasenas() {}

    public static String cifrar(String contrasena) {
        byte[] sal = new byte[16];
        new SecureRandom().nextBytes(sal);

        return PREFIJO + ITERACIONES + "$" + Base64.getEncoder().encodeToString(sal)
                + "$" + Base64.getEncoder().encodeToString(derivar(contrasena, sal, ITERACIONES));
    }

    public static boolean estaCifrada(String guardada) {
        return guardada != null && guardada.startsWith(PREFIJO);
    }

    // Acepta tambien las contraseñas antiguas en texto plano para poder migrarlas
    public static boolean coincide(String contrasena, String guardada) {
        if (contrasena == null || guardada == null) {
            return false;
        }

        if (!estaCifrada(guardada)) {
            return guardada.equals(contrasena);
        }

        String[] partes = guardada.split("\\$");
        byte[] sal = Base64.getDecoder().decode(partes[2]);
        byte[] esperado = Base64.getDecoder().decode(partes[3]);

        return MessageDigest.isEqual(esperado, derivar(contrasena, sal, Integer.parseInt(partes[1])));
    }

    private static byte[] derivar(String contrasena, byte[] sal, int iteraciones) {
        try {
            PBEKeySpec spec = new PBEKeySpec(contrasena.toCharArray(), sal, iteraciones, 256);
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("No se pudo cifrar la contraseña", e);
        }
    }
}
