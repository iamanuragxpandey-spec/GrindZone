export default function FormField({ label, id, error, ...props }) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="mb-2 block text-xs font-extrabold text-muted">
        {label}
      </label>
      <input
        id={id}
        name={id}
        aria-invalid={error ? "true" : "false"}
        className={`w-full rounded-xl border bg-[#0c121c] px-3 py-3 text-white outline-none ${
          error ? "border-danger" : "border-line focus:border-[#526687]"
        }`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}