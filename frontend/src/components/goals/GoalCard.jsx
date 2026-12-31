const STATUS_STYLE = {
  todo: "border-line text-muted",
  doing: "border-neon text-neon",
  done: "border-good text-good",
};

const PRIORITY_STYLE = {
  low: "text-muted",
  medium: "text-gold",
  high: "text-danger",
};

export default function GoalCard({ goal, topics, canEdit, canDelete, showOwner, onEdit, onDelete }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      {topics?.length > 0 && (
        <p className="mb-2 text-[11px] font-black tracking-[0.15em] text-neon">FROM YOUR AI PLAN</p>
      )}
      <div className="flex items-start justify-between gap-3">
        <h3 className="break-words text-lg font-bold">{goal.title}</h3>
        <span
          className={`shrink-0 rounded-full border px-3 py-0.5 text-xs font-extrabold uppercase ${STATUS_STYLE[goal.status]}`}
        >
          {goal.status}
        </span>
      </div>

      <p className="mt-1 text-sm font-bold text-neon">{goal.subject}</p>

      {topics?.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <li
              key={topic}
              className="rounded-full border border-line bg-panel2 px-3 py-1 text-xs text-muted"
            >
              {topic}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 space-y-1 text-sm text-muted">
        <p>
          Priority:{" "}
          <span className={`font-bold capitalize ${PRIORITY_STYLE[goal.priority]}`}>{goal.priority}</span>
        </p>
        <p>Daily target: {goal.daily_minutes} min</p>
        <p>Due: {goal.due_date || "No due date"}</p>
        {showOwner && (
          <p>
            Owner: {goal.owner_name} ({goal.owner_email})
          </p>
        )}
      </div>

      {(canEdit || canDelete) && (
        <div className="mt-4 flex gap-2">
          {canEdit && (
            <button
              onClick={() => onEdit(goal)}
              className="rounded-lg border border-line bg-panel2 px-3 py-1.5 text-sm font-bold hover:border-brand"
            >
              Edit
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDelete(goal)}
              className="rounded-lg border border-danger/60 px-3 py-1.5 text-sm font-bold text-danger hover:bg-danger/10"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}