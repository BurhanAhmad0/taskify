// =============================
// Frontend API Integration Test
// =============================
import axios, { AxiosError } from "axios";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const originalAdapter = axios.defaults.adapter;

describe("frontend API integration", () => {
  let requests;
  let storage;
  let authSession;
  let authService;
  let projectService;
  let taskService;
  let failedTaskRequest;

  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv("VITE_BASE_URI", "https://api.example.test/");

    requests = [];
    storage = new Map();
    failedTaskRequest = false;

    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key) => storage.get(key) ?? null),
      setItem: vi.fn((key, value) => storage.set(key, String(value))),
      removeItem: vi.fn((key) => storage.delete(key)),
    });

    axios.defaults.adapter = async (config) => {
      requests.push({
        ...config,
        headers:
          typeof config.headers?.toJSON === "function"
            ? config.headers.toJSON()
            : { ...config.headers },
      });
      const requestData =
        typeof config.data === "string" ? JSON.parse(config.data) : config.data;

      if (config.url === "/auth/login") {
        return {
          data: {
            statusCode: 200,
            message: "User successfully logged in!",
            data: { user: { _id: "user-1" }, accessToken: "login-token" },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/projects/") {
        return {
          data: {
            statusCode: 201,
            message: "Project successfully created!",
            data: { _id: "project-1", ...requestData },
          },
          status: 201,
          statusText: "Created",
          headers: {},
          config,
        };
      }

      if (config.url === "/tasks/task-1" && !failedTaskRequest) {
        failedTaskRequest = true;
        const response = {
          data: { message: "Invalid or expired token" },
          status: 401,
          statusText: "Unauthorized",
          headers: {},
          config,
        };
        throw new AxiosError(
          "Request failed with status code 401",
          AxiosError.ERR_BAD_REQUEST,
          config,
          null,
          response,
        );
      }

      if (config.url === "/auth/refresh") {
        return {
          data: {
            statusCode: 200,
            message: "Token refreshed successfully!",
            data: { accessToken: "refreshed-token" },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      if (config.url === "/tasks/task-1") {
        return {
          data: {
            statusCode: 200,
            message: "Task fetched successfully!",
            data: { task: { _id: "task-1", taskTitle: "Integrated task" } },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }

      throw new Error(`Unexpected API request: ${config.method} ${config.url}`);
    };

    [authSession, authService, projectService, taskService] = await Promise.all([
      import("./authSession.js"),
      import("./authService.js"),
      import("./projectService.js"),
      import("./taskService.js"),
    ]);
  });

  afterAll(() => {
    axios.defaults.adapter = originalAdapter;
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("sends login and project requests through the configured API client", async () => {
    const loginResponse = await authService.login({
      email: "ada@example.com",
      password: "password123",
    });

    expect(loginResponse.data.data.accessToken).toBe("login-token");
    expect(requests[0]).toMatchObject({
      baseURL: "https://api.example.test/api/v1",
      url: "/auth/login",
      method: "post",
      withCredentials: true,
    });
    expect(requests[0].headers.Authorization).toBeUndefined();

    authSession.setAccessToken(loginResponse.data.data.accessToken);
    const createResponse = await projectService.createProjectRequest({
      name: "Integrated project",
    });

    expect(createResponse.data.data).toEqual({
      _id: "project-1",
      name: "Integrated project",
    });
    expect(requests[1]).toMatchObject({
      url: "/projects/",
      method: "post",
    });
    expect(requests[1].headers.Authorization).toBe("Bearer login-token");
    expect(storage.get("accessToken")).toBe("login-token");
  });

  it("refreshes an expired token and retries the service request", async () => {
    authSession.setAccessToken("expired-token");

    const response = await taskService.fetchTask("task-1");

    expect(response.data.data.task).toEqual({
      _id: "task-1",
      taskTitle: "Integrated task",
    });
    expect(requests.map(({ url }) => url)).toEqual([
      "/tasks/task-1",
      "/auth/refresh",
      "/tasks/task-1",
    ]);
    expect(requests[0].headers.Authorization).toBe("Bearer expired-token");
    expect(requests[1].headers.Authorization).toBeUndefined();
    expect(requests[2].headers.Authorization).toBe("Bearer refreshed-token");
    expect(storage.get("accessToken")).toBe("refreshed-token");
  });
});
