import { mostrarAlerta, mostrarConfirmacion } from "./alertas.js";

console.log("main.js cargado✅");

const main = document.querySelector("main");

// Si la sesion expira, cualquier peticion devuelve 401 y se vuelve al login
const fetchOriginal = window.fetch;

window.fetch = async (...args) => {
    const response = await fetchOriginal(...args);

    if (response.status === 401) {
        window.location.replace("/clientes/login");
        return new Promise(() => {});
    }

    return response;
};

//Carga inicial de la pagina, comprueba el ultimo estado y lo carga
window.addEventListener('load', () => {
    let ruta = window.location.pathname.split("/").pop();

    if (ruta === "main") {
        ruta = "dashboard";
    }
    
    // Mensaje que envia el servidor despues de crear o eliminar
    const mensaje = new URLSearchParams(window.location.search).get("message");

    if (mensaje) {
        mostrarAlerta(mensaje);
    }

    cargarSeccion("/main/module/"+ruta);
    
    const buttons = document.querySelectorAll("aside nav button");
    
    buttons.forEach(button => {
        button.classList.remove("selected");
        
        const section = button.dataset.url.split("/").pop();

        if (ruta === section) {
            moverSelector(button.offsetTop);
            button.classList.add("selected");
        }
    });
    
    const darkMode = document.getElementById("darkMode");

    if (localStorage.getItem("darkMode") === "on") {
        document.body.classList.add("dark");
        darkMode.textContent = "☀️";
    }
});

//Funcionalidad del boton para ocultar y mostrar el menu lateral
const asideBtn = document.querySelector(".aside-btn");
const aside = document.querySelector("aside");

asideBtn.addEventListener('click', () => {
    aside.classList.toggle("disable");
    main.classList.toggle("recogido");
    asideBtn.classList.toggle("recogido");
});

//Funcion para mostrar cada seccion dentro de main
function cargarSeccion(url, CambiarUrl = true) {
    fetch(url)
    .then(data => data.text())
    .then(html => {
        const ruta = url.split("/").pop();
        main.innerHTML = html;

        // Solo se agrega al historial cuando la direccion cambia
        if (CambiarUrl) {
            const actual = window.location.pathname;
            const metodo = actual === "/main" || actual === "/main/" + ruta ? "replaceState" : "pushState";
            history[metodo]({}, "", "/main/" + ruta);
        }
    });
}

//Los botones atras y adelante del navegador cargan la seccion correspondiente
window.addEventListener('popstate', () => {
    const ultima = window.location.pathname.split("/").pop();
    const ruta = ultima === "main" ? "dashboard" : ultima;

    cargarSeccion("/main/module/" + ruta, false);

    document.querySelectorAll("aside nav button").forEach(button => {
        const activa = button.dataset.url.endsWith("/" + ruta);
        button.classList.toggle("selected", activa);

        if (activa) {
            moverSelector(button.offsetTop);
        }
    });
});

//Funcion para mover el selector del menu lateral
function moverSelector(btn) {
  const selector = document.querySelector('.selector');

  selector.style.transform = `translateY(${btn}px)`;
}
//Funcionalidad de los botones laterales
const navButtons = document.querySelectorAll("aside nav button");

navButtons.forEach(navButton => {
    //Carga seccion, borra el estilo de todos los botones y se lo añade al actual
    const url = navButton.dataset.url;

    navButton.addEventListener('click', () => {
        cargarSeccion(url);

        navButtons.forEach(navButton => {
            navButton.classList.remove("selected");
        });

        navButton.classList.add("selected");

        moverSelector(navButton.offsetTop);

        localStorage.setItem("btnTop", navButton.offsetTop);
    });
});

//Muestra el usuario que inicio sesion encima del boton de cerrar sesion
async function mostrarUsuario() {
    try {
        const respuesta = await fetch("/api/clientes/me");

        if (!respuesta.ok) {
            return;
        }

        const usuario = await respuesta.json();
        const footer = document.querySelector("aside footer");
        const bloque = document.createElement("div");

        bloque.className = "user-info";
        bloque.innerHTML = `
            <span class="user-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
                    <path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
                </svg>
            </span>
            <div class="user-text">
                <small>Sesión iniciada como</small>
                <span class="user-email"></span>
            </div>`;

        // textContent evita que el correo se interprete como HTML
        const correo = bloque.querySelector(".user-email");
        correo.textContent = usuario.correo;
        correo.title = usuario.correo;

        footer.prepend(bloque);
    } catch (error) {
        console.error("No se pudo cargar el usuario: ", error);
    }
}

mostrarUsuario();

//botón logout
const logout = document.getElementById("logout");

logout.addEventListener('click', async () => {
    await fetch('/clientes/logout', { method: 'POST' });
    window.location.replace('/clientes/login');
});

//Funcionalidad del boton del modo oscuro
const darkMode = document.getElementById("darkMode");

darkMode.addEventListener('click', () => {
    document.body.classList.toggle("dark");
    
    if (document.body.classList.contains("dark")) {
        darkMode.textContent = "☀️";
        localStorage.setItem("darkMode", "on");
    } else {
        darkMode.textContent = "🌙";
        localStorage.setItem("darkMode", "off");
    }
});

//Funcionalidad del buscador
document.addEventListener('input', (e) => {
    if (e.target.classList.contains("search-input")) {
        const input = e.target;
        const text = input.value.toLowerCase();
        const section = input.closest("section");
        const filas = section.querySelectorAll("tbody tr");

        filas.forEach(fila => {
            const section = fila.textContent.toLowerCase();

            fila.style.display = section.includes(text) ? 
                "" :
                "none";
        });
    }
});

//Pide confirmacion antes de enviar cualquier formulario de eliminar
document.addEventListener("submit", async (event) => {
    const form = event.target;

    if (!form.getAttribute("action")?.includes("/delete/")) {
        return;
    }

    event.preventDefault();

    if (await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.")) {
        form.submit();
    }
});
