// =============================
// Tasks Page
// =============================
import { useState } from "react";
import TaskCard from "../components/tasks/TaskCard.jsx";
import CreateTaskForm from "../components/tasks/CreateTaskForm.jsx";
import TaskSkeleton from "../components/tasks/TaskSkeleton.jsx";
import { Toaster, toast } from "react-hot-toast";
import { useTasks } from "../hooks/useTasks.js";
import { useProjects } from "../hooks/useProjects.js";
import { usePageMetadata } from "../hooks/usePageMetadata.js";
import ProjectMoveDialog from "../components/projects/ProjectMoveDialog.jsx";

const emptyTask = {
  title: "",
  content: "",
  author: "",
  taskDeadline: "",
  taskPriority: "medium",
};

const TasksPage = () => {
  usePageMetadata(
    "My Tasks",
    "View and organize your tasks, deadlines, priorities, and project assignments in Taskify.",
    { noIndex: true },
  );

  const [isCreatingNewTask, setIsCreatingNewTask] = useState(false);
  const [moveDialog, setMoveDialog] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [movingAction, setMovingAction] = useState(null);
  const [newTask, setNewTask] = useState(emptyTask);
  const {
    tasks,
    isLoading,
    hasLoadError,
    handleTaskCompletionStatus,
    createTask,
  } = useTasks();
  const { projects, moveTaskIn, moveTaskOut } = useProjects();
  const completedTaskCount = tasks.filter((task) => task.isCompleted).length;
  const activeTaskCount = tasks.length - completedTaskCount;
  const taskStats = [
    ["All tasks", tasks.length, "bg-indigo-50 text-primary"],
    ["In progress", activeTaskCount, "bg-warning/10 text-warning"],
    ["Completed", completedTaskCount, "bg-success/10 text-success"],
  ];

  const taskProjectIds = (taskId) =>
    projects
      .filter((project) =>
        (project.tasks ?? []).some(
          (task) =>
            (typeof task === "object" ? task._id : task)?.toString() ===
            taskId.toString(),
        ),
      )
      .map((project) => project._id?.toString());

  const openMoveDialog = (taskId, mode) => {
    const matchingProjectIds = taskProjectIds(taskId);
    const availableProjects =
      mode === "out"
        ? projects.filter((project) =>
            matchingProjectIds.includes(project._id?.toString()),
          )
        : projects;

    if (availableProjects.length <= 0) {
      toast.error(
        mode === "in"
          ? "Create a project before moving this task."
          : "This task is not in a project.",
      );
      return;
    }

    setMoveDialog({
      mode,
      taskId,
      projects: availableProjects,
    });
    setSelectedProjectId(
      availableProjects.length === 1
        ? availableProjects[0]._id.toString()
        : "",
    );
  };

  const closeMoveDialog = () => {
    if (movingTaskId) return;
    setMoveDialog(null);
    setSelectedProjectId("");
  };

  const confirmMove = async () => {
    if (!moveDialog || !selectedProjectId || movingTaskId) return;

    setMovingTaskId(moveDialog.taskId);
    setMovingAction(moveDialog.mode);
    try {
      if (moveDialog.mode === "in") {
        await moveTaskIn(selectedProjectId, moveDialog.taskId);
        toast.success("Task moved into project!");
      } else {
        await moveTaskOut(selectedProjectId, moveDialog.taskId);
        toast.success("Task moved out of project!");
      }
      setMoveDialog(null);
      setSelectedProjectId("");
    } catch (error) {
      console.error("Failed moving task!", error);
      toast.error("Task move failed!");
    } finally {
      setMovingTaskId(null);
      setMovingAction(null);
    }
  };

  const handleInputFields = (e) => {
    setNewTask((currentTask) => ({
      ...currentTask,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreateTask = async () => {
    await createTask(newTask);
    setNewTask(emptyTask);
  };

  const cancelCreateTask = () => {
    setNewTask(emptyTask);
    setIsCreatingNewTask(false);
  };

  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toasterId="default"
        toastOptions={{
          duration: 5000,
          removeDelay: 1000,
          style: {
            background: "var(--color-surface)",
            color: "var(--color-ink)",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "var(--color-primary)",
              secondary: "var(--color-surface)",
            },
          },
        }}
      />

      <section className="grid gap-5">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Workspace overview
            </p>
            <h1 className="m-0 text-3xl font-bold tracking-tight text-ink sm:text-[2rem]">
              My tasks
            </h1>
            <p className="mt-2 mb-0 text-sm leading-6 text-muted">
              Keep your work organized and move tasks into the right project.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCreatingNewTask(true);
            }}
            title="Create new task"
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-primary px-4 text-sm font-bold text-white shadow-sm shadow-indigo-200 transition hover:-translate-y-px hover:bg-primary-hover sm:self-auto"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M10 4v12M4 10h12" />
            </svg>
            Create Task
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {taskStats.map(([label, count, colorClass]) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-2xl border border-border/80 bg-surface px-4 py-3.5 shadow-[0_5px_18px_rgba(15,23,42,0.025)]"
            >
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span
                className={`grid h-9 min-w-9 place-items-center rounded-xl px-2 text-sm font-bold ${colorClass}`}
              >
                {isLoading || hasLoadError ? "—" : count}
              </span>
            </div>
          ))}
        </div>

        {isCreatingNewTask && (
          <div>
            <CreateTaskForm
              task={newTask}
              createTask={handleCreateTask}
              setIsCreatingNewTask={setIsCreatingNewTask}
              handleInputFields={handleInputFields}
              onCancel={cancelCreateTask}
            />
          </div>
        )}

        <div
          className="grid gap-3"
          aria-busy={isLoading}
          aria-label={isLoading ? "Loading tasks" : undefined}
          role={isLoading ? "status" : undefined}
        >
          {isLoading ? (
            Array.from({ length: 3 }, (_, index) => (
              <TaskSkeleton key={index} />
            ))
          ) : hasLoadError ? (
            <h2
              className="m-0 rounded-xl border border-dashed border-slate-200 bg-white/70 px-5 py-9 text-center text-base font-medium text-muted"
              role="alert"
            >
              Tasks could not be loaded.
            </h2>
          ) : tasks.length <= 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white/70 px-5 py-12 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-primary">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-6 w-6"
                >
                  <rect x="4" y="4" width="16" height="16" rx="3" />
                  <path d="M8 9h8M8 13h5" />
                </svg>
              </span>
              <h2 className="mt-4 mb-1 text-base font-bold text-ink">
                Your task list is clear
              </h2>
              <p className="m-0 text-sm text-muted">
                Create a task to start organizing your work.
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                handleTaskCompletionStatus={handleTaskCompletionStatus}
                onMoveIn={
                  taskProjectIds(task._id).length === 0
                    ? () => openMoveDialog(task._id, "in")
                    : undefined
                }
                onMoveOut={
                  taskProjectIds(task._id).length > 0
                    ? () => openMoveDialog(task._id, "out")
                    : undefined
                }
                movingAction={
                  movingTaskId?.toString() === task._id?.toString()
                    ? movingAction
                    : null
                }
              />
            ))
          )}
        </div>
      </section>

      {moveDialog && (
        <ProjectMoveDialog
          mode={moveDialog.mode}
          projects={moveDialog.projects}
          selectedProjectId={selectedProjectId}
          isMoving={Boolean(movingTaskId)}
          onSelectProject={setSelectedProjectId}
          onConfirm={confirmMove}
          onCancel={closeMoveDialog}
        />
      )}
    </>
  );
};

export default TasksPage;
// Renders the user's task list and creation form.
