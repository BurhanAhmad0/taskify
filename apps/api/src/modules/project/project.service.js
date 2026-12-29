// =============================
// Project Services
// =============================

import { createHttpError } from "../../utils/error.js";
import ProjectModel from "./project.model.js";
import TaskModel from "../tasks/task.model.js";
import { isObjectIdOrHexString } from "mongoose";


// Creates a project for the authenticated user.
export const createProjectService = async (req) => {
  const { name, description } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    throw createHttpError(400, "Project name is required.");
  }

  const project = new ProjectModel({
    name: name.trim(),
    description: description,
    tasks: [],
    createdBy: req.user.userId,
  });
  await project.save();

  return project;
};

// Returns the authenticated user's projects and their total count.
export const getAllProjectsService = async ({ userId }) => {
  if (!userId) {
    throw createHttpError(400, "User id is required.");
  }

  const [projects, totalProject] = await Promise.all([
    ProjectModel.find({ createdBy: userId }).lean(),
    ProjectModel.countDocuments({ createdBy: userId }),
  ]);

  return { projects, metadata: { totalProject } };
};

// Delete the project and its tasks owned by the authenticated user.
export const deleteProjectsService = async (projectId, userId) => {
  if (!userId) {
    throw createHttpError(401, "Authentication is required.");
  }

  if (!projectId) {
    throw createHttpError(400, "Project id is required.");
  }

  const project = await ProjectModel.findOne({
    _id: projectId,
    createdBy: userId,
  });
  if (!project) {
    throw createHttpError(404, "Project not found.");
  }

  await TaskModel.deleteMany({
    _id: { $in: project.tasks },
    createdBy: userId,
  });
  await project.deleteOne();
  return;
};

// Change project name and return updated project
export const updateProjectService = async (
  projectId,
  name,
  description,
  userId,
) => {
  if (!userId) {
    throw createHttpError(401, "Authentication is required.");
  }

  if (!projectId) {
    throw createHttpError(400, "Required fields are missing!");
  }

  const updatedProject = await ProjectModel.findOne({
    _id: projectId,
    createdBy: userId,
  });
  if (!updatedProject) {
    throw createHttpError(404, "Project not found.");
  }

  if (name) updatedProject.name = name;
  if (description) updatedProject.description = description;

  await updatedProject.save();

  return updatedProject;
};

// Move task inside project.
export const addTaskInsideProjectService = async (
  projectId,
  taskId,
  userId,
) => {
  if (!userId) {
    throw createHttpError(401, "Authentication is required.");
  }

  if (!isObjectIdOrHexString(projectId) || !isObjectIdOrHexString(taskId)) {
    throw createHttpError(400, "Valid project id and task id are required.");
  }

  const [project, task] = await Promise.all([
    ProjectModel.findOne({ _id: projectId, createdBy: userId }),
    TaskModel.findOne({ _id: taskId, createdBy: userId }),
  ]);

  if (!project || !task) {
    throw createHttpError(404, "Project or task not found.");
  }

  if (project.tasks.some((id) => id.equals(task._id))) {
    throw createHttpError(409, "Task is already in this project.");
  }

  project.tasks.push(task._id);
  await project.save();
};

// Move task inside project.
export const removeTaskFromProjectService = async (
  projectId,
  taskId,
  userId,
) => {
  if (!userId) {
    throw createHttpError(401, "Authentication is required.");
  }

  if (!isObjectIdOrHexString(projectId) || !isObjectIdOrHexString(taskId)) {
    throw createHttpError(400, "Valid project id and task id are required.");
  }

  const [project, task] = await Promise.all([
    ProjectModel.findOne({ _id: projectId, createdBy: userId }),
    TaskModel.findOne({ _id: taskId, createdBy: userId }),
  ]);

  if (!project || !task) {
    throw createHttpError(404, "Project or task not found.");
  }

  if (!project.tasks.some((id) => id.equals(taskId))) {
    throw createHttpError(409, "Task is not in this project.");
  }

  project.tasks = project.tasks.filter((id) => !id.equals(taskId));
  await project.save();
};
// Implements project and project-task business operations.
