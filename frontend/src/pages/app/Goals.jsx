import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { getGoals, createGoal, updateGoal, deleteGoal } from "../../api/goals.js";
import GoalForm from "../../components/goals/GoalForm.jsx";
import GoalCard from "../../components/goals/GoalCard.jsx";

export default function Goals() {
  const { user } = useAuth();
  const isAdmin = user.role === "admin";

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // null = form closed, {} = new goal, goal object = editing that goal
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    let ignore = false;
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
  }, []);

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

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-line bg-[#0b0f18] px-4 py-4 sm:px-8">
        <Link to="/dashboard" className="text-xl font-black sm:text-2xl">
          GRIND<span className="text-neon">ZONE</span>
        </Link>
        <Link to="/dashboard" className="font-bold text-muted hover:text-white">
          Back to dashboard
        </Link>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black tracking-[0.15em] text-neon">
              {isAdmin ? "ADMIN VIEW: ALL GOALS" : "MY STUDY GOALS"}
            </p>
            <h1 className="mt-1 text-3xl font-black sm:text-4xl">Study goals</h1>
            <p className="mt-1 text-muted">
              {goals.length} total, {doneCount} done
            </p>
          </div>
          {!isAdmin && <button
            onClick={() => openForm()}
            className="rounded-xl bg-brand px-5 py-3 font-black text-white"
          >
            Add goal
          </button>}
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
              onSubmit={isEditingExisting ? handleUpdate : handleCreate}
              onCancel={() => setEditing(null)}
            />
          </div>
        )}

        <div className="mt-8">
          {loading && <p className="text-muted">Loading goals...</p>}
          {!loading && goals.length === 0 && (
            <p className="text-muted">{isAdmin ? "No student goals yet." : "No goals yet. Click the Add goal button to create your first one."}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                canEdit={goal.user_id === user.id}
                canDelete={goal.user_id === user.id || isAdmin}
                showOwner={isAdmin}
                onEdit={openForm}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}