import { useEffect, useState } from "react";
import { mostrarAlerta } from "../alertas.js";

export default function Register() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.href = "/CSS/auth.css"; link.dataset.auth = "true";
    document.head.append(link);
    const params = new URLSearchParams(window.location.search);
    if (params.has("duplicado")) mostrarAlerta("Este correo ya se encuentra registrado.", "error");
    if (params.has("invalido")) mostrarAlerta("Verifica el correo y que la contraseña tenga al menos 8 caracteres.", "error");
    return () => link.remove();
  }, []);

  return (
    <main id="register">
      <section className="card">
        <img src="/img/Logo%20ARcode.png" alt="logo-ARcode" />
        <h1>Arcode</h1><h2>Crear Cuenta</h2>
        <form id="form-cliente" className="form-grid" action="/clientes/save" method="post">
          <div className="form-group full"><label htmlFor="nombre">Nombre</label><input type="text" maxLength="100" id="nombre" name="nombre" placeholder="Ingrese su nombre completo" required /></div>
          <div className="form-group full"><label htmlFor="contrasena">Contraseña</label><div className="password-container">
            <input type={visible ? "text" : "password"} className="password-input" minLength="8" maxLength="12" id="contrasena" name="contrasena" placeholder="Ingrese su contraseña" required />
            <button type="button" className={visible ? "btn-ocultar-password" : "btn-ver-password"} aria-label="alternar ver contraseña" onClick={() => setVisible(value => !value)} />
          </div></div>
          <div className="form-group"><label htmlFor="documento">Documento</label><input type="text" maxLength="10" inputMode="numeric" id="documento" name="identificacion" onChange={e => { e.target.value = e.target.value.replace(/[^0-9]/g, ""); }} placeholder="Ingrese su número de documento" required /></div>
          <div className="form-group"><label htmlFor="telefono">Teléfono</label><input type="text" maxLength="12" inputMode="numeric" id="telefono" name="telefono" onChange={e => { e.target.value = e.target.value.replace(/[^0-9]/g, ""); }} placeholder="Ingrese su teléfono" required /></div>
          <div className="form-group"><label htmlFor="direccion">Dirección</label><input type="text" maxLength="2500" id="direccion" name="direccion" placeholder="Ingrese su dirección" required /></div>
          <div className="form-group"><label htmlFor="emailCliente">Correo</label><input type="email" maxLength="100" id="emailCliente" name="correo" placeholder="Ingrese su correo electrónico" required /></div>
          <div className="actions"><button type="submit" className="btn btn-primary" id="save">Guardar</button><a href="/clientes/login" className="btn btn-secondary">Volver</a></div>
        </form>
      </section>
    </main>
  );
}