import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import { mostrarAlerta } from "../services/alertas.js";
import logo from "../assets/img/Logo ARcode.png";
import { getErrorMessage } from "../utils/formatters.js";
function Auth({register=false}) {
 const nav=useNavigate(),[show,setShow]=useState(false),[form,setForm]=useState({nombre:"",contrasena:"",identificacion:"",telefono:"",direccion:"",correo:""}),[busy,setBusy]=useState(false);
 const change=e=>setForm(v=>({...v,[e.target.name]:e.target.value}));
 async function submit(e){e.preventDefault();setBusy(true);try{if(register){await api.post("/clientes/register",{...form,identificacion:Number(form.identificacion)});await mostrarAlerta("Cuenta creada, ya puedes iniciar sesión");nav("/login");}else{const r=await api.post("/clientes/login",{correo:form.correo,contrasena:form.contrasena});await mostrarAlerta(r||"Autenticación satisfactoria");nav("/dashboard");}}catch(e){await mostrarAlerta(err(e),"error");}finally{setBusy(false);}}
 return <main id={register?"register":"login"} className="auth-main"><section className={register?"card":"card login-card"}><img src={logo} alt="logo-ARcode"/><h1>Arcode</h1><h2>{register?"Crear Cuenta":"Iniciar Sesion"}</h2>
 {!register&&<><p>Usuario y contraseña demo: </p><p>admin@gmail.com</p><p>admin123</p></>}
 <form id={register?"form-cliente":"form-login"} className={register?"form-grid":""} onSubmit={submit}>
 {register&&<div className="form-group full"><label htmlFor="nombre">Nombre</label><input name="nombre" id="nombre" maxLength="100" value={form.nombre} onChange={change} placeholder="Ingrese su nombre completo" required/></div>}
 {register&&<div className="form-group full"><label htmlFor="contrasena">Contraseña</label><div className="password-container"><input name="contrasena" id="contrasena" className="password-input" type={show?"text":"password"} minLength="8" maxLength="12" value={form.contrasena} onChange={change} placeholder="Ingrese su contraseña" required/><button type="button" className={show?"btn-ocultar-password":"btn-ver-password"} aria-label="alternar ver contraseña" onClick={()=>setShow(!show)}/></div></div>}
 {register&&<div className="form-group"><label htmlFor="documento">Documento</label><input name="identificacion" id="documento" maxLength="10" inputMode="numeric" value={form.identificacion} onChange={e=>setForm(v=>({...v,identificacion:e.target.value.replace(/[^0-9]/g,"")}))} placeholder="Ingrese su número de documento" required/></div>}
 {register&&<div className="form-group"><label htmlFor="telefono">Teléfono</label><input name="telefono" id="telefono" maxLength="12" inputMode="numeric" value={form.telefono} onChange={e=>setForm(v=>({...v,telefono:e.target.value.replace(/[^0-9]/g,"")}))} placeholder="Ingrese su teléfono" required/></div>}
 {register&&<div className="form-group"><label htmlFor="direccion">Dirección</label><input name="direccion" id="direccion" maxLength="2500" value={form.direccion} onChange={change} placeholder="Ingrese su dirección" required/></div>}
 <div className={register?"form-group":""}><label htmlFor="correo">{register?"Correo":"Correo"}</label><input name="correo" type="email" id="correo" maxLength="100" value={form.correo} onChange={change} placeholder="Ingrese su correo electrónico" required/></div>
 {!register&&<><label htmlFor="password">Contraseña</label><div className="password-container"><input name="contrasena" id="password" className="password-input" type={show?"text":"password"} minLength="8" maxLength="12" value={form.contrasena} onChange={change} placeholder="Ingrese su contraseña" required/><button type="button" className={show?"btn-ocultar-password":"btn-ver-password"} aria-label="alternar ver contraseña" onClick={()=>setShow(!show)}/></div></>}
 {register?<div className="actions"><button type="submit" className="btn btn-primary" disabled={busy}>Guardar</button><button type="button" className="btn btn-secondary" onClick={()=>nav("/login")}>Volver</button></div>:<button type="submit" className="btn btn-primary" disabled={busy}>Iniciar</button>}
 </form>{!register&&<div className="links"><a href="#" onClick={e=>e.preventDefault()}>Recuperar Contraseña</a><a href="/register" onClick={e=>{e.preventDefault();nav("/register");}}>Registrarse</a></div>}</section></main>;
}
export default Auth;
