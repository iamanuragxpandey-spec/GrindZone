import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getGoals, createGoal, updateGoal, deleteGoal } from "../../api/goals.js";
import { getSchedules } from "../../api/schedules.js";
import GoalForm from "./GoalForm.jsx";
import GoalCard from "./GoalCard.jsx";

// Study goals: list, add, edit and delete. Used on the planner page and the admin goals page.
export default function GoalsSection() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // null = form closed, {} = new goal, goal object = editing that goal
  const [editing, setEditing] = useState(null);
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

  async function reload() {
    setGoals(await getGoals());
  }

  function openForm(goal = {}) {
    setNotice("");
    setError("");
    setEditing(goal);
  }

  async function handleCreate(data) {
    await createGoal(data);
    await reload();
    setEditing(null);
    setNotice("Goal added");
  }

  async function handleUpdate(data) {
    await updateGoal(editing.id, data);
    await reload();
    setEditing(null);
    setNotice("Goal updated");
  }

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

  const isEditingExisting = editing && editing.id;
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black tracking-[0.15em] text-neon">
            {isAdmin ? "ADMIN VIEW: ALL GOALS" : "MY STUDY GOALS"}
          </p>
          <h2 className="mt-1 text-2xl font-black sm:text-3xl">Study goals</h2>
          <p className="mt-1 text-muted">
            {goals.length} total, {doneCount} done
          </p>
        </div>
        {!isAdmin && (
          <button
            onClick={() => openForm()}
            className="rounded-xl bg-brand px-5 py-3 font-black text-white"
          >
            Add goal
          </button>
        )}
      </div>

      {notice && (
        <p className="mt-6 rounded-xl border border-good bg-good/10 px-3 py-2 text-sm text-good">{notice}</p>
      )}
      {error && (
        <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
      )}

      {editing && (
        <div className="mt-6">
          <GoalForm
            key={editing.id ?? "new"}
            initial={isEditingExisting ? editing : null}
            topics={isEditingExisting ? topicsFor(editing) : null}
            onSubmit={isEditingExisting ? handleUpdate : handleCreate}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      <div className="mt-8">
        {loading && <p className="text-muted">Loading goals...</p>}
        {!loading && goals.length === 0 && (
          <p className="text-muted">
            {isAdmin ? "No student goals yet." : "No goals yet. Click the Add goal button to create your first one."}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              canEdit={goal.user_id === user.id}
              canDelete={goal.user_id === user.id || isAdmin}
              showOwner={isAdmin}
              topics={topicsFor(goal)}
              onEdit={openForm}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </section>
  );
}