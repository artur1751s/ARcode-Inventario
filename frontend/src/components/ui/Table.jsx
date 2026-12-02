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
                        <tr key={fila.id}>{fila.cells}</tr>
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