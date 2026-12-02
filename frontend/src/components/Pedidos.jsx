import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import useData from "../hooks/useData.js";
import { api } from "../services/api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../services/alertas.js";
import { getErrorMessage } from "../utils/formatters.js";
import Icon from "../components/ui/Icon.jsx";
import Search from "../components/ui/Search.jsx";
import Table from "../components/ui/Table.jsx";
import Actions from "../components/ui/Actions.jsx";
import Modal from "../components/ui/Modal.jsx";

function Orders() {
    const { data, reload, loading } = useData("/pedidos"),
        { data: clients } = useData("/clientes"),
        loc = useLocation()
    ;
    
    const [search, setSearch] = useState(""),
        [modal, setModal] = useState(""),
        [editing, setEditing] = useState(null),
        blank = {
            id_cliente: "",
            fecha: "",
            estado_pedido: "PENDIENTE"
        },
        [form, setForm] = useState(blank)
    ;

    useEffect(() => {
        if (new URLSearchParams(loc.search).has("new")) setModal("create");
    }, [loc.search]);

    const change = (evento) => setForm((valoresAnteriores) => ({
        ...valoresAnteriores, [evento.target.name]: evento.target.value,
        })),

        close = () => {
            setModal("");
            setEditing(null);
            setForm(blank);
        }
    ;

    async function save(evento) {
        evento.preventDefault();

        const datosPedido = {
            id_cliente: Number(form.id_cliente),
            fecha: form.fecha,
            estado_pedido: form.estado_pedido,
        };

        try {
            if (editing) {
                await api.put("/pedidos/" + editing.id_pedido, {
                    ...datosPedido,
                    id_pedido: editing.id_pedido,
                });
            } else await api.post("/pedidos", datosPedido);
            close();

            await mostrarAlerta(
                editing
                    ? "Pedido actualizado correctamente"
                    : "Pedido guardado correctamente",
            );

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    async function remove(pedido) {
        if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.",))) {
            return;
        }

        try {
            await api.delete("/pedidos/" + pedido.id_pedido);

            mostrarAlerta("Pedido eliminado con éxito");
            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    return (
        <div id="module-pedidos">
            <section className="section-header">
                <h1>Pedidos</h1>
                <button id="new-order" onClick={() => setModal("create")}>
                    <Icon name="plus" />
                    Añadir Nuevo
                </button>
            </section>
            <section>
                <Search
                    id="search-orders"
                    label="Buscar Pedidos"
                    value={search}
                    onChange={setSearch}
                />
                {loading ? (
                    <p>Cargando pedidos...</p>
                ) : (
                    <Table
                        caption="Listado de Pedidos"
                        headers={["ID", "CLIENTE", "FECHA", "ESTADO", "ACCION"]}
                        search={search}
                        rows={data.map((pedido) => ({
                            id: pedido.id_pedido,
                            search: [
                                pedido.id_pedido,
                                clients.find(
                                    (cliente) => cliente.id_cliente === pedido.id_cliente,
                                )?.nombre,
                                pedido.fecha,
                                pedido.estado_pedido,
                            ].join(" "),
                            cells: (
                                <>
                                    <td>{pedido.id_pedido}</td>
                                    <td>
                                        {clients.find(
                                            (cliente) => cliente.id_cliente === pedido.id_cliente,
                                        )?.nombre || "Cliente no encontrado"}
                                    </td>
                                    <td>{pedido.fecha}</td>
                                    <td
                                        style={{
                                            color:
                                                pedido.estado_pedido === "ENTREGADO"
                                                ? "green"
                                                : pedido.estado_pedido === "PENDIENTE"
                                                ? "#F5D922"
                                                : pedido.estado_pedido === "EN PROCESO"
                                                ? "#1173d4"
                                                : "#ED6A5E",
                                        }}
                                    >
                                        {pedido.estado_pedido}
                                    </td>
                                    <td>
                                        <Actions
                                            edit={() => {
                                                setEditing(pedido);
                                                setForm({
                                                    id_cliente: String(
                                                        pedido.id_cliente,
                                                    ),
                                                    fecha: pedido.fecha,
                                                    estado_pedido:
                                                        pedido.estado_pedido,
                                                });
                                                setModal("edit");
                                            }}
                                            remove={() => remove(pedido)}
                                        />
                                    </td>
                                </>
                            ),
                        }))}
                        empty="Aún no hay pedidos registrados."
                    />
                )}
            </section>
            {modal && (
                <Modal
                    id="modal-pedidos"
                    title={editing ? "Editar Pedido" : "Añadir Pedido"}
                    onClose={close}
                >
                    <form
                        id={editing ? "form-edit-pedido" : "form-create-pedido"}
                        className="form-grid"
                        onSubmit={save}
                    >
                        <div className="form-group">
                            <label htmlFor="order-client">Cliente</label>
                            <select
                                name="id_cliente"
                                id="order-client"
                                value={form.id_cliente}
                                onChange={change}
                                required>

                                <option value="" disabled>
                                    Selecciona un cliente
                                </option>
                                
                                {clients.filter((cliente) => cliente.estado === "ACTIVO",)
                                .map((cliente) => (
                                    <option key={cliente.id_cliente} value={cliente.id_cliente}>
                                        {cliente.id_cliente} -{" "}
                                        {cliente.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group full">
                            <label htmlFor="order-date">Fecha</label>
                            <input
                                type="date"
                                name="fecha"
                                id="order-date"
                                value={form.fecha}
                                onChange={change}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="order-status">
                                Estado del pedido
                            </label>
                            <select
                                name="estado_pedido"
                                id="order-status"
                                value={form.estado_pedido}
                                onChange={change}
                                required
                            >
                                <option value="PENDIENTE">Pendiente</option>
                                <option value="EN PROCESO">En proceso</option>
                                <option value="ENTREGADO">Entregado</option>
                                <option value="CANCELADO">Cancelado</option>
                            </select>
                        </div>
                        <div className="modal-btns">
                            <button type="submit">Guardar</button>
                            <button
                                type="button"
                                className="btn-modal-cancel"
                                onClick={close}
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}
export default Orders;