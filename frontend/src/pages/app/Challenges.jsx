import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader.jsx";
import ChallengeAttachment from "../../components/challenges/ChallengeAttachment.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { getChallenges, submitAnswer } from "../../api/challenges.js";
import { getLevel } from "../../utils/level.js";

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
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getChallenges()
      .then((data) => setChallenges(data.challenges))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function setAnswer(id, value) {
    setAnswers((current) => ({ ...current, [id]: value }));
    setFeedback((current) => ({ ...current, [id]: "" }));
  }

  function showFeedback(id, text) {
    setFeedback((current) => ({ ...current, [id]: text }));
  }

  async function handleSubmit(e, challenge) {
    e.preventDefault();
    const answer = (answers[challenge.id] ?? "").trim();
    if (!answer) {
      showFeedback(challenge.id, "Type or pick an answer first.");
      return;
    }
    setBusyId(challenge.id);
    setMessage("");
    try {
      const levelBefore = getLevel(user.xp).level;
      const result = await submitAnswer(challenge.id, answer);
      if (result.correct) {
        setChallenges((list) =>
          list.map((item) => (item.id === challenge.id ? { ...item, completed: true } : item)),
        );
        updateUser(result.user);
        const levelAfter = getLevel(result.user.xp).level;
        let text = `Correct! +${result.reward.xp} XP and +${result.reward.coins} coins.`;
        if (levelAfter > levelBefore) {
          text += ` Level up! You are now level ${levelAfter}.`;
        }
        setMessage(text);
      } else {
        setChallenges((list) =>
          list.map((item) =>
            item.id === challenge.id ? { ...item, attempts_left: result.attempts_left } : item,
          ),
        );
        showFeedback(challenge.id, result.message);
      }
    } catch (err) {
      showFeedback(challenge.id, err.message);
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
              className="flex flex-col rounded-[22px] border border-line bg-panel p-5"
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

              <p className="mt-auto pt-5 text-sm font-bold text-gold">
                +{challenge.xp_reward} XP · +{challenge.coin_reward} coins
              </p>

              {challenge.completed ? (
                <p className="mt-3 rounded-xl border border-good px-4 py-2 text-center text-sm font-black text-good">
                  Completed
                </p>
              ) : challenge.attempts_left === 0 ? (
                <p className="mt-3 rounded-xl border border-danger px-4 py-2 text-center text-sm font-black text-danger">
                  No attempts left
                </p>
              ) : (
                <form onSubmit={(e) => handleSubmit(e, challenge)} className="mt-3">
                  {challenge.options?.length >= 2 ? (
                    <div className="space-y-2">
                      {challenge.options.map((option) => (
                        <label
                          key={option}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-panel2 px-3 py-2 text-sm hover:border-brand"
                        >
                          <input
                            type="radio"
                            name={`answer-${challenge.id}`}
                            value={option}
                            checked={answers[challenge.id] === option}
                            onChange={() => setAnswer(challenge.id, option)}
                            className="accent-brand"
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <input
                      value={answers[challenge.id] ?? ""}
                      onChange={(e) => setAnswer(challenge.id, e.target.value)}
                      placeholder="Type your answer"
                      className="w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
                    />
                  )}

                  {feedback[challenge.id] && (
                    <p className="mt-2 text-sm font-bold text-gold">{feedback[challenge.id]}</p>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted">
                      {challenge.attempts_left} wrong {challenge.attempts_left === 1 ? "try" : "tries"} left
                    </p>
                    <button
                      type="submit"
                      disabled={busyId === challenge.id}
                      className="rounded-xl bg-brand px-4 py-2 text-sm font-black text-white disabled:opacity-60"
                    >
                      {busyId === challenge.id ? "Checking..." : "Submit answer"}
                    </button>
                  </div>
                </form>
              )}
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}