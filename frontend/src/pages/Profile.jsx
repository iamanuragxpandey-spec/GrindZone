import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/api.js";
import Avatar from "../components/Avatar.jsx";
import AvatarPicker from "../components/AvatarPicker.jsx";
import { validateAvatarFile } from "../utils/validators.js";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isAdmin = user.role === "admin";

  function handlePick(next) {
    setFile(next);
    setError("");
    setMessage("");
  }

  async function handleSave() {
    const problem = validateAvatarFile(file);
    if (problem) {
      setError(problem);
      return;
    }
    const data = new FormData();
    data.append("avatar", file);
    setBusy(true);
    try {
      const result = await api("/profile/avatar", { method: "PUT", body: data });
      updateUser(result.user);
      setFile(null);
      setMessage("Profile picture updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    try {
      const result = await api("/profile/avatar", { method: "DELETE" });
      updateUser(result.user);
      setMessage("Profile picture removed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-line bg-[#0b0f18] px-4 py-4 sm:px-8">
        <Link to="/dashboard" className="text-xl font-black sm:text-2xl">
          GRIND<span className="text-neon">ZONE</span>
        </Link>
        <Link
          to="/dashboard"
          className="rounded-xl border border-line bg-panel2 px-4 py-2 font-bold text-white hover:border-brand"
        >
          Back to dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="text-3xl font-black sm:text-4xl">Your profile</h1>

        <section className="mt-6 flex flex-col items-center gap-5 rounded-3xl border border-line bg-panel p-8 sm:flex-row">
          <Avatar user={user} size={112} />
          <div className="text-center sm:text-left">
            <p className="text-2xl font-black">{user.name}</p>
            <p className="break-all text-muted">{user.email}</p>
            <p className="mt-1 text-xs font-black uppercase tracking-wider text-neon">{user.role}</p>
          </div>
        </section>

        <section className="mt-6 rounded-3xl border border-line bg-panel p-8">
          <h2 className="text-xl font-black">Change profile picture</h2>
          <p className="mt-1 text-sm text-muted">
            {isAdmin
              ? "A picture is optional for admins."
              : "Students must always have a profile picture, so you can replace it but not remove it."}
          </p>

          {message && (
            <p className="mt-4 rounded-xl border border-good bg-good/10 px-3 py-2 text-sm text-good">
              {message}
            </p>
          )}

          <AvatarPicker file={file} onChange={handlePick} error={error} label="New picture" />

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleSave}
              disabled={!file || busy}
              className="rounded-xl bg-linear-to-br from-brand to-brand2 px-5 py-3 font-black text-white disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save picture"}
            </button>
            {isAdmin && user.avatar_path && (
              <button
                onClick={handleRemove}
                disabled={busy}
                className="rounded-xl border border-danger px-5 py-3 font-black text-danger disabled:opacity-50"
              >
                Remove picture
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}