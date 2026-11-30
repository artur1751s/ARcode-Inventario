import { useEffect, useState } from "react";
import { api } from "../api.js";
import { mostrarAlerta } from "../alertas.js";

export default function Login({ navigate }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.href = "/CSS/auth.css"; link.dataset.auth = "true";
    document.head.append(link);
    const params = new URLSearchParams(window.location.search);
    if (params.has("registrado")) mostrarAlerta("Cuenta creada correctamente. Ya puedes iniciar sesión.");
    return () => link.remove();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await api("/api/clientes/login", { method: "POST", body: JSON.stringify({ correo, contrasena }) });
      navigate("/main/module/dashboard", true);
    } catch (error) {
      await mostrarAlerta(error.message || "Error en la autenticación", "error");
    } finally { setLoading(false); }
  }

  return (
    <main id="login">
      <section className="card login-card">
        <img src="/img/Logo%20ARcode.png" alt="logo-ARcode" />
        <h1>Arcode</h1><h2>Iniciar Sesion</h2>
        <p>Usuario y contraseña demo: </p><p>admin@gmail.com</p><p>admin123</p>
        <form id="form-login" onSubmit={submit}>
          <label htmlFor="correo">Correo</label>
          <input type="email" maxLength="100" id="correo" value={correo} onChange={e => setCorreo(e.target.value)} placeholder="Ingrese su correo electrónico" required />
          <label htmlFor="password">Contraseña</label>
          <div className="password-container">
            <input type={visible ? "text" : "password"} className="password-input" minLength="8" maxLength="12" id="password" value={contrasena} onChange={e => setContrasena(e.target.value)} placeholder="Ingrese su contraseña" required />
            <button type="button" className={visible ? "btn-ocultar-password" : "btn-ver-password"} aria-label="alternar ver contraseña" onClick={() => setVisible(value => !value)} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "Ingresando..." : "Iniciar"}</button>
        </form>
        <div className="links"><a href="#" onClick={e => e.preventDefault()}>Recuperar Contraseña</a><a href="/clientes/register" onClick={e => { e.preventDefault(); navigate("/clientes/register"); }}>Registrarse</a></div>
      </section>
    </main>
  );
}