import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader.jsx";
import ChallengeAttachment from "../components/ChallengeAttachment.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getChallenges, completeChallenge } from "../api/challenges.js";
import { getLevel } from "../utils/level.js";

const DIFFICULTY_STYLE = {
  easy: "border-good text-good",
  medium: "border-gold text-gold",
  hard: "border-danger text-danger",
};

export default function Challenges() {
  const { user, updateUser } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getChallenges()
      .then((data) => setChallenges(data.challenges))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleComplete(challenge) {
    setBusyId(challenge.id);
    setError("");
    setMessage("");
    try {
      const levelBefore = getLevel(user.xp).level;
      const result = await completeChallenge(challenge.id);
      setChallenges((list) =>
        list.map((item) => (item.id === challenge.id ? { ...item, completed: true } : item)),
      );
      updateUser(result.user);
      const levelAfter = getLevel(result.user.xp).level;
      let text = `+${result.reward.xp} XP and +${result.reward.coins} coins.`;
      if (levelAfter > levelBefore) {
        text += ` Level up! You are now level ${levelAfter}.`;
      }
      setMessage(text);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const { level } = getLevel(user.xp);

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
        <p className="text-xs font-black tracking-[0.15em] text-neon">EARN XP AND COINS</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">Daily challenges</h1>
        <p className="mt-2 text-muted">
          Level {level} · {user.xp} XP · {user.coins} coins
        </p>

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

        {loading && <p className="mt-8 text-muted">Loading challenges...</p>}
        {!loading && challenges.length === 0 && !error && (
          <p className="mt-8 rounded-2xl border border-line bg-panel p-6 text-muted">
            No challenges yet. Check back soon.
          </p>
        )}

        <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {challenges.map((challenge) => (
            <article
              key={challenge.id}
              className="flex flex-col rounded-2xl border border-line bg-panel p-5"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-wider">
                <span className="rounded-full border border-line px-2 py-0.5 text-muted">
                  {challenge.subject}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 ${DIFFICULTY_STYLE[challenge.difficulty]}`}
                >
                  {challenge.difficulty}
                </span>
              </div>
              <h2 className="mt-3 text-xl font-black">{challenge.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-muted">{challenge.description}</p>
              <ChallengeAttachment path={challenge.attachment_path} title={challenge.title} />

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <p className="text-sm font-bold text-gold">
                  +{challenge.xp_reward} XP · +{challenge.coin_reward} coins
                </p>
                {challenge.completed ? (
                  <span className="rounded-xl border border-good px-4 py-2 text-sm font-black text-good">
                    Completed
                  </span>
                ) : (
                  <button
                    onClick={() => handleComplete(challenge)}
                    disabled={busyId === challenge.id}
                    className="rounded-xl bg-brand px-4 py-2 text-sm font-black text-white disabled:opacity-60"
                  >
                    {busyId === challenge.id ? "Saving..." : "Mark as done"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}