// =============================
// Task Services
// =============================
import TaskModel from "./task.model.js";
import ProjectModel from "../project/project.model.js";
import { createHttpError } from "../../utils/error.js";

const requireUserId = (userId) => {
  if (!userId) {
    throw createHttpError(401, "Authentication is required.");
  }
};

// Creates a task inside project from the provided task details.
export const createTaskInProjectService = async ({
  projectId,
  userId,
  title,
  content,
  taskDeadline,
  taskPriority,
  author,
} = {}) => {
  requireUserId(userId);

  if (!projectId || !title || !content || !author) {
    throw createHttpError(
      400,
      "Project id, title, content, and author are required.",
    );
  }

  const project = await ProjectModel.findOne({
    _id: projectId,
    createdBy: userId,
  });
  if (!project) {
    throw createHttpError(404, "Project not found.");
  }

  const task = await TaskModel.create({
    taskTitle: title,
    taskContent: content,
    taskDeadline,
    taskPriority,
    author,
    createdBy: userId,
  });

  project.tasks.push(task._id);
  await project.save();

  return task;
};

// Creates a task from the provided task details.
export const createTaskService = async ({
  userId,
  title,
  content,
  taskDeadline,
  taskPriority,
  author,
} = {}) => {
  requireUserId(userId);

  if (!title || !content || !author) {
    throw createHttpError(400, "Title, content, and author are required.");
  }

  return TaskModel.create({
    taskTitle: title,
    taskContent: content,
    taskDeadline,
    taskPriority,
    author,
    createdBy: userId,
  });
};

// Returns tasks owned by the authenticated user.
export const getAllTasksService = async ({ userId } = {}) => {
  requireUserId(userId);
  return TaskModel.find({ createdBy: userId }).lean();
};

// Finds a task by ID or throws an error when it does not exist.
export const getTaskByIdService = async ({ id, userId }) => {
  requireUserId(userId);

  if (!id) {
    throw createHttpError(400, "Task id is required.");
  }

  const task = await TaskModel.findOne({ _id: id, createdBy: userId }).lean();

  if (!task) {
    throw createHttpError(404, "Task not found.");
  }

  return task;
};

// Deletes a task by ID or throws an error when it does not exist.
export const deleteTaskService = async ({ id, userId }) => {
  requireUserId(userId);

  if (!id) {
    throw createHttpError(400, "Task id is required.");
  }

  const task = await TaskModel.findOneAndDelete({
    _id: id,
    createdBy: userId,
  });
  if (!task) {
    throw createHttpError(404, "Task not found.");
  }
};

// Deletes a task only when it belongs to the specified project.
export const deleteTaskInProjectService = async ({
  projectId,
  taskId,
  userId,
}) => {
  requireUserId(userId);

  if (!projectId || !taskId) {
    throw createHttpError(400, "Project id and task id are required.");
  }

  const [project, task] = await Promise.all([
    ProjectModel.findOne({ _id: projectId, createdBy: userId }),
    TaskModel.findOne({ _id: taskId, createdBy: userId }),
  ]);

  const taskBelongsToProject = project?.tasks.some((projectTaskId) =>
    projectTaskId.equals(task._id),
  );
  if (!project || !task || !taskBelongsToProject) {
    throw createHttpError(404, "Project or task not found.");
  }

  await task.deleteOne();
  project.tasks = project.tasks.filter(
    (projectTaskId) => !projectTaskId.equals(task._id),
  );
  await project.save();
};

// Toggles a task's completion state and saves the task.
export const updateCompletionStatusService = async ({ id, userId }) => {
  requireUserId(userId);

  if (!id) {
    throw createHttpError(400, "Task id is required.");
  }

  const task = await TaskModel.findOne({ _id: id, createdBy: userId });
  if (!task) {
    throw createHttpError(404, "Task not found.");
  }

  task.isCompleted = !task.isCompleted;
  await task.save();

  return task;
};

// Updates the provided fields on an existing task.
export const updateTaskService = async (id, updateData, userId) => {
  requireUserId(userId);

  if (!id) {
    throw createHttpError(400, "Task id is required.");
  }

  const task = await TaskModel.findOne({ _id: id, createdBy: userId });
  if (!task) {
    throw createHttpError(404, "Task not found.");
  }

  if (updateData.title) task.taskTitle = updateData.title;
  if (updateData.content) task.taskContent = updateData.content;
  if (updateData.taskDeadline) task.taskDeadline = updateData.taskDeadline;
  if (updateData.taskPriority) task.taskPriority = updateData.taskPriority;

  await task.save();

  return task;
};
// Implements task and task-completion business operations.
