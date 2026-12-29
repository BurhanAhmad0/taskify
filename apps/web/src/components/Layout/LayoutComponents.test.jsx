// @vitest-environment happy-dom
// =============================
// Layout Components Test
// =============================
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const { useAuth, useCreateProject, useProjects } = vi.hoisted(() => ({
  useAuth: vi.fn(),
  useCreateProject: vi.fn(),
  useProjects: vi.fn(),
}));

vi.mock("../../hooks/useAuth.js", () => ({ useAuth }));
vi.mock("../../hooks/useCreateProject.js", () => ({ useCreateProject }));
vi.mock("../../hooks/useProjects.js", () => ({ useProjects }));

import Header from "./Header.jsx";
import MainLayout from "./MainLayout.jsx";
import Sidebar from "./Sidebar.jsx";

afterEach(cleanup);

beforeEach(() => {
  useAuth.mockReturnValue({
    accessToken: "access-token",
    logout: vi.fn().mockResolvedValue(undefined),
  });
  useProjects.mockReturnValue({
    projects: [{ _id: "project-1", name: "Website" }],
    addProject: vi.fn(),
  });
  useCreateProject.mockReturnValue({
    project: { name: "", description: "" },
    isCreating: false,
    handleInput: vi.fn(),
    createProject: vi.fn(),
    resetProject: vi.fn(),
  });
});

describe("Header", () => {
  it("shows account navigation for a signed-in user and logs out", async () => {
    const user = userEvent.setup();
    const logout = vi.fn().mockResolvedValue(undefined);
    useAuth.mockReturnValue({ accessToken: "access-token", logout });

    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Header />
        <Routes>
          <Route path="/login" element={<p>Login screen</p>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Taskify" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Profile" }).getAttribute("href")).toBe(
      "/profile",
    );
    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(logout).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.getByText("Login screen")).toBeTruthy());
  });

  it("hides authenticated account controls when signed out", () => {
    useAuth.mockReturnValue({ accessToken: null, logout: vi.fn() });
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Taskify" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Logout" })).toBeNull();
  });
});

describe("Sidebar", () => {
  it("renders navigation and project links", () => {
    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Sidebar />
      </MemoryRouter>,
    );

    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Tasks" }).getAttribute("href")).toBe(
      "/tasks",
    );
    expect(
      screen.getByRole("link", { name: /Website/ }).getAttribute("href"),
    ).toBe("/projects/project-1");
  });

  it("opens and cancels the create-project form", async () => {
    const user = userEvent.setup();
    const resetProject = vi.fn();
    useCreateProject.mockReturnValue({
      project: { name: "", description: "" },
      isCreating: false,
      handleInput: vi.fn(),
      createProject: vi.fn(),
      resetProject,
    });

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Create project" }));
    expect(screen.getByLabelText("Project name")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(resetProject).toHaveBeenCalledOnce();
    expect(screen.queryByLabelText("Project name")).toBeNull();
  });
});

describe("MainLayout", () => {
  it("renders header, sidebar, and the active route outlet", () => {
    render(
      <MemoryRouter initialEntries={["/tasks"]}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/tasks" element={<p>Tasks outlet content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("img", { name: "Taskify" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeTruthy();
    expect(screen.getByText("Tasks outlet content")).toBeTruthy();
  });
});
