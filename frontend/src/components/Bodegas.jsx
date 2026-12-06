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

function Warehouses() {
    const { data, loading, reload } = useData("/bodegas"), loc = useLocation();
    const [search, setSearch] = useState(""),
        [modal, setModal] = useState(""),
        [editing, setEditing] = useState(null),
        blank = {
            nombre: "",
            ubicacion: "",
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

        try {
            if (editing)
                await api.put("/bodegas/" + editing.id_bodega, form);

            else await api.post("/bodegas", form);
            close();

            await mostrarAlerta(
                editing
                    ? "Bodega actualizada correctamente"
                    : "Bodega guardada correctamente",
            );

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    async function remove(bodega) {
        if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.",)))
            return;

        try {
            await api.delete("/bodegas/" + bodega.id_bodega);

            mostrarAlerta("Bodega eliminada con éxito");
            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    return (
        <div id="module-bodegas">
            <section className="section-header">
                <h1>Bodegas</h1>
                <button id="new-warehouse" onClick={() => setModal("create")}>
                    <Icon name="plus" />
                    Añadir Nueva
                </button>
            </section>
            <section>
                <Search
                    id="search-warehouses"
                    label="Buscar Bodegas"
                    value={search}
                    onChange={setSearch}
                />
                {loading ? (
                    <p>Cargando bodegas...</p>
                ) : (
                    <Table
                        caption="Listado de bodegas registradas"
                        headers={[
                            "ID",
                            "NOMBRE",
                            "UBICACION",
                            "ACCION",
                        ]}
                        search={search}
                        rows={data.map((bodega) => ({
                            id: bodega.id_bodega,
                            search: [
                                bodega.nombre,
                                bodega.ubicacion,
                            ].join(" "),
                            cells: (
                                <>
                                    <td>{bodega.id_bodega}</td>
                                    <td>{bodega.nombre}</td>
                                    <td>{bodega.ubicacion}</td>
                                    <td>
                                        <Actions
                                            edit={() => {
                                                setEditing(bodega);
                                                setForm({
                                                    nombre: bodega.nombre,
                                                    ubicacion: bodega.ubicacion,
                                                });
                                                setModal("edit");
                                            }}
                                            remove={() => remove(bodega)}
                                        />
                                    </td>
                                </>
                            ),
                        }))}
                        empty="Aún no hay bodegas registradas."
                    />
                )}
            </section>
            {modal && (
                <Modal
                    id="modal-bodegas"
                    title={editing ? "Editar Bodega" : "Añadir Bodega"}
                    onClose={close}
                >
                    <form
                        id={
                            editing
                                ? "form-edit-bodegas"
                                : "form-create-bodega"
                        }
                        className="form-grid"
                        onSubmit={save}
                    >
                        <div className="form-group full">
                            <label htmlFor="warehouse-name">Nombre</label>
                            <input
                                name="nombre"
                                id="warehouse-name"
                                maxLength="100"
                                value={form.nombre}
                                onChange={change}
                                placeholder="Ingrese el nombre de la bodega"
                                required
                            />
                        </div>
                        <div className="form-group full">
                            <label htmlFor="warehouse-location">Ubicacion</label>
                            <input
                                name="ubicacion"
                                id="warehouse-location"
                                maxLength="150"
                                value={form.ubicacion}
                                onChange={change}
                                placeholder="Ingrese la ubicacion de la bodega"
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
export default Warehouses;
