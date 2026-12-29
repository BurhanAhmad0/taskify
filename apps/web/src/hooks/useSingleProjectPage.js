// =============================
// Use Single Project Page
// =============================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useProjects } from "./useProjects.js";
import { useTasks } from "./useTasks.js";
import { createTaskInProjectRequest } from "../services/taskService.js";
import {
  getTaskValidationError,
  normalizeTaskInput,
} from "../utils/taskValidation.js";

const emptyTask = {
  title: "",
  content: "",
  author: "",
  taskDeadline: "",
  taskPriority: "medium",
};

// Coordinates project detail state and page actions.
export const useSingleProjectPage = (projectId) => {
  const navigate = useNavigate();
  const [isCreatingNewTask, setIsCreatingNewTask] = useState(false);
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [isUpdatingProject, setIsUpdatingProject] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [newTask, setNewTask] = useState(emptyTask);
  const [createdTaskIds, setCreatedTaskIds] = useState(new Set());

  const {
    singleProject,
    isLoading: isProjectLoading,
    hasLoadError: hasProjectLoadError,
    deleteProject: deleteProjectRequest,
    updateProject: updateProjectRequest,
    moveTaskOut: moveTaskOutRequest,
  } = useProjects(projectId);

  const {
    tasks,
    isLoading: isTasksLoading,
    hasLoadError: hasTasksLoadError,
    handleTaskCompletionStatus,
    addTask,
  } = useTasks();

  const projectTaskIds = new Set([
    ...(singleProject?.tasks ?? []).map((task) =>
      typeof task === "object" ? task._id?.toString() : task?.toString(),
    ),
    ...createdTaskIds,
  ]);

  const projectTasks = (Array.isArray(tasks) ? tasks : []).filter((task) =>
    projectTaskIds.has(task._id?.toString()),
  );
  const completedTasks = projectTasks.filter((task) => task.isCompleted).length;

  const handleInputFields = (event) => {
    setNewTask((currentTask) => ({
      ...currentTask,
      [event.target.name]: event.target.value,
    }));
  };

  const cancelCreateTask = () => {
    setNewTask(emptyTask);
    setIsCreatingNewTask(false);
  };

  const createTask = async () => {
    const normalizedTask = normalizeTaskInput(newTask);
    const validationError = getTaskValidationError(normalizedTask);
    if (validationError) {
      toast.error(validationError);
      throw new Error(validationError);
    }

    try {
      const response = await createTaskInProjectRequest(projectId, normalizedTask);
      const task = response.data.data.task;

      addTask(task);
      setCreatedTaskIds((currentIds) =>
        new Set(currentIds).add(task._id.toString()),
      );
      setNewTask(emptyTask);
      setIsCreatingNewTask(false);
      toast.success("Task created successfully!");
    } catch (error) {
      console.error("Failed creating project task!", error);
      toast.error("Task creation failed!");
      throw error;
    }
  };

  const deleteProject = async () => {
    if (isDeletingProject) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );
    if (!confirmed) return;

    setIsDeletingProject(true);
    try {
      await deleteProjectRequest(projectId);
      toast.success("Project deleted successfully!");
      navigate("/tasks");
    } catch (error) {
      console.error("Failed deleting project!", error);
      toast.error("Project deletion failed!");
    } finally {
      setIsDeletingProject(false);
    }
  };

  const startProjectUpdate = () => {
    setProjectName(singleProject?.name ?? "");
    setProjectDescription(singleProject?.description ?? "");
    setIsEditingProject(true);
  };

  const cancelProjectUpdate = () => {
    if (isUpdatingProject) return;
    setIsEditingProject(false);
  };

  const updateProject = async (event) => {
    event.preventDefault();
    if (isUpdatingProject) return;

    const name = projectName.trim();
    const description = projectDescription.trim();
    if (name.length < 2 || name.length > 100) {
      toast.error("Project name must be between 2 and 100 characters.");
      return;
    }
    if (description.length > 500) {
      toast.error("Project description cannot exceed 500 characters.");
      return;
    }

    setIsUpdatingProject(true);
    try {
      await updateProjectRequest(projectId, {
        name,
        description,
      });
      setIsEditingProject(false);
      toast.success("Project updated successfully!");
    } catch (error) {
      setProjectName(singleProject?.name ?? "");
      setProjectDescription(singleProject?.description ?? "");
      setIsEditingProject(false);
      console.error("Failed updating project!", error);
      toast.error("Project update failed!");
    } finally {
      setIsUpdatingProject(false);
    }
  };

  const moveTaskOutOfProject = async (taskId) => {
    if (movingTaskId) return;

    const taskKey = taskId.toString();
    const wasCreatedHere = createdTaskIds.has(taskKey);
    setMovingTaskId(taskKey);
    setCreatedTaskIds((currentIds) => {
      const nextIds = new Set(currentIds);
      nextIds.delete(taskKey);
      return nextIds;
    });

    try {
      await moveTaskOutRequest(projectId, taskKey);
      toast.success("Task moved out of project!");
    } catch (error) {
      setCreatedTaskIds((currentIds) =>
        wasCreatedHere ? new Set(currentIds).add(taskKey) : currentIds,
      );
      console.error("Failed moving task out of project!", error);
      toast.error("Task move failed!");
    } finally {
      setMovingTaskId(null);
    }
  };

  return {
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
  };
};
// Coordinates state and actions for a project detail page.
