// =============================
// Use Task Detail
// =============================
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  deleteTaskRequest,
  fetchTask,
  updateTaskRequest,
} from "../services/taskService.js";
import { getTaskUpdateValidationError } from "../utils/taskValidation.js";

// Coordinates task retrieval and edit operations.
export const useTaskDetail = (id) => {
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskContent, setTaskContent] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [taskDeadline, setTaskDeadline] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadTask = async () => {
      setIsLoading(true);
      setHasLoadError(false);

      try {
        const response = await fetchTask(id);
        if (isMounted) {
          setTask(response.data.data.task);
        }
      } catch (error) {
        console.error("Failed fetching task!", error.response?.data ?? error);
        if (isMounted) {
          setTask(null);
          setHasLoadError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadTask();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const deleteTask = async () => {
    if (isDeleting) return;

    setIsDeleting(true);
    try {
      await deleteTaskRequest(id);
      toast.success("Task deleted successfully!");
      navigate("/tasks", { replace: true });
    } catch (error) {
      console.error("Failed deleting task!", error);
      toast.error("Task deletion failed!");
      setIsDeleting(false);
    }
  };

  const updateTask = async () => {
    if (!isEditing) {
      setTaskTitle(task.taskTitle ?? "");
      setTaskContent(task.taskContent ?? "");
      setTaskPriority(task.taskPriority ?? "medium");
      setTaskDeadline(
        task.taskDeadline
          ? new Date(task.taskDeadline).toISOString().split("T")[0]
          : "",
      );
      setIsEditing(true);
      return;
    }

    if (isUpdating) return;

    const validationError = getTaskUpdateValidationError({
      title: taskTitle,
      content: taskContent,
      priority: taskPriority,
      deadline: taskDeadline,
    });
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const previousTask = task;
    const updates = {
      title: taskTitle.trim(),
      content: taskContent.trim(),
      taskPriority,
    };

    if (taskDeadline) {
      updates.taskDeadline = taskDeadline;
    }

    const optimisticTask = {
      ...previousTask,
      taskTitle: updates.title,
      taskContent: updates.content,
      taskPriority: updates.taskPriority,
      ...(updates.taskDeadline
        ? { taskDeadline: updates.taskDeadline }
        : {}),
    };

    setIsUpdating(true);
    setTask(optimisticTask);
    try {
      const response = await updateTaskRequest(id, updates);
      setTask(response.data.data.task);
      setIsEditing(false);
      toast.success("Task updated successfully!");
    } catch (error) {
      setTask(previousTask);
      setTaskTitle(previousTask.taskTitle ?? "");
      setTaskContent(previousTask.taskContent ?? "");
      setTaskPriority(previousTask.taskPriority ?? "medium");
      setTaskDeadline(
        previousTask.taskDeadline
          ? new Date(previousTask.taskDeadline).toISOString().split("T")[0]
          : "",
      );
      setIsEditing(false);
      console.error("Failed updating task!", error);
      toast.error("Task updating failed!");
    } finally {
      setIsUpdating(false);
    }
  };

  return {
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
  };
};
// Coordinates task detail loading, editing, and updates.
