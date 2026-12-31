import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader.jsx";
import GoalsSection from "../../components/goals/GoalsSection.jsx";
import { createGoal } from "../../api/goals.js";
import {
  generateSchedule,
  saveSchedule,
  getSchedules,
  deleteSchedule,
} from "../../api/schedules.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MINUTES = [30, 45, 60, 90, 120];
const DURATIONS = [14, 30, 45, 60, 90];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const INPUT =
  "w-full rounded-xl border border-line bg-[#090d16] px-3 py-3 text-sm text-white outline-none focus:border-brand";
const LABEL = "mb-2 block text-xs font-bold text-muted";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function PlanView({ plan, showTitle = true }) {
  if (!plan?.weeks) {
    return <p className="text-sm text-muted">This plan was saved in an older format. Delete it and make a new one.</p>;
  }
  return (
    <div>
      {showTitle && <h2 className="text-3xl font-black">{plan.title}</h2>}
      {plan.summary && (
        <p className="mt-4 border-l-4 border-neon pl-3 text-sm">{plan.summary}</p>
      )}
      <div className="mt-5 space-y-3">
        {plan.weeks.map((week, i) => (
          <div key={i} className="rounded-xl border border-line bg-[#090d16] px-4 py-3">
            <p className="font-black">{week.title}</p>
            <p className="mt-1 text-xs text-muted">{week.topics.join(" \u00B7 ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Every week of an accepted plan becomes a study goal, due at the end of that week.
async function addWeeklyGoals(plan) {
  const subject = (plan.goal || plan.title).slice(0, 50);
  const minutes = plan.daily_minutes ?? 60;
  let added = 0;
  let lastError = "";
  for (let i = 0; i < plan.weeks.length; i++) {
    const due = new Date();
    due.setDate(due.getDate() + (i + 1) * 7);
    const dueDate = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`;
    try {
      await createGoal({
        title: plan.weeks[i].title.slice(0, 100),
        subject,
        priority: "medium",
        daily_minutes: minutes,
        due_date: dueDate,
        status: "todo",
      });
      added++;
    } catch (err) {
      lastError = err.message;
    }
  }
  return { added, lastError };
}

export default function Schedule() {
  const [goal, setGoal] = useState("");
  const [details, setDetails] = useState("");
  const [dailyMinutes, setDailyMinutes] = useState(60);
  const [durationDays, setDurationDays] = useState(45);
  const [level, setLevel] = useState("Beginner");
  const [days, setDays] = useState(DAYS.slice(0, 6));

  const [plan, setPlan] = useState(null);
  const [accepted, setAccepted] = useState(false);
  const [saved, setSaved] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [goalsVersion, setGoalsVersion] = useState(0);
  const [tab, setTab] = useState(() =>
    new URLSearchParams(window.location.search).get("tab") === "goals" ? "goals" : "plan",
  );

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    getSchedules()
      .then((data) => setSaved(data.schedules))
      .catch((err) => setError(err.message));
  }, []);

  function toggleDay(day) {
    setDays((current) =>
      current.includes(day) ? current.filter((d) => d !== day) : [...current, day],
    );
  }

  async function runGenerate() {
    setError("");
    setInfo("");
    if (goal.trim().length < 2) {
      setError("Type what you want to learn first.");
      return;
    }
    if (days.length === 0) {
      setError("Pick at least one available day.");
      return;
    }
    setGenerating(true);
    try {
      const data = await generateSchedule({
        goal,
        details,
        daily_minutes: Number(dailyMinutes),
        duration_days: Number(durationDays),
        level,
        days,
      });
      setPlan(data.plan);
      setAccepted(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runGenerate();
  }

  async function handleAccept() {
    setError("");
    setInfo("");
    setSaving(true);
    try {
      const data = await saveSchedule(plan.title, plan);
      const result = await addWeeklyGoals(plan);
      setGoalsVersion((v) => v + 1);
      setSaved((list) => [data.schedule, ...list]);
      setAccepted(true);
      setInfo(`Plan saved. ${result.added} of ${plan.weeks.length} weekly goals were added to My goals.${result.lastError ? ` (${result.lastError})` : ""}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setError("");
    try {
      await deleteSchedule(item.id);
      setSaved((list) => list.filter((s) => s.id !== item.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen">
      <AppHeader>
        <Link to="/dashboard" className="text-sm font-bold text-muted hover:text-white">
          Back to dashboard
        </Link>
      </AppHeader>

      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <p className="text-xs font-black tracking-[0.15em] text-neon">PERSONALIZED LEARNING</p>
        <h1 className="mt-2 text-3xl font-black sm:text-4xl">Create your learning plan</h1>
        <p className="mt-1 text-sm text-muted">
          Tell GrindZone what you want to learn. AI builds the schedule.
        </p>

        <div className="mt-6 flex gap-2 border-b border-line">
          {[
            ["plan", "AI plan"],
            ["goals", "My goals"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`-mb-px border-b-2 px-4 py-3 text-sm font-black ${
                tab === key ? "border-brand text-white" : "border-transparent text-muted hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <div className={`mt-6 gap-6 lg:grid-cols-2 ${tab === "plan" ? "grid" : "hidden"}`}>
          <form
            onSubmit={handleSubmit}
            className="h-fit rounded-[22px] border border-line bg-panel p-6"
          >
            <label className={LABEL}>Learning goal</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              maxLength={80}
              placeholder="e.g. React.js"
              className={INPUT}
            />

            <label className={`${LABEL} mt-5`}>Your goal</label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="e.g. Build complete React projects"
              className={INPUT}
            />

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <label className={LABEL}>Daily time</label>
                <select
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(e.target.value)}
                  className={INPUT}
                >
                  {MINUTES.map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL}>Plan duration</label>
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className={INPUT}
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label className={LABEL}>Current level</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)} className={INPUT}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <p className={`${LABEL} mt-5`}>Available days</p>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-lg border px-3 py-2 text-sm font-bold ${
                    days.includes(day)
                      ? "border-brand bg-brand text-white"
                      : "border-line text-muted hover:text-white"
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={generating}
              className="mt-6 w-full rounded-xl bg-brand px-4 py-3 text-sm font-black text-white disabled:opacity-60"
            >
              {generating ? "Building your plan..." : "Generate My Schedule"}
            </button>
          </form>

          <section className="rounded-[22px] border border-line bg-panel p-6">
            <p className="text-xs font-black tracking-[0.15em] text-neon">GENERATED PREVIEW</p>

            {generating && (
              <p className="mt-4 text-muted">
                The AI is planning your roadmap. This can take up to 20 seconds.
              </p>
            )}
            {!plan && !generating && (
              <p className="mt-4 text-muted">Your roadmap will show up here.</p>
            )}

            {plan && !generating && (
              <div className="mt-3">
                <PlanView plan={plan} />
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleAccept}
                    disabled={saving || accepted}
                    className="rounded-xl bg-good px-6 py-3 text-sm font-black text-black disabled:opacity-60"
                  >
                    {accepted ? "Accepted" : saving ? "Saving..." : "Accept Plan"}
                  </button>
                  <button
                    type="button"
                    onClick={runGenerate}
                    className="rounded-xl border border-line bg-panel2 px-6 py-3 text-sm font-black hover:border-brand"
                  >
                    Regenerate
                  </button>
                </div>
                {info && <p className="mt-3 text-sm font-bold text-good">{info}</p>}
              </div>
            )}
          </section>
        </div>

        <div className={`mt-8 ${tab === "goals" ? "" : "hidden"}`}>
          <GoalsSection key={goalsVersion} />
        </div>

        {saved.length > 0 && (
          <section className={`mt-10 ${tab === "plan" ? "" : "hidden"}`}>
            <h2 className="text-2xl font-black">Saved plans</h2>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {saved.map((item) => (
                <article key={item.id} className="rounded-[22px] border border-line bg-panel p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-black">{item.title}</p>
                      <p className="text-xs text-muted">{formatDate(item.created_at)}</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setOpenId(openId === item.id ? null : item.id)}
                        className="rounded-lg border border-line px-3 py-1 text-sm font-bold text-muted hover:text-white"
                      >
                        {openId === item.id ? "Hide" : "View"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-lg border border-danger px-3 py-1 text-sm font-bold text-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {openId === item.id && (
                    <div className="mt-4">
                      <PlanView plan={item.plan} showTitle={false} />
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}