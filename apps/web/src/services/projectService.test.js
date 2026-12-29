// =============================
// Project Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { api } = vi.hoisted(() => ({
  api: {
    delete: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock("./api.js", () => ({ default: api }));

import {
  addTaskInsideProjectRequest,
  createProjectRequest,
  deleteProject,
  fetchProjects,
  removeTaskFromProjectRequest,
  updateProjectRequest,
} from "./projectService.js";

describe("project service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches projects", () => {
    fetchProjects();
    expect(api.get).toHaveBeenCalledWith("/projects/");
  });

  it("deletes a project by ID", () => {
    deleteProject("project-1");
    expect(api.delete).toHaveBeenCalledWith("/projects/project-1");
  });

  it("creates and updates projects", () => {
    const project = { name: "Website" };
    createProjectRequest(project);
    updateProjectRequest("project-1", project);

    expect(api.post).toHaveBeenCalledWith("/projects/", project);
    expect(api.patch).toHaveBeenCalledWith("/projects/project-1", project);
  });

  it("adds or removes a task from a project", () => {
    addTaskInsideProjectRequest("project-1", "task-1");
    removeTaskFromProjectRequest("project-1", "task-1");

    expect(api.patch).toHaveBeenNthCalledWith(1, "/projects/add/project-1", {
      taskId: "task-1",
    });
    expect(api.patch).toHaveBeenNthCalledWith(2, "/projects/remove/project-1", {
      taskId: "task-1",
    });
  });
});
