import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import AppHeader from "../../components/layout/AppHeader.jsx";
import { getMyAppeals, sendAppeal } from "../../api/appeals.js";

const STATUS_STYLE = {
  pending: "text-gold",
  approved: "text-good",
  rejected: "text-danger",
};

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Banned() {
  const { user, loading, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [appeals, setAppeals] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const isBanned = Boolean(user?.is_banned);

  useEffect(() => {
    if (!isBanned) return;
    getMyAppeals()
      .then((data) => setAppeals(data.appeals))
      .catch((err) => setError(err.message));
  }, [isBanned]);

  if (loading) {
    return <p className="p-8 text-muted">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!user.is_banned) {
    return <Navigate to="/dashboard" replace />;
  }

  const hasPending = appeals.some((a) => a.status === "pending");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (message.trim().length < 10) {
      setError("Please explain in at least 10 characters.");
      return;
    }
    setBusy(true);
    try {
      await sendAppeal(message.trim());
      const data = await getMyAppeals();
      setAppeals(data.appeals);
      setMessage("");
      setInfo("Appeal sent. An admin will review it.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function checkAgain() {
    setError("");
    setInfo("");
    try {
      const fresh = await refreshUser();
      if (!fresh.is_banned) {
        navigate("/dashboard");
      } else {
        setInfo("Still banned. Your appeal has not been approved yet.");
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen">
      <AppHeader>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-line px-4 py-2 text-sm font-bold text-muted hover:text-white"
        >
          Log out
        </button>
      </AppHeader>

      <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8">
        <p className="text-xs font-black tracking-[0.15em] text-danger">ACCOUNT BANNED</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">Your account is banned</h1>

        <section className="mt-6 rounded-[22px] border border-danger bg-panel p-6">
          <p className="text-xs font-black uppercase tracking-wider text-muted">Reason given by admin</p>
          <p className="mt-2 text-lg font-bold">{user.ban_reason}</p>
          <p className="mt-3 text-sm text-muted">
            You can't use challenges, goals or the dashboard while banned. If you think this was a
            mistake, or you want to explain, send an appeal below.
          </p>
        </section>

        <section className="mt-6 rounded-[22px] border border-line bg-panel p-6">
          <h2 className="text-xl font-black">Send an appeal</h2>

          {hasPending ? (
            <p className="mt-3 rounded-xl border border-gold px-4 py-3 text-sm font-bold text-gold">
              Your appeal is waiting for an admin to review it.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-3">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="Explain what happened and why you should be unbanned..."
                className="w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">{message.length}/1000</p>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-brand px-5 py-2 text-sm font-black text-white disabled:opacity-60"
                >
                  {busy ? "Sending..." : "Send appeal"}
                </button>
              </div>
            </form>
          )}

          {error && <p className="mt-3 text-sm font-bold text-danger">{error}</p>}
          {info && <p className="mt-3 text-sm font-bold text-good">{info}</p>}

          <button
            type="button"
            onClick={checkAgain}
            className="mt-4 text-sm font-bold text-neon hover:underline"
          >
            Check if my ban was lifted
          </button>
        </section>

        {appeals.length > 0 && (
          <section className="mt-6 space-y-3">
            <h2 className="text-xl font-black">Your appeals</h2>
            {appeals.map((a) => (
              <article key={a.id} className="rounded-[22px] border border-line bg-panel p-5">
                <div className="flex items-center justify-between gap-3 text-xs font-black uppercase tracking-wider">
                  <span className={STATUS_STYLE[a.status]}>{a.status}</span>
                  <span className="text-muted">{formatDate(a.created_at)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm">{a.message}</p>
                {a.admin_note && (
                  <p className="mt-3 text-sm text-muted">
                    <span className="font-bold text-white">Admin note:</span> {a.admin_note}
                  </p>
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}