import { Children, cloneElement, Fragment, isValidElement } from "react";

// Agrega a cada celda el nombre de su columna; en el celular se muestra junto al dato
function conEtiquetas(celdas, encabezados) {
    const hijos =
        isValidElement(celdas) && celdas.type === Fragment
            ? celdas.props.children
            : celdas;

    return Children.map(hijos, (celda, posicion) =>
        isValidElement(celda)
            ? cloneElement(celda, { "data-label": encabezados[posicion] })
            : celda,
    );
}

function Table({
    caption,
    headers,
    rows,
    search,
    empty = "Aún no hay registros.",
}) {
    const term = search.toLowerCase(), filtered = rows.filter((fila) => fila.search.toLowerCase().includes(term),);
    return (
        <div className="table-container">
            <table>
                <caption>{caption}</caption>
                <thead>
                    <tr>
                        {headers.map((encabezado) => (
                            <th key={encabezado}>{encabezado}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {filtered.map((fila) => (
                        <tr key={fila.id}>{conEtiquetas(fila.cells, headers)}</tr>
                    ))}
                    {!filtered.length && (
                        <tr>
                            <td colSpan={headers.length}>{empty}</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
export default Table;