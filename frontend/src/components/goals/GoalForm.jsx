import { useState } from "react";
import FormField from "../ui/FormField.jsx";
import { validateGoal } from "../../utils/validators.js";

const EMPTY = {
  title: "",
  subject: "",
  priority: "medium",
  daily_minutes: 30,
  due_date: "",
  status: "todo",
};

const selectClass =
  "w-full rounded-xl border border-line bg-[#0c121c] px-3 py-3 text-white outline-none focus:border-[#526687]";

// topics is set when the goal came from an AI plan week. Then the title and subject are fixed.
export default function GoalForm({ initial, topics, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...EMPTY, ...initial, due_date: initial.due_date ?? "" } : EMPTY,
  );
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fromPlan = Boolean(topics?.length);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateGoal(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setServerError("");
    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        subject: form.subject.trim(),
        priority: form.priority,
        daily_minutes: Number(form.daily_minutes),
        due_date: form.due_date || null,
        status: form.status,
      });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-line bg-panel p-6">
      <h2 className="text-2xl font-black">
        {fromPlan ? "Edit week goal" : initial ? "Edit goal" : "New study goal"}
      </h2>

      {serverError && (
        <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
          {serverError}
        </p>
      )}

      {fromPlan ? (
        <div className="mt-4 rounded-2xl border border-line bg-[#090d16] p-4">
          <p className="text-xs font-black tracking-[0.15em] text-neon">FROM YOUR AI PLAN</p>
          <p className="mt-2 text-xl font-black">{form.title}</p>
          <p className="text-sm font-bold text-neon">{form.subject}</p>
          <p className="mt-3 text-xs font-bold text-muted">Topics this week</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {topics.map((topic) => (
              <li
                key={topic}
                className="rounded-full border border-line bg-panel2 px-3 py-1 text-xs text-muted"
              >
                {topic}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <FormField label="Title" id="title" type="text" placeholder="Finish JavaScript arrays"
            value={form.title} onChange={handleChange} error={errors.title} />
          <FormField label="Subject" id="subject" type="text" placeholder="JavaScript"
            value={form.subject} onChange={handleChange} error={errors.subject} />
        </>
      )}

      <div className="grid gap-x-4 sm:grid-cols-2">
        <div className="mt-4">
          <label htmlFor="priority" className="mb-2 block text-xs font-extrabold text-muted">Priority</label>
          <select id="priority" name="priority" value={form.priority} onChange={handleChange} className={selectClass}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="mt-4">
          <label htmlFor="status" className="mb-2 block text-xs font-extrabold text-muted">Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange} className={selectClass}>
            <option value="todo">To do</option>
            <option value="doing">Doing</option>
            <option value="done">Done</option>
          </select>
        </div>
        <FormField label="Daily minutes" id="daily_minutes" type="number" min="5" max="600"
          value={form.daily_minutes} onChange={handleChange} error={errors.daily_minutes} />
        <FormField label="Due date (optional)" id="due_date" type="date"
          value={form.due_date} onChange={handleChange} error={errors.due_date} />
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-brand px-5 py-3 font-black text-white disabled:opacity-60"
        >
          {submitting ? "Saving..." : initial ? "Save changes" : "Add goal"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-line bg-panel2 px-5 py-3 font-bold text-white"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}