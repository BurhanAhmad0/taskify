// =============================
// Project Validation Test
// =============================
import { describe, expect, it } from "vitest";
import {
  validateCreateProject,
  validateProjectId,
  validateProjectTaskBody,
  validateUpdateProject,
} from "./project.validation.js";

describe("validateProjectId", () => {
  it("accepts a valid MongoDB ObjectId", () => {
    expect(validateProjectId("507f1f77bcf86cd799439011")).toEqual({});
  });

  it("rejects an invalid ObjectId", () => {
    expect(validateProjectId("invalid")).toEqual({
      id: "Project id must be a valid MongoDB ObjectId.",
    });
  });
});

describe("validateCreateProject", () => {
  it("accepts valid project details", () => {
    expect(
      validateCreateProject({
        name: "Website redesign",
        description: "Plan the new marketing website.",
      }),
    ).toEqual({});
  });

  it("accepts a project without an optional description", () => {
    expect(validateCreateProject({ name: "Website redesign" })).toEqual({});
  });

  it("requires an object body", () => {
    expect(validateCreateProject([])).toEqual({
      body: "Request body must be an object.",
    });
  });

  it("validates the name and description", () => {
    expect(
      validateCreateProject({
        name: " ",
        description: "D".repeat(501),
      }),
    ).toEqual({
      name: "Project name must be at least 2 characters.",
      description: "Project description cannot exceed 500 characters.",
    });
  });

  it("rejects unsupported fields", () => {
    expect(
      validateCreateProject({ name: "Website redesign", owner: "Ada" }),
    ).toEqual({
      fields: "Unsupported project fields: owner.",
    });
  });
});

describe("validateUpdateProject", () => {
  it("accepts valid partial updates", () => {
    expect(validateUpdateProject({ description: "Updated project details" })).toEqual(
      {},
    );
  });

  it("requires an object and at least one supported field", () => {
    expect(validateUpdateProject(null)).toEqual({
      body: "Request body must be an object.",
    });
    expect(validateUpdateProject({})).toEqual({
      body: "At least one supported project field must be provided.",
    });
  });

  it("validates included project fields", () => {
    expect(
      validateUpdateProject({
        name: "A",
        description: " ",
      }),
    ).toEqual({
      name: "Project name must be at least 2 characters.",
      description:
        "Project description cannot be empty when included in an update.",
    });
  });

  it("rejects unsupported fields while validating supported fields", () => {
    expect(
      validateUpdateProject({ name: "Website redesign", owner: "Ada" }),
    ).toEqual({
      fields: "Unsupported project fields: owner.",
    });
  });
});

describe("validateProjectTaskBody", () => {
  it("accepts a valid task identifier", () => {
    expect(
      validateProjectTaskBody({ taskId: "507f1f77bcf86cd799439011" }),
    ).toEqual({});
  });

  it("requires an object body and valid task identifier", () => {
    expect(validateProjectTaskBody([])).toEqual({
      body: "Request body must be an object.",
    });
    expect(validateProjectTaskBody({ taskId: "invalid" })).toEqual({
      taskId: "Task id must be a valid MongoDB ObjectId.",
    });
  });

  it("rejects unsupported fields", () => {
    expect(
      validateProjectTaskBody({
        taskId: "507f1f77bcf86cd799439011",
        projectId: "507f1f77bcf86cd799439012",
      }),
    ).toEqual({
      fields: "Unsupported project fields: projectId.",
    });
  });
});
