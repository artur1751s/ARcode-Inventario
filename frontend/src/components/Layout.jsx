import { useEffect, useState } from "react";
import { api } from "../api.js";

const menu = [
  { id: "dashboard", label: "Dashboard", url: "/main/module/dashboard", icon: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></> },
  { id: "inventario", label: "Inventario", url: "/main/module/inventario", icon: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></> },
  { id: "pedidos", label: "Pedidos", url: "/main/module/pedidos", icon: <><path d="M3 5h12v12H3zM15 9h4l3 4v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></> },
  { id: "clientes", label: "Clientes", url: "/main/module/clientes", icon: <><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 4a4 4 0 0 1 0 7M19 14a5 5 0 0 1 3 5v2"/></> },
  { id: "proveedores", label: "Proveedores", url: "/main/module/proveedores", icon: <><circle cx="9" cy="7" r="3"/><circle cx="18" cy="8" r="2"/><path d="M2 20v-1a7 7 0 0 1 14 0v1M17 14a5 5 0 0 1 5 5v1"/></> }
];

export default function Layout({ path, navigate, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("darkMode") === "on");
  const [user, setUser] = useState(null);
  const active = path.split("/").filter(Boolean).at(-1) || "dashboard";
  const activeId = active === "module" ? "dashboard" : active;

  useEffect(() => {
    const styles = ["/CSS/main.css", "/CSS/dashboard.css", "/CSS/modal.css"];
    const links = styles.map(href => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.applicationStyle = "true";
      document.head.append(link);
      return link;
    });
    return () => links.forEach(link => link.remove());
  }, []);

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.setItem("darkMode", dark ? "on" : "off");
  }, [dark]);

  useEffect(() => {
    api("/api/clientes/me").then(setUser).catch(() => setUser(null));
  }, []);

  useEffect(() => {
    const selected = document.querySelector("aside nav button.selected");
    const selector = document.querySelector("aside nav .selector");
    if (selected && selector) selector.style.transform = `translateY(${selected.offsetTop}px)`;
  }, [activeId, collapsed]);

  async function logout() {
    try {
      await fetch("/clientes/logout", { method: "POST", credentials: "same-origin" });
    } finally {
      window.location.replace("/clientes/login");
    }
  }

  return (
    <>
      <aside className={collapsed ? "disable" : ""}>
        <header>
          <button className="aside-btn" onClick={() => setCollapsed(value => !value)} aria-label="Contraer menú">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1>ARcode</h1>
          <img src="/img/Logo%20ARcode.png" alt="logo-ARcode" />
        </header>
        <nav>
          <div className="selector" />
          {menu.map(item => (
            <button key={item.id} data-url={item.url} className={activeId === item.id ? "selected" : ""}
              onClick={() => navigate(item.url)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true">{item.icon}</svg>
              {item.label}
            </button>
          ))}
        </nav>
        <footer>
          {user && (
            <div className="user-info">
              <span className="user-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="7" r="4" /><path d="M6 21v-2a6 6 0 0 1 12 0v2" />
                </svg>
              </span>
              <div className="user-text">
                <small>Sesión iniciada como</small>
                <span className="user-email" title={user.correo}>{user.correo}</span>
              </div>
            </div>
          )}
          <button id="logout" aria-label="Cerrar Sesión" onClick={logout}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2M9 12h12m-3-3 3 3-3 3" />
            </svg>
            Cerrar Sesión
          </button>
          <button id="darkMode" aria-label="Alternar modo oscuro" onClick={() => setDark(value => !value)}>
            {dark ? "☀️" : "🌙"}
          </button>
        </footer>
      </aside>
      <main className={collapsed ? "recogido" : ""}>{children}</main>
    </>
  );
}