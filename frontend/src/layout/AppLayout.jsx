import { useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { api } from "../services/api.js";
import logo from "../assets/img/Logo ARcode.png";
import Icon from "../components/ui/Icon.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";
import InventoryPage from "../pages/InventoryPage.jsx";
import ClientsPage from "../pages/ClientsPage.jsx";
import OrdersPage from "../pages/OrdersPage.jsx";
import SuppliersPage from "../pages/SuppliersPage.jsx";
function Layout(){
 const nav=useNavigate(),loc=useLocation(),[collapsed,setCollapsed]=useState(false),[dark,setDark]=useState(localStorage.getItem("darkMode")==="on"),[user,setUser]=useState(null);
 useEffect(()=>{document.body.classList.toggle("dark",dark);localStorage.setItem("darkMode",dark?"on":"off")},[dark]);
 useEffect(()=>{api.get("/clientes/me").then(setUser).catch(()=>nav("/login",{replace:true}))},[nav]);
 async function logout(){try{await api.post("/clientes/logout",{})}catch{}nav("/login",{replace:true})}
 const links=[["/dashboard","home","Dashboard"],["/inventario","package","Inventario"],["/pedidos","truck","Pedidos"],["/clientes","users","Clientes"],["/proveedores","group","Proveedores"]];
 return <div className="app-shell"><aside className={collapsed?"disable":""}><header><button className="aside-btn" onClick={()=>setCollapsed(v=>!v)} aria-label="Mostrar u ocultar menú"><Icon name="menu"/></button><h1>ARcode</h1><img src={logo} alt="logo-ARcode"/></header><nav><div className="selector" style={{transform:"translateY("+(Math.max(0,links.findIndex(x=>x[0]===loc.pathname))*38)+"px)"}}/>{links.map(([path,icon,label])=><NavLink key={path} to={path} className={({isActive})=>isActive?"selected":""}><Icon name={icon}/>{label}</NavLink>)}</nav><footer>{user&&<div className="user-info"><span className="user-avatar"><Icon name="user" size={22}/></span><div className="user-text"><small>Sesión iniciada como</small><span className="user-email" title={user.correo}>{user.correo}</span></div></div>}<button id="logout" aria-label="Cerrar Sesión" onClick={logout}><Icon name="logout" size={20}/>Cerrar Sesión</button><button id="darkMode" aria-label="Alternar modo oscuro" onClick={()=>setDark(v=>!v)}>{dark?"☀️":"🌙"}</button></footer></aside><main className={collapsed?"recogido":""}><Routes><Route path="/dashboard" element={<DashboardPage/>}/><Route path="/inventario" element={<InventoryPage/>}/><Route path="/pedidos" element={<OrdersPage/>}/><Route path="/clientes" element={<ClientsPage/>}/><Route path="/proveedores" element={<SuppliersPage/>}/><Route path="*" element={<Navigate to="/dashboard" replace/>}/></Routes></main></div>;
}
export default Layout;
