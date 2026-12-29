// =============================
// Task Validation Test
// =============================
import { describe, expect, it } from "vitest";
import {
  validateCreateTask,
  validateProjectId,
  validateTaskId,
  validateUpdateTask,
} from "./task.validation.js";

const validTask = {
  title: "Complete unit testing",
  content: "Write unit tests for task validation.",
  taskDeadline: "2026-12-31",
  taskPriority: "high",
  author: "Ahmad",
};

describe("validateCreateTask", () => {
  it("accepts a valid task with required deadline and priority", () => {
    expect(
      validateCreateTask(validTask, { requireDeadlineAndPriority: true }),
    ).toEqual({});
  });

  it("requires an object body", () => {
    expect(validateCreateTask([])).toEqual({
      body: "Request body must be an object.",
    });
  });

  it("requires deadline and priority when requested", () => {
    const errors = validateCreateTask(
      {
        title: validTask.title,
        content: validTask.content,
        author: validTask.author,
      },
      { requireDeadlineAndPriority: true },
    );

    expect(errors).toMatchObject({
      taskDeadline: "Task deadline is required.",
      taskPriority: "Task priority is required.",
    });
  });

  it("rejects unsupported fields", () => {
    expect(validateCreateTask({ ...validTask, extra: true }).fields).toBe(
      "Unsupported task fields: extra.",
    );
  });

  it("validates title, content, deadline, priority, and author", () => {
    const errors = validateCreateTask({
      title: "Hi",
      content: "Tiny",
      taskDeadline: "not-a-date",
      taskPriority: "urgent",
      author: " ",
    });

    expect(errors).toMatchObject({
      title: "Title must be at least 3 characters.",
      content: "Content must be at least 5 characters.",
      taskDeadline:
        "Task deadline must be a valid date string of at most 64 characters.",
      taskPriority:
        "Task priority must be one of the following: low, medium, high.",
      author: "Author is required and must be a non-empty string.",
    });
  });

  it("rejects values exceeding field limits", () => {
    const errors = validateCreateTask({
      title: "T".repeat(101),
      content: "C".repeat(2001),
      taskDeadline: "1".repeat(65),
      taskPriority: "low",
      author: "A".repeat(101),
    });

    expect(errors).toMatchObject({
      title: "Title cannot exceed 100 characters.",
      content: "Content cannot exceed 2000 characters.",
      taskDeadline:
        "Task deadline must be a valid date string of at most 64 characters.",
      author: "Author cannot exceed 100 characters.",
    });
  });
});

describe("validateTaskId", () => {
  it("accepts a valid MongoDB ObjectId", () => {
    expect(validateTaskId("507f1f77bcf86cd799439011")).toEqual({});
  });

  it("rejects an invalid ObjectId", () => {
    expect(validateTaskId("invalid")).toEqual({
      id: "Task id must be a valid MongoDB ObjectId.",
    });
  });
});

describe("validateProjectId", () => {
  it("accepts a valid MongoDB ObjectId", () => {
    expect(validateProjectId("507f1f77bcf86cd799439011")).toEqual({});
  });

  it("rejects an invalid ObjectId", () => {
    expect(validateProjectId("invalid")).toEqual({
      projectId: "Project id must be a valid MongoDB ObjectId.",
    });
  });
});

describe("validateUpdateTask", () => {
  it("accepts valid partial task updates", () => {
    expect(
      validateUpdateTask({
        title: "Updated task title",
        taskPriority: "medium",
      }),
    ).toEqual({});
  });

  it("requires an object with at least one supported field", () => {
    expect(validateUpdateTask([])).toEqual({
      body: "Request body must be an object.",
    });
    expect(validateUpdateTask({})).toEqual({
      body: "At least one task field must be provided.",
    });
  });

  it("rejects unsupported fields", () => {
    expect(validateUpdateTask({ unknown: true })).toEqual({
      fields: "Unsupported task update fields: unknown.",
    });
  });

  it("validates provided update values", () => {
    expect(
      validateUpdateTask({
        title: "No",
        content: "Bad",
        taskDeadline: "invalid",
        taskPriority: "urgent",
      }),
    ).toMatchObject({
      title: "Title must be at least 3 characters.",
      content: "Content must be at least 5 characters.",
      taskDeadline:
        "Task deadline must be a valid date string of at most 64 characters.",
      taskPriority:
        "Task priority must be one of the following: low, medium, high.",
    });
  });

  it("rejects updates that contain no supported fields", () => {
    expect(validateUpdateTask({ unsupported: true })).toEqual({
      fields: "Unsupported task update fields: unsupported.",
    });
  });
});
