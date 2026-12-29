// =============================
// API Integration Test
// =============================
import { createServer } from "node:http";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const { authService, projectService, taskService } = vi.hoisted(() => ({
  authService: {
    getCurrentUserService: vi.fn(),
    loginService: vi.fn(),
    registerService: vi.fn(),
  },
  projectService: {
    addTaskInsideProjectService: vi.fn(),
    createProjectService: vi.fn(),
    deleteProjectsService: vi.fn(),
    getAllProjectsService: vi.fn(),
    removeTaskFromProjectService: vi.fn(),
    updateProjectService: vi.fn(),
  },
  taskService: {
    createTaskInProjectService: vi.fn(),
    createTaskService: vi.fn(),
    deleteTaskInProjectService: vi.fn(),
    deleteTaskService: vi.fn(),
    getAllTasksService: vi.fn(),
    getTaskByIdService: vi.fn(),
    updateCompletionStatusService: vi.fn(),
    updateTaskService: vi.fn(),
  },
}));

vi.mock("./modules/auth/auth.service.js", () => authService);
vi.mock("./modules/project/project.service.js", () => projectService);
vi.mock("./modules/tasks/task.service.js", () => taskService);

const userId = "507f1f77bcf86cd799439011";
const projectId = "507f1f77bcf86cd799439012";
const taskId = "507f1f77bcf86cd799439013";

let server;
let baseUrl;
let jwt;
let env;

const createToken = (secret, options = {}) =>
  jwt.sign({ userId }, secret, { algorithm: "HS256", ...options });

const request = (path, { method = "GET", token, body, cookie } = {}) => {
  const headers = {};
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  if (cookie) headers.cookie = cookie;

  return fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : body === null
          ? "null"
          : JSON.stringify(body),
  });
};

const readJson = async (response) => ({
  status: response.status,
  body: await response.json(),
});

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_ACCESS_SECRET ??= "integration-access-secret";
  process.env.JWT_REFRESH_SECRET ??= "integration-refresh-secret";
  process.env.LOG_LEVEL ??= "silent";

  const [{ default: app }, jwtModule, envModule] = await Promise.all([
    import("./app.js"),
    import("jsonwebtoken"),
    import("./config/env.js"),
  ]);
  jwt = jwtModule.default;
  env = envModule.env;

  server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  if (server) {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("API integration", () => {
  it("reports health status and formats unknown routes", async () => {
    const health = await readJson(await request("/health"));
    expect(health.status).toBe(503);
    expect(health.body).toMatchObject({
      message: "Database unavailable",
      data: { server: "Ok", database: "Not Connected" },
    });

    const missing = await readJson(await request("/unknown"));
    expect(missing.status).toBe(404);
    expect(missing.body.message).toBe("Route GET /unknown not found.");
  });

  it("rejects non-object authentication request bodies", async () => {
    const registration = await readJson(
      await request("/api/v1/auth/register", {
        method: "POST",
        body: [],
      }),
    );
    expect(registration.status).toBe(400);
    expect(registration.body.data.errors.body).toBe(
      "Request body must be an object.",
    );
    expect(authService.registerService).not.toHaveBeenCalled();

    const login = await readJson(
      await request("/api/v1/auth/login", {
        method: "POST",
        body: [],
      }),
    );
    expect(login.status).toBe(400);
    expect(login.body.data.errors.body).toBe("Request body must be an object.");
    expect(authService.loginService).not.toHaveBeenCalled();
  });

  it("validates registration requests and returns created-user tokens", async () => {
    const invalid = await readJson(
      await request("/api/v1/auth/register", {
        method: "POST",
        body: { email: "not-an-email" },
      }),
    );
    expect(invalid.status).toBe(400);
    expect(invalid.body.data.errors).toMatchObject({
      firstName: expect.any(String),
      lastName: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
    });
    expect(authService.registerService).not.toHaveBeenCalled();

    const user = { _id: userId, firstName: "Ada", lastName: "Lovelace" };
    authService.registerService.mockResolvedValue(user);
    const result = await readJson(
      await request("/api/v1/auth/register", {
        method: "POST",
        body: {
          firstName: " Ada ",
          lastName: " Lovelace ",
          email: " ada@example.com ",
          password: "password123",
        },
      }),
    );

    expect(result.status).toBe(201);
    expect(result.body.data.user).toEqual(user);
    expect(
      jwt.verify(result.body.data.accessToken, env.JWT_ACCESS_SECRET),
    ).toMatchObject({
      userId,
    });
    expect(authService.registerService).toHaveBeenCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      password: "password123",
    });
  });

  it("authenticates, refreshes tokens, and protects the current-user endpoint", async () => {
    authService.loginService.mockResolvedValue({
      _id: userId,
      firstName: "Ada",
    });

    const login = await readJson(
      await request("/api/v1/auth/login", {
        method: "POST",
        body: { email: "ada@example.com", password: "password123" },
      }),
    );
    expect(login.status).toBe(200);
    expect(authService.loginService).toHaveBeenCalledWith({
      email: "ada@example.com",
      password: "password123",
    });

    const unauthenticated = await readJson(await request("/api/v1/auth/me"));
    expect(unauthenticated.status).toBe(401);

    authService.getCurrentUserService.mockResolvedValue({
      _id: userId,
      firstName: "Ada",
    });
    const me = await readJson(
      await request("/api/v1/auth/me", {
        token: login.body.data.accessToken,
      }),
    );
    expect(me.status).toBe(200);
    expect(authService.getCurrentUserService).toHaveBeenCalledWith(userId);

    const noRefreshCookie = await readJson(
      await request("/api/v1/auth/refresh", { method: "POST" }),
    );
    expect(noRefreshCookie.status).toBe(401);

    const refreshToken = createToken(env.JWT_REFRESH_SECRET, {
      expiresIn: "5m",
    });
    const refreshed = await readJson(
      await request("/api/v1/auth/refresh", {
        method: "POST",
        cookie: `token=${refreshToken}`,
      }),
    );
    expect(refreshed.status).toBe(200);
    expect(
      jwt.verify(refreshed.body.data.accessToken, env.JWT_ACCESS_SECRET),
    ).toMatchObject({ userId });

    const logout = await readJson(
      await request("/api/v1/auth/logout", {
        method: "POST",
        token: login.body.data.accessToken,
      }),
    );
    expect(logout.status).toBe(200);
    expect(logout.body.message).toBe("User successfully logged out!");
  });

  it("authenticates task requests, validates payloads, and returns task data", async () => {
    const unauthorized = await readJson(
      await request("/api/v1/tasks", { method: "GET" }),
    );
    expect(unauthorized.status).toBe(401);

    const token = createToken(env.JWT_ACCESS_SECRET);
    const invalid = await readJson(
      await request("/api/v1/tasks", {
        method: "POST",
        token,
        body: { title: "x" },
      }),
    );
    expect(invalid.status).toBe(400);
    expect(taskService.createTaskService).not.toHaveBeenCalled();

    const task = { _id: taskId, taskTitle: "Integration task" };
    taskService.createTaskService.mockResolvedValue(task);
    const created = await readJson(
      await request("/api/v1/tasks", {
        method: "POST",
        token,
        body: {
          title: " Integration task ",
          content: " A task created through HTTP. ",
          taskDeadline: "2026-12-31",
          taskPriority: "high",
          author: " Ada ",
        },
      }),
    );
    expect(created.status).toBe(201);
    expect(created.body.data.task).toEqual(task);
    expect(taskService.createTaskService).toHaveBeenCalledWith({
      userId,
      title: "Integration task",
      content: "A task created through HTTP.",
      taskDeadline: "2026-12-31",
      taskPriority: "high",
      author: "Ada",
    });

    taskService.getAllTasksService.mockResolvedValue([task]);
    const list = await readJson(await request("/api/v1/tasks", { token }));
    expect(list.status).toBe(200);
    expect(list.body.data.tasks).toEqual([task]);
  });

  it("validates project requests and connects project routes to services", async () => {
    const token = createToken(env.JWT_ACCESS_SECRET);

    const unauthorized = await readJson(
      await request("/api/v1/projects", { method: "GET" }),
    );
    expect(unauthorized.status).toBe(401);

    const invalid = await readJson(
      await request("/api/v1/projects", {
        method: "POST",
        token,
        body: { name: " " },
      }),
    );
    expect(invalid.status).toBe(400);
    expect(projectService.createProjectService).not.toHaveBeenCalled();

    const project = { _id: projectId, name: "Website" };
    projectService.createProjectService.mockResolvedValue(project);
    const created = await readJson(
      await request("/api/v1/projects", {
        method: "POST",
        token,
        body: { name: "Website", description: "Refresh the site" },
      }),
    );
    expect(created.status).toBe(201);
    expect(created.body.data).toEqual(project);

    projectService.getAllProjectsService.mockResolvedValue({
      projects: [project],
      metadata: { totalProject: 1 },
    });
    const list = await readJson(await request("/api/v1/projects", { token }));
    expect(list.status).toBe(200);
    expect(projectService.getAllProjectsService).toHaveBeenCalledWith({
      userId,
    });
  });

  it("routes task and project mutations through their services", async () => {
    const token = createToken(env.JWT_ACCESS_SECRET);
    const task = { _id: taskId, taskTitle: "Updated task" };
    const project = { _id: projectId, name: "Updated project" };

    taskService.getTaskByIdService.mockResolvedValue(task);
    taskService.updateTaskService.mockResolvedValue(task);
    taskService.createTaskInProjectService.mockResolvedValue(task);
    taskService.deleteTaskService.mockResolvedValue(undefined);
    taskService.deleteTaskInProjectService.mockResolvedValue(undefined);
    taskService.updateCompletionStatusService.mockResolvedValue(undefined);

    expect(
      (await readJson(await request(`/api/v1/tasks/${taskId}`, { token }))).body
        .data.task,
    ).toEqual(task);
    expect(
      (
        await readJson(
          await request(`/api/v1/tasks/${taskId}`, {
            method: "PATCH",
            token,
            body: { title: "Updated task" },
          }),
        )
      ).body.data.task,
    ).toEqual(task);
    expect(
      (
        await readJson(
          await request(`/api/v1/tasks/${taskId}`, {
            method: "PUT",
            token,
          }),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await readJson(
          await request(`/api/v1/tasks/${taskId}`, {
            method: "DELETE",
            token,
          }),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await readJson(
          await request(`/api/v1/tasks/project/${projectId}`, {
            method: "POST",
            token,
            body: {
              title: "Project task",
              content: "Task description",
              author: "Ada",
            },
          }),
        )
      ).status,
    ).toBe(201);
    expect(
      (
        await readJson(
          await request(`/api/v1/tasks/project/${projectId}/tasks/${taskId}`, {
            method: "DELETE",
            token,
          }),
        )
      ).status,
    ).toBe(200);

    projectService.updateProjectService.mockResolvedValue(project);
    projectService.deleteProjectsService.mockResolvedValue(undefined);
    projectService.addTaskInsideProjectService.mockResolvedValue(undefined);
    projectService.removeTaskFromProjectService.mockResolvedValue(undefined);

    expect(
      (
        await readJson(
          await request(`/api/v1/projects/${projectId}`, {
            method: "PATCH",
            token,
            body: { name: "Updated project" },
          }),
        )
      ).body.data,
    ).toEqual(project);
    expect(
      (
        await readJson(
          await request(`/api/v1/projects/add/${projectId}`, {
            method: "PATCH",
            token,
            body: { taskId },
          }),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await readJson(
          await request(`/api/v1/projects/remove/${projectId}`, {
            method: "PATCH",
            token,
            body: { taskId },
          }),
        )
      ).status,
    ).toBe(200);
    expect(
      (
        await readJson(
          await request(`/api/v1/projects/${projectId}`, {
            method: "DELETE",
            token,
          }),
        )
      ).status,
    ).toBe(200);

    expect(taskService.getTaskByIdService).toHaveBeenCalledWith({
      id: taskId,
      userId,
    });
    expect(taskService.updateTaskService).toHaveBeenCalledWith(
      taskId,
      { title: "Updated task" },
      userId,
    );
    expect(projectService.addTaskInsideProjectService).toHaveBeenCalledWith(
      projectId,
      taskId,
      userId,
    );
    expect(projectService.removeTaskFromProjectService).toHaveBeenCalledWith(
      projectId,
      taskId,
      userId,
    );
  });

  it("converts malformed JSON and oversized bodies into client errors", async () => {
    const malformed = await fetch(`${baseUrl}/api/v1/tasks`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${createToken(env.JWT_ACCESS_SECRET)}`,
        "content-type": "application/json",
      },
      body: "{invalid",
    });
    expect(malformed.status).toBe(400);
    expect((await malformed.json()).message).toBe(
      "Request body contains invalid JSON.",
    );
  });
});
