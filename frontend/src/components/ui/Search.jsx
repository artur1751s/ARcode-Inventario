import Icon from "./Icon.jsx";

function Search({ id, label, value, onChange }) {
    return (
        <div className="search">
            <Icon name="search" />
            <input
                className="search-input"
                id={id}
                placeholder=" "
                value={value}
                onChange={(evento) => onChange(evento.target.value)}
            />
            <label htmlFor={id}>{label}</label>
        </div>
    );
}
export default Search;