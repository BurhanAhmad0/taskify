// =============================
// Project Service
// =============================
import api from "./api.js";

const tasksUrl = "/projects";

// Retrieves projects owned by the current user.
export const fetchProjects = () => api.get(`${tasksUrl}/`);

// Deletes a project and its associated tasks.
export const deleteProject = (id) => api.delete(`${tasksUrl}/${id}`);

// Creates a new project.
export const createProjectRequest = (data) => api.post(`${tasksUrl}/`, data);

// Updates project fields through the API.
export const updateProjectRequest = (id, data) =>
  api.patch(`${tasksUrl}/${id}`, data);

// Moves a task into a project.
export const addTaskInsideProjectRequest = (id, taskId) =>
  api.patch(`${tasksUrl}/add/${id}`, { taskId });

// Moves a task out of a project.
export const removeTaskFromProjectRequest = (id, taskId) =>
  api.patch(`${tasksUrl}/remove/${id}`, { taskId });
// Provides project API request helpers.
