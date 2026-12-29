// =============================
// Task Validation
// =============================
import { isObjectIdOrHexString } from "mongoose";

const taskPriorities = ["low", "medium", "high"];

const isValidDate = (value) =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  value.trim().length <= 64 &&
  !Number.isNaN(Date.parse(value.trim()));

// Validates the fields required to create a task.
export const validateCreateTask = (
  body,
  { requireDeadlineAndPriority = false } = {},
) => {
  const errors = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { body: "Request body must be an object." };
  }

  const allowedFields = new Set([
    "title",
    "content",
    "taskDeadline",
    "taskPriority",
    "author",
  ]);
  const unsupportedFields = Object.keys(body).filter(
    (field) => !allowedFields.has(field),
  );
  if (unsupportedFields.length > 0) {
    errors.fields = `Unsupported task fields: ${unsupportedFields.join(", ")}.`;
  }

  const { title, content, author } = body;

  if (typeof title !== "string" || title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters.";
  } else if (title.trim().length > 100) {
    errors.title = "Title cannot exceed 100 characters.";
  }

  if (typeof content !== "string" || content.trim().length < 5) {
    errors.content = "Content must be at least 5 characters.";
  } else if (content.trim().length > 2000) {
    errors.content = "Content cannot exceed 2000 characters.";
  }

  if (body.taskDeadline === undefined) {
    if (requireDeadlineAndPriority) {
      errors.taskDeadline = "Task deadline is required.";
    }
  } else if (!isValidDate(body.taskDeadline)) {
    errors.taskDeadline =
      "Task deadline must be a valid date string of at most 64 characters.";
  }

  if (body.taskPriority === undefined) {
    if (requireDeadlineAndPriority) {
      errors.taskPriority = "Task priority is required.";
    }
  } else if (
    typeof body.taskPriority !== "string" ||
    !taskPriorities.includes(body.taskPriority)
  ) {
    errors.taskPriority =
      "Task priority must be one of the following: low, medium, high.";
  }

  if (typeof author !== "string" || !author.trim()) {
    errors.author = "Author is required and must be a non-empty string.";
  } else if (author.trim().length > 100) {
    errors.author = "Author cannot exceed 100 characters.";
  }

  return errors;
};

// Validates that a task ID is a MongoDB ObjectId.
export const validateTaskId = (id) => {
  if (typeof id !== "string" || !isObjectIdOrHexString(id)) {
    return { id: "Task id must be a valid MongoDB ObjectId." };
  }

  return {};
};

export const validateProjectId = (id) => {
  if (typeof id !== "string" || !isObjectIdOrHexString(id)) {
    return { projectId: "Project id must be a valid MongoDB ObjectId." };
  }

  return {};
};

// Validates the optional fields accepted when updating a task.
export const validateUpdateTask = (body) => {
  const errors = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { body: "Request body must be an object." };
  }

  const allowedFields = new Set([
    "title",
    "content",
    "taskDeadline",
    "taskPriority",
  ]);
  const unsupportedFields = Object.keys(body).filter(
    (field) => !allowedFields.has(field),
  );
  if (unsupportedFields.length > 0) {
    errors.fields = `Unsupported task update fields: ${unsupportedFields.join(", ")}.`;
  }
  if (Object.keys(body).length === 0) {
    errors.body = "At least one task field must be provided.";
    return errors;
  }

  const { title, content, taskDeadline, taskPriority } = body;

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length < 3) {
      errors.title = "Title must be at least 3 characters.";
    } else if (title.trim().length > 100) {
      errors.title = "Title cannot exceed 100 characters.";
    }
  }

  if (content !== undefined) {
    if (typeof content !== "string" || content.trim().length < 5) {
      errors.content = "Content must be at least 5 characters.";
    } else if (content.trim().length > 2000) {
      errors.content = "Content cannot exceed 2000 characters.";
    }
  }

  if (taskDeadline !== undefined && !isValidDate(taskDeadline)) {
    errors.taskDeadline =
      "Task deadline must be a valid date string of at most 64 characters.";
  }

  if (
    taskPriority !== undefined &&
    (typeof taskPriority !== "string" ||
      !taskPriorities.includes(taskPriority))
  ) {
    errors.taskPriority =
      "Task priority must be one of the following: low, medium, high.";
  }

  if (
    !Object.keys(body).some((field) => allowedFields.has(field)) &&
    unsupportedFields.length === 0
  ) {
    errors.body = "At least one supported task field must be provided.";
  }

  return errors;
};
// Validates task request payloads and route values.
