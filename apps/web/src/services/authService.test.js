// =============================
// Auth Service Test
// =============================
import { beforeEach, describe, expect, it, vi } from "vitest";

const { api } = vi.hoisted(() => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock("./api.js", () => ({ default: api }));

import {
  fetchCurrentUser,
  login,
  logout,
  register,
} from "./authService.js";

describe("auth service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("posts login credentials", () => {
    const credentials = { email: "ada@example.com", password: "password123" };
    login(credentials);
    expect(api.post).toHaveBeenCalledWith("/auth/login", credentials);
  });

  it("posts a registration payload", () => {
    const user = { firstName: "Ada", email: "ada@example.com" };
    register(user);
    expect(api.post).toHaveBeenCalledWith("/auth/register", user);
  });

  it("posts a logout request", () => {
    logout();
    expect(api.post).toHaveBeenCalledWith("/auth/logout");
  });

  it("fetches the current user", () => {
    fetchCurrentUser();
    expect(api.get).toHaveBeenCalledWith("/auth/me");
  });
});
