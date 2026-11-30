import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../alertas.js";
import { moneda, numero, tipoEstado, estadoPedidoClass } from "../utils.js";

function BarList({ title, items, currency = true, emptyLabel }) {
  const maximum = Math.max(0, ...items.map(item => item.value));
  return (
    <article className="panel">
      <h3>{title}</h3>
      {!items.length ? <p className="empty">{emptyLabel}</p> : (
        <ul className="bars">
          {items.map((item, index) => (
            <li key={`${item.label}-${index}`}>
              <div className="bar-info"><span>{item.label}</span><strong>{currency ? moneda(item.value) : numero(item.value)}</strong></div>
              <div className="bar-track"><div className="bar-fill" style={{ width: maximum ? `${item.value * 100 / maximum}%` : "0%" }} /></div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function Dashboard({ navigate }) {
  const [data, setData] = useState({ productos: [], bodegas: [], pedidos: [], clientes: [], proveedores: [], stockMinimo: 10 });
  const minimoStock = Number(data.stockMinimo ?? 10);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);

  async function load() {
    try {
      const [productos, bodegas, pedidos, clientes, proveedores, config] = await Promise.all([
        api("/api/productos"), api("/api/bodegas"), api("/api/pedidos"),
        api("/api/clientes"), api("/api/proveedores"), api("/api/dashboard/config")
      ]);
      setData({ productos, bodegas, pedidos, clientes, proveedores, stockMinimo: config.stockMinimo });
    } catch (error) {
      await mostrarAlerta(error.message || "No fue posible cargar el dashboard", "error");
    }
  }

  useEffect(() => { load(); }, []);

  const bodegas = useMemo(() => new Map(data.bodegas.map(item => [Number(item.id_bodega), String(item.nombre || "Sin nombre").trim() || "Sin nombre"])), [data.bodegas]);
  const clientes = useMemo(() => new Map(data.clientes.map(item => [Number(item.id_cliente), String(item.nombre || "Sin nombre").trim() || "Sin nombre"])), [data.clientes]);
  const productos = useMemo(() => data.productos.map(p => ({
    ...p,
    nombre: String(p.nombre || "Sin nombre").trim() || "Sin nombre",
    categoria: String(p.categoria || "Sin categoría").trim() || "Sin categoría",
    bodega: bodegas.get(Number(p.id_bodega)) || "Sin bodega",
    stock: Number(p.stock) || 0,
    precio: Number(p.precio) || 0,
    valorTotal: (Number(p.stock) || 0) * (Number(p.precio) || 0)
  })).sort((a, b) => b.valorTotal - a.valorTotal), [data.productos, bodegas]);

  const pedidos = useMemo(() => [...data.pedidos].sort((a, b) =>
    String(b.fecha || "").localeCompare(String(a.fecha || "")) ||
    Number(b.id_pedido) - Number(a.id_pedido)
  ).map(p => ({ ...p, cliente: clientes.get(Number(p.id_cliente)) || "Cliente no encontrado", estado_pedido: String(p.estado_pedido || "Sin estado").trim(), fecha: p.fecha || "Sin fecha", tipo: tipoEstado(p.estado_pedido) })), [data.pedidos, clientes]);

  const pendientes = pedidos.filter(p => p.tipo !== "entregado" && p.tipo !== "cancelado");
  const stockBajo = productos.filter(p => p.stock <= minimoStock).sort((a, b) => a.stock - b.stock);
  const suma = (arr, field) => arr.reduce((total, item) => total + item[field], 0);

  function groups(source, key, value) {
    const grouped = new Map();
    source.forEach(item => {
      const label = key(item) || "Sin categoría";
      grouped.set(label, (grouped.get(label) || 0) + value(item));
    });
    return [...grouped.entries()].map(([label, amount]) => ({ label, value: amount }))
      .sort((a, b) => b.value - a.value);
  }

  const porCategoria = groups(productos, p => p.categoria, p => p.valorTotal);
  const porBodega = groups(productos, p => p.bodega, p => p.valorTotal);
  const porEstado = groups(pedidos, p => ({
    pendiente: "Pendientes", proceso: "En proceso", entregado: "Entregados",
    cancelado: "Cancelados", otro: "Otros"
  }[p.tipo]), () => 1);
  const filtered = productos.filter(p => [p.nombre, p.categoria, p.stock, p.precio].join(" ").toLowerCase().includes(search.toLowerCase()));

  async function cancelOrder(event) {
    event.preventDefault();
    if (!selectedOrder) return;
    if (!(await mostrarConfirmacion(`¿Seguro que deseas cancelar el pedido #${selectedOrder}?`))) return;
    try {
      await api(`/main/dashboard/pedidos/${selectedOrder}/cancelar`, { method: "POST" });
      setCancelOpen(false);
      setSelectedOrder("");
      await mostrarAlerta("Pedido cancelado correctamente");
      await load();
    } catch (error) {
      await mostrarAlerta(error.message || "No se pudo cancelar el pedido", "error");
    }
  }

  return (
    <div id="module-dashboard">
      <section className="section-header"><h1>Panel de control</h1></section>
      <section className="cards" aria-label="Indicadores principales">
        <article className="card"><h2>Valor total del inventario</h2><p className="card-value">{moneda(suma(productos, "valorTotal"))}</p><p className="card-detail">{productos.length} productos registrados</p></article>
        <article className="card"><h2>Productos en stock</h2><p className="card-value">{numero(suma(productos, "stock"))}</p><p className="card-detail">unidades disponibles</p></article>
        <article className="card"><h2>Pedidos pendientes</h2><p className="card-value">{pendientes.length}</p><p className="card-detail">de {pedidos.length} pedidos en total</p></article>
        <article className={`card ${stockBajo.length ? "card-alert" : ""}`}><h2>Productos con stock bajo</h2><p className="card-value">{stockBajo.length}</p><p className="card-detail">con {minimoStock} unidades o menos</p></article>
      </section>
      <p className="summary-line"><span>Clientes activos: {data.clientes.filter(c => c.estado === "ACTIVO").length}</span><span>Proveedores activos: {data.proveedores.filter(p => p.estado === "ACTIVO").length}</span></p>
      <h2>Acciones rápidas</h2>
      <div className="section-buttons">
        <button type="button" data-accion="producto" onClick={() => navigate("/main/module/inventario?create=1")}>Agregar Producto</button>
        <button type="button" data-accion="pedido" onClick={() => navigate("/main/module/pedidos?create=1")}>Realizar Pedido</button>
        <button type="button" data-accion="cancelar" onClick={() => setCancelOpen(true)}>Cancelar Pedido</button>
      </div>
      <section className="panels">
        <BarList title="Valor del inventario por categoría" items={porCategoria} emptyLabel="Aún no hay productos." />
        <BarList title="Valor del inventario por bodega" items={porBodega} emptyLabel="Aún no hay productos." />
        <BarList title="Pedidos por estado" items={porEstado} currency={false} emptyLabel="Aún no hay pedidos." />
        <article className="panel">
          <h3>Pedidos recientes</h3>
          {!pedidos.length ? <p className="empty">Aún no hay pedidos.</p> : <ul className="list">
            {pedidos.slice(0, 5).map(p => <li key={p.id_pedido}><div><strong>#{p.id_pedido} · {p.cliente}</strong><small>{p.fecha || "Sin fecha"}</small></div><span className={estadoPedidoClass(p.estado_pedido)}>{p.estado_pedido}</span></li>)}
          </ul>}
        </article>
        <article className="panel panel-wide">
          <h3>Alertas de stock bajo</h3>
          {!stockBajo.length ? <p className="empty">Todos los productos tienen stock suficiente.</p> : <ul className="list list-scroll">
            {stockBajo.map(p => <li key={p.id_producto}><div><strong>{p.nombre}</strong><small>{p.categoria} · {p.bodega}</small></div><span className="badge badge-cancelado">{p.stock === 0 ? "Agotado" : `Quedan ${p.stock}`}</span></li>)}
          </ul>}
        </article>
      </section>
      <h2>Estado del inventario</h2>
      <section>
        <div className="search"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input className="search-input" id="search-dashboard" placeholder="" value={search} onChange={e => setSearch(e.target.value)} /><label htmlFor="search-dashboard">Buscar en el resumen</label></div>
        <div className="table-container"><table><caption>Resumen de productos de inventario</caption><thead><tr><th>PRODUCTO</th><th>CATEGORIA</th><th>STOCK</th><th>PRECIO</th><th>VALOR TOTAL</th></tr></thead>
          <tbody>{filtered.map(p => <tr key={p.id_producto}><td>{p.nombre}</td><td>{p.categoria}</td><td className={p.stock <= minimoStock ? "state-disable" : ""}>{p.stock}</td><td>{moneda(p.precio)}</td><td>{moneda(p.valorTotal)}</td></tr>)}
          {!filtered.length && <tr><td colSpan="5">Aún no hay productos registrados.</td></tr>}</tbody></table></div>
      </section>
      {cancelOpen && <div id="modal-dashboard-cancel" className="modal activo"><div className="modal-contenido" role="dialog" aria-modal="true" aria-labelledby="dash-cancel-title">
        <div className="modal-header"><h2 id="dash-cancel-title">Cancelar Pedido</h2><button type="button" className="btn-close-modal" onClick={() => setCancelOpen(false)} aria-label="Cerrar"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg></button></div>
        {!pendientes.length ? <p>No hay pedidos pendientes por cancelar.</p> : <form onSubmit={cancelOrder}>
          <label htmlFor="dash-cancel-order">Pedido pendiente</label>
          <select id="dash-cancel-order" value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)} required>
            <option value="">Selecciona un pedido</option>{pendientes.map(p => <option key={p.id_pedido} value={p.id_pedido}>#{p.id_pedido} - {p.cliente} - {p.fecha} ({p.estado_pedido})</option>)}
          </select>
          <div className="modal-btns"><button type="submit" className="btn-modal-cancel">Cancelar pedido</button><button type="button" onClick={() => setCancelOpen(false)}>Volver</button></div>
        </form>}
      </div></div>}
    </div>
  );
}