import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import useData from "../hooks/useData.js";
import { api } from "../services/api.js";
import { mostrarAlerta, mostrarConfirmacion } from "../services/alertas.js";
import { money, getErrorMessage } from "../utils/formatters.js";
import Icon from "../components/ui/Icon.jsx";
import Search from "../components/ui/Search.jsx";
import Table from "../components/ui/Table.jsx";
import Actions from "../components/ui/Actions.jsx";
import Modal from "../components/ui/Modal.jsx";

function Inventory() {
    const { data: products, loading, reload } = useData("/productos"),
        { data: warehouses } = useData("/bodegas"),
        loc = useLocation()
    ;

    const [search, setSearch] = useState(""),
        [modal, setModal] = useState(""),
        [editing, setEditing] = useState(null),
        blank = {
            nombre: "",
            descripcion: "",
            categoria: "",
            precio: "",
            stock: "",
            id_bodega: "",
        },
        [form, setForm] = useState(blank)
    ;

    useEffect(() => {
        if (new URLSearchParams(loc.search).has("new")) setModal("create");
    }, [loc.search]);

    const change = (evento) => setForm((valoresAnteriores) => ({
        ...valoresAnteriores,
        [evento.target.name]: evento.target.value,})),

        close = () => {
            setModal("");
            setEditing(null);
            setForm(blank);
        }
    ;

    function edit(producto) {
        setEditing(producto);
        setForm({
            nombre: producto.nombre,
            descripcion: producto.descripcion,
            categoria: producto.categoria,
            precio: String(producto.precio),
            stock: String(producto.stock),
            id_bodega: String(producto.id_bodega),
        });

        setModal("edit");
    }

    async function save(evento) {
        evento.preventDefault();
        const datosProducto = {
            ...form,
            precio: Number(form.precio),
            stock: Number(form.stock),
            id_bodega: Number(form.id_bodega),
        };

        try {
            if (editing)
                await api.put("/productos/" + editing.id_producto, {
                    ...datosProducto,
                    id_producto: editing.id_producto,
                });
            else await api.post("/productos", datosProducto);

            close();

            await mostrarAlerta(
                editing
                    ? "Producto actualizado correctamente"
                    : "Producto guardado correctamente",
            );

            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    async function remove(producto) {
        if (!(await mostrarConfirmacion("¿Seguro que deseas eliminar este registro? Esta acción no se puede deshacer.",)))
            return;

        try {
            await api.delete("/productos/" + producto.id_producto);

            mostrarAlerta("Producto eliminado con éxito");
            reload();
        } catch (evento) {
            mostrarAlerta(getErrorMessage(evento), "error");
        }
    }

    return (
        <div id="module-inventario">
            <section className="section-header">
                <h1>Inventario</h1>
                <button id="new-product" onClick={() => setModal("create")}>
                    <Icon name="plus" />
                    Añadir Nuevo
                </button>
            </section>
            <section>
                <Search
                    id="search-products"
                    label="Buscar Productos"
                    value={search}
                    onChange={setSearch}
                />
                {loading ? (
                    <p>Cargando productos...</p>
                ) : (
                    <Table
                        caption="Listado de productos registrados"
                        headers={[
                            "ID",
                            "PRODUCTO",
                            "CATEGORIA",
                            "DESCRIPCION",
                            "STOCK",
                            "PRECIO",
                            "BODEGA",
                            "VALOR TOTAL",
                            "ACCION",
                        ]}
                        search={search}
                        rows={products.map((producto) => ({
                            id: producto.id_producto,
                            search: [
                                producto.id_producto,
                                producto.nombre,
                                producto.categoria,
                                producto.descripcion,
                                producto.stock,
                            ].join(" "),
                            cells: (
                                <>
                                    <td>{producto.id_producto}</td>
                                    <td>{producto.nombre}</td>
                                    <td>{producto.categoria}</td>
                                    <td>{producto.descripcion}</td>
                                    <td>{producto.stock}</td>
                                    <td>{money(producto.precio)}</td>
                                    <td>
                                        {warehouses.find(
                                            (bodega) =>
                                                bodega.id_bodega ===
                                                producto.id_bodega,
                                        )?.nombre || "Sin bodega"}
                                    </td>
                                    <td>
                                        {money(
                                            Number(producto.precio) *
                                                Number(producto.stock),
                                        )}
                                    </td>
                                    <td>
                                        <Actions
                                            edit={() => edit(producto)}
                                            remove={() => remove(producto)}
                                        />
                                    </td>
                                </>
                            ),
                        }))}
                        empty="Aún no hay productos registrados."
                    />
                )}
            </section>
            {modal && (
                <Modal
                    id={
                        editing ? "modal-inventario" : "modal-inventario-create"
                    }
                    title={editing ? "Editar Producto" : "Añadir Producto"}
                    onClose={close}
                >
                    <form
                        id={
                            editing
                                ? "form-edit-inventario"
                                : "form-create-producto"
                        }
                        className="form-grid"
                        onSubmit={save}
                    >
                        <div className="form-group full">
                            <label htmlFor="product-name">Producto</label>
                            <input
                                name="nombre"
                                id="product-name"
                                maxLength="100"
                                value={form.nombre}
                                onChange={change}
                                placeholder="Ingrese el producto para añadir"
                                required
                            />
                        </div>
                        <div className="form-group full">
                            <label htmlFor="product-description">
                                Descripcion
                            </label>
                            <input
                                name="descripcion"
                                id="product-description"
                                maxLength="255"
                                value={form.descripcion}
                                onChange={change}
                                placeholder="Ingrese una descripcion para el producto"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="product-price">Precio</label>
                            <input
                                name="precio"
                                id="product-price"
                                inputMode="numeric"
                                value={form.precio}
                                onChange={(evento) =>
                                    setForm((valoresAnteriores) => ({
                                        ...valoresAnteriores,
                                        precio: evento.target.value.replace(
                                            /[^0-9]/g,
                                            "",
                                        ),
                                    }))
                                }
                                placeholder="Ingrese el precio del producto"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="product-stock">Stock</label>
                            <input
                                name="stock"
                                id="product-stock"
                                inputMode="numeric"
                                value={form.stock}
                                onChange={(evento) => setForm((valoresAnteriores) => ({
                                    ...valoresAnteriores,
                                    stock: evento.target.value.replace(
                                        /[^0-9]/g,
                                        "",),
                                    }))
                                }
                                placeholder="Ingrese el stock del producto"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="product-warehouse">Bodega</label>
                            <select
                                name="id_bodega"
                                id="product-warehouse"
                                value={form.id_bodega}
                                onChange={change}
                                required
                            >
                                <option value="" disabled>
                                    Selecciona una bodega
                                </option>
                                {warehouses.map((bodega) => (
                                    <option
                                        key={bodega.id_bodega}
                                        value={bodega.id_bodega}
                                    >
                                        {bodega.id_bodega} - {bodega.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="product-category">Categoria</label>
                            <input
                                name="categoria"
                                id="product-category"
                                maxLength="255"
                                value={form.categoria}
                                onChange={change}
                                placeholder="Ingrese la categoria del producto"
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
export default Inventory;