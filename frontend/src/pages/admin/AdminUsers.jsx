import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers, banUser, unbanUser } from "../../api/users.js";
import { getAllAppeals } from "../../api/appeals.js";
import AppHeader from "../../components/layout/AppHeader.jsx";
import Avatar from "../../components/ui/Avatar.jsx";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [pendingAppeals, setPendingAppeals] = useState(0);
  const [banTarget, setBanTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let ignore = false;
    getUsers()
      .then((data) => {
        if (!ignore) setUsers(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    getAllAppeals()
      .then((data) => {
        if (!ignore) setPendingAppeals(data.appeals.filter((a) => a.status === "pending").length);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  function replaceUser(updated) {
    setUsers((list) => list.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)));
  }

  function openBan(user) {
    setBanTarget(user);
    setReason("");
    setFormError("");
  }

  async function handleBan(e) {
    e.preventDefault();
    if (reason.trim().length < 3) {
      setFormError("Write a reason (at least 3 characters).");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const data = await banUser(banTarget.id, reason.trim());
      replaceUser(data.user);
      setBanTarget(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleUnban(user) {
    if (!window.confirm(`Unban ${user.name}?`)) return;
    setError("");
    try {
      const data = await unbanUser(user.id);
      replaceUser(data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  const query = search.trim().toLowerCase();
  const shown = users.filter(
    (u) => !query || u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query),
  );

  return (
    <div className="min-h-screen">
      <AppHeader>
        <Link
          to="/admin/appeals"
          className="rounded-xl border border-line px-4 py-2 text-sm font-bold text-muted hover:text-white"
        >
          Appeals{pendingAppeals > 0 && <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-xs text-black">{pendingAppeals}</span>}
        </Link>
        <Link to="/dashboard" className="text-sm font-bold text-muted hover:text-white">
          Back to dashboard
        </Link>
      </AppHeader>

      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <p className="text-xs font-black tracking-[0.15em] text-neon">ADMIN ONLY</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">All users</h1>
        <p className="mt-1 text-muted">{users.length} registered accounts</p>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or email"
          className="mt-5 w-full max-w-sm rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
        />

        {error && (
          <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
        )}
        {loading && <p className="mt-6 text-muted">Loading users...</p>}

        {!loading && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-panel">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Goals</th>
                  <th className="px-4 py-3">XP</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((u) => (
                  <tr key={u.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 text-muted">#{u.id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar user={u} size={36} />
                        <div>
                          <p className="font-bold">{u.name}</p>
                          <p className="text-xs text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`font-bold capitalize ${u.role === "admin" ? "text-gold" : "text-neon"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">{u.goal_count}</td>
                    <td className="px-4 py-3">{u.xp}</td>
                    <td className="px-4 py-3">
                      {u.is_banned ? (
                        <span title={u.ban_reason} className="rounded-full border border-danger px-2 py-0.5 text-xs font-black text-danger">
                          Banned
                        </span>
                      ) : (
                        <span className="rounded-full border border-good px-2 py-0.5 text-xs font-black text-good">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(u.created_at)}</td>
                    <td className="px-4 py-3">
                      {u.role === "admin" ? (
                        <span className="text-muted">-</span>
                      ) : u.is_banned ? (
                        <button
                          type="button"
                          onClick={() => handleUnban(u)}
                          className="rounded-lg border border-good px-3 py-1 text-xs font-black text-good hover:bg-good/10"
                        >
                          Unban
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openBan(u)}
                          className="rounded-lg border border-danger px-3 py-1 text-xs font-black text-danger hover:bg-danger/10"
                        >
                          Ban
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-6 text-center text-muted">
                      No users match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {banTarget && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleBan}
            className="w-full max-w-md rounded-[22px] border border-line bg-panel p-6"
          >
            <h2 className="text-xl font-black">Ban {banTarget.name}?</h2>
            <p className="mt-1 text-sm text-muted">
              They will be logged out of every page except the appeal form. The reason is shown to them.
            </p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              maxLength={300}
              placeholder="Reason for the ban"
              className="mt-4 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
            />
            {formError && <p className="mt-2 text-sm font-bold text-danger">{formError}</p>}
            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setBanTarget(null)}
                className="rounded-xl border border-line px-4 py-2 text-sm font-bold text-muted hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-danger px-4 py-2 text-sm font-black text-white disabled:opacity-60"
              >
                {busy ? "Banning..." : "Ban user"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}