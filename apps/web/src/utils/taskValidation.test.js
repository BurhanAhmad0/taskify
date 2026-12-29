// =============================
// Task Validation Test
// =============================
import { describe, expect, it } from "vitest";
import {
  getTaskUpdateValidationError,
  getTaskValidationError,
  normalizeTaskInput,
} from "./taskValidation.js";

const validTask = {
  title: "Complete unit testing",
  content: "Write tests for task forms.",
  author: "Ada",
  taskDeadline: "2026-12-31",
  taskPriority: "high",
};

describe("normalizeTaskInput", () => {
  it("trims task string fields and preserves other properties", () => {
    expect(
      normalizeTaskInput({
        ...validTask,
        title: "  Task title  ",
        content: "  Task content  ",
        author: " Ada ",
        taskDeadline: " 2026-12-31 ",
        taskPriority: " high ",
        extra: "kept",
      }),
    ).toEqual({
      ...validTask,
      title: "Task title",
      content: "Task content",
      author: "Ada",
      taskDeadline: "2026-12-31",
      taskPriority: "high",
      extra: "kept",
    });
  });

  it("replaces non-string values with empty strings", () => {
    expect(
      normalizeTaskInput({
        title: 12,
        content: null,
        author: {},
        taskDeadline: undefined,
        taskPriority: false,
      }),
    ).toEqual({
      title: "",
      content: "",
      author: "",
      taskDeadline: "",
      taskPriority: "",
    });
  });
});

describe("getTaskValidationError", () => {
  it("returns null for valid task input", () => {
    expect(getTaskValidationError(validTask)).toBeNull();
  });

  it.each([
    ["short title", { title: "Hi" }, "Task title must be between 3 and 100 characters."],
    [
      "long title",
      { title: "T".repeat(101) },
      "Task title must be between 3 and 100 characters.",
    ],
    [
      "short content",
      { content: "Tiny" },
      "Task details must be between 5 and 2000 characters.",
    ],
    [
      "long content",
      { content: "C".repeat(2001) },
      "Task details must be between 5 and 2000 characters.",
    ],
    ["missing author", { author: "" }, "Author is required."],
    ["invalid deadline", { taskDeadline: "not-a-date" }, "Choose a valid task deadline."],
    ["invalid priority", { taskPriority: "urgent" }, "Choose a valid task priority."],
  ])("returns an error for %s", (_caseName, changes, expectedError) => {
    expect(
      getTaskValidationError({ ...validTask, ...changes }),
    ).toBe(expectedError);
  });

  it("accepts title and content at their length boundaries", () => {
    expect(
      getTaskValidationError({
        ...validTask,
        title: "T".repeat(100),
        content: "C".repeat(2000),
      }),
    ).toBeNull();
  });
});

describe("getTaskUpdateValidationError", () => {
  const validUpdate = {
    title: "Updated task title",
    content: "Updated task details",
    priority: "medium",
    deadline: "2026-12-31",
  };

  it("returns null for valid task updates", () => {
    expect(getTaskUpdateValidationError(validUpdate)).toBeNull();
  });

  it.each([
    ["short title", { title: "Hi" }, "Task title must be between 3 and 100 characters."],
    [
      "long title",
      { title: "T".repeat(101) },
      "Task title must be between 3 and 100 characters.",
    ],
    [
      "short content",
      { content: "Tiny" },
      "Task details must be between 5 and 2000 characters.",
    ],
    [
      "long content",
      { content: "C".repeat(2001) },
      "Task details must be between 5 and 2000 characters.",
    ],
    ["invalid priority", { priority: "urgent" }, "Choose a valid task priority."],
    ["invalid deadline", { deadline: "not-a-date" }, "Choose a valid task deadline."],
  ])("returns an error for %s", (_caseName, changes, expectedError) => {
    expect(
      getTaskUpdateValidationError({ ...validUpdate, ...changes }),
    ).toBe(expectedError);
  });

  it("allows an empty deadline and trims the editable text fields", () => {
    expect(
      getTaskUpdateValidationError({
        ...validUpdate,
        title: " Updated title ",
        content: " Updated content ",
        deadline: " ",
      }),
    ).toBeNull();
  });

  it("accepts title and content at their length boundaries", () => {
    expect(
      getTaskUpdateValidationError({
        ...validUpdate,
        title: "T".repeat(100),
        content: "C".repeat(2000),
      }),
    ).toBeNull();
  });
});
