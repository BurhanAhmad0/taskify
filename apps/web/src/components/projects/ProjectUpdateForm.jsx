// =============================
// Project Update Form
// =============================
import LoadingSpinner from "../ui/LoadingSpinner.jsx";

const inputClass =
  "min-h-11 w-full rounded-xl border border-border bg-form px-3 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100";

const ProjectUpdateForm = ({
  name,
  description,
  isUpdating,
  onNameChange,
  onDescriptionChange,
  onSubmit,
  onCancel,
}) => (
  <form
    className="mt-5 grid gap-3 rounded-xl border border-border/80 bg-form p-4"
    onSubmit={onSubmit}
  >
    <div className="grid gap-1.5">
      <label
        className="text-sm font-semibold text-slate-600"
        htmlFor="project-update-name"
      >
        Project name
      </label>
      <input
        id="project-update-name"
        className={inputClass}
        type="text"
        value={name}
        required
        minLength={2}
        maxLength={100}
        onChange={onNameChange}
        required
      />
    </div>

    <div className="grid gap-1.5">
      <label
        className="text-sm font-semibold text-slate-600"
        htmlFor="project-update-description"
      >
        Description
      </label>
      <textarea
        id="project-update-description"
        className="min-h-24 w-full resize-y rounded-xl border border-border bg-form px-3 py-2.5 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100"
        value={description}
        maxLength={500}
        onChange={onDescriptionChange}
      />
    </div>

    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        disabled={isUpdating}
        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-bold text-muted transition hover:bg-form hover:text-ink disabled:opacity-70"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isUpdating}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
      >
        {isUpdating && <LoadingSpinner />}
        {isUpdating ? "Saving..." : "Save"}
      </button>
    </div>
  </form>
);

export default ProjectUpdateForm;
// Provides project name and description editing fields.
