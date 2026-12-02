import { useState } from "react";
import useData from "../hooks/useData.js";
import { api } from "../services/api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../services/alertas.js";
import { getErrorMessage } from "../utils/formatters.js";
import Search from "../components/ui/Search.jsx";
import Table from "../components/ui/Table.jsx";
import Actions from "../components/ui/Actions.jsx";
import Modal from "../components/ui/Modal.jsx";
function Clients(){
 const {data,loading,reload}=useData("/clientes");const [search,setSearch]=useState(""),[editing,setEditing]=useState(null),[form,setForm]=useState({});
 const change=e=>setForm(v=>({...v,[e.target.name]:e.target.value})),close=()=>setEditing(null);
 async function save(e){e.preventDefault();try{await api.put("/clientes/"+editing.id_cliente,{...form,identificacion:Number(form.identificacion)});close();await mostrarAlerta("Cliente actualizado correctamente");reload()}catch(e){mostrarAlerta(err(e),"error")}}
 async function toggle(p){const state=p.estado==="ACTIVO"?"SUSPENDIDO":"ACTIVO";try{await api.put("/clientes/"+p.id_cliente+"/estado",state);await mostrarAlerta(state==="ACTIVO"?"Cliente habilitado correctamente":"Cliente suspendido correctamente");reload()}catch(e){mostrarAlerta(err(e),"error")}}
 return <div id="module-clientes"><h1>Clientes</h1><section><Search id="search-clients" label="Buscar Clientes" value={search} onChange={setSearch}/>{loading?<p>Cargando clientes...</p>:<Table caption="Listado de clientes registrados" headers={["ID","NOMBRE","IDENTIFICACION","CORREO","TELEFONO","DIRECCION","ESTADO","ACCION"]} search={search} rows={data.map(p=>({id:p.id_cliente,search:[p.nombre,p.identificacion,p.correo,p.telefono,p.direccion,p.estado].join(" "),cells:<><td>{p.id_cliente}</td><td>{p.nombre}</td><td>{p.identificacion}</td><td>{p.correo}</td><td>{p.telefono}</td><td>{p.direccion}</td><td style={{color:p.estado==="SUSPENDIDO"?"#ED6A5E":"green"}}>{p.estado}</td><td><Actions edit={()=>{setEditing(p);setForm({nombre:p.nombre,identificacion:p.identificacion,correo:p.correo,telefono:p.telefono,direccion:p.direccion})}} toggle={()=>toggle(p)} active={p.estado==="ACTIVO"}/></td></>}))} empty="Aún no hay clientes registrados."/ >}</section>
 {editing&&<Modal id="modal-clientes" title="Editar Cliente" onClose={close}><form id="form-edit-clientes" onSubmit={save}><label htmlFor="edit-name">Nombre</label><input name="nombre" id="edit-name" value={form.nombre||""} onChange={change} required/><label htmlFor="edit-identification">Identificación</label><input name="identificacion" id="edit-identification" value={form.identificacion||""} onChange={e=>setForm(v=>({...v,identificacion:e.target.value.replace(/[^0-9]/g,"")}))} required/><label htmlFor="edit-email">Correo</label><input name="correo" id="edit-email" type="email" value={form.correo||""} onChange={change} required/><label htmlFor="edit-number">Teléfono</label><input name="telefono" id="edit-number" value={form.telefono||""} onChange={change} required/><label htmlFor="edit-address">Direccion</label><input name="direccion" id="edit-address" value={form.direccion||""} onChange={change} required/><div className="modal-btns"><button type="submit">Guardar cambios</button><button type="button" className="btn-modal-cancel" onClick={close}>Cancelar</button></div></form></Modal>}</div>;
}
export default Clients;
