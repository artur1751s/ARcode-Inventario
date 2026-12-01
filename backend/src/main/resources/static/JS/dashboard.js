import { mostrarAlerta, mostrarConfirmacion } from "./alertas.js";

console.log("dashboard.js cargado✅");

// Acciones rapidas que abren el formulario de otro modulo
const accionesModulo = {
    producto: {
        url:"/main/module/inventario",
        boton: "#new-product",
        modal: "#modal-inventario-create"
    },
    pedido: { url: "/main/module/pedidos",
        boton: "#new-order",
        modal: "#modal-pedidos-create"
    }
};

document.addEventListener("click", (event) => {
    if (!event.target.closest("#module-dashboard")) {
        return;
    }

    const accion = event.target.closest("[data-accion]")?.dataset.accion;

    if (accion === "cancelar") {
        document.getElementById("modal-dashboard-cancel").classList.add("activo");
        return;
    }

    if (accion) {
        irAModulo(accionesModulo[accion]);
        return;
    }

    if (event.target.closest("[data-cerrar]")) {
        document.getElementById("modal-dashboard-cancel").classList.remove("activo");
    }
});

// Navega con el boton del menu lateral y, cuando carga la seccion, abre su modal
function irAModulo({ url, boton, modal }) {
    const main = document.querySelector("main");
    const observer = new MutationObserver(() => {
        if (!main.querySelector(modal)) {
            return;
        }

        observer.disconnect();
        main.querySelector(boton).click();
    });

    observer.observe(main, { childList: true });
    document.querySelector(`aside nav button[data-url="${url}"]`).click();
}

document.addEventListener("submit", (event) => {
    if (event.target.id === "form-dashboard-cancel") {
        event.preventDefault();
        cancelarPedido(event.target);
    }
});

async function cancelarPedido(form) {
    const id = form.querySelector("select").value;
    const boton = form.querySelector("[type=submit]");

    if (!(await mostrarConfirmacion(`¿Seguro que deseas cancelar el pedido #${id}?`))) {
        return;
    }

    boton.disabled = true;

    try {
        const response = await fetch(`/main/dashboard/pedidos/${id}/cancelar`, { method: "POST" });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        await mostrarAlerta("Pedido cancelado correctamente");
        await recargarDashboard();
    } catch (error) {
        console.error("Error al cancelar pedido:", error);
        await mostrarAlerta("No se pudo cancelar el pedido", "error");
        boton.disabled = false;
    }
}

// Vuelve a pedir el dashboard para mostrar los datos actualizados
async function recargarDashboard() {
    const response = await fetch("/main/module/dashboard");
    const html = await response.text();

    // Solo se reemplaza si el usuario sigue en el dashboard
    if (document.getElementById("module-dashboard")) {
        document.querySelector("main").innerHTML = html;
    }
}
