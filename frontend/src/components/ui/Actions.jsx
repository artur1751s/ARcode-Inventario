function Actions({ edit, toggle, active, remove }) {
    
    return (
        <div className="actions">
            <button
                type="button"
                className="edit btn-editar"
                aria-label="Editar"
                onClick={edit}
            />
            {toggle && (
                <button
                    type="button"
                    className={active ? "user-disable" : "user-enable"}
                    aria-label={active ? "Deshabilitar" : "Habilitar"}
                    onClick={toggle}
                />
            )}
            {remove && (
                <button
                    type="button"
                    className="delete"
                    aria-label="Eliminar"
                    onClick={remove}
                />
            )}
        </div>
    );
}
export default Actions;
