// =============================
// Task Service
// =============================
import api from "./api.js";

const tasksUrl = "/tasks";

// Retrieves all tasks owned by the current user.
export const fetchTasks = () => api.get(`${tasksUrl}/`);

// Retrieves one task by its identifier.
export const fetchTask = (id) => api.get(`${tasksUrl}/${id}`);

// Creates a standalone task.
export const createTaskRequest = (task) => api.post(`${tasksUrl}/`, task);

// Creates a task directly inside a project.
export const createTaskInProjectRequest = (projectId, task) =>
  api.post(`${tasksUrl}/project/${projectId}`, task);

// Deletes a standalone task.
export const deleteTaskRequest = (id) => api.delete(`${tasksUrl}/${id}`);

// Deletes a task while removing it from a project.
export const deleteTaskInProjectRequest = (projectId, taskId) =>
  api.delete(`${tasksUrl}/project/${projectId}/tasks/${taskId}`);

// Toggles task completion through the API.
export const updateTaskCompletionRequest = (id) => api.put(`${tasksUrl}/${id}`);

// Applies task field updates through the API.
export const updateTaskRequest = (id, task) =>
  api.patch(`${tasksUrl}/${id}`, task);
// Provides task API request helpers.
