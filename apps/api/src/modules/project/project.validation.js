// =============================
// Project Validation
// =============================
import { isObjectIdOrHexString } from "mongoose";

// Checks whether the value is a non-array object.
const isObjectBody = (body) =>
  body !== null && typeof body === "object" && !Array.isArray(body);

const validateProjectFields = (body) => {
  const errors = {};

  if (typeof body.name !== "string" || body.name.trim().length < 2) {
    errors.name = "Project name must be at least 2 characters.";
  } else if (body.name.trim().length > 100) {
    errors.name = "Project name cannot exceed 100 characters.";
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.description = "Project description must be a string.";
    } else if (body.description.trim().length > 500) {
      errors.description = "Project description cannot exceed 500 characters.";
    }
  }

  return errors;
};

const validateAllowedFields = (body, allowedFields) => {
  const unsupportedFields = Object.keys(body).filter(
    (field) => !allowedFields.has(field),
  );
  return unsupportedFields.length > 0
    ? {
        fields: `Unsupported project fields: ${unsupportedFields.join(", ")}.`,
      }
    : {};
};

export const validateProjectId = (id) => {
  if (typeof id !== "string" || !isObjectIdOrHexString(id)) {
    return { id: "Project id must be a valid MongoDB ObjectId." };
  }

  return {};
};

export const validateCreateProject = (body) => {
  if (!isObjectBody(body)) {
    return { body: "Request body must be an object." };
  }

  const errors = {
    ...validateAllowedFields(body, new Set(["name", "description"])),
    ...validateProjectFields(body),
  };
  return errors;
};

export const validateUpdateProject = (body) => {
  if (!isObjectBody(body)) {
    return { body: "Request body must be an object." };
  }

  const allowedFields = new Set(["name", "description"]);
  const errors = validateAllowedFields(body, allowedFields);
  const supportedFields = Object.keys(body).filter((field) =>
    allowedFields.has(field),
  );

  if (supportedFields.length === 0) {
    errors.body = "At least one supported project field must be provided.";
    return errors;
  }

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length < 2) {
      errors.name = "Project name must be at least 2 characters.";
    } else if (body.name.trim().length > 100) {
      errors.name = "Project name cannot exceed 100 characters.";
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.description = "Project description must be a string.";
    } else if (!body.description.trim()) {
      errors.description =
        "Project description cannot be empty when included in an update.";
    } else if (body.description.trim().length > 500) {
      errors.description = "Project description cannot exceed 500 characters.";
    }
  }

  return errors;
};

export const validateProjectTaskBody = (body) => {
  if (!isObjectBody(body)) {
    return { body: "Request body must be an object." };
  }

  if (typeof body.taskId !== "string" || !isObjectIdOrHexString(body.taskId)) {
    return { taskId: "Task id must be a valid MongoDB ObjectId." };
  }

  return validateAllowedFields(body, new Set(["taskId"]));
};
// Validates project request payloads and route values.