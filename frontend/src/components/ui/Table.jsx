import Icon from "./Icon.jsx";
import {
    Children,
    cloneElement,
    Fragment,
    isValidElement,
    useEffect,
    useRef,
    useState,
} from "react";

const REGISTROS_POR_PAGINA = 10;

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
    perPage = REGISTROS_POR_PAGINA,
}) {
    const [page, setPage] = useState(1),
        container = useRef(null);
    const term = search.toLowerCase(),
        filtered = rows.filter((fila) => fila.search.toLowerCase().includes(term));

    // Al buscar se vuelve a la primera pagina
    useEffect(() => setPage(1), [term]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage)),
        // Si se elimina el ultimo registro de una pagina, se retrocede a la anterior
        currentPage = Math.min(page, totalPages),
        start = (currentPage - 1) * perPage,
        visibles = filtered.slice(start, start + perPage);

    // Cambia de pagina y, si el inicio de la tabla quedo fuera de pantalla (celular), sube hasta el
    function goTo(numero) {
        setPage(numero);

        if (container.current && container.current.getBoundingClientRect().top < 0)
            container.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    return (
        <div className="table-container" ref={container}>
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
                    {visibles.map((fila) => (
                        <tr key={fila.id}>{conEtiquetas(fila.cells, headers)}</tr>
                    ))}
                    {!filtered.length && (
                        <tr>
                            <td colSpan={headers.length}>{empty}</td>
                        </tr>
                    )}
                </tbody>
            </table>
            {filtered.length > perPage && (
                <div
                    className="paginacion"
                    role="navigation"
                    aria-label={`Paginación: ${caption}`}
                >
                    <button
                        type="button"
                        className="paginacion-btn"
                        aria-label="Primera página"
                        disabled={currentPage === 1}
                        onClick={() => goTo(1)}
                    >
                        <Icon name="chevronsLeft" size={20} />
                    </button>
                    <button
                        type="button"
                        className="paginacion-btn"
                        aria-label="Página anterior"
                        disabled={currentPage === 1}
                        onClick={() => goTo(currentPage - 1)}
                    >
                        <Icon name="chevronLeft" size={20} />
                    </button>
                    <span className="paginacion-info" aria-live="polite">
                        Página {currentPage} de {totalPages}
                        <small>
                            {start + 1}-{start + visibles.length} de {filtered.length}
                        </small>
                    </span>
                    <button
                        type="button"
                        className="paginacion-btn"
                        aria-label="Página siguiente"
                        disabled={currentPage === totalPages}
                        onClick={() => goTo(currentPage + 1)}
                    >
                        <Icon name="chevronRight" size={20} />
                    </button>
                    <button
                        type="button"
                        className="paginacion-btn"
                        aria-label="Última página"
                        disabled={currentPage === totalPages}
                        onClick={() => goTo(totalPages)}
                    >
                        <Icon name="chevronsRight" size={20} />
                    </button>
                </div>
            )}
        </div>
    );
}
export default Table;