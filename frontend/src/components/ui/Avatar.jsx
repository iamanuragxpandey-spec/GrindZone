import { uploadUrl } from "../../utils/urls.js";

export default function Avatar({ user, size = 40, className = "" }) {
  const src = uploadUrl(user?.avatar_path);
  const name = user?.name || "?";
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const style = { width: size, height: size, fontSize: size * 0.4 };

  if (src) {
    return (
      <img
        src={src}
        alt={`${name}'s profile picture`}
        style={style}
        className={`shrink-0 rounded-full border border-line object-cover ${className}`}
      />
    );
  }

  return (
    <span
      style={style}
      aria-label={`${name}, no profile picture`}
      className={`grid shrink-0 place-items-center rounded-full bg-brand2 font-black text-white ${className}`}
    >
      {initials}
    </span>
  );
}