// =============================
// Project Controllers
// =============================

import { sendError } from "../../utils/error.js";
import { Response, sendValidationErrors } from "../../utils/response.js";
import {
  createProjectService,
  getAllProjectsService,
  deleteProjectsService,
  updateProjectService,
  addTaskInsideProjectService,
  removeTaskFromProjectService,
} from "./project.service.js";
import {
  validateCreateProject,
  validateProjectId,
  validateProjectTaskBody,
  validateUpdateProject,
} from "./project.validation.js";


// Creates a project and returns it in the API response.
export const createProject = async (req, res) => {
  try {
    const errors = validateCreateProject(req.body);
    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    const project = await createProjectService(req);
    res
      .status(201)
      .json(new Response(201, "Project successfully created!", project));
  } catch (error) {
    sendError(res, error);
  }
};

// Returns the authenticated user's projects.
export const getAllProjects = async (req, res) => {
  try {
    const projects = await getAllProjectsService(req.user);
    res
      .status(200)
      .json(new Response(200, "Projects successfully fetched!", projects));
  } catch (error) {
    sendError(res, error);
  }
};

// Delete a single project.
export const deleteProject = async (req, res) => {
  try {
    const errors = validateProjectId(req.params.id);
    if (Object.keys(errors).length > 0) {
      return sendValidationErrors(res, errors);
    }

    await deleteProjectsService(req.params.id, req.user.userId);

    res.status(200).json(new Response(200, "Project deleted successfully!"));
  } catch (error) {
    sendError(res, error);
  }
};

// Rename project and returns the update project.
export const updateProject = async (req, res) => {
  try {
    const idErrors = validateProjectId(req.params.id);
    if (Object.keys(idErrors).length > 0) {
      return sendValidationErrors(res, idErrors);
    }

    const bodyErrors = validateUpdateProject(req.body);
    if (Object.keys(bodyErrors).length > 0) {
      return sendValidationErrors(res, bodyErrors);
    }

    const { name, description } = req.body;
    const { id } = req.params;

    const project = await updateProjectService(
      id,
      name,
      description,
      req.user.userId,
    );

    res
      .status(200)
      .json(new Response(200, "Project name changed successfully!", project));
  } catch (error) {
    sendError(res, error);
  }
};

// Move tasks inside project.
export const addTaskInsideProject = async (req, res) => {
  try {
    const projectErrors = validateProjectId(req.params.id);
    if (Object.keys(projectErrors).length > 0) {
      return sendValidationErrors(res, projectErrors);
    }

    const bodyErrors = validateProjectTaskBody(req.body);
    if (Object.keys(bodyErrors).length > 0) {
      return sendValidationErrors(res, bodyErrors);
    }

    const { taskId } = req.body;
    const { id } = req.params;

    await addTaskInsideProjectService(id, taskId, req.user.userId);

    res.status(200).json(new Response(200, "Task added successfully!"));
  } catch (error) {
    sendError(res, error);
  }
};

// Remove tasks from project.
export const removeTaskFromProject = async (req, res) => {
  try {
    const projectErrors = validateProjectId(req.params.id);
    if (Object.keys(projectErrors).length > 0) {
      return sendValidationErrors(res, projectErrors);
    }

    const bodyErrors = validateProjectTaskBody(req.body);
    if (Object.keys(bodyErrors).length > 0) {
      return sendValidationErrors(res, bodyErrors);
    }

    const { taskId } = req.body;
    const { id } = req.params;

    await removeTaskFromProjectService(id, taskId, req.user.userId);

    res.status(200).json(new Response(200, "Task removed successfully!"));
  } catch (error) {
    sendError(res, error);
  }
};
// Handles project HTTP requests and responses.
