// =============================
// Task Detail Display
// =============================
const TaskDetailDisplay = ({ task }) => (
  <>
    <div className="flex flex-wrap items-center gap-2">
      <h1 className="mr-1 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        {task.taskTitle}
      </h1>

      {task.taskDeadline && (
        <p className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-primary">
          {new Date(task.taskDeadline).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
        </p>
      )}

      {task.taskPriority && (
        <p
          className={[
            "rounded-md px-2 py-1 text-xs font-bold",
            task.taskPriority === "high"
              ? "bg-danger/10 text-danger"
              : task.taskPriority === "medium"
                ? "bg-warning/10 text-warning"
                : "bg-success/10 text-success",
          ].join(" ")}
        >
          {task.taskPriority}
        </p>
      )}
    </div>

    <p className="mt-4 text-lg leading-8 text-muted">{task.taskContent}</p>
  </>
);

export default TaskDetailDisplay;
// Displays task details in read-only mode.
