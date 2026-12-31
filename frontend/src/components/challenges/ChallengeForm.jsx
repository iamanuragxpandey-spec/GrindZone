import { useState } from "react";
import { createChallenge, updateChallenge } from "../../api/challenges.js";
import { generateChallengeDraft } from "../../api/ai.js";

const ATTACHMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_ATTACHMENT = 5 * 1024 * 1024;

const inputClass =
  "mt-1 w-full rounded-xl border border-line bg-panel2 px-3 py-2 font-normal text-white outline-none focus:border-brand";

function Field({ label, error, children }) {
  return (
    <label className="mt-4 block text-sm font-bold text-white">
      {label}
      {children}
      {error && <span className="mt-1 block text-xs font-normal text-danger">{error}</span>}
    </label>
  );
}

function wholeNumberInRange(value) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 1000;
}

function validate(form, file) {
  const errors = {};
  if (form.title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  if (form.subject.trim().length < 2) errors.subject = "Subject must be at least 2 characters";
  if (form.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters";
  }
  if (form.correct_answer.trim().length < 1) errors.correct_answer = "Enter the correct answer";
  if (!form.available_on) errors.available_on = "Pick the day for this challenge";
  const optionLines = form.options.split("\n").map((line) => line.trim()).filter(Boolean);
  if (optionLines.length === 1 || optionLines.length > 6) errors.options = "Use 2 to 6 options, one per line, or leave it empty";
  const answerText = form.correct_answer.trim().toLowerCase();
  if (optionLines.length >= 2 && !optionLines.some((line) => line.toLowerCase() === answerText)) {
    errors.options = "The correct answer must be one of the options";
  }
  if (!wholeNumberInRange(form.xp_reward)) errors.xp_reward = "Whole number from 0 to 1000";
  if (!wholeNumberInRange(form.coin_reward)) errors.coin_reward = "Whole number from 0 to 1000";
  if (file) {
    if (!ATTACHMENT_TYPES.includes(file.type)) {
      errors.attachment = "File must be a JPG, PNG, WebP or PDF";
    } else if (file.size > MAX_ATTACHMENT) {
      errors.attachment = "File must be 5 MB or smaller";
    }
  }
  return errors;
}

// challenge = null means "create a new one", otherwise we are editing it.
export default function ChallengeForm({ challenge, onSaved, onCancel }) {
  const [form, setForm] = useState({
    title: challenge?.title ?? "",
    subject: challenge?.subject ?? "",
    description: challenge?.description ?? "",
    difficulty: challenge?.difficulty ?? "easy",
    xp_reward: String(challenge?.xp_reward ?? 10),
    coin_reward: String(challenge?.coin_reward ?? 5),
    available_on: challenge?.available_on ?? new Date().toLocaleDateString("en-CA"),
    correct_answer: challenge?.correct_answer ?? "",
    options: (challenge?.options ?? []).join("\n"),
  });
  const [file, setFile] = useState(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");

  function change(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: undefined });
  }

  async function fillWithAi() {
    setAiError("");
    if (aiTopic.trim().length < 2) {
      setAiError("Type a topic first");
      return;
    }
    setAiBusy(true);
    try {
      const { draft } = await generateChallengeDraft(aiTopic.trim(), form.difficulty);
      setForm({
        ...form,
        title: draft.title,
        subject: draft.subject,
        description: draft.description,
        difficulty: draft.difficulty,
        correct_answer: draft.correct_answer,
        options: draft.options.join("\n"),
      });
      setErrors({});
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiBusy(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form, file);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("subject", form.subject.trim());
    data.append("description", form.description.trim());
    data.append("difficulty", form.difficulty);
    data.append("xp_reward", form.xp_reward);
    data.append("coin_reward", form.coin_reward);
    data.append("correct_answer", form.correct_answer.trim());
    data.append("options", form.options);
    if (form.available_on) data.append("available_on", form.available_on);
    if (file) data.append("attachment", file);
    if (removeAttachment && !file) data.append("remove_attachment", "true");

    setError("");
    setBusy(true);
    try {
      const result = challenge
        ? await updateChallenge(challenge.id, data)
        : await createChallenge(data);
      onSaved(result.challenge);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-line bg-panel p-6 sm:p-8"
    >
      <h2 className="text-2xl font-black">{challenge ? "Edit challenge" : "New challenge"}</h2>

      {error && (
        <p className="mt-4 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {!challenge && (
        <div className="mt-4 rounded-2xl border border-line bg-[#090d16] p-4">
          <p className="text-xs font-black tracking-[0.15em] text-neon">AI DRAFT</p>
          <p className="mt-1 text-sm text-muted">
            Type a topic and the AI fills the form. Check and fix it before you save.
          </p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Topic, e.g. Python lists"
              className="w-full rounded-xl border border-line bg-panel2 px-3 py-2 text-white outline-none focus:border-brand"
            />
            <button
              type="button"
              onClick={fillWithAi}
              disabled={aiBusy}
              className="shrink-0 rounded-xl bg-brand px-5 py-2 font-black text-white disabled:opacity-60"
            >
              {aiBusy ? "Thinking..." : "Generate with AI"}
            </button>
          </div>
          {aiError && <p className="mt-2 text-sm text-danger">{aiError}</p>}
        </div>
      )}

      <Field label="Title" error={errors.title}>
        <input name="title" value={form.title} onChange={change} className={inputClass} />
      </Field>

      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Subject" error={errors.subject}>
          <input
            name="subject"
            value={form.subject}
            onChange={change}
            placeholder="Python, Math, GK..."
            className={inputClass}
          />
        </Field>
        <Field label="Difficulty">
          <select name="difficulty" value={form.difficulty} onChange={change} className={inputClass}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </Field>
      </div>

      <Field label="Description" error={errors.description}>
        <textarea
          name="description"
          rows={4}
          value={form.description}
          onChange={change}
          className={inputClass}
        />
      </Field>

      <div className="grid gap-x-4 sm:grid-cols-3">
        <Field label="XP reward" error={errors.xp_reward}>
          <input
            name="xp_reward"
            type="number"
            value={form.xp_reward}
            onChange={change}
            className={inputClass}
          />
        </Field>
        <Field label="Coin reward" error={errors.coin_reward}>
          <input
            name="coin_reward"
            type="number"
            value={form.coin_reward}
            onChange={change}
            className={inputClass}
          />
        </Field>
        <Field label="Day students see it" error={errors.available_on}>
          <input
            name="available_on"
            type="date"
            value={form.available_on}
            onChange={change}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Correct answer" error={errors.correct_answer}>
        <input name="correct_answer" value={form.correct_answer} onChange={change} placeholder="What a student must type or pick" className={inputClass} />
      </Field>

      <Field label="Options for multiple choice (optional, one per line)" error={errors.options}>
        <textarea name="options" rows={3} value={form.options} onChange={change} placeholder={"Mars\nEarth\nVenus"} className={inputClass} />
      </Field>

      <Field label="Image or PDF (optional, up to 5 MB)" error={errors.attachment}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => {
            setFile(e.target.files[0] || null);
            setErrors({ ...errors, attachment: undefined });
          }}
          className="mt-1 block w-full text-sm font-normal text-muted file:mr-3 file:rounded-lg file:border file:border-line file:bg-panel2 file:px-3 file:py-1.5 file:font-bold file:text-white"
        />
      </Field>

      {challenge?.attachment_path && (
        <label className="mt-3 flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={removeAttachment}
            onChange={(e) => setRemoveAttachment(e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          Remove the current file ({challenge.attachment_path.split("/").pop()})
        </label>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-brand px-5 py-3 font-black text-white disabled:opacity-60"
        >
          {busy ? "Saving..." : challenge ? "Save changes" : "Create challenge"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-line bg-panel2 px-5 py-3 font-black text-white hover:border-brand"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}