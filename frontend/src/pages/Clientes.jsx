import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { mostrarAlerta } from "../alertas.js";
import Modal from "../components/Modal.jsx";
import SearchField from "../components/SearchField.jsx";

const vacio = { nombre: "", identificacion: "", correo: "", telefono: "", direccion: "" };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(vacio);

  async function load() {
    try { setClientes(await api("/api/clientes")); }
    catch (error) { await mostrarAlerta(error.message || "No fue posible cargar los clientes", "error"); }
  }

  useEffect(() => { load(); }, []);
  const filtered = useMemo(() => clientes.filter(c =>
    [c.id_cliente, c.nombre, c.identificacion, c.correo, c.telefono, c.direccion, c.estado]
      .join(" ").toLowerCase().includes(search.toLowerCase())
  ), [clientes, search]);

  function edit(cliente) {
    setSelected(cliente);
    setForm({
      nombre: cliente.nombre || "", identificacion: cliente.identificacion ?? "",
      correo: cliente.correo || "", telefono: cliente.telefono || "", direccion: cliente.direccion || ""
    });
  }

  function updateField(event) {
    const { name, value } = event.target;
    const nextValue = ["identificacion", "telefono"].includes(name) ? value.replace(/[^0-9]/g, "") : value;
    setForm(current => ({ ...current, [name]: nextValue }));
  }

  async function save(event) {
    event.preventDefault();
    try {
      await api(`/api/clientes/${selected.id_cliente}`, {
        method: "PUT",
        body: JSON.stringify({ ...form, identificacion: Number(form.identificacion) })
      });
      setSelected(null);
      await mostrarAlerta("Cliente actualizado correctamente");
      await load();
    } catch (error) {
      await mostrarAlerta(error.message || "No se pudo actualizar el cliente", "error");
    }
  }

  async function changeStatus(cliente, estado) {
    try {
      await api(`/api/clientes/${cliente.id_cliente}/estado`, {
        method: "PUT", headers: { "Content-Type": "text/plain" }, body: estado
      });
      await load();
      await mostrarAlerta(estado === "ACTIVO" ? "Cliente habilitado correctamente" : "Cliente suspendido correctamente");
    } catch (error) {
      await mostrarAlerta(error.message || "No se pudo actualizar el estado del cliente", "error");
    }
  }

  return (
    <div id="module-clientes">
      <h1>Clientes</h1>
      <section>
        <SearchField id="search-clients" value={search} onChange={setSearch} label="Buscar Clientes" />
        <div className="table-container"><table>
          <caption>Listado de clientes registrados</caption>
          <thead><tr><th>ID</th><th>NOMBRE</th><th>IDENTIFICACION</th><th>CORREO</th><th>TELEFONO</th><th>DIRECCION</th><th>ESTADO</th><th>ACCION</th></tr></thead>
          <tbody>
            {filtered.map(cliente => <tr key={cliente.id_cliente}>
              <td>{cliente.id_cliente}</td><td>{cliente.nombre}</td><td>{cliente.identificacion}</td><td>{cliente.correo}</td><td>{cliente.telefono}</td><td>{cliente.direccion}</td>
              <td style={{ color: cliente.estado === "SUSPENDIDO" ? "#ED6A5E" : "green" }}>{cliente.estado}</td>
              <td><div className="actions">
                <button className="edit btn-editar" aria-label="Editar Cliente" onClick={() => edit(cliente)} />
                <button className={cliente.estado === "SUSPENDIDO" ? "user-enable" : "user-disable"}
                  aria-label={cliente.estado === "SUSPENDIDO" ? "Habilitar Cliente" : "Deshabilitar Cliente"}
                  onClick={() => changeStatus(cliente, cliente.estado === "SUSPENDIDO" ? "ACTIVO" : "SUSPENDIDO")} />
              </div></td>
            </tr>)}
            {!filtered.length && <tr><td colSpan="8">No se encontraron clientes.</td></tr>}
          </tbody>
        </table></div>
      </section>
      <Modal open={Boolean(selected)} title="Editar Cliente" onClose={() => setSelected(null)}>
        <form onSubmit={save}>
          <input type="hidden" value={selected?.id_cliente || ""} />
          <label htmlFor="edit-name">Nombre</label><input id="edit-name" name="nombre" value={form.nombre} onChange={updateField} required />
          <label htmlFor="edit-identification">Identificación</label><input id="edit-identification" name="identificacion" inputMode="numeric" maxLength="10" value={form.identificacion} onChange={updateField} required />
          <label htmlFor="edit-email">Correo</label><input id="edit-email" name="correo" type="email" value={form.correo} onChange={updateField} required />
          <label htmlFor="edit-number">Teléfono</label><input id="edit-number" name="telefono" inputMode="numeric" maxLength="12" value={form.telefono} onChange={updateField} required />
          <label htmlFor="edit-address">Dirección</label><input id="edit-address" name="direccion" value={form.direccion} onChange={updateField} required />
          <div className="modal-btns"><button type="submit" id="btn-save">Guardar cambios</button><button type="button" id="btn-cancel" className="btn-modal-cancel" onClick={() => setSelected(null)}>Cancelar</button></div>
        </form>
      </Modal>
    </div>
  );
}