// =============================
// Project Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { projectModel, taskModel, projectSave } = vi.hoisted(() => {
  const projectSave = vi.fn();
  const projectModel = vi.fn(function (data) {
    Object.assign(this, data);
    this.save = projectSave;
  });
  projectModel.countDocuments = vi.fn();
  projectModel.find = vi.fn();
  projectModel.findOne = vi.fn();

  return {
    projectModel,
    taskModel: {
      deleteMany: vi.fn(),
      findOne: vi.fn(),
    },
    projectSave,
  };
});

vi.mock("./project.model.js", () => ({ default: projectModel }));
vi.mock("../tasks/task.model.js", () => ({ default: taskModel }));

import {
  addTaskInsideProjectService,
  createProjectService,
  deleteProjectsService,
  getAllProjectsService,
  removeTaskFromProjectService,
  updateProjectService,
} from "./project.service.js";

const projectId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";
const userId = "user-id";

const makeProject = (tasks = []) => ({
  tasks,
  save: projectSave,
  deleteOne: vi.fn(),
});

const makeObjectId = (id) => ({
  toString: () => id,
  equals: (other) => id === (typeof other === "string" ? other : other.toString()),
});

describe("project services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    projectSave.mockResolvedValue(undefined);
  });

  describe("createProjectService", () => {
    it("trims the name and saves a project for its owner", async () => {
      const req = {
        body: { name: "  Website  ", description: "Site refresh" },
        user: { userId },
      };

      const project = await createProjectService(req);

      expect(project).toMatchObject({
        name: "Website",
        description: "Site refresh",
        tasks: [],
        createdBy: userId,
      });
      expect(project.save).toHaveBeenCalledOnce();
    });

    it("rejects missing or blank names", async () => {
      await expect(
        createProjectService({ body: { name: "  " }, user: { userId } }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Project name is required.",
      });
    });
  });

  describe("getAllProjectsService", () => {
    it("returns owned projects and total count", async () => {
      const projects = [{ _id: projectId }];
      projectModel.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue(projects),
      });
      projectModel.countDocuments.mockResolvedValue(1);

      await expect(getAllProjectsService({ userId })).resolves.toEqual({
        projects,
        metadata: { totalProject: 1 },
      });
      expect(projectModel.find).toHaveBeenCalledWith({ createdBy: userId });
      expect(projectModel.countDocuments).toHaveBeenCalledWith({
        createdBy: userId,
      });
    });

    it("requires a user ID", async () => {
      await expect(getAllProjectsService({})).rejects.toMatchObject({
        statusCode: 400,
        message: "User id is required.",
      });
    });
  });

  describe("deleteProjectsService", () => {
    it("deletes project tasks and then the project", async () => {
      const project = makeProject([taskId]);
      projectModel.findOne.mockResolvedValue(project);
      taskModel.deleteMany.mockResolvedValue({ deletedCount: 1 });

      await expect(deleteProjectsService(projectId, userId)).resolves.toBe(
        undefined,
      );
      expect(taskModel.deleteMany).toHaveBeenCalledWith({
        _id: { $in: [taskId] },
        createdBy: userId,
      });
      expect(project.deleteOne).toHaveBeenCalledOnce();
    });

    it("requires an authenticated owner and project ID", async () => {
      await expect(deleteProjectsService(projectId, null)).rejects.toMatchObject({
        statusCode: 401,
      });
      await expect(deleteProjectsService(null, userId)).rejects.toMatchObject({
        statusCode: 400,
      });
    });

    it("reports a missing project", async () => {
      projectModel.findOne.mockResolvedValue(null);

      await expect(deleteProjectsService(projectId, userId)).rejects.toMatchObject({
        statusCode: 404,
        message: "Project not found.",
      });
    });
  });

  describe("updateProjectService", () => {
    it("updates provided project properties and saves", async () => {
      const project = makeProject();
      project.name = "Old name";
      project.description = "Old description";
      projectModel.findOne.mockResolvedValue(project);

      const result = await updateProjectService(
        projectId,
        "New name",
        "New description",
        userId,
      );

      expect(result).toBe(project);
      expect(project).toMatchObject({
        name: "New name",
        description: "New description",
      });
      expect(project.save).toHaveBeenCalledOnce();
    });

    it("requires the owner and project ID", async () => {
      await expect(
        updateProjectService(projectId, "Name", "Description", null),
      ).rejects.toMatchObject({ statusCode: 401 });
      await expect(
        updateProjectService(null, "Name", "Description", userId),
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it("reports a missing project", async () => {
      projectModel.findOne.mockResolvedValue(null);

      await expect(
        updateProjectService(projectId, "Name", "Description", userId),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe("addTaskInsideProjectService", () => {
    it("adds a task to the owned project", async () => {
      const project = makeProject([]);
      const task = { _id: makeObjectId(taskId) };
      projectModel.findOne.mockResolvedValue(project);
      taskModel.findOne.mockResolvedValue(task);

      await addTaskInsideProjectService(projectId, taskId, userId);

      expect(project.tasks).toEqual([task._id]);
      expect(project.save).toHaveBeenCalledOnce();
    });

    it("rejects malformed IDs and missing project or task", async () => {
      await expect(
        addTaskInsideProjectService("bad", taskId, userId),
      ).rejects.toMatchObject({ statusCode: 400 });

      projectModel.findOne.mockResolvedValue(null);
      taskModel.findOne.mockResolvedValue(null);
      await expect(
        addTaskInsideProjectService(projectId, taskId, userId),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it("rejects a task already in the project", async () => {
      const project = makeProject([makeObjectId(taskId)]);
      projectModel.findOne.mockResolvedValue(project);
      taskModel.findOne.mockResolvedValue({ _id: makeObjectId(taskId) });

      await expect(
        addTaskInsideProjectService(projectId, taskId, userId),
      ).rejects.toMatchObject({ statusCode: 409 });
    });
  });

  describe("removeTaskFromProjectService", () => {
    it("removes a task from the owned project", async () => {
      const project = makeProject([
        makeObjectId(taskId),
        makeObjectId("507f1f77bcf86cd799439013"),
      ]);
      projectModel.findOne.mockResolvedValue(project);
      taskModel.findOne.mockResolvedValue({ _id: makeObjectId(taskId) });

      await removeTaskFromProjectService(projectId, taskId, userId);

      expect(project.tasks.map((id) => id.toString())).toEqual([
        "507f1f77bcf86cd799439013",
      ]);
      expect(project.save).toHaveBeenCalledOnce();
    });

    it("rejects malformed IDs or missing records", async () => {
      await expect(
        removeTaskFromProjectService(projectId, "bad", userId),
      ).rejects.toMatchObject({ statusCode: 400 });

      projectModel.findOne.mockResolvedValue(null);
      taskModel.findOne.mockResolvedValue(null);
      await expect(
        removeTaskFromProjectService(projectId, taskId, userId),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it("rejects a task that is not in the project", async () => {
      projectModel.findOne.mockResolvedValue(makeProject([]));
      taskModel.findOne.mockResolvedValue({ _id: makeObjectId(taskId) });

      await expect(
        removeTaskFromProjectService(projectId, taskId, userId),
      ).rejects.toMatchObject({ statusCode: 409 });
    });
  });
});
