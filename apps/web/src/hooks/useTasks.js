// =============================
// Use Tasks
// =============================
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchTasks,
  updateTaskCompletionRequest,
} from "../services/taskService.js";
import {
  getTaskValidationError,
  normalizeTaskInput,
} from "../utils/taskValidation.js";

// Loads tasks and exposes task-list mutations.
export const useTasks = () => {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchAllTasks = async () => {
      try {
        const res = await fetchTasks();
        if (isMounted) {
          setTasks(res.data.data.tasks);
        }
      } catch (error) {
        console.error("Error fetching tasks!", error);
        if (isMounted) {
          setHasLoadError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchAllTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  const deleteTask = async (id) => {
    try {
      await deleteTaskRequest(id);
      setTasks((currentTasks) =>
        currentTasks.filter((task) => task._id !== id),
      );
      toast.success("Task deleted successfully!");
      navigate("/tasks");
    } catch (error) {
      console.error("Failed deleting task!", error);
      toast.error("Task deletion failed!");
    }
  };

  const handleTaskCompletionStatus = async (id) => {
    const previousTask = tasks.find((task) => task._id === id);
    if (!previousTask) return;

    const previousIsCompleted = previousTask.isCompleted;
    try {
      setTasks((tasks) =>
        tasks.map((task) =>
          task._id === id
            ? { ...task, isCompleted: !previousIsCompleted }
            : task,
        ),
      );

      await updateTaskCompletionRequest(id);
    } catch (error) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task._id === id
            ? { ...task, isCompleted: previousIsCompleted }
            : task,
        ),
      );
      console.error("Failed updating task completion status!", error);
      toast.error("Task status could not be updated.");
    }
  };

  const createTask = async (newTask) => {
    const normalizedTask = normalizeTaskInput(newTask);
    const validationError = getTaskValidationError(normalizedTask);
    if (validationError) {
      toast.error(validationError);
      throw new Error(validationError);
    }

    try {
      const res = await createTaskRequest(normalizedTask);

      setTasks((tasks) => [...tasks, res.data.data.task]);
      toast.success("Task created successfully!");
    } catch (error) {
      console.error("Failed creating task!", error.response?.data ?? error);
      toast.error("Task creation failed!");
      throw error;
    }
  };

  const addTask = (task) => {
    setTasks((currentTasks) => {
      if (currentTasks.some((currentTask) => currentTask._id === task._id)) {
        return currentTasks;
      }
      return [...currentTasks, task];
    });
  };

  return {
    tasks,
    isLoading,
    hasLoadError,
    createTask,
    addTask,
    deleteTask,
    handleTaskCompletionStatus,
  };
};
// Loads and manages the authenticated user's task list.
