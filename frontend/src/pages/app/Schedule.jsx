import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader.jsx";
import {
  generateSchedule,
  saveSchedule,
  getSchedules,
  deleteSchedule,
} from "../../api/schedules.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const TYPE_STYLE = {
  study: "border-brand",
  revision: "border-gold",
  break: "border-line text-muted",
};

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function PlanView({ plan }) {
  return (
    <div>
      {plan.summary && <p className="text-sm text-muted">{plan.summary}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {plan.days.map((d) => (
          <div key={d.day} className="rounded-2xl border border-line bg-panel2 p-4">
            <h3 className="font-black">{d.day}</h3>
            <ul className="mt-3 space-y-2">
              {d.sessions.map((s, i) => (
                <li
                  key={i}
                  className={`rounded-xl border-l-4 bg-panel px-3 py-2 text-sm ${TYPE_STYLE[s.type]}`}
                >
                  <p className="text-xs font-bold text-muted">
                    {s.start} - {s.end}
                  </p>
                  <p className="font-bold">{s.type === "break" ? "Break" : s.subject}</p>
                  {s.task && s.type !== "break" && <p className="text-muted">{s.task}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {plan.tips?.length > 0 && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
          {plan.tips.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Schedule() {
  const [subjects, setSubjects] = useState([]);
  const [subjectInput, setSubjectInput] = useState("");
  const [days, setDays] = useState(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
  const [hours, setHours] = useState(2);
  const [startTime, setStartTime] = useState("18:00");
  const [notes, setNotes] = useState("");

  const [plan, setPlan] = useState(null);
  const [title, setTitle] = useState("My weekly plan");
  const [saved, setSaved] = useState([]);
  const [openId, setOpenId] = useState(null);

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    getSchedules()
      .then((data) => setSaved(data.schedules))
      .catch((err) => setError(err.message));
  }, []);

  function addSubject() {
    const name = subjectInput.trim();
    if (!name) return;
    if (name.length > 40) {
      setError("A subject name must be 40 characters or less.");
      return;
    }
    if (subjects.length >= 8) {
      setError("You can add up to 8 subjects.");
      return;
    }
    if (!subjects.some((s) => s.toLowerCase() === name.toLowerCase())) {
      setSubjects([...subjects, name]);
    }
    setSubjectInput("");
    setError("");
  }

  function toggleDay(day) {
    setDays((current) =>
      current.includes(day) ? current.filter((d) => d !== day) : [...current, day],
    );
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    if (subjects.length === 0) {
      setError("Add at least one subject.");
      return;
    }
    if (days.length === 0) {
      setError("Pick at least one study day.");
      return;
    }
    setGenerating(true);
    try {
      const data = await generateSchedule({
        subjects,
        days,
        hours_per_day: Number(hours),
        start_time: startTime,
        notes,
      });
      setPlan(data.plan);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    setError("");
    setInfo("");
    setSaving(true);
    try {
      const data = await saveSchedule(title.trim() || "My weekly plan", plan);
      setSaved((list) => [data.schedule, ...list]);
      setInfo("Saved. You can find it in your saved schedules below.");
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
        <p className="text-xs font-black tracking-[0.15em] text-neon">AI PLANNER</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">Study schedule maker</h1>
        <p className="mt-1 text-muted">
          Tell it what you study and when you are free. The AI builds a week for you.
        </p>

        {error && (
          <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
          <form
            onSubmit={handleGenerate}
            className="h-fit rounded-[22px] border border-line bg-panel p-5"
          >
            <label className="text-xs font-black uppercase tracking-wider text-muted">Subjects</label>
            <div className="mt-2 flex gap-2">
              <input
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSubject();
                  }
                }}
                placeholder="e.g. Math"
                className="min-w-0 flex-1 rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={addSubject}
                className="rounded-xl border border-line px-4 py-2 text-sm font-bold text-muted hover:text-white"
              >
                Add
              </button>
            </div>
            {subjects.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {subjects.map((s) => (
                  <span
                    key={s}
                    className="flex items-center gap-2 rounded-full border border-line bg-panel2 px-3 py-1 text-sm"
                  >
                    {s}
                    <button
                      type="button"
                      aria-label={`Remove ${s}`}
                      onClick={() => setSubjects(subjects.filter((x) => x !== s))}
                      className="text-muted hover:text-danger"
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            )}

            <p className="mt-5 text-xs font-black uppercase tracking-wider text-muted">Study days</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-lg border px-3 py-1 text-sm font-bold ${
                    days.includes(day)
                      ? "border-brand bg-brand text-white"
                      : "border-line text-muted hover:text-white"
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-muted">
                  Hours per day
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  step="0.5"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-muted">
                  Start time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
                />
              </div>
            </div>

            <label className="mt-5 block text-xs font-black uppercase tracking-wider text-muted">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Exam dates, weak topics..."
              className="mt-2 w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
            />

            <button
              type="submit"
              disabled={generating}
              className="mt-5 w-full rounded-xl bg-brand px-4 py-3 font-black text-white disabled:opacity-60"
            >
              {generating ? "Building your week..." : "Generate schedule"}
            </button>
          </form>

          <section className="rounded-[22px] border border-line bg-panel p-5">
            {!plan && !generating && (
              <p className="text-muted">Your schedule will show up here.</p>
            )}
            {generating && <p className="text-muted">The AI is planning your week. This can take up to 20 seconds.</p>}
            {plan && !generating && (
              <>
                <PlanView plan={plan} />
                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={80}
                    className="min-w-0 flex-1 rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
                  />
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-xl bg-good px-5 py-2 text-sm font-black text-black disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save schedule"}
                  </button>
                </div>
                {info && <p className="mt-3 text-sm font-bold text-good">{info}</p>}
              </>
            )}
          </section>
        </div>

        {saved.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-black">Saved schedules</h2>
            <div className="mt-4 space-y-3">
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
                      <PlanView plan={item.plan} />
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