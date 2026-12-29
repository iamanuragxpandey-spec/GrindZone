import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllAppeals, reviewAppeal } from "../../api/appeals.js";
import AppHeader from "../../components/layout/AppHeader.jsx";

const STATUS_STYLE = {
  pending: "text-gold border-gold",
  approved: "text-good border-good",
  rejected: "text-danger border-danger",
};

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminAppeals() {
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let ignore = false;
    getAllAppeals()
      .then((data) => {
        if (!ignore) setAppeals(data.appeals);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function decide(appeal, decision) {
    setBusyId(appeal.id);
    setError("");
    try {
      const data = await reviewAppeal(appeal.id, decision, notes[appeal.id] ?? "");
      setAppeals((list) =>
        list.map((a) =>
          a.id === appeal.id
            ? { ...a, ...data.appeal, is_banned: decision === "approve" ? false : a.is_banned }
            : a,
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const pending = appeals.filter((a) => a.status === "pending").length;

  return (
    <div className="min-h-screen">
      <AppHeader>
        <Link to="/admin/users" className="text-sm font-bold text-muted hover:text-white">
          All users
        </Link>
        <Link to="/dashboard" className="text-sm font-bold text-muted hover:text-white">
          Dashboard
        </Link>
      </AppHeader>

      <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
        <p className="text-xs font-black tracking-[0.15em] text-neon">ADMIN ONLY</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">Ban appeals</h1>
        <p className="mt-1 text-muted">{pending} waiting for review</p>

        {error && (
          <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
        )}
        {loading && <p className="mt-6 text-muted">Loading appeals...</p>}
        {!loading && appeals.length === 0 && (
          <p className="mt-6 text-muted">No appeals yet.</p>
        )}

        <section className="mt-6 space-y-4">
          {appeals.map((a) => (
            <article key={a.id} className="rounded-[22px] border border-line bg-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-black">{a.user_name}</p>
                  <p className="text-xs text-muted">{a.user_email}</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-black uppercase tracking-wider">
                  <span className={`rounded-full border px-2 py-0.5 ${STATUS_STYLE[a.status]}`}>
                    {a.status}
                  </span>
                  <span className="text-muted">{formatDate(a.created_at)}</span>
                </div>
              </div>

              <p className="mt-3 text-xs font-black uppercase tracking-wider text-muted">Ban reason</p>
              <p className="text-sm">{a.ban_reason || "Ban lifted"}</p>

              <p className="mt-3 text-xs font-black uppercase tracking-wider text-muted">Their appeal</p>
              <p className="whitespace-pre-line text-sm">{a.message}</p>

              {a.status === "pending" ? (
                <div className="mt-4">
                  <input
                    value={notes[a.id] ?? ""}
                    onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))}
                    maxLength={300}
                    placeholder="Note for the user (optional)"
                    className="w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-sm text-white outline-none focus:border-brand"
                  />
                  <div className="mt-3 flex justify-end gap-3">
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => decide(a, "reject")}
                      className="rounded-xl border border-danger px-4 py-2 text-sm font-black text-danger disabled:opacity-60"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => decide(a, "approve")}
                      className="rounded-xl bg-good px-4 py-2 text-sm font-black text-black disabled:opacity-60"
                    >
                      Approve and unban
                    </button>
                  </div>
                </div>
              ) : (
                a.admin_note && (
                  <p className="mt-3 text-sm text-muted">
                    <span className="font-bold text-white">Your note:</span> {a.admin_note}
                  </p>
                )
              )}
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}