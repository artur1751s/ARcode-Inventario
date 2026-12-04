import { createContext, useCallback, useMemo, useState } from "react";
import { api } from "../services/api.js";
import { marcarSesionActiva, olvidarSesion } from "../services/sesion.js";

export const AuthContext = createContext(null);

// Estado global de la sesion: cualquier componente puede leer el usuario
// o iniciar y cerrar sesion sin pasarse props ni repetir peticiones.
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    const cargarUsuario = useCallback(async () => {
        const datos = await api.get("/clientes/me");
        marcarSesionActiva();
        setUser(datos);
        return datos;
    }, []);

    const iniciarSesion = useCallback(async (correo, contrasena) => {
        const mensaje = await api.post("/clientes/login", { correo, contrasena });
        await cargarUsuario();
        return mensaje;
    }, [cargarUsuario]);

    const cerrarSesion = useCallback(async () => {
        try {
            await api.post("/clientes/logout", {});
        } catch {
            // Aunque falle la peticion, en pantalla se limpia la sesion
        }
        olvidarSesion();
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, cargarUsuario, iniciarSesion, cerrarSesion }),
        [user, cargarUsuario, iniciarSesion, cerrarSesion],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
