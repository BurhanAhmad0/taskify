// =============================
// Project Header
// =============================
const ProjectHeader = ({
  project,
  taskCount,
  completedTaskCount,
  onCreateTask,
  onDeleteProject,
  isDeletingProject,
  onUpdateProject,
  isUpdatingProject,
  isEditingProject,
}) => (
  <header className="rounded-2xl border border-border/80 bg-surface p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
      <div className="min-w-0">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
          Project
        </p>
        <h1 className="m-0 text-3xl font-bold tracking-tight text-ink">
          {project.name}
        </h1>
        {project.description && (
          <p className="mt-3 mb-0 max-w-2xl text-sm leading-6 text-muted">
            {project.description}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCreateTask}
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-white shadow-sm transition hover:-translate-y-px hover:bg-primary-hover"
        >
          Create Task
        </button>

        <button
          type="button"
          onClick={onDeleteProject}
          disabled={isDeletingProject}
          title={isDeletingProject ? "Deleting project" : "Delete project"}
          aria-label={isDeletingProject ? "Deleting project" : "Delete project"}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-danger/20 bg-danger/10 px-4 text-sm font-bold text-danger shadow-sm transition hover:-translate-y-px hover:border-danger hover:bg-danger hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v5" />
            <path d="M14 11v5" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onUpdateProject}
          disabled={isUpdatingProject || isEditingProject}
          title={isEditingProject ? "Project is being edited" : "Edit project"}
          aria-label={isEditingProject ? "Project is being edited" : "Edit project"}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-primary-100 bg-primary-50 px-4 text-sm font-bold text-primary shadow-sm transition hover:-translate-y-px hover:border-primary hover:bg-primary hover:text-white"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
          </svg>
        </button>
      </div>
    </div>

    <div className="mt-5 flex flex-wrap gap-2">
      <span className="rounded-md bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary">
        {taskCount} {taskCount === 1 ? "task" : "tasks"}
      </span>
      <span className="rounded-md bg-success/10 px-3 py-1.5 text-xs font-bold text-success">
        {completedTaskCount} completed
      </span>
    </div>
  </header>
);

export default ProjectHeader;
// Displays project name and project actions.
