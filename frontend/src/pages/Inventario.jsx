import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../alertas.js";
import Modal from "../components/Modal.jsx";
import SearchField from "../components/SearchField.jsx";
import { moneda } from "../utils.js";

const blank = { nombre: "", descripcion: "", precio: "", stock: "", id_bodega: "", categoria: "" };

export default function Inventario({ location }) {
  const [productos, setProductos] = useState([]);
  const [bodegas, setBodegas] = useState([]);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [createForm, setCreateForm] = useState(blank);
  const [editForm, setEditForm] = useState(blank);

  async function load() {
    try {
      const [productList, warehouseList] = await Promise.all([api("/api/productos"), api("/api/bodegas")]);
      setProductos(productList);
      setBodegas(warehouseList);
    } catch (error) {
      await mostrarAlerta(error.message || "No fue posible cargar el inventario", "error");
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (new URLSearchParams(location.split("?")[1] || "").get("create") === "1") setCreateOpen(true);
  }, [location]);

  const filtered = useMemo(() => productos.filter(p =>
    [p.id_producto, p.nombre, p.categoria, p.descripcion, p.stock, p.precio, bodegas.find(b => Number(b.id_bodega) === Number(p.id_bodega))?.nombre]
      .join(" ").toLowerCase().includes(search.toLowerCase())
  ), [productos, bodegas, search]);

  const onField = setter => event => {
    const { name, value } = event.target;
    const nextValue = ["precio", "stock", "id_bodega"].includes(name) ? value.replace(/[^0-9]/g, "") : value;
    setter(current => ({ ...current, [name]: nextValue }));
  };
  const numeric = form => ({ ...form, precio: Number(form.precio), stock: Number(form.stock), id_bodega: Number(form.id_bodega) });

  async function create(event) {
    event.preventDefault();
    try {
      await api("/api/productos", { method: "POST", body: JSON.stringify(numeric(createForm)) });
      setCreateOpen(false); setCreateForm(blank);
      await mostrarAlerta("Producto creado correctamente");
      await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo crear el producto", "error"); }
  }

  function edit(producto) {
    setEditing(producto);
    setEditForm({
      nombre: producto.nombre || "", categoria: producto.categoria || "",
      descripcion: producto.descripcion || "", stock: String(producto.stock ?? ""),
      precio: String(producto.precio ?? ""), id_bodega: String(producto.id_bodega ?? "")
    });
  }

  async function update(event) {
    event.preventDefault();
    try {
      await api(`/api/productos/${editing.id_producto}`, { method: "PUT", body: JSON.stringify(numeric(editForm)) });
      setEditing(null);
      await mostrarAlerta("Producto actualizado correctamente");
      await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo actualizar el producto", "error"); }
  }

  async function remove(producto) {
    if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer."))) return;
    try {
      await api(`/api/productos/${producto.id_producto}`, { method: "DELETE" });
      await mostrarAlerta("Producto eliminado correctamente");
      await load();
    } catch (error) { await mostrarAlerta(error.message || "No se pudo eliminar el producto", "error"); }
  }

  return (
    <div id="module-inventario">
      <section className="section-header"><h1>Inventario</h1><button id="new-product" onClick={() => setCreateOpen(true)}>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>Añadir Nuevo
      </button></section>
      <section>
        <SearchField id="search-products" value={search} onChange={setSearch} label="Buscar Productos" />
        <div className="table-container"><table><caption>Listado de productos registrados</caption>
          <thead><tr><th>ID</th><th>PRODUCTO</th><th>CATEGORIA</th><th>DESCRIPCION</th><th>STOCK</th><th>PRECIO</th><th>BODEGA</th><th>VALOR TOTAL</th><th>ACCION</th></tr></thead>
          <tbody>{filtered.map(p => {
            const bodega = bodegas.find(b => Number(b.id_bodega) === Number(p.id_bodega));
            return <tr key={p.id_producto}><td>{p.id_producto}</td><td>{p.nombre}</td><td>{p.categoria}</td><td>{p.descripcion}</td><td>{p.stock}</td>
              <td>{moneda(p.precio)}</td><td>{bodega?.nombre || "Sin bodega"}</td><td>{moneda(Number(p.precio) * Number(p.stock))}</td>
              <td><div className="actions"><button className="edit btn-editar" aria-label="Editar Producto" onClick={() => edit(p)} /><button className="delete" aria-label="Eliminar Producto" onClick={() => remove(p)} /></div></td>
            </tr>;
          })}{!filtered.length && <tr><td colSpan="9">No se encontraron productos registrados.</td></tr>}</tbody>
        </table></div>
      </section>
      <Modal open={createOpen} title="Añadir Producto" onClose={() => setCreateOpen(false)} wide>
        <form className="form-grid" onSubmit={create}>
          <div className="form-group full"><label htmlFor="create-producto">Producto</label><input id="create-producto" name="nombre" maxLength="100" value={createForm.nombre} onChange={onField(setCreateForm)} placeholder="Ingrese el producto para añadir" required /></div>
          <div className="form-group full"><label htmlFor="create-description">Descripcion</label><input id="create-description" name="descripcion" maxLength="255" value={createForm.descripcion} onChange={onField(setCreateForm)} placeholder="Ingrese una descripcion para el producto" required /></div>
          <div className="form-group"><label htmlFor="create-price">Precio</label><input id="create-price" name="precio" inputMode="numeric" value={createForm.precio} onChange={onField(setCreateForm)} placeholder="Ingrese el precio del producto" required /></div>
          <div className="form-group"><label htmlFor="create-stock">Stock</label><input id="create-stock" name="stock" inputMode="numeric" value={createForm.stock} onChange={onField(setCreateForm)} placeholder="Ingrese el stock del producto" required /></div>
          <div className="form-group"><label htmlFor="create-warehouse">Bodega</label><select id="create-warehouse" name="id_bodega" value={createForm.id_bodega} onChange={onField(setCreateForm)} required><option value="">Selecciona una bodega</option>{bodegas.map(b => <option key={b.id_bodega} value={b.id_bodega}>{b.id_bodega} - {b.nombre}</option>)}</select></div>
          <div className="form-group"><label htmlFor="create-category">Categoria</label><input id="create-category" name="categoria" maxLength="255" value={createForm.categoria} onChange={onField(setCreateForm)} placeholder="Ingrese la categoria del producto" required /></div>
          <div className="modal-btns"><button type="submit">Guardar</button><button type="button" id="btn-create-cancel" className="btn-modal-cancel" onClick={() => setCreateOpen(false)}>Cancelar</button></div>
        </form>
      </Modal>
      <Modal open={Boolean(editing)} title="Editar Producto" onClose={() => setEditing(null)}>
        <form onSubmit={update}>
          <label htmlFor="edit-product">Producto</label><input id="edit-product" name="nombre" maxLength="100" value={editForm.nombre} onChange={onField(setEditForm)} required />
          <label htmlFor="edit-category">Categoria</label><input id="edit-category" name="categoria" value={editForm.categoria} onChange={onField(setEditForm)} required />
          <label htmlFor="edit-description">Descripcion</label><input id="edit-description" name="descripcion" value={editForm.descripcion} onChange={onField(setEditForm)} required />
          <label htmlFor="edit-stock">Stock</label><input id="edit-stock" name="stock" inputMode="numeric" value={editForm.stock} onChange={onField(setEditForm)} required />
          <label htmlFor="edit-price">Precio</label><input id="edit-price" name="precio" inputMode="numeric" value={editForm.precio} onChange={onField(setEditForm)} required />
          <label htmlFor="edit-warehouse">Bodega</label><select id="edit-warehouse" name="id_bodega" value={editForm.id_bodega} onChange={onField(setEditForm)} required>{bodegas.map(b => <option key={b.id_bodega} value={b.id_bodega}>{b.id_bodega} - {b.nombre}</option>)}</select>
          <div className="modal-btns"><button type="submit">Guardar cambios</button><button type="button" id="btn-cancel" className="btn-modal-cancel" onClick={() => setEditing(null)}>Cancelar</button></div>
        </form>
      </Modal>
    </div>
  );
}