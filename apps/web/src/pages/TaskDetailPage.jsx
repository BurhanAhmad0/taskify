// =============================
// Task Detail Page
// =============================
import { Link, useParams } from "react-router-dom";
import TaskDetailDisplay from "../components/tasks/TaskDetailDisplay.jsx";
import TaskDetailForm from "../components/tasks/TaskDetailForm.jsx";
import LoadingSpinner from "../components/ui/LoadingSpinner.jsx";
import { usePageMetadata } from "../hooks/usePageMetadata.js";
import { useTaskDetail } from "../hooks/useTaskDetail.js";

const TaskDetailPage = () => {
  const { id } = useParams();
  const {
    task,
    isLoading,
    hasLoadError,
    isDeleting,
    isEditing,
    isUpdating,
    taskTitle,
    taskContent,
    taskPriority,
    taskDeadline,
    setTaskTitle,
    setTaskContent,
    setTaskPriority,
    setTaskDeadline,
    deleteTask,
    updateTask,
  } = useTaskDetail(id);

  const pageTitle = task?.taskTitle
    ? `${task.taskTitle} task`
    : "Task details";
  const pageDescription = task?.taskTitle
    ? `View and update the task ${task.taskTitle} in your Taskify workspace.`
    : "View and update task details in your Taskify workspace.";
  usePageMetadata(pageTitle, pageDescription, { noIndex: true });

  if (isLoading) {
    return (
      <div
        className="flex min-h-52 items-center justify-center gap-3 rounded-2xl border border-border/80 bg-surface text-primary shadow-[0_8px_30px_rgba(15,23,42,0.04)]"
        role="status"
      >
        <LoadingSpinner />
        <span>Loading task...</span>
      </div>
    );
  }

  if (hasLoadError || !task) {
    return (
      <h2
        className="m-0 rounded-2xl border border-dashed border-border bg-white/70 px-5 py-12 text-center text-base font-medium text-muted"
        role="alert"
      >
        Task could not be loaded.
      </h2>
    );
  }

  return (
    <section className="grid gap-5">
      <Link
        to="/tasks"
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-muted transition hover:text-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4"
        >
          <path d="m12.5 4-6 6 6 6" />
        </svg>
        Back to tasks
      </Link>

      <article className="overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-[0_10px_36px_rgba(24,34,48,0.05)]">
        <div className="p-5 sm:p-8">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Task details
          </p>
          {isEditing ? (
            <TaskDetailForm
              taskTitle={taskTitle}
              taskContent={taskContent}
              taskPriority={taskPriority}
              taskDeadline={taskDeadline}
              setTaskTitle={setTaskTitle}
              setTaskContent={setTaskContent}
              setTaskPriority={setTaskPriority}
              setTaskDeadline={setTaskDeadline}
            />
          ) : (
            <TaskDetailDisplay task={task} />
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-border bg-form/70 px-5 py-4 sm:flex-row sm:items-center sm:px-8">
          {task.author && (
            <div className="flex items-center gap-2">
              <span
                className="h-6 w-6 shrink-0 rounded-full bg-linear-to-br from-primary to-indigo-400"
                aria-hidden="true"
              />
              <p className="m-0 text-xs text-muted">
                {task.author}
                {task.createdAt
                  ? ` | ${new Date(task.createdAt).toLocaleDateString()}`
                  : ""}
              </p>
            </div>
          )}

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={deleteTask}
              title="Delete task"
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-danger/20 bg-white px-4 text-sm font-bold text-danger transition hover:border-danger hover:bg-danger hover:text-white disabled:cursor-wait disabled:opacity-70"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
            <button
              type="button"
              onClick={updateTask}
              title={isEditing ? "Save task" : "Update task"}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : isEditing ? "Save" : "Update"}
            </button>
          </div>
        </div>
      </article>
    </section>
  );
};

export default TaskDetailPage;
// Renders the selected task's detail view.
