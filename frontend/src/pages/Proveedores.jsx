import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../alertas.js";
import Modal from "../components/Modal.jsx";
import SearchField from "../components/SearchField.jsx";

const blank = { nombre: "", identificacion: "", empresa: "", telefono: "", correo: "" };

export default function Proveedores() {
  const [proveedores, setProveedores] = useState([]);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [createForm, setCreateForm] = useState(blank);
  const [editForm, setEditForm] = useState(blank);

  async function load() {
    try { setProveedores(await api("/api/proveedores")); }
    catch (error) { await mostrarAlerta(error.message || "No fue posible cargar los proveedores", "error"); }
  }

  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => proveedores.filter(p =>
    [p.id_proveedor, p.nombre, p.identificacion, p.empresa, p.telefono, p.correo, p.estado]
      .join(" ").toLowerCase().includes(search.toLowerCase())
  ), [proveedores, search]);
  const onField = setter => event => {
    const { name, value } = event.target;
    const nextValue = ["identificacion", "telefono"].includes(name) ? value.replace(/[^0-9]/g, "") : value;
    setter(current => ({ ...current, [name]: nextValue }));
  };
  const payload = form => ({ ...form, identificacion: Number(form.identificacion) });

  async function create(event) {
    event.preventDefault();
    try {
      await api("/api/proveedores", { method: "POST", body: JSON.stringify({ ...payload(createForm), estado: "ACTIVO" }) });
      setCreateOpen(false); setCreateForm(blank);
      await mostrarAlerta("Proveedor creado correctamente"); await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo crear el proveedor", "error"); }
  }

  function edit(proveedor) {
    setEditing(proveedor);
    setEditForm({
      nombre: proveedor.nombre || "", identificacion: String(proveedor.identificacion ?? ""),
      empresa: proveedor.empresa || "", telefono: proveedor.telefono || "", correo: proveedor.correo || ""
    });
  }

  async function update(event) {
    event.preventDefault();
    try {
      await api(`/api/proveedores/${editing.id_proveedor}`, { method: "PUT", body: JSON.stringify(payload(editForm)) });
      setEditing(null); await mostrarAlerta("Proveedor actualizado correctamente"); await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo actualizar el proveedor", "error"); }
  }

  async function changeStatus(proveedor, estado) {
    try {
      await api(`/api/proveedores/${proveedor.id_proveedor}/estado`, {
        method: "PUT", headers: { "Content-Type": "text/plain" }, body: estado
      });
      await load();
      await mostrarAlerta(estado === "ACTIVO" ? "Proveedor habilitado correctamente" : "Proveedor suspendido correctamente");
    } catch (error) { await mostrarAlerta(error.message || "No se pudo actualizar el estado del proveedor", "error"); }
  }

  async function remove(proveedor) {
    if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer."))) return;
    try {
      await api(`/api/proveedores/${proveedor.id_proveedor}`, { method: "DELETE" });
      await mostrarAlerta("Proveedor eliminado correctamente"); await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo eliminar el proveedor", "error"); }
  }

  const formFields = (form, setter, prefix) => <>
    <label htmlFor={`${prefix}-name`}>Nombre</label><input id={`${prefix}-name`} name="nombre" maxLength="100" value={form.nombre} onChange={onField(setter)} required />
    <label htmlFor={`${prefix}-identification`}>Identificación</label><input id={`${prefix}-identification`} name="identificacion" maxLength="10" inputMode="numeric" value={form.identificacion} onChange={onField(setter)} required />
    <label htmlFor={`${prefix}-company`}>Empresa</label><input id={`${prefix}-company`} name="empresa" value={form.empresa} onChange={onField(setter)} required />
    <label htmlFor={`${prefix}-number`}>Teléfono</label><input id={`${prefix}-number`} name="telefono" maxLength="12" inputMode="numeric" value={form.telefono} onChange={onField(setter)} required />
    <label htmlFor={`${prefix}-email`}>Correo</label><input id={`${prefix}-email`} name="correo" type="email" value={form.correo} onChange={onField(setter)} required />
  </>;

  return (
    <div id="module-proveedores">
      <section className="section-header"><h1>Proveedores</h1><button id="new-supplier" onClick={() => setCreateOpen(true)}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>Añadir Nuevo
      </button></section>
      <section>
        <SearchField id="search-suppliers" value={search} onChange={setSearch} label="Buscar Proveedores" />
        <div className="table-container"><table><caption>Listado de proveedores registrados</caption>
          <thead><tr><th>ID</th><th>NOMBRE</th><th>IDENTIFICACION</th><th>EMPRESA</th><th>TELEFONO</th><th>CORREO</th><th>ESTADO</th><th>ACCION</th></tr></thead>
          <tbody>{filtered.map(p => <tr key={p.id_proveedor}>
            <td>{p.id_proveedor}</td><td>{p.nombre}</td><td>{p.identificacion}</td><td>{p.empresa}</td><td>{p.telefono}</td><td>{p.correo}</td>
            <td style={{ color: p.estado === "SUSPENDIDO" ? "#ED6A5E" : "green" }}>{p.estado}</td>
            <td><div className="actions"><button className="edit btn-editar" aria-label="Editar Proveedor" onClick={() => edit(p)} />
              <button className={p.estado === "SUSPENDIDO" ? "user-enable" : "user-disable"} aria-label={p.estado === "SUSPENDIDO" ? "Habilitar Proveedor" : "Deshabilitar Proveedor"}
                onClick={() => changeStatus(p, p.estado === "SUSPENDIDO" ? "ACTIVO" : "SUSPENDIDO")} />
            </div></td>
          </tr>)}{!filtered.length && <tr><td colSpan="8">No se encontraron proveedores.</td></tr>}</tbody>
        </table></div>
      </section>
      <Modal open={createOpen} title="Añadir Proveedor" onClose={() => setCreateOpen(false)} wide>
        <form className="form-grid" onSubmit={create}>{formFields(createForm, setCreateForm, "create")}
          <div className="modal-btns"><button type="submit">Guardar</button><button type="button" id="btn-create-cancel" className="btn-modal-cancel" onClick={() => setCreateOpen(false)}>Cancelar</button></div>
        </form>
      </Modal>
      <Modal open={Boolean(editing)} title="Editar Proveedor" onClose={() => setEditing(null)}>
        <form onSubmit={update}>{formFields(editForm, setEditForm, "edit")}
          <div className="modal-btns"><button type="submit" id="btn-save">Guardar cambios</button><button type="button" id="btn-cancel" className="btn-modal-cancel" onClick={() => setEditing(null)}>Cancelar</button></div>
        </form>
      </Modal>
    </div>
  );
}