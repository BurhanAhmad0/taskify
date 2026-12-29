// =============================
// Project Move Dialog
// =============================
import LoadingSpinner from "../ui/LoadingSpinner.jsx";

const ProjectMoveDialog = ({
  mode,
  projects,
  selectedProjectId,
  isMoving,
  onSelectProject,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 z-50 grid place-items-center bg-slate-950/35 px-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="project-move-title"
  >
    <div className="w-full max-w-md rounded-2xl border border-border/80 bg-surface p-5 shadow-[0_24px_70px_rgba(15,23,42,0.20)]">
      <p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">
        Task movement
      </p>
      <h2
        id="project-move-title"
        className="m-0 text-xl font-bold text-ink"
      >
        {mode === "in" ? "Move task into project" : "Move task out of project"}
      </h2>

      <label
        className="mt-5 mb-1.5 block text-sm font-semibold text-slate-600"
        htmlFor="project-move-select"
      >
        Project
      </label>
      <select
        id="project-move-select"
        value={selectedProjectId}
        onChange={(event) => onSelectProject(event.target.value)}
        disabled={isMoving}
        className="min-h-11 w-full rounded-xl border border-border bg-form px-3 text-ink outline-none transition focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100"
      >
        <option value="">Select a project</option>
        {projects.map((project) => (
          <option key={project._id} value={project._id}>
            {project.name}
          </option>
        ))}
      </select>

      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={isMoving}
          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-bold text-muted transition hover:bg-form hover:text-ink disabled:opacity-70"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isMoving || !selectedProjectId}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isMoving && <LoadingSpinner />}
          {isMoving ? "Moving..." : mode === "in" ? "Move in" : "Move out"}
        </button>
      </div>
    </div>
  </div>
);

export default ProjectMoveDialog;
// Presents the dialog for moving a task between projects.
