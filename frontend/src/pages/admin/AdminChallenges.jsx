import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader.jsx";
import ChallengeForm from "../../components/challenges/ChallengeForm.jsx";
import ChallengeAttachment from "../../components/challenges/ChallengeAttachment.jsx";
import { getChallenges, deleteChallenge } from "../../api/challenges.js";

export default function AdminChallenges() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // null = form closed, "new" = creating, or the challenge being edited.
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    getChallenges()
      .then((data) => setChallenges(data.challenges))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function openForm(target) {
    setEditing(target);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSaved(saved) {
    setChallenges((list) => {
      const exists = list.some((item) => item.id === saved.id);
      return exists
        ? list.map((item) => (item.id === saved.id ? { ...item, ...saved } : item))
        : [{ ...saved, completions: 0 }, ...list];
    });
    setMessage(editing === "new" ? "Challenge created." : "Challenge updated.");
    setEditing(null);
  }

  async function handleDelete(challenge) {
    if (!window.confirm(`Delete "${challenge.title}"? This cannot be undone.`)) return;
    setError("");
    try {
      await deleteChallenge(challenge.id);
      setChallenges((list) => list.filter((item) => item.id !== challenge.id));
      setMessage("Challenge deleted.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen">
      <AppHeader>
        <Link
          to="/dashboard"
          className="rounded-xl border border-line bg-panel2 px-4 py-2 font-bold text-white hover:border-brand"
        >
          Back to dashboard
        </Link>
      </AppHeader>

      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black tracking-[0.15em] text-neon">ADMIN ONLY</p>
            <h1 className="mt-1 text-3xl font-black sm:text-4xl">Manage challenges</h1>
          </div>
          {editing === null && (
            <button
              onClick={() => openForm("new")}
              className="rounded-xl bg-brand px-5 py-3 font-black text-white"
            >
              New challenge
            </button>
          )}
        </div>

        {message && (
          <p className="mt-4 rounded-xl border border-good bg-good/10 px-3 py-2 text-sm font-bold text-good">
            {message}
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        {editing !== null && (
          <div className="mt-6">
            <ChallengeForm
              key={editing === "new" ? "new" : editing.id}
              challenge={editing === "new" ? null : editing}
              onSaved={handleSaved}
              onCancel={() => setEditing(null)}
            />
          </div>
        )}

        {loading && <p className="mt-8 text-muted">Loading challenges...</p>}
        {!loading && challenges.length === 0 && !error && (
          <p className="mt-8 rounded-2xl border border-line bg-panel p-6 text-muted">
            No challenges yet. Create the first one.
          </p>
        )}

        <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {challenges.map((challenge) => (
            <article
              key={challenge.id}
              className="flex flex-col rounded-2xl border border-line bg-panel p-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-wider text-muted">
                <span className="rounded-full border border-line px-2 py-0.5">{challenge.subject}</span>
                <span className="rounded-full border border-line px-2 py-0.5">{challenge.difficulty}</span>
                <span className="rounded-full border border-line px-2 py-0.5">
                  from {challenge.available_on}
                </span>
              </div>
              <h2 className="mt-3 text-xl font-black">{challenge.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted">{challenge.description}</p>
              <ChallengeAttachment path={challenge.attachment_path} title={challenge.title} />

              <p className="mt-4 text-sm text-muted">
                Answer:{" "}
                {challenge.correct_answer ? (
                  <span className="font-bold text-good">{challenge.correct_answer}</span>
                ) : (
                  <span className="font-bold text-danger">not set, edit this challenge</span>
                )}
              </p>
              <p className="mt-4 text-sm font-bold text-gold">
                +{challenge.xp_reward} XP · +{challenge.coin_reward} coins
              </p>
              <p className="text-sm text-muted">
                Completed by {challenge.completions ?? 0} student
                {challenge.completions === 1 ? "" : "s"}
              </p>

              <div className="mt-auto flex gap-3 pt-5">
                <button
                  onClick={() => openForm(challenge)}
                  className="rounded-xl border border-line bg-panel2 px-4 py-2 text-sm font-black text-white hover:border-brand"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(challenge)}
                  className="rounded-xl border border-danger px-4 py-2 text-sm font-black text-danger"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}