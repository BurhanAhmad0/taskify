// =============================
// Task Card
// =============================
import { Link } from "react-router-dom";
import { useTaskCard } from "../../hooks/useTaskCard.js";

const TaskCard = ({
  task,
  handleTaskCompletionStatus,
  onMoveOut,
  onMoveIn,
  movingAction,
}) => {
  const {
    _id: taskId,
    isCompleted,
    taskTitle,
    taskContent,
    author,
    createdAt,
    taskDeadline,
    taskPriority,
  } = task;
  const { isUpdating, handleCompletionChange } = useTaskCard(
    taskId,
    handleTaskCompletionStatus,
  );

  return (
    <article className="flex min-w-0 items-start justify-between gap-4 rounded-2xl border border-border/80 bg-surface p-4 shadow-[0_5px_18px_rgba(15,23,42,0.035)] transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="pt-0.5">
          <input
            type="checkbox"
            name="taskCheck"
            id={`taskCheck-${taskId}`}
            className="h-5 w-5 cursor-pointer accent-primary"
            checked={isCompleted}
            disabled={isUpdating}
            onChange={handleCompletionChange}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Link
              to={`/task/${taskId}`}
              className={`text-base font-bold tracking-tight transition hover:text-primary ${
                isCompleted ? "text-muted line-through" : "text-ink"
              }`}
            >
              {taskTitle}
            </Link>

            {taskDeadline && (
              <p className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-primary">
                {new Date(taskDeadline).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </p>
            )}

            {taskPriority && (
              <p
                className={[
                  "rounded-md px-2 py-1 text-xs font-bold",
                  taskPriority === "high"
                    ? "bg-danger/10 text-danger"
                    : taskPriority === "medium"
                      ? "bg-warning/10 text-warning"
                      : "bg-success/10 text-success",
                ].join(" ")}
              >
                {taskPriority}
              </p>
            )}
          </div>

          <p
            className={`m-0 text-sm leading-relaxed ${
              isCompleted ? "text-slate-400" : "text-muted"
            }`}
          >
            {taskContent}
          </p>

          <div className="mt-2.5 flex items-center gap-2">
            <span
              className="h-6 w-6 shrink-0 rounded-full bg-linear-to-br from-primary to-indigo-400"
              aria-hidden="true"
            />
            <p className="m-0 text-xs text-muted">
              {author} | {new Date(createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {onMoveOut && (
        <button
          type="button"
          onClick={() => onMoveOut(taskId)}
          disabled={Boolean(movingAction)}
          title={movingAction === "out" ? "Moving task out" : "Move task out"}
          aria-label={movingAction === "out" ? "Moving task out" : "Move task out"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-danger/20 bg-danger/10 text-danger transition hover:border-danger hover:bg-danger hover:text-white disabled:cursor-wait disabled:opacity-70"
        >
          {movingAction === "out" ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 animate-spin"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="42"
                strokeDashoffset="12"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M15 17l5-5-5-5" />
              <path d="M20 12H9" />
              <path d="M12 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h7" />
            </svg>
          )}
        </button>
      )}

      {onMoveIn && (
        <button
          type="button"
          onClick={() => onMoveIn(taskId)}
          disabled={Boolean(movingAction)}
          title={movingAction === "in" ? "Moving task in" : "Move task in"}
          aria-label={movingAction === "in" ? "Moving task in" : "Move task in"}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-indigo-100 bg-indigo-50 text-primary transition hover:border-primary hover:bg-primary hover:text-white disabled:cursor-wait disabled:opacity-70"
        >
          {movingAction === "in" ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 animate-spin"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="42"
                strokeDashoffset="12"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M9 7l-5 5 5 5" />
              <path d="M4 12h11" />
              <path d="M12 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7" />
            </svg>
          )}
        </button>
      )}
    </article>
  );
};

export default TaskCard;
// Renders a task summary and available task actions.
