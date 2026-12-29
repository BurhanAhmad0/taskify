// =============================
// Task Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { taskModel, projectModel } = vi.hoisted(() => ({
  taskModel: {
    create: vi.fn(),
    deleteMany: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    findOneAndDelete: vi.fn(),
  },
  projectModel: {
    findOne: vi.fn(),
  },
}));

vi.mock("./task.model.js", () => ({ default: taskModel }));
vi.mock("../project/project.model.js", () => ({ default: projectModel }));

import {
  createTaskInProjectService,
  createTaskService,
  deleteTaskInProjectService,
  deleteTaskService,
  getAllTasksService,
  getTaskByIdService,
  updateCompletionStatusService,
  updateTaskService,
} from "./task.service.js";

const projectId = "507f1f77bcf86cd799439011";
const taskId = "507f1f77bcf86cd799439012";
const userId = "user-id";
const taskInput = {
  userId,
  title: "Test services",
  content: "Write service tests.",
  taskDeadline: "2026-12-31",
  taskPriority: "high",
  author: "Ada",
};

const makeObjectId = (id) => ({
  toString: () => id,
  equals: (other) => id === (typeof other === "string" ? other : other.toString()),
});

describe("task services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createTaskService", () => {
    it("creates an owned task using the task model fields", async () => {
      taskModel.create.mockResolvedValue({ _id: taskId });

      await expect(createTaskService(taskInput)).resolves.toEqual({
        _id: taskId,
      });
      expect(taskModel.create).toHaveBeenCalledWith({
        taskTitle: taskInput.title,
        taskContent: taskInput.content,
        taskDeadline: taskInput.taskDeadline,
        taskPriority: taskInput.taskPriority,
        author: taskInput.author,
        createdBy: userId,
      });
    });

    it("requires an owner and task details", async () => {
      await expect(createTaskService({ ...taskInput, userId: null })).rejects
        .toMatchObject({ statusCode: 401 });
      await expect(createTaskService({ userId })).rejects.toMatchObject({
        statusCode: 400,
      });
    });
  });

  describe("createTaskInProjectService", () => {
    it("creates a task and attaches its ID to the project", async () => {
      const project = { tasks: [], save: vi.fn().mockResolvedValue(undefined) };
      const task = { _id: taskId };
      projectModel.findOne.mockResolvedValue(project);
      taskModel.create.mockResolvedValue(task);

      await expect(
        createTaskInProjectService({ ...taskInput, projectId }),
      ).resolves.toBe(task);

      expect(projectModel.findOne).toHaveBeenCalledWith({
        _id: projectId,
        createdBy: userId,
      });
      expect(project.tasks).toEqual([taskId]);
      expect(project.save).toHaveBeenCalledOnce();
    });

    it("rejects missing details or a project not owned by the user", async () => {
      await expect(
        createTaskInProjectService({ ...taskInput, projectId: null }),
      ).rejects.toMatchObject({ statusCode: 400 });
      projectModel.findOne.mockResolvedValue(null);
      await expect(
        createTaskInProjectService({ ...taskInput, projectId }),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe("getAllTasksService", () => {
    it("returns tasks owned by the user", async () => {
      const tasks = [{ _id: taskId }];
      taskModel.find.mockReturnValue({
        lean: vi.fn().mockResolvedValue(tasks),
      });

      await expect(getAllTasksService({ userId })).resolves.toBe(tasks);
      expect(taskModel.find).toHaveBeenCalledWith({ createdBy: userId });
    });

    it("requires a user ID", async () => {
      await expect(getAllTasksService({})).rejects.toMatchObject({
        statusCode: 401,
      });
    });
  });

  describe("getTaskByIdService", () => {
    it("returns the requested task owned by the user", async () => {
      const task = { _id: taskId };
      taskModel.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue(task),
      });

      await expect(getTaskByIdService({ id: taskId, userId })).resolves.toBe(
        task,
      );
      expect(taskModel.findOne).toHaveBeenCalledWith({
        _id: taskId,
        createdBy: userId,
      });
    });

    it("rejects missing IDs and tasks", async () => {
      await expect(getTaskByIdService({ id: null, userId })).rejects.toMatchObject({
        statusCode: 400,
      });
      taskModel.findOne.mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      });
      await expect(getTaskByIdService({ id: taskId, userId })).rejects
        .toMatchObject({ statusCode: 404 });
    });
  });

  describe("deleteTaskService", () => {
    it("deletes a task by ID for its owner", async () => {
      taskModel.findOneAndDelete.mockResolvedValue({ _id: taskId });

      await expect(deleteTaskService({ id: taskId, userId })).resolves.toBe(
        undefined,
      );
      expect(taskModel.findOneAndDelete).toHaveBeenCalledWith({
        _id: taskId,
        createdBy: userId,
      });
    });

    it("rejects missing IDs and tasks", async () => {
      await expect(deleteTaskService({ id: null, userId })).rejects.toMatchObject({
        statusCode: 400,
      });
      taskModel.findOneAndDelete.mockResolvedValue(null);
      await expect(deleteTaskService({ id: taskId, userId })).rejects
        .toMatchObject({ statusCode: 404 });
    });
  });

  describe("deleteTaskInProjectService", () => {
    it("deletes a project task and removes it from the project", async () => {
      const taskObjectId = makeObjectId(taskId);
      const project = {
        tasks: [taskObjectId],
        save: vi.fn().mockResolvedValue(undefined),
      };
      const task = {
        _id: taskObjectId,
        deleteOne: vi.fn().mockResolvedValue(undefined),
      };
      projectModel.findOne.mockResolvedValue(project);
      taskModel.findOne.mockResolvedValue(task);

      await deleteTaskInProjectService({ projectId, taskId, userId });

      expect(task.deleteOne).toHaveBeenCalledOnce();
      expect(project.tasks).toEqual([]);
      expect(project.save).toHaveBeenCalledOnce();
    });

    it("rejects missing identifiers or a task outside the project", async () => {
      await expect(
        deleteTaskInProjectService({ projectId, taskId: null, userId }),
      ).rejects.toMatchObject({ statusCode: 400 });
      const project = { tasks: [] };
      projectModel.findOne.mockResolvedValue(project);
      taskModel.findOne.mockResolvedValue({
        _id: makeObjectId(taskId),
        deleteOne: vi.fn(),
      });
      await expect(
        deleteTaskInProjectService({ projectId, taskId, userId }),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe("updateCompletionStatusService", () => {
    it("toggles completion and saves the task", async () => {
      const task = { isCompleted: false, save: vi.fn().mockResolvedValue(undefined) };
      taskModel.findOne.mockResolvedValue(task);

      await expect(
        updateCompletionStatusService({ id: taskId, userId }),
      ).resolves.toBe(task);
      expect(task.isCompleted).toBe(true);
      expect(task.save).toHaveBeenCalledOnce();
    });

    it("rejects missing IDs and tasks", async () => {
      await expect(
        updateCompletionStatusService({ id: null, userId }),
      ).rejects.toMatchObject({ statusCode: 400 });
      taskModel.findOne.mockResolvedValue(null);
      await expect(
        updateCompletionStatusService({ id: taskId, userId }),
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe("updateTaskService", () => {
    it("updates provided task fields and saves", async () => {
      const task = {
        taskTitle: "Old title",
        taskContent: "Old content",
        taskDeadline: "2026-01-01",
        taskPriority: "low",
        save: vi.fn().mockResolvedValue(undefined),
      };
      taskModel.findOne.mockResolvedValue(task);

      await expect(
        updateTaskService(
          taskId,
          {
            title: "New title",
            content: "New content",
            taskDeadline: "2026-12-31",
            taskPriority: "high",
          },
          userId,
        ),
      ).resolves.toBe(task);

      expect(task).toMatchObject({
        taskTitle: "New title",
        taskContent: "New content",
        taskDeadline: "2026-12-31",
        taskPriority: "high",
      });
      expect(task.save).toHaveBeenCalledOnce();
    });

    it("rejects missing IDs and tasks", async () => {
      await expect(updateTaskService(null, {}, userId)).rejects.toMatchObject({
        statusCode: 400,
      });
      taskModel.findOne.mockResolvedValue(null);
      await expect(updateTaskService(taskId, {}, userId)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});
