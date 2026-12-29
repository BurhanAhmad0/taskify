// =============================
// Task Controllers
// =============================
import { sendError } from "../../utils/error.js";
import { Response, sendValidationErrors } from "../../utils/response.js";
import {
  createTaskService,
  deleteTaskService,
  getAllTasksService,
  getTaskByIdService,
  updateCompletionStatusService,
  updateTaskService,
  createTaskInProjectService,
  deleteTaskInProjectService,
} from "./task.service.js";
import {
  validateCreateTask,
  validateProjectId,
  validateTaskId,
  validateUpdateTask,
} from "./task.validation.js";

// Validates the task ID route parameter and sends any validation errors.
const validateTaskIdParam = (req, res) => {
  const errors = validateTaskId(req.params.id);

  if (Object.keys(errors).length > 0) {
    sendValidationErrors(res, errors);
    return false;
  }

  return true;
};

// Validates and creates a task, then returns it in the API response.
export const createTask = async (req, res) => {
  try {
    const errors = validateCreateTask(req.body, {
      requireDeadlineAndPriority: true,
    });

    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    const task = await createTaskService({
      userId: req.user.userId,
      title: req.body.title.trim(),
      content: req.body.content.trim(),
      taskDeadline: req.body.taskDeadline.trim(),
      taskPriority: req.body.taskPriority.trim(),
      author: req.body.author.trim(),
    });

    res
      .status(201)
      .json(new Response(201, "Task successfully created!", { task }));
  } catch (error) {
    sendError(res, error);
  }
};

// Creates a task and attaches it to the requested project.
export const createTaskInProject = async (req, res) => {
  try {
    const projectErrors = validateProjectId(req.params.id);
    if (Object.keys(projectErrors).length > 0) {
      return sendValidationErrors(res, projectErrors);
    }

    const errors = validateCreateTask(req.body);

    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    const task = await createTaskInProjectService({
      projectId: req.params.id,
      userId: req.user.userId,
      title: req.body.title.trim(),
      content: req.body.content.trim(),
      taskDeadline: req.body.taskDeadline,
      taskPriority: req.body.taskPriority,
      author: req.body.author.trim(),
    });

    res
      .status(201)
      .json(new Response(201, "Task successfully created!", { task }));
  } catch (error) {
    sendError(res, error);
  }
};

// Returns all tasks in the API response.
export const getAllTasks = async (req, res) => {
  try {
    const tasks = await getAllTasksService(req.user);

    res
      .status(200)
      .json(new Response(200, "Tasks fetched successfully!", { tasks }));
  } catch (error) {
    sendError(res, error);
  }
};

// Validates the route parameter and returns the matching task.
export const getTaskById = async (req, res) => {
  try {
    if (!validateTaskIdParam(req, res)) return;

    const task = await getTaskByIdService({
      ...req.params,
      userId: req.user.userId,
    });

    res
      .status(200)
      .json(new Response(200, "Task fetched successfully!", { task }));
  } catch (error) {
    sendError(res, error);
  }
};

// Validates the route parameter and deletes the matching task.
export const deleteTask = async (req, res) => {
  try {
    if (!validateTaskIdParam(req, res)) return;

    await deleteTaskService({
      ...req.params,
      userId: req.user.userId,
    });

    res.status(200).json(new Response(200, "Tasks deleted successfully!"));
  } catch (error) {
    sendError(res, error);
  }
};

// Delete a task inside project, then returns nothing response.
export const deleteTaskInProject = async (req, res) => {
  try {
    const projectErrors = validateProjectId(req.params.projectId);
    const taskErrors = validateTaskId(req.params.taskId);

    if (Object.keys(projectErrors).length > 0) {
      return sendValidationErrors(res, projectErrors);
    }
    if (Object.keys(taskErrors).length > 0) {
      return sendValidationErrors(res, taskErrors);
    }

    await deleteTaskInProjectService({
      projectId: req.params.projectId,
      taskId: req.params.taskId,
      userId: req.user.userId,
    });

    res.status(200).json(new Response(200, "Task deleted successfully!"));
  } catch (error) {
    sendError(res, error);
  }
};

// Toggles the completion state of the requested task.
export const updateCompletionStatus = async (req, res) => {
  try {
    if (!validateTaskIdParam(req, res)) return;

    await updateCompletionStatusService({
      ...req.params,
      userId: req.user.userId,
    });

    res
      .status(200)
      .json(new Response(200, "Task completion status updated successfully!"));
  } catch (error) {
    sendError(res, error);
  }
};

// Validates and applies updates to the requested task.
export const updateTask = async (req, res) => {
  try {
    if (!validateTaskIdParam(req, res)) return;
    const errors = validateUpdateTask(req.body);

    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    const task = await updateTaskService(
      req.params.id,
      req.body,
      req.user.userId,
    );

    res
      .status(200)
      .json(new Response(200, "Task updated successfully!", { task }));
  } catch (error) {
    sendError(res, error);
  }
};
// Handles task HTTP requests and responses.
