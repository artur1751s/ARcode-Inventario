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

function Suppliers() {
    const { data, loading, reload } = useData("/proveedores"), loc = useLocation();
    const [search, setSearch] = useState(""),
        [modal, setModal] = useState(""),
        [editing, setEditing] = useState(null),
        blank = {
            nombre: "",
            identificacion: "",
            empresa: "",
            telefono: "",
            correo: "",
        },
        [form, setForm] = useState(blank)
    ;

    useEffect(() => {
        if (new URLSearchParams(loc.search).has("new")) setModal("create");
    }, [loc.search]);

    const change = (evento) => setForm((valoresAnteriores) => ({
        ...valoresAnteriores,
        [evento.target.name]: evento.target.value,
        })),
        close = () => {
            setModal("");
            setEditing(null);
            setForm(blank);
        }
    ;

    async function save(evento) {
        evento.preventDefault();
        const datosProveedor = {
            ...form,
            identificacion: Number(form.identificacion),
        };

        try {
            if (editing)
                await api.put(
                    "/proveedores/" + editing.id_proveedor,
                    datosProveedor,
                );

            else await api.post("/proveedores", datosProveedor);
            close();

            await mostrarAlerta(
                editing
                    ? "Proveedor actualizado correctamente"
                    : "Proveedor guardado correctamente",
            );

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    async function toggle(proveedor) {
        const estadoNuevo = proveedor.estado === "ACTIVO" ? "SUSPENDIDO" : "ACTIVO";
        try {
            await api.put(
                "/proveedores/" + proveedor.id_proveedor + "/estado",
                estadoNuevo,
            );

            await mostrarAlerta(
                estadoNuevo === "ACTIVO"
                    ? "Proveedor habilitado correctamente"
                    : "Proveedor suspendido correctamente",
            );

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    async function remove(proveedor) {
        if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.",)))
            return;

        try {
            await api.delete("/proveedores/" + proveedor.id_proveedor);

            mostrarAlerta("Proveedor eliminado con éxito");
            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    return (
        <div id="module-proveedores">
            <section className="section-header">
                <h1>Proveedores</h1>
                <button id="new-supplier" onClick={() => setModal("create")}>
                    <Icon name="plus" />
                    Añadir Nuevo
                </button>
            </section>
            <section>
                <Search
                    id="search-suppliers"
                    label="Buscar Proveedores"
                    value={search}
                    onChange={setSearch}
                />
                {loading ? (
                    <p>Cargando proveedores...</p>
                ) : (
                    <Table
                        caption="Listado de proveedores registrados"
                        headers={[
                            "ID",
                            "NOMBRE",
                            "IDENTIFICACION",
                            "EMPRESA",
                            "TELEFONO",
                            "CORREO",
                            "ESTADO",
                            "ACCION",
                        ]}
                        search={search}
                        rows={data.map((proveedor) => ({
                            id: proveedor.id_proveedor,
                            search: [
                                proveedor.nombre,
                                proveedor.identificacion,
                                proveedor.empresa,
                                proveedor.telefono,
                                proveedor.correo,
                                proveedor.estado,
                            ].join(" "),
                            cells: (
                                <>
                                    <td>{proveedor.id_proveedor}</td>
                                    <td>{proveedor.nombre}</td>
                                    <td>{proveedor.identificacion}</td>
                                    <td>{proveedor.empresa}</td>
                                    <td>{proveedor.telefono}</td>
                                    <td>{proveedor.correo}</td>
                                    <td
                                        style={{
                                            color:
                                                proveedor.estado === "SUSPENDIDO"
                                                ? "#ED6A5E"
                                                : "green",
                                            }
                                        }
                                    >
                                        {proveedor.estado}
                                    </td>
                                    <td>
                                        <Actions
                                            edit={() => {
                                                setEditing(proveedor);
                                                setForm({
                                                    nombre: proveedor.nombre,
                                                    identificacion: String(
                                                        proveedor.identificacion,
                                                    ),
                                                    empresa: proveedor.empresa,
                                                    telefono:
                                                        proveedor.telefono,
                                                    correo: proveedor.correo,
                                                });
                                                setModal("edit");
                                            }}
                                            toggle={() => toggle(proveedor)}
                                            active={
                                                proveedor.estado === "ACTIVO"
                                            }
                                            remove={() => remove(proveedor)}
                                        />
                                    </td>
                                </>
                            ),
                        }))}
                        empty="Aún no hay proveedores registrados."
                    />
                )}
            </section>
            {modal && (
                <Modal
                    id="modal-proveedores"
                    title={editing ? "Editar Proveedor" : "Añadir Proveedor"}
                    onClose={close}
                >
                    <form
                        id={
                            editing
                                ? "form-edit-proveedores"
                                : "form-create-proveedor"
                        }
                        className="form-grid"
                        onSubmit={save}
                    >
                        <div className="form-group full">
                            <label htmlFor="supplier-name">Nombre</label>
                            <input
                                name="nombre"
                                id="supplier-name"
                                maxLength="100"
                                value={form.nombre}
                                onChange={change}
                                placeholder="Ingrese el nombre del proveedor"
                                required
                            />
                        </div>
                        <div className="form-group full">
                            <label htmlFor="supplier-id">Identificacion</label>
                            <input
                                name="identificacion"
                                id="supplier-id"
                                maxLength="10"
                                value={form.identificacion}
                                onChange={(evento) => setForm((valoresAnteriores) => ({
                                    ...valoresAnteriores,
                                    identificacion:
                                    evento.target.value.replace(
                                        /[^0-9]/g,
                                    "",),
                                }))}
                                placeholder="Ingrese la identificacion del proveedor"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="supplier-company">Empresa</label>
                            <input
                                name="empresa"
                                id="supplier-company"
                                maxLength="100"
                                value={form.empresa}
                                onChange={change}
                                placeholder="Ingrese la empresa proveedora"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="supplier-phone">Telefono</label>
                            <input
                                name="telefono"
                                id="supplier-phone"
                                maxLength="12"
                                value={form.telefono}
                                onChange={(evento) =>
                                    setForm((valoresAnteriores) => ({
                                        ...valoresAnteriores,
                                        telefono: evento.target.value.replace(
                                            /[^0-9]/g,
                                            "",
                                        ),
                                    }))
                                }
                                placeholder="Ingrese el numero telefonico"
                                required
                            />
                        </div>
                        <div className="form-group full">
                            <label htmlFor="supplier-email">Correo</label>
                            <input
                                name="correo"
                                type="email"
                                id="supplier-email"
                                maxLength="100"
                                value={form.correo}
                                onChange={change}
                                placeholder="Ingrese el correo del proveedor"
                                required
                            />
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
export default Suppliers;