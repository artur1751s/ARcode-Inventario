export default function SearchField({ value, onChange, label, id }) {
  return (
    <div className="search">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="10" cy="10" r="7" />
        <path d="m21 21-6-6" />
      </svg>
      <input className="search-input" id={id} placeholder="" value={value} onChange={event => onChange(event.target.value)} />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}