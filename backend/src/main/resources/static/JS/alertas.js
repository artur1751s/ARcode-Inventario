const iconos = {
    exito: '<path d="M5 12l5 5l10 -10"/>',
    error: '<path d="M18 6l-12 12"/><path d="M6 6l12 12"/>',
    pregunta: '<path d="M12 8v5"/><path d="M12 17h.01"/>'
};

const titulos = {
    exito: "¡Listo!",
    error: "Algo salió mal",
    pregunta: "Confirmar acción"
};

export function mostrarAlerta(mensaje, tipo = "exito") {
    return abrirDialogo(mensaje, tipo, [
        {
            texto: "Aceptar",
            valor: "aceptar"
        }
    ]);
}

export async function mostrarConfirmacion(mensaje) {
    const respuesta = await abrirDialogo(mensaje, "pregunta", [
        {
            texto: "Volver",
            valor: "volver",
            clase: "alerta-secundario"
        },
        {
            texto: "Sí, continuar",
            valor: "aceptar",
            clase: "alerta-peligro"
        }
    ]);

    return respuesta === "aceptar";
}

function abrirDialogo(mensaje, tipo, botones) {
    const dialogo = document.createElement("dialog");
    dialogo.className = `alerta alerta-${tipo}`;
    dialogo.setAttribute("aria-labelledby", "alerta-titulo");
    dialogo.setAttribute("aria-describedby", "alerta-mensaje");

    dialogo.innerHTML = `
        <form method="dialog">
            <div class="alerta-icono">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconos[tipo]}</svg>
            </div>
            <h2 id="alerta-titulo">${titulos[tipo]}</h2>
            <p id="alerta-mensaje"></p>
            <div class="alerta-botones"></div>
        </form>`;

    // textContent evita que el mensaje se interprete como HTML
    dialogo.querySelector("p").textContent = mensaje;

    for (const { texto, valor, clase } of botones) {
        const boton = document.createElement("button");
        boton.value = valor;
        boton.textContent = texto;
        if (clase) boton.className = clase;
        dialogo.querySelector(".alerta-botones").append(boton);
    }

    document.body.append(dialogo);
    dialogo.showModal();

    // Se cierra con un boton o con la tecla Escape
    return new Promise((resolve) => {
        dialogo.addEventListener("close", () => {
            dialogo.remove();
            resolve(dialogo.returnValue);
        }, { once: true });
    });
}