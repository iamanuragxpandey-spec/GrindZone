import { useEffect, useMemo, useRef } from "react";

export default function AvatarPicker({ file, onChange, error, label = "Profile picture" }) {
  const inputRef = useRef(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div className="mt-4">
      <p className="text-sm font-bold text-white">{label}</p>
      <div className="mt-2 flex items-center gap-4">
        {preview ? (
          <img
            src={preview}
            alt="Selected profile picture preview"
            className="h-20 w-20 rounded-full border border-line object-cover"
          />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-full border border-dashed border-line text-xs text-muted">
            No file
          </span>
        )}
        <div>
          <button
            type="button"
            onClick={() => inputRef.current.click()}
            className="rounded-xl border border-line bg-panel2 px-4 py-2 text-sm font-bold text-white hover:border-brand"
          >
            {file ? "Choose another" : "Choose picture"}
          </button>
          <p className="mt-1 text-xs text-muted">JPG, PNG or WebP, up to 2 MB</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}