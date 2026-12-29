// @vitest-environment happy-dom
// =============================
// Protected Routes Test
// =============================
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const { useAuth } = vi.hoisted(() => ({
  useAuth: vi.fn(),
}));

vi.mock("../../hooks/useAuth.js", () => ({ useAuth }));

import ProtectedRoutes from "./ProtectedRoutes.jsx";

afterEach(cleanup);

const renderProtectedRoute = () =>
  render(
    <MemoryRouter initialEntries={["/private"]}>
      <Routes>
        <Route
          path="/private"
          element={
            <ProtectedRoutes>
              <p>Private content</p>
            </ProtectedRoutes>
          }
        />
        <Route path="/login" element={<p>Login page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("ProtectedRoutes", () => {
  it("shows a session-checking status while initializing", () => {
    useAuth.mockReturnValue({ accessToken: null, isInitializing: true });

    renderProtectedRoute();

    expect(screen.getByRole("status")).toBeTruthy();
    expect(screen.getByText("Checking session...")).toBeTruthy();
  });

  it("renders children for an authenticated user", () => {
    useAuth.mockReturnValue({
      accessToken: "access-token",
      isInitializing: false,
    });

    renderProtectedRoute();

    expect(screen.getByText("Private content")).toBeTruthy();
    expect(screen.queryByText("Login page")).toBeNull();
  });

  it("redirects unauthenticated users to login", () => {
    useAuth.mockReturnValue({ accessToken: null, isInitializing: false });

    renderProtectedRoute();

    expect(screen.getByText("Login page")).toBeTruthy();
  });
});
