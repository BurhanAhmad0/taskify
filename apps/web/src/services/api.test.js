// =============================
// Api Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { axiosMock, sessionMock } = vi.hoisted(() => ({
  axiosMock: {
    create: vi.fn(),
  },
  sessionMock: {
    clearAccessToken: vi.fn(),
    getAccessToken: vi.fn(),
    setAccessToken: vi.fn(),
  },
}));

vi.mock("axios", () => ({ default: axiosMock }));
vi.mock("./authSession.js", () => sessionMock);

describe("API clients", () => {
  let clients;
  let api;
  let refreshAccessToken;

  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv("VITE_BASE_URI", "https://api.example.test/");
    vi.clearAllMocks();
    sessionMock.getAccessToken.mockReturnValue(null);
    clients = [];

    axiosMock.create.mockImplementation((config) => {
      const client = vi.fn((requestConfig) =>
        Promise.resolve({ retriedRequest: requestConfig }),
      );
      client.config = config;
      client.get = vi.fn();
      client.post = vi.fn();
      client.patch = vi.fn();
      client.put = vi.fn();
      client.delete = vi.fn();
      client.interceptors = {
        request: {
          use: vi.fn((handler) => {
            client.requestHandler = handler;
          }),
        },
        response: {
          use: vi.fn((onFulfilled, onRejected) => {
            client.responseSuccessHandler = onFulfilled;
            client.responseErrorHandler = onRejected;
          }),
        },
      };
      clients.push(client);
      return client;
    });

    ({ default: api, refreshAccessToken } = await import("./api.js"));
  });

  it("creates credentialed clients with a normalized API base URL", () => {
    expect(axiosMock.create).toHaveBeenCalledTimes(2);
    expect(clients.map((client) => client.config)).toEqual([
      {
        baseURL: "https://api.example.test/api/v1",
        withCredentials: true,
      },
      {
        baseURL: "https://api.example.test/api/v1",
        withCredentials: true,
      },
    ]);
  });

  it("adds the current access token to outgoing requests", () => {
    sessionMock.getAccessToken.mockReturnValue("current-token");
    const config = { headers: {} };

    expect(api.requestHandler(config)).toEqual({
      headers: { Authorization: "Bearer current-token" },
    });
  });

  it("leaves authorization unchanged when there is no access token", () => {
    const config = { headers: { "Content-Type": "application/json" } };

    expect(api.requestHandler(config)).toEqual(config);
  });

  it("refreshes and retries one protected request after a 401", async () => {
    sessionMock.getAccessToken
      .mockReturnValueOnce("expired-token")
      .mockReturnValue("fresh-token");
    clients[1].post.mockResolvedValue({
      data: { data: { accessToken: "fresh-token" } },
    });
    const originalRequest = { url: "/tasks", headers: {} };

    const result = await api.responseErrorHandler({
      config: originalRequest,
      response: { status: 401 },
    });

    expect(clients[1].post).toHaveBeenCalledWith("/auth/refresh");
    expect(sessionMock.setAccessToken).toHaveBeenCalledWith("fresh-token");
    expect(originalRequest).toMatchObject({
      _retry: true,
      headers: { Authorization: "Bearer fresh-token" },
    });
    expect(result.retriedRequest).toBe(originalRequest);
  });

  it.each(["/auth/login", "/auth/register", "/auth/refresh"])(
    "does not refresh public endpoint %s",
    async (url) => {
      const error = {
        config: { url, headers: {} },
        response: { status: 401 },
      };
      sessionMock.getAccessToken.mockReturnValue("current-token");

      await expect(api.responseErrorHandler(error)).rejects.toBe(error);
      expect(clients[1].post).not.toHaveBeenCalled();
    },
  );

  it("shares one in-flight refresh between callers", async () => {
    let resolveRefresh;
    clients[1].post.mockReturnValue(
      new Promise((resolve) => {
        resolveRefresh = resolve;
      }),
    );

    const first = refreshAccessToken();
    const second = refreshAccessToken();
    expect(second).toBe(first);
    expect(clients[1].post).toHaveBeenCalledTimes(1);

    resolveRefresh({ data: { data: { accessToken: "shared-token" } } });
    await expect(first).resolves.toBe("shared-token");
    expect(sessionMock.setAccessToken).toHaveBeenCalledWith("shared-token");
  });

  it("clears the session and rejects when the refresh request fails", async () => {
    const error = new Error("refresh failed");
    clients[1].post.mockRejectedValue(error);

    await expect(refreshAccessToken()).rejects.toBe(error);
    expect(sessionMock.clearAccessToken).toHaveBeenCalledOnce();
  });

  it("clears the session if refresh returns no access token", async () => {
    clients[1].post.mockResolvedValue({ data: { data: {} } });

    await expect(refreshAccessToken()).rejects.toThrow(
      "Refresh response did not include an access token.",
    );
    expect(sessionMock.clearAccessToken).toHaveBeenCalledOnce();
  });
});
