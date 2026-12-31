import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getGoals, deleteGoal } from "../../api/goals.js";
import { getSchedules } from "../../api/schedules.js";
import GoalCard from "./GoalCard.jsx";

// Study goals made from accepted AI plans. Students can look at them and delete them.
export default function GoalsSection() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    let ignore = false;
    if (!isAdmin) {
      getSchedules()
        .then((data) => {
          if (!ignore) setPlans(data.schedules);
        })
        .catch(() => {});
    }
    getGoals()
      .then((data) => {
        if (!ignore) setGoals(data);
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
  }, [isAdmin]);

  async function handleDelete(goal) {
    if (!window.confirm(`Delete "${goal.title}"?`)) return;
    setNotice("");
    setError("");
    try {
      await deleteGoal(goal.id);
      setGoals(goals.filter((g) => g.id !== goal.id));
      setNotice("Goal deleted");
    } catch (err) {
      setError(err.message);
    }
  }

  const doneCount = goals.filter((g) => g.status === "done").length;

  // A goal made from an AI plan week has the same title and subject as that week.
  function topicsFor(goal) {
    for (const s of plans) {
      if ((s.plan.goal || s.plan.title).slice(0, 50) !== goal.subject) continue;
      const week = s.plan.weeks?.find((w) => w.title.slice(0, 100) === goal.title);
      if (week) return week.topics;
    }
    return null;
  }

  return (
    <section>
      <div>
        <p className="text-xs font-black tracking-[0.15em] text-neon">
          {isAdmin ? "ADMIN VIEW: ALL GOALS" : "MY STUDY GOALS"}
        </p>
        <h2 className="mt-1 text-2xl font-black sm:text-3xl">Study goals</h2>
        <p className="mt-1 text-muted">
          {goals.length} total, {doneCount} done
        </p>
      </div>

      {notice && (
        <p className="mt-6 rounded-xl border border-good bg-good/10 px-3 py-2 text-sm text-good">{notice}</p>
      )}
      {error && (
        <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
      )}

      <div className="mt-8">
        {loading && <p className="text-muted">Loading goals...</p>}
        {!loading && goals.length === 0 && (
          <p className="text-muted">
            {isAdmin
              ? "No student goals yet."
              : "No goals yet. Make an AI plan and accept it, and its weekly goals will show up here."}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              topics={topicsFor(goal)}
              canDelete={goal.user_id === user.id || isAdmin}
              showOwner={isAdmin}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </section>
  );
}