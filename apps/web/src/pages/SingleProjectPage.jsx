// =============================
// Single Project Page
// =============================
import { useParams } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useSingleProjectPage } from "../hooks/useSingleProjectPage.js";
import CreateTaskForm from "../components/tasks/CreateTaskForm.jsx";
import ProjectHeader from "../components/projects/ProjectHeader.jsx";
import ProjectUpdateForm from "../components/projects/ProjectUpdateForm.jsx";
import TaskCard from "../components/tasks/TaskCard.jsx";
import TaskSkeleton from "../components/tasks/TaskSkeleton.jsx";
import { usePageMetadata } from "../hooks/usePageMetadata.js";
import {
  ProjectLoadingState,
  ProjectErrorState,
  ProjectNotFoundState,
} from "../components/projects/ProjectPageStates.jsx";

const SingleProjectPage = () => {
  const { id } = useParams();
  const {
    singleProject,
    projectTasks,
    completedTasks,
    isProjectLoading,
    hasProjectLoadError,
    isTasksLoading,
    hasTasksLoadError,
    isCreatingNewTask,
    isDeletingProject,
    movingTaskId,
    isEditingProject,
    isUpdatingProject,
    projectName,
    projectDescription,
    newTask,
    setIsCreatingNewTask,
    setProjectName,
    setProjectDescription,
    cancelCreateTask,
    handleInputFields,
    handleTaskCompletionStatus,
    createTask,
    deleteProject,
    startProjectUpdate,
    cancelProjectUpdate,
    updateProject,
    moveTaskOutOfProject,
  } = useSingleProjectPage(id);

  const pageTitle = singleProject?.name
    ? `${singleProject.name} project`
    : "Project workspace";
  const pageDescription = singleProject?.name
    ? `View tasks, progress, and details for ${singleProject.name} in your Taskify workspace.`
    : "View project tasks and progress in your Taskify workspace.";
  usePageMetadata(pageTitle, pageDescription, { noIndex: true });

  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 5000,
          style: {
            background: "var(--color-surface)",
            color: "var(--color-ink)",
          },
        }}
      />

      <section className="grid gap-5">
        {isProjectLoading ? (
          <ProjectLoadingState />
        ) : hasProjectLoadError ? (
          <ProjectErrorState />
        ) : !singleProject ? (
          <ProjectNotFoundState />
        ) : (
          <>
            <ProjectHeader
              project={singleProject}
              taskCount={projectTasks.length}
              completedTaskCount={completedTasks}
              onCreateTask={() => setIsCreatingNewTask(true)}
              onDeleteProject={deleteProject}
              isDeletingProject={isDeletingProject}
              onUpdateProject={startProjectUpdate}
              isUpdatingProject={isUpdatingProject}
              isEditingProject={isEditingProject}
            />

            {isEditingProject && (
              <ProjectUpdateForm
                name={projectName}
                description={projectDescription}
                isUpdating={isUpdatingProject}
                onNameChange={(event) => setProjectName(event.target.value)}
                onDescriptionChange={(event) =>
                  setProjectDescription(event.target.value)
                }
                onSubmit={updateProject}
                onCancel={cancelProjectUpdate}
              />
            )}

            {isCreatingNewTask && (
              <CreateTaskForm
                task={newTask}
                createTask={createTask}
                setIsCreatingNewTask={setIsCreatingNewTask}
                handleInputFields={handleInputFields}
                onCancel={cancelCreateTask}
              />
            )}

            <section className="grid gap-3">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
                    Project workspace
                  </p>
                  <h2 className="m-0 text-lg font-bold tracking-tight text-ink">
                    Project tasks
                  </h2>
                </div>
                <span className="rounded-full border border-border bg-white px-3 py-1 text-xs font-bold text-muted">
                  {projectTasks.length}{" "}
                  {projectTasks.length === 1 ? "task" : "tasks"}
                </span>
              </div>

              <div
                className="grid gap-3"
                aria-busy={isTasksLoading}
                aria-label={isTasksLoading ? "Loading tasks" : undefined}
                role={isTasksLoading ? "status" : undefined}
              >
                {isTasksLoading ? (
                  Array.from({ length: 3 }, (_, index) => (
                    <TaskSkeleton key={index} />
                  ))
                ) : hasTasksLoadError ? (
                  <h2
                    className="m-0 rounded-xl border border-dashed border-slate-200 bg-white/70 px-5 py-9 text-center text-base font-medium text-muted"
                    role="alert"
                  >
                    Tasks could not be loaded.
                  </h2>
                ) : projectTasks.length <= 0 ? (
                  <h2 className="m-0 rounded-xl border border-dashed border-slate-200 bg-white/70 px-5 py-9 text-center text-base font-medium text-muted">
                    No tasks found in this project.
                  </h2>
                ) : (
                  projectTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      handleTaskCompletionStatus={handleTaskCompletionStatus}
                      onMoveOut={moveTaskOutOfProject}
                      movingAction={
                        movingTaskId?.toString() === task._id?.toString()
                          ? "out"
                          : null
                      }
                    />
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </section>
    </>
  );
};

export default SingleProjectPage;
// Renders project details, tasks, and project actions.
