import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useData from "../hooks/useData.js";
import { api } from "../services/api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../services/alertas.js";
import { money, getErrorMessage } from "../utils/formatters.js";
import Icon from "../components/ui/Icon.jsx";
import Search from "../components/ui/Search.jsx";
import Table from "../components/ui/Table.jsx";
import Modal from "../components/ui/Modal.jsx";

function Dashboard() {
    const products = useData("/productos"),
        orders = useData("/pedidos"),
        clients = useData("/clientes"),
        suppliers = useData("/proveedores"),
        warehouses = useData("/bodegas"),
        nav = useNavigate()
    ;

    const [search, setSearch] = useState(""),
        [cancel, setCancel] = useState(false),
        [cancelId, setCancelId] = useState("")
    ;

    const busy =
        products.loading ||
        orders.loading ||
        clients.loading ||
        suppliers.loading ||
        warehouses.loading
    ;

    const warehouse = (id) => warehouses.data.find((bodega) => bodega.id_bodega === id)?.nombre || "Sin bodega",
        client = (id) => clients.data.find((cliente) => cliente.id_cliente === id)?.nombre || "Cliente no encontrado"
    ;

    const total = products.data.reduce(
            (acumulado, registro) => acumulado + Number(registro.precio || 0) * Number(registro.stock || 0), 0,), units = products.data.reduce(
            (acumulado, registro) => acumulado + Number(registro.stock || 0), 0,
        ),

        low = products.data.filter(
            (registro) => Number(registro.stock || 0) <= 10,
        ),

        pending = orders.data.filter(
            (registro) => !["ENTREGADO", "CANCELADO"].includes(
                String(registro.estado_pedido).toUpperCase(),
            ),
        )
    ;

    const group = (items, key, val) => {
        const acumulados = {};

        items.forEach((elemento) => {
            const clave = key(elemento);

            acumulados[clave] = (acumulados[clave] || 0) + val(elemento);
        });

        const max = Math.max(0, ...Object.values(acumulados));

        return Object.keys(acumulados)
            .map((clave) => ({
                label: clave,
                value: acumulados[clave],
                percent: max ? (acumulados[clave] * 100) / max : 0,
            }))
            .sort((dato, barra) => barra.value - dato.value);
    };

    const bars = (
        title,
        data,
        currency = true,
        empty = "Aún no hay productos.",) => (
        <article className="panel">
            <h3>{title}</h3>
            {!data.length ? (
                <p className="empty">{empty}</p>
            ) : (
                <ul className="bars">
                    {data.map((barra) => (
                        <li key={barra.label}>
                            <div className="bar-info">
                                <span>{barra.label}</span>
                                <strong>
                                    {currency
                                        ? money(barra.value)
                                        : barra.value}
                                </strong>
                            </div>
                            <div className="bar-track">
                                <div
                                    className="bar-fill"
                                    style={{ width: barra.percent + "%" }}
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </article>
    );

    async function cancelOrder(evento) {
        evento.preventDefault();
        const registro = orders.data.find(
            (elemento) => String(elemento.id_pedido) === cancelId,
        );

        if (!registro) return;

        if (!(await mostrarConfirmacion("¿Seguro que deseas cancelar el pedido #" + cancelId + "?",)))
            return;

        try {
            await api.put("/pedidos/" + cancelId, {
                ...registro,
                estado_pedido: "CANCELADO",
            });

            setCancel(false);
            setCancelId("");
            await mostrarAlerta("Pedido cancelado correctamente");
            orders.reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    const recent = [...orders.data]
        .sort((dato, barra) => String(barra.fecha).localeCompare(String(dato.fecha)),
        )
        .slice(0, 5)
    ;

    return (
        <div id="module-dashboard">
            <section className="section-header">
                <h1>Panel de control</h1>
            </section>
            {busy ? (
                <p style={{ margin: "20px 40px" }}>Cargando información...</p>
            ) : (
                <>
                    <section
                        className="cards"
                        aria-label="Indicadores principales"
                    >
                        <article className="card">
                            <h2>Valor total del inventario</h2>
                            <p className="card-value">{money(total)}</p>
                            <p className="card-detail">
                                {products.data.length} productos registrados
                            </p>
                        </article>
                        <article className="card">
                            <h2>Productos en stock</h2>
                            <p className="card-value">
                                {units.toLocaleString("es-CO")}
                            </p>
                            <p className="card-detail">unidades disponibles</p>
                        </article>
                        <article className="card">
                            <h2>Pedidos pendientes</h2>
                            <p className="card-value">{pending.length}</p>
                            <p className="card-detail">
                                de {orders.data.length} pedidos en total
                            </p>
                        </article>
                        <article
                            className={
                                "card" + (low.length ? " card-alert" : "")
                            }
                        >
                            <h2>Productos con stock bajo</h2>
                            <p className="card-value">{low.length}</p>
                            <p className="card-detail">
                                con 10 unidades o menos
                            </p>
                        </article>
                    </section>
                    <p className="summary-line">
                        <span>
                            Clientes activos:{" "}
                            {
                                clients.data.filter(
                                    (cliente) => cliente.estado === "ACTIVO",
                                ).length
                            }
                        </span>
                        <span>
                            Proveedores activos:{" "}
                            {
                                suppliers.data.filter(
                                    (cliente) => cliente.estado === "ACTIVO",
                                ).length
                            }
                        </span>
                    </p>
                    <h2>Acciones rápidas</h2>
                    <div className="section-buttons">
                        <button onClick={() => nav("/inventario?new=1")}>
                            Agregar Producto
                        </button>
                        <button onClick={() => nav("/pedidos?new=1")}>
                            Realizar Pedido
                        </button>
                        <button onClick={() => setCancel(true)}>
                            Cancelar Pedido
                        </button>
                    </div>
                    <section className="panels">
                        {bars(
                            "Valor del inventario por categoría",
                            group(
                                products.data,
                                (registro) =>
                                    registro.categoria || "Sin categoría",
                                (registro) =>
                                    Number(registro.precio || 0) *
                                    Number(registro.stock || 0),
                            ),
                        )}
                        {bars(
                            "Valor del inventario por bodega",
                            group(
                                products.data,
                                (registro) => warehouse(registro.id_bodega),
                                (registro) => Number(registro.precio || 0) * Number(registro.stock || 0),
                            ),
                        )}
                        {bars(
                            "Pedidos por estado",
                            group(
                                orders.data,
                                (registro) =>
                                    ({
                                        PENDIENTE: "Pendientes",
                                        "EN PROCESO": "En proceso",
                                        ENTREGADO: "Entregados",
                                        CANCELADO: "Cancelados",
                                    })[registro.estado_pedido] || "Otros",
                                () => 1,
                            ),
                            false,
                            "Aún no hay pedidos.",
                        )}
                        <article className="panel">
                            <h3>Pedidos recientes</h3>
                            {!recent.length ? (
                                <p className="empty">Aún no hay pedidos.</p>
                            ) : (
                                <ul className="list">
                                    {recent.map((registro) => (
                                        <li key={registro.id_pedido}>
                                            <div>
                                                <strong>
                                                    #{registro.id_pedido} ·{" "}
                                                    {client(
                                                        registro.id_cliente,
                                                    )}
                                                </strong>
                                                <small>{registro.fecha}</small>
                                            </div>
                                            <span
                                                className={
                                                    "badge " +
                                                    (registro.estado_pedido ===
                                                    "PENDIENTE"
                                                        ? "badge-pendiente"
                                                        : registro.estado_pedido ===
                                                            "ENTREGADO"
                                                          ? "badge-entregado"
                                                          : registro.estado_pedido ===
                                                              "CANCELADO"
                                                            ? "badge-cancelado"
                                                            : "badge-proceso")
                                                }
                                            >
                                                {registro.estado_pedido}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </article>
                        <article className="panel panel-wide">
                            <h3>Alertas de stock bajo</h3>
                            {!low.length ? (
                                <p className="empty">
                                    Todos los productos tienen stock suficiente.
                                </p>
                            ) : (
                                <ul className="list list-scroll">
                                    {low.map((registro) => (
                                        <li key={registro.id_producto}>
                                            <div>
                                                <strong>
                                                    {registro.nombre}
                                                </strong>
                                                <small>
                                                    {registro.categoria} ·{" "}
                                                    {warehouse(
                                                        registro.id_bodega,
                                                    )}
                                                </small>
                                            </div>
                                            <span className="badge badge-cancelado">
                                                {Number(registro.stock) === 0
                                                    ? "Agotado"
                                                    : "Quedan " +
                                                      registro.stock}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </article>
                    </section>
                    <h2>Estado del inventario</h2>
                    <section>
                        <Search
                            id="search-dashboard"
                            label="Buscar en el resumen"
                            value={search}
                            onChange={setSearch}
                        />
                        <Table
                            caption="Resumen de productos de inventario"
                            headers={[
                                "PRODUCTO",
                                "CATEGORIA",
                                "STOCK",
                                "PRECIO",
                                "VALOR TOTAL",
                            ]}
                            search={search}
                            rows={products.data.map((registro) => ({
                                id: registro.id_producto,
                                search:
                                    registro.nombre +
                                    " " +
                                    registro.categoria +
                                    " " +
                                    registro.stock,
                                cells: (
                                    <>
                                        <td>{registro.nombre}</td>
                                        <td>{registro.categoria}</td>
                                        <td
                                            className={
                                                Number(registro.stock) <= 10
                                                    ? "state-disable"
                                                    : ""
                                            }
                                        >
                                            {registro.stock}
                                        </td>
                                        <td>{money(registro.precio)}</td>
                                        <td>
                                            {money(
                                                Number(registro.precio) *
                                                    Number(registro.stock),
                                            )}
                                        </td>
                                    </>
                                ),
                            }))}
                            empty="Aún no hay productos registrados."
                        />
                    </section>
                    {cancel && (
                        <Modal
                            id="modal-dashboard-cancel"
                            title="Cancelar Pedido"
                            onClose={() => setCancel(false)}
                        >
                            {!pending.length ? (
                                <p>No hay pedidos pendientes por cancelar.</p>
                            ) : (
                                <form onSubmit={cancelOrder}>
                                    <label htmlFor="dash-cancel-order">
                                        Pedido pendiente
                                    </label>
                                    <select
                                        id="dash-cancel-order"
                                        value={cancelId}
                                        onChange={(evento) =>
                                            setCancelId(evento.target.value)
                                        }
                                        required
                                    >
                                        <option value="" disabled>
                                            Selecciona un pedido
                                        </option>
                                        {pending.map((registro) => (
                                            <option
                                                key={registro.id_pedido}
                                                value={registro.id_pedido}
                                            >
                                                #{registro.id_pedido} -{" "}
                                                {client(registro.id_cliente)} -{" "}
                                                {registro.fecha} (
                                                {registro.estado_pedido})
                                            </option>
                                        ))}
                                    </select>
                                    <div className="modal-btns">
                                        <button
                                            type="submit"
                                            className="btn-modal-cancel"
                                        >
                                            Cancelar pedido
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCancel(false)}
                                        >
                                            Volver
                                        </button>
                                    </div>
                                </form>
                            )}
                        </Modal>
                    )}
                </>
            )}
        </div>
    );
}
export default Dashboard;