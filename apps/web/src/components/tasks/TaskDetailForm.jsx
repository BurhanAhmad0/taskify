// =============================
// Task Detail Form
// =============================
const inputClass =
  "min-h-11 w-full rounded-xl border border-border bg-form px-3 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100";

const TaskDetailForm = ({
  taskTitle,
  taskContent,
  taskPriority,
  taskDeadline,
  setTaskTitle,
  setTaskContent,
  setTaskPriority,
  setTaskDeadline,
}) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    <div className="grid min-w-0 gap-1.5 sm:col-span-2">
      <label
        className="text-sm font-semibold text-slate-600"
        htmlFor="taskTitle"
      >
        Title
      </label>
      <input
        className={inputClass}
        type="text"
        name="taskTitle"
        id="taskTitle"
        placeholder="Enter task title"
        value={taskTitle}
        minLength={3}
        maxLength={100}
        required
        onChange={(event) => setTaskTitle(event.target.value)}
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
        name="taskPriority"
        id="taskPriority"
        value={taskPriority}
        required
        onChange={(event) => setTaskPriority(event.target.value)}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
    </div>

    <div className="grid min-w-0 gap-1.5">
      <label
        className="text-sm font-semibold text-slate-600"
        htmlFor="taskDeadline"
      >
        Deadline
      </label>
      <input
        className={inputClass}
        type="date"
        name="taskDeadline"
        id="taskDeadline"
        value={taskDeadline}
        onChange={(event) => setTaskDeadline(event.target.value)}
      />
    </div>

    <div className="grid min-w-0 gap-1.5 sm:col-span-2">
      <label
        className="text-sm font-semibold text-slate-600"
        htmlFor="taskContent"
      >
        Content
      </label>
      <textarea
        className="min-h-28 w-full resize-y rounded-xl border border-border bg-form px-3 py-2.5 text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-3 focus:ring-indigo-100"
        name="taskContent"
        id="taskContent"
        placeholder="Enter task content"
        value={taskContent}
        minLength={5}
        maxLength={2000}
        required
        onChange={(event) => setTaskContent(event.target.value)}
      />
    </div>
  </div>
);

export default TaskDetailForm;
// Provides editable task detail fields.
