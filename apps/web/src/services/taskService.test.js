// =============================
// Task Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { api } = vi.hoisted(() => ({
  api: {
    delete: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock("./api.js", () => ({ default: api }));

import {
  createTaskInProjectRequest,
  createTaskRequest,
  deleteTaskInProjectRequest,
  deleteTaskRequest,
  fetchTask,
  fetchTasks,
  updateTaskCompletionRequest,
  updateTaskRequest,
} from "./taskService.js";

describe("task service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches all tasks or one task", () => {
    fetchTasks();
    fetchTask("task-1");

    expect(api.get).toHaveBeenNthCalledWith(1, "/tasks/");
    expect(api.get).toHaveBeenNthCalledWith(2, "/tasks/task-1");
  });

  it("creates standalone and project tasks", () => {
    const task = { title: "Test task" };
    createTaskRequest(task);
    createTaskInProjectRequest("project-1", task);

    expect(api.post).toHaveBeenNthCalledWith(1, "/tasks/", task);
    expect(api.post).toHaveBeenNthCalledWith(
      2,
      "/tasks/project/project-1",
      task,
    );
  });

  it("deletes standalone and project tasks", () => {
    deleteTaskRequest("task-1");
    deleteTaskInProjectRequest("project-1", "task-1");

    expect(api.delete).toHaveBeenNthCalledWith(1, "/tasks/task-1");
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/tasks/project/project-1/tasks/task-1",
    );
  });

  it("updates completion state and task details", () => {
    const updates = { title: "Updated task" };
    updateTaskCompletionRequest("task-1");
    updateTaskRequest("task-1", updates);

    expect(api.put).toHaveBeenCalledWith("/tasks/task-1");
    expect(api.patch).toHaveBeenCalledWith("/tasks/task-1", updates);
  });
});
