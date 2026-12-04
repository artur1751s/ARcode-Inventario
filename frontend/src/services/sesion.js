// Recuerda, solo en esta pestana, si el usuario tenia la sesion abierta.
// Asi se distingue "la sesion expiro" de "nunca inicio sesion".
const ACTIVA = "arcode.sesionActiva";
const EXPIRADA = "arcode.sesionExpirada";

function guardar(clave, valor) {
    try {
        if (valor === null) sessionStorage.removeItem(clave);
        else sessionStorage.setItem(clave, valor);
    } catch {
        // Sin almacenamiento disponible, simplemente no se muestra el aviso
    }
}

function leer(clave) {
    try {
        return sessionStorage.getItem(clave);
    } catch {
        return null;
    }
}

export const marcarSesionActiva = () => guardar(ACTIVA, "1");

// Al cerrar sesion a proposito no debe aparecer ningun aviso
export const olvidarSesion = () => guardar(ACTIVA, null);

// El servidor respondio 401 con la sesion abierta: dejar el aviso para el login
export function registrarExpiracion() {
    if (leer(ACTIVA)) {
        olvidarSesion();
        guardar(EXPIRADA, "1");
    }
}

// Devuelve true una sola vez despues de una expiracion
export const hayAvisoExpiracion = () => leer(EXPIRADA) === "1";
export const limpiarAvisoExpiracion = () => guardar(EXPIRADA, null);
