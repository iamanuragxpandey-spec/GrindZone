export default function FormField({ label, id, ...props }) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="mb-2 block text-xs font-extrabold text-muted">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className="w-full rounded-xl border border-line bg-[#0c121c] px-3 py-3 text-white outline-none focus:border-[#526687]"
        {...props}
      />
    </div>
  );
}
