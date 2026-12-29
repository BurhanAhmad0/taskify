// =============================
// Create Task Form
// =============================
import { useState } from "react";
import LoadingSpinner from "../ui/LoadingSpinner.jsx";

const CreateTaskForm = ({
  task,
  createTask,
  setIsCreatingNewTask,
  handleInputFields,
  onCancel,
}) => {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      await createTask();
      setIsCreatingNewTask(false);
    } catch {
      // Mutation handlers display the failure and keep this form open.
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "min-h-11 w-full rounded-xl border border-border bg-form px-3 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100";

  return (
    <form
      className="grid grid-cols-1 gap-3.5 rounded-2xl border border-border/80 bg-surface p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <h2 className="m-0 text-lg font-bold tracking-tight text-ink sm:col-span-2">
        Create Task
      </h2>

      {[
        ["title", "Title", "text", "Enter task title"],
        ["author", "Author", "text", "Author name"],
        ["taskDeadline", "Deadline", "date", ""],
      ].map(([name, label, type, placeholder]) => (
        <div className="grid min-w-0 gap-1.5" key={name}>
          <label
            className="text-sm font-semibold text-slate-600"
            htmlFor={name}
          >
            {label}
          </label>
          <input
            className={inputClass}
            type={type}
            id={name}
            placeholder={placeholder}
            name={name}
            value={task[name] ?? ""}
            required
            minLength={name === "title" ? 3 : undefined}
            maxLength={name === "title" ? 100 : undefined}
            onChange={handleInputFields}
          />
        </div>
      ))}

      <div className="grid min-w-0 gap-1.5 sm:col-span-2">
        <label
          className="text-sm font-semibold text-slate-600"
          htmlFor="content"
        >
          Details
        </label>
        <textarea
          className="min-h-24 w-full resize-y rounded-xl border border-border bg-form px-3 py-2.5 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100"
          id="content"
          name="content"
          value={task.content ?? ""}
          placeholder="Describe the task"
          minLength={5}
          maxLength={2000}
          required
          onChange={handleInputFields}
        />
      </div>

      <div className="grid min-w-0 gap-1.5">
        <label
          className="text-sm font-semibold text-slate-600"
          htmlFor="taskPriority"
        >
          Priority
        </label>
        <select
          className={inputClass}
          id="taskPriority"
          name="taskPriority"
          value={task.taskPriority ?? ""}
          required
          onChange={handleInputFields}
        >
          <option value="">Select priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="flex justify-end gap-2 pt-1 sm:col-span-2">
        <button
          type="submit"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
          disabled={isSaving}
        >
          {isSaving && <LoadingSpinner />}
          {isSaving ? "Saving..." : "Save"}
        </button>

        <button
          type="button"
          className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 text-sm font-bold text-muted transition hover:bg-form hover:text-ink"
          onClick={() => {
            if (onCancel) onCancel();
            else setIsCreatingNewTask(false);
          }}
          disabled={isSaving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CreateTaskForm;
// Provides the standalone task creation form.
