import { useState } from "react";
import useData from "../hooks/useData.js";
import { api } from "../services/api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../services/alertas.js";
import { getErrorMessage } from "../utils/formatters.js";
import Search from "../components/ui/Search.jsx";
import Table from "../components/ui/Table.jsx";
import Actions from "../components/ui/Actions.jsx";
import Modal from "../components/ui/Modal.jsx";

function Clients() {
    const { data, loading, reload } = useData("/clientes");
    const [search, setSearch] = useState(""),
        [editing, setEditing] = useState(null),
        [form, setForm] = useState({})
    ;

    const change = (evento) => setForm((valoresAnteriores) => ({
        ...valoresAnteriores,
        [evento.target.name]: evento.target.value,
        })),
        close = () => setEditing(null)
    ;

    async function save(evento) {
        evento.preventDefault();
        try {
            await api.put("/clientes/" + editing.id_cliente, {
                ...form,
                identificacion: Number(form.identificacion),
            });

            close();

            await mostrarAlerta("Cliente actualizado correctamente");

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    async function toggle(cliente) {
        const state = cliente.estado === "ACTIVO" ? "SUSPENDIDO" : "ACTIVO";
        try {
            await api.put("/clientes/" + cliente.id_cliente + "/estado", state);
            await mostrarAlerta(
                state === "ACTIVO"
                    ? "Cliente habilitado correctamente"
                    : "Cliente suspendido correctamente",
            );

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }
    
    return (
        <div id="module-clientes">
            <h1>Clientes</h1>
            <section>
                <Search
                    id="search-clients"
                    label="Buscar Clientes"
                    value={search}
                    onChange={setSearch}
                />
                {loading ? (
                    <p>Cargando clientes...</p>
                ) : (
                    <Table
                        caption="Listado de clientes registrados"
                        headers={[
                            "ID",
                            "NOMBRE",
                            "IDENTIFICACION",
                            "CORREO",
                            "TELEFONO",
                            "DIRECCION",
                            "ESTADO",
                            "ACCION",
                        ]}
                        search={search}
                        rows={data.map((cliente) => ({
                            id: cliente.id_cliente,
                            search: [
                                cliente.nombre,
                                cliente.identificacion,
                                cliente.correo,
                                cliente.telefono,
                                cliente.direccion,
                                cliente.estado,
                            ].join(" "),
                            cells: (
                                <>
                                    <td>{cliente.id_cliente}</td>
                                    <td>{cliente.nombre}</td>
                                    <td>{cliente.identificacion}</td>
                                    <td>{cliente.correo}</td>
                                    <td>{cliente.telefono}</td>
                                    <td>{cliente.direccion}</td>
                                    <td
                                        style={{
                                            color:
                                                cliente.estado === "SUSPENDIDO"
                                                    ? "#ED6A5E"
                                                    : "green",
                                        }}
                                    >
                                        {cliente.estado}
                                    </td>
                                    <td>
                                        <Actions
                                            edit={() => {
                                                setEditing(cliente);
                                                setForm({
                                                    nombre: cliente.nombre,
                                                    identificacion:
                                                        cliente.identificacion,
                                                    correo: cliente.correo,
                                                    telefono: cliente.telefono,
                                                    direccion:
                                                        cliente.direccion,
                                                });
                                            }}
                                            toggle={() => toggle(cliente)}
                                            active={cliente.estado === "ACTIVO"}
                                        />
                                    </td>
                                </>
                            ),
                        }))}
                        empty="Aún no hay clientes registrados."
                    />
                )}
            </section>
            {editing && (
                <Modal
                    id="modal-clientes"
                    title="Editar Cliente"
                    onClose={close}
                >
                    <form id="form-edit-clientes" onSubmit={save}>
                        <label htmlFor="edit-name">Nombre</label>
                        <input
                            name="nombre"
                            id="edit-name"
                            value={form.nombre || ""}
                            onChange={change}
                            required
                        />
                        <label htmlFor="edit-identification">
                            Identificación
                        </label>
                        <input
                            name="identificacion"
                            id="edit-identification"
                            value={form.identificacion || ""}
                            onChange={(evento) =>
                                setForm((valoresAnteriores) => ({
                                    ...valoresAnteriores,
                                    identificacion: evento.target.value.replace(
                                        /[^0-9]/g,
                                        "",
                                    ),
                                }))
                            }
                            required
                        />
                        <label htmlFor="edit-email">Correo</label>
                        <input
                            name="correo"
                            id="edit-email"
                            type="email"
                            value={form.correo || ""}
                            onChange={change}
                            required
                        />
                        <label htmlFor="edit-number">Teléfono</label>
                        <input
                            name="telefono"
                            id="edit-number"
                            value={form.telefono || ""}
                            onChange={change}
                            required
                        />
                        <label htmlFor="edit-address">Direccion</label>
                        <input
                            name="direccion"
                            id="edit-address"
                            value={form.direccion || ""}
                            onChange={change}
                            required
                        />
                        <div className="modal-btns">
                            <button type="submit">Guardar cambios</button>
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
export default Clients;