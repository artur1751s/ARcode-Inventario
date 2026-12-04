import { useEffect, useState } from "react";
import {
    NavLink,
    Navigate,
    Route,
    Routes,
    useLocation,
    useNavigate,
} from "react-router-dom";
import { api } from "../services/api.js";
import { hayAvisoExpiracion, marcarSesionActiva, olvidarSesion } from "../services/sesion.js";
import logo from "../assets/img/Logo ARcode.png";
import Icon from "./ui/Icon.jsx";
import Dashboard from "./Dashboard.jsx";
import Inventario from "./Inventario.jsx";
import Clientes from "./Clientes.jsx";
import Pedidos from "./Pedidos.jsx";
import Proveedores from "./Proveedores.jsx";

export default function Main() {
    const nav = useNavigate();
    const loc = useLocation();
    const [collapsed, setCollapsed] = useState(false);
    const [dark, setDark] = useState(localStorage.getItem("darkMode") === "on");
    const [user, setUser] = useState(null);

    useEffect(() => {
        document.body.classList.toggle("dark", dark);
        localStorage.setItem("darkMode", dark ? "on" : "off");
    }, [dark]);

    useEffect(() => {
        api.get("/clientes/me")
            .then((datos) => {
                marcarSesionActiva();
                setUser(datos);
            })
            .catch(() => {
                // Si la sesion expiro, api.js ya redirige al login; navegar aqui competiria con esa recarga
                if (!hayAvisoExpiracion()) nav("/login", { replace: true });
            });
    }, [nav]);

    async function logout() {
        try {
            await api.post("/clientes/logout", {});
        } catch {}
        olvidarSesion();
        nav("/login", { replace: true });
    }

    const links = [
        ["/dashboard", "home", "Dashboard"],
        ["/inventario", "package", "Inventario"],
        ["/pedidos", "truck", "Pedidos"],
        ["/clientes", "users", "Clientes"],
        ["/proveedores", "group", "Proveedores"],
    ];

    return (
        <div className="app-shell">
            <aside className={collapsed ? "disable" : ""}>
                <header>
                    <button
                        className="aside-btn"
                        onClick={() => setCollapsed((value) => !value)}
                        aria-label="Mostrar u ocultar menú"
					>
                        <Icon name="menu" />
                    </button>
                    <h1>ARcode</h1>
                    <img src={logo} alt="logo-ARcode" />
                </header>
                <nav>
                    <div
                        className="selector"
                        style={{
                            transform:
                                "translateY(" +
                                Math.max(
                                    0,
                                    links.findIndex(
                                        (link) => link[0] === loc.pathname,
                                    ),
                                ) *
                                    38 +
                                "px)",
                        }}
                    />
                    {links.map(([path, icon, label]) => (
                        <NavLink
                            key={path}
                            to={path}
                            className={({ isActive }) => isActive ? "selected" : ""
						}>
							<Icon name={icon} />
                            {label}
                        </NavLink>
                    ))}
                </nav>
                <footer>
                    {user && (
                        <div className="user-info">
                            <span className="user-avatar">
                                <Icon name="user" size={22} />
                            </span>
                            <div className="user-text">
                                <small>Sesión iniciada como</small>
                                <span
                                    className="user-email"
                                    title={user.correo}
                                >
                                    {user.correo}
                                </span>
                            </div>
                        </div>
                    )}
                    <button
                        id="logout"
                        aria-label="Cerrar Sesión"
                        onClick={logout}
                    >
                        <Icon name="logout" size={20} />
                        Cerrar Sesión
                    </button>
                    <button
                        id="darkMode"
                        aria-label="Alternar modo oscuro"
                        onClick={() => setDark((value) => !value)}
                    >
                        {dark ? "☀️" : "🌙"}
                    </button>
                </footer>
            </aside>
            <main className={collapsed ? "recogido" : ""}>
                <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/inventario" element={<Inventario />} />
                    <Route path="/pedidos" element={<Pedidos />} />
                    <Route path="/clientes" element={<Clientes />} />
                    <Route path="/proveedores" element={<Proveedores />} />
                    <Route
                        path="*"
                        element={<Navigate to="/dashboard" replace />}
                    />
                </Routes>
            </main>
        </div>
    );
}