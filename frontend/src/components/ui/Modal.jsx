import Icon from "./Icon.jsx";

export default function Modal({ id, title, children, onClose }) {
    return (
        <div
            id={id}
            className="modal activo"
            onMouseDown={(evento) => {
                if (evento.target === evento.currentTarget) onClose();
            }}
        >
            <div className="modal-contenido">
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button
                        type="button"
                        className="btn-close-modal"
                        onClick={onClose}
                        aria-label="Cerrar"
                    >
                        <Icon name="close" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}