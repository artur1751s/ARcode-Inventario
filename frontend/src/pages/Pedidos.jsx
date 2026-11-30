import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../alertas.js";
import Modal from "../components/Modal.jsx";
import SearchField from "../components/SearchField.jsx";

const blank = { id_cliente: "", fecha: "", estado_pedido: "" };
const estados = ["PENDIENTE", "EN PROCESO", "ENTREGADO", "CANCELADO"];

export default function Pedidos({ location }) {
  const [pedidos, setPedidos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [createForm, setCreateForm] = useState(blank);
  const [editForm, setEditForm] = useState(blank);

  async function load() {
    try {
      const [orders, people] = await Promise.all([api("/api/pedidos"), api("/api/clientes")]);
      setPedidos(orders); setClientes(people);
    } catch (error) { await mostrarAlerta(error.message || "No fue posible cargar los pedidos", "error"); }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (new URLSearchParams(location.split("?")[1] || "").get("create") === "1") setCreateOpen(true);
  }, [location]);

  const filtered = useMemo(() => pedidos.filter(p => {
    const customer = clientes.find(c => Number(c.id_cliente) === Number(p.id_cliente));
    return [p.id_pedido, customer?.nombre, p.fecha, p.estado_pedido].join(" ").toLowerCase().includes(search.toLowerCase());
  }), [pedidos, clientes, search]);
  const onField = setter => event => setter(current => ({ ...current, [event.target.name]: event.target.value }));
  const payload = form => ({ ...form, id_cliente: Number(form.id_cliente) });

  async function create(event) {
    event.preventDefault();
    try {
      await api("/api/pedidos", { method: "POST", body: JSON.stringify(payload(createForm)) });
      setCreateOpen(false); setCreateForm(blank);
      await mostrarAlerta("Pedido creado correctamente"); await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo crear el pedido", "error"); }
  }

  function edit(pedido) {
    setEditing(pedido);
    setEditForm({
      id_cliente: String(pedido.id_cliente ?? ""), fecha: pedido.fecha || "",
      estado_pedido: estados.includes(String(pedido.estado_pedido).toUpperCase()) ? String(pedido.estado_pedido).toUpperCase() : ""
    });
  }

  async function update(event) {
    event.preventDefault();
    try {
      await api(`/api/pedidos/${editing.id_pedido}`, { method: "PUT", body: JSON.stringify(payload(editForm)) });
      setEditing(null); await mostrarAlerta("Pedido actualizado correctamente"); await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo actualizar el pedido", "error"); }
  }

  async function remove(pedido) {
    if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer."))) return;
    try {
      await api(`/api/pedidos/${pedido.id_pedido}`, { method: "DELETE" });
      await mostrarAlerta("Pedido eliminado correctamente"); await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo eliminar el pedido", "error"); }
  }

  const fields = (form, setter, prefix) => <>
    <label htmlFor={`${prefix}-client`}>Cliente</label>
    <select id={`${prefix}-client`} name="id_cliente" value={form.id_cliente} onChange={onField(setter)} required>
      <option value="">Selecciona un cliente</option>{clientes.map(c => <option key={c.id_cliente} value={c.id_cliente}>{c.id_cliente} - {c.nombre}</option>)}
    </select>
    <label htmlFor={`${prefix}-date`}>Fecha</label>
    <input type="date" id={`${prefix}-date`} name="fecha" value={form.fecha} onChange={onField(setter)} required />
    <label htmlFor={`${prefix}-status`}>Estado del pedido</label>
    <select id={`${prefix}-status`} name="estado_pedido" value={form.estado_pedido} onChange={onField(setter)} required>
      <option value="">Selecciona un estado</option>{estados.map(e => <option key={e} value={e}>{e === "EN PROCESO" ? "En proceso" : e[0] + e.slice(1).toLowerCase()}</option>)}
    </select>
  </>;

  return (
    <div id="module-pedidos">
      <section className="section-header"><h1>Pedidos</h1><button id="new-order" onClick={() => setCreateOpen(true)}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>Añadir Nuevo
      </button></section>
      <section>
        <SearchField id="search-orders" value={search} onChange={setSearch} label="Buscar Pedidos" />
        <div className="table-container"><table><caption>Listado de Pedidos</caption>
          <thead><tr><th>ID</th><th>CLIENTE</th><th>FECHA</th><th>ESTADO</th><th>ACCION</th></tr></thead>
          <tbody>{filtered.map(p => {
            const customer = clientes.find(c => Number(c.id_cliente) === Number(p.id_cliente));
            const status = String(p.estado_pedido || "");
            const color = status === "ENTREGADO" ? "green" : status === "PENDIENTE" ? "#F5D922" : status === "EN PROCESO" ? "#1173d4" : "#ED6A5E";
            return <tr key={p.id_pedido}><td>{p.id_pedido}</td><td>{customer?.nombre || ""}</td><td>{p.fecha}</td><td style={{ color }}>{p.estado_pedido}</td>
              <td><div className="actions"><button className="edit btn-editar" aria-label="Editar Pedido" onClick={() => edit(p)} /><button className="delete" aria-label="Eliminar Pedido" onClick={() => remove(p)} /></div></td>
            </tr>;
          })}{!filtered.length && <tr><td colSpan="5">No se encontraron pedidos.</td></tr>}</tbody>
        </table></div>
      </section>
      <Modal open={createOpen} title="Añadir Pedido" onClose={() => setCreateOpen(false)} wide>
        <form className="form-grid" onSubmit={create}>{fields(createForm, setCreateForm, "create")}
          <div className="modal-btns"><button type="submit">Guardar</button><button type="button" id="btn-create-cancel" className="btn-modal-cancel" onClick={() => setCreateOpen(false)}>Cancelar</button></div>
        </form>
      </Modal>
      <Modal open={Boolean(editing)} title="Editar Pedido" onClose={() => setEditing(null)} wide>
        <form className="form-grid" onSubmit={update}>{fields(editForm, setEditForm, "edit")}
          <div className="modal-btns"><button type="submit">Guardar</button><button type="button" id="btn-cancel" className="btn-modal-cancel" onClick={() => setEditing(null)}>Cancelar</button></div>
        </form>
      </Modal>
    </div>
  );
}