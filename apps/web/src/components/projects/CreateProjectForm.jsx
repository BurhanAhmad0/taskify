// =============================
// Create Project Form
// =============================
import LoadingSpinner from "../ui/LoadingSpinner.jsx";

const CreateProjectForm = ({
  project,
  isCreating,
  onInput,
  onCreate,
  onCancel,
}) => (
  <form
    className="grid gap-3 rounded-xl border border-border/80 bg-form p-3"
    onSubmit={(event) => {
      event.preventDefault();
      onCreate();
    }}
  >
    <div className="grid gap-1.5">
      <label
        className="text-xs font-bold text-slate-600"
        htmlFor="project-name"
      >
        Project name
      </label>
      <input
        id="project-name"
        name="name"
        type="text"
        value={project.name}
        required
        onChange={onInput}
        minLength={2}
        maxLength={100}
        placeholder="Enter project name"
        className="min-h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-3 focus:ring-indigo-100"
      />
    </div>

    <div className="grid gap-1.5">
      <label
        className="text-xs font-bold text-slate-600"
        htmlFor="project-description"
      >
        Description
      </label>
      <textarea
        id="project-description"
        name="description"
        value={project.description}
        onChange={onInput}
        maxLength={500}
        rows={3}
        placeholder="Enter description"
        className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2 text-sm leading-5 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-3 focus:ring-indigo-100"
      />
    </div>

    <div className="flex justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        disabled={isCreating}
        className="min-h-9 rounded-lg border border-border bg-surface px-3 text-xs font-bold text-muted transition hover:bg-white hover:text-ink disabled:opacity-70"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isCreating}
        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-xs font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
      >
        {isCreating && <LoadingSpinner />}
        {isCreating ? "Creating..." : "Create"}
      </button>
    </div>
  </form>
);

export default CreateProjectForm;
// Provides the form for creating a project.
