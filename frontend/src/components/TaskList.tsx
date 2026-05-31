import type { Task, TaskStatus, TaskPriority } from "../types";
import { useUpdateTaskStatus } from "../hooks/useActionCenter";
import { useTaskStore } from "../store/taskStore";

interface Props {
  tasks: Task[];
  studentId: string;
}

const priorityConfig: Record<TaskPriority, { label: string; className: string }> = {
  urgent: { label: "Urgent", className: "priority-badge priority-badge--urgent" },
  high:   { label: "High",   className: "priority-badge priority-badge--high" },
  medium: { label: "Medium", className: "priority-badge priority-badge--medium" },
  low:    { label: "Low",    className: "priority-badge priority-badge--low" },
};

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "todo",        label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed",   label: "Completed" },
];

/** Inline SVG spinner used inside the task card overlay */
function MiniSpinner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" className="track" strokeWidth="2.5" stroke="rgba(255,255,255,0.08)" />
      <circle
        cx="12" cy="12" r="9"
        strokeWidth="2.5"
        stroke="#c4b5fd"
        strokeDasharray="20 40"
        strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 4px #7c5cfc)" }}
      />
    </svg>
  );
}

function TaskCard({ task, studentId }: { task: Task; studentId: string }) {
  const { mutate, isPending, isError, error, reset } = useUpdateTaskStatus(studentId);
  const { updatingTaskIds, markUpdating, markDone } = useTaskStore();
  const isUpdating = updatingTaskIds.has(task.id) || isPending;

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as TaskStatus;
    markUpdating(task.id);
    mutate(
      { taskId: task.id, status: newStatus },
      { onSettled: () => markDone(task.id) }
    );
  };

  const priority = priorityConfig[task.priority];
  const isOverdue =
    task.status !== "completed" && new Date(task.dueDate) < new Date();

  return (
    <li
      className={[
        "task-card",
        `task-card--${task.status}`,
        isOverdue   ? "task-card--overdue"   : "",
        isUpdating  ? "task-card--updating"  : "",
      ].filter(Boolean).join(" ")}
      aria-label={`Task: ${task.title}`}
    >
      {/* Updating overlay */}
      {isUpdating && (
        <div className="task-card__update-spinner" aria-live="polite">
          <MiniSpinner />
          Updating…
        </div>
      )}

      {/* Error inline banner */}
      {isError && !isUpdating && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            padding: "6px 10px",
            marginBottom: 8,
            borderRadius: "var(--r-sm)",
            background: "var(--urgent-bg)",
            border: "1px solid var(--urgent-border)",
            fontSize: 11,
            color: "var(--urgent)",
            fontWeight: 500,
          }}
          role="alert"
        >
          <span>⚠ {error?.message ?? "Update failed"}</span>
          <button
            type="button"
            onClick={reset}
            style={{
              background: "none",
              border: "none",
              color: "var(--urgent)",
              cursor: "pointer",
              fontSize: 13,
              lineHeight: 1,
              padding: "0 2px",
              fontFamily: "inherit",
            }}
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      <div className="task-card__header">
        <span className={priority.className}>{priority.label}</span>
        {isOverdue && (
          <span className="overdue-badge" aria-label="Overdue">Overdue</span>
        )}
      </div>

      <h3 className="task-card__title">{task.title}</h3>
      <p className="task-card__description">{task.description}</p>

      <div className="task-card__footer">
        <time
          className={`task-card__due${isOverdue ? " task-card__due--overdue" : ""}`}
          dateTime={task.dueDate}
          aria-label={`Due ${task.dueDate}`}
        >
          📅 Due {new Date(task.dueDate).toLocaleDateString()}
        </time>

        <label className="sr-only" htmlFor={`status-${task.id}`}>
          Update status for {task.title}
        </label>
        <select
          id={`status-${task.id}`}
          className={`task-card__status-select task-card__status-select--${task.status}`}
          value={task.status}
          onChange={handleStatusChange}
          disabled={isUpdating}
          aria-busy={isUpdating}
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </li>
  );
}

export function TaskList({ tasks, studentId }: Props) {
  const sorted = [...tasks].sort((a, b) => {
    const order: Record<TaskPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
    return order[a.priority] - order[b.priority];
  });

  const open = sorted.filter((t) => t.status !== "completed");
  const done = sorted.filter((t) => t.status === "completed");

  return (
    <section className="card" aria-labelledby="tasks-heading">
      <div className="card__header">
        <h2 id="tasks-heading" className="card__title">Tasks</h2>
        <span className="badge badge--neutral">
          {open.length} open · {done.length} done
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state__icon">✓</span>
          No tasks assigned.
        </div>
      ) : (
        <>
          {open.length > 0 && (
            <ul className="task-list" role="list" aria-label="Open tasks">
              {open.map((task) => (
                <TaskCard key={task.id} task={task} studentId={studentId} />
              ))}
            </ul>
          )}

          {done.length > 0 && (
            <details className="completed-tasks">
              <summary className="completed-tasks__summary">
                Completed ({done.length})
              </summary>
              <ul className="task-list" role="list" aria-label="Completed tasks">
                {done.map((task) => (
                  <TaskCard key={task.id} task={task} studentId={studentId} />
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}
