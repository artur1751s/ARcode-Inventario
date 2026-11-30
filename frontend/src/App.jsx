import { useEffect, useState } from "react";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Clientes from "./pages/Clientes.jsx";
import Inventario from "./pages/Inventario.jsx";
import Pedidos from "./pages/Pedidos.jsx";
import Proveedores from "./pages/Proveedores.jsx";

export default function App() {
  const [location, setLocation] = useState(() => window.location.pathname + window.location.search);
  const path = location.split("?")[0];

  function navigate(url, replace = false) {
    if (replace) window.history.replaceState({}, "", url);
    else window.history.pushState({}, "", url);
    setLocation(url);
  }

  useEffect(() => {
    const onPopState = () => setLocation(window.location.pathname + window.location.search);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (path === "/main" || path === "/main/") navigate("/main/module/dashboard", true);
    if (path === "/") navigate("/clientes/login", true);
  }, [path]);

  if (path === "/clientes/login" || path === "/clientes/login/") return <Login navigate={navigate} />;
  if (path === "/clientes/register" || path === "/clientes/register/") return <Register />;
  if (!path.startsWith("/main")) return <Login navigate={navigate} />;

  let page;
  switch (path.split("/").filter(Boolean).at(-1)) {
    case "inventario": page = <Inventario location={location} />; break;
    case "pedidos": page = <Pedidos location={location} />; break;
    case "clientes": page = <Clientes />; break;
    case "proveedores": page = <Proveedores />; break;
    case "dashboard":
    case "main":
    case "module":
    default: page = <Dashboard navigate={navigate} />; break;
  }

  return <Layout path={path} navigate={navigate}>{page}</Layout>;
}