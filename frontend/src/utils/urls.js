const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL || "http://localhost:8000/uploads";

// "avatars/abc.jpg" becomes a full URL the browser can load.
export function uploadUrl(path) {
  return path ? `${UPLOADS_URL}/${path}` : null;
}