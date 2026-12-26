import { uploadUrl } from "../../utils/urls.js";

// Shows a challenge's file: an image inline, or a link for a PDF.
export default function ChallengeAttachment({ path, title }) {
  if (!path) return null;
  const url = uploadUrl(path);

  if (path.endsWith(".pdf")) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block rounded-xl border border-line bg-panel2 px-3 py-2 text-sm font-bold text-neon hover:border-brand"
      >
        Open attached PDF
      </a>
    );
  }

  return (
    <img
      src={url}
      alt={`Attachment for ${title}`}
      className="mt-3 max-h-64 w-full rounded-xl border border-line object-cover"
    />
  );
}