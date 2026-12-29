// @vitest-environment happy-dom
// =============================
// Project Components Test
// =============================
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import CreateProjectForm from "./CreateProjectForm.jsx";
import ProjectHeader from "./ProjectHeader.jsx";
import ProjectMoveDialog from "./ProjectMoveDialog.jsx";
import {
  ProjectErrorState,
  ProjectLoadingState,
  ProjectNotFoundState,
} from "./ProjectPageStates.jsx";
import ProjectUpdateForm from "./ProjectUpdateForm.jsx";

afterEach(cleanup);

describe("CreateProjectForm", () => {
  it("submits project data through the provided callback", async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onInput = vi.fn();

    render(
      <CreateProjectForm
        project={{ name: "Website", description: "Refresh the site" }}
        isCreating={false}
        onInput={onInput}
        onCreate={onCreate}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Project name").value).toBe("Website");
    await user.click(screen.getByRole("button", { name: "Create" }));
    expect(onCreate).toHaveBeenCalledOnce();

    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "New description" },
    });
    expect(onInput).toHaveBeenCalledOnce();
  });

  it("disables actions while creating", () => {
    render(
      <CreateProjectForm
        project={{ name: "Website", description: "" }}
        isCreating
        onInput={vi.fn()}
        onCreate={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Creating..." }).disabled).toBe(
      true,
    );
    expect(screen.getByRole("button", { name: "Cancel" }).disabled).toBe(true);
  });
});

describe("ProjectUpdateForm", () => {
  it("forwards field changes, submit, and cancel", async () => {
    const user = userEvent.setup();
    const onNameChange = vi.fn();
    const onDescriptionChange = vi.fn();
    const onSubmit = vi.fn((event) => event.preventDefault());
    const onCancel = vi.fn();

    render(
      <ProjectUpdateForm
        name="Website"
        description="Refresh the site"
        isUpdating={false}
        onNameChange={onNameChange}
        onDescriptionChange={onDescriptionChange}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />,
    );

    fireEvent.change(screen.getByLabelText("Project name"), {
      target: { value: "New name" },
    });
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "New description" },
    });
    expect(onNameChange).toHaveBeenCalledOnce();
    expect(onDescriptionChange).toHaveBeenCalledOnce();

    await user.click(screen.getByRole("button", { name: "Save" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("disables editing actions while an update is in progress", () => {
    render(
      <ProjectUpdateForm
        name="Website"
        description=""
        isUpdating
        onNameChange={vi.fn()}
        onDescriptionChange={vi.fn()}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Saving..." }).disabled).toBe(
      true,
    );
    expect(screen.getByRole("button", { name: "Cancel" }).disabled).toBe(true);
  });
});

describe("ProjectHeader", () => {
  it("shows project summary and calls action handlers", async () => {
    const user = userEvent.setup();
    const onCreateTask = vi.fn();
    const onDeleteProject = vi.fn();
    const onUpdateProject = vi.fn();

    render(
      <ProjectHeader
        project={{ name: "Website", description: "Refresh the site" }}
        taskCount={1}
        completedTaskCount={1}
        onCreateTask={onCreateTask}
        onDeleteProject={onDeleteProject}
        onUpdateProject={onUpdateProject}
      />,
    );

    expect(screen.getByRole("heading", { name: "Website" })).toBeTruthy();
    expect(screen.getByText("1 task")).toBeTruthy();
    expect(screen.getByText("1 completed")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Create Task" }));
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.click(screen.getByRole("button", { name: "Edit project" }));
    expect(onCreateTask).toHaveBeenCalledOnce();
    expect(onDeleteProject).toHaveBeenCalledOnce();
    expect(onUpdateProject).toHaveBeenCalledOnce();
  });

  it("uses plural task labels and disables actions while busy", () => {
    render(
      <ProjectHeader
        project={{ name: "Website" }}
        taskCount={2}
        completedTaskCount={0}
        onCreateTask={vi.fn()}
        onDeleteProject={vi.fn()}
        onUpdateProject={vi.fn()}
        isDeletingProject
        isUpdatingProject
      />,
    );

    expect(screen.getByText("2 tasks")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Deleting project" }).disabled).toBe(
      true,
    );
    expect(screen.getByRole("button", { name: "Edit project" }).disabled).toBe(
      true,
    );
  });
});

describe("ProjectMoveDialog", () => {
  it("selects a project and confirms moving a task", async () => {
    const user = userEvent.setup();
    const onSelectProject = vi.fn();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <ProjectMoveDialog
        mode="in"
        projects={[{ _id: "project-1", name: "Website" }]}
        selectedProjectId=""
        isMoving={false}
        onSelectProject={onSelectProject}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Move task into project" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Move in" }).disabled).toBe(true);
    await user.selectOptions(screen.getByLabelText("Project"), "project-1");
    expect(onSelectProject).toHaveBeenCalledWith("project-1");
    rerender(
      <ProjectMoveDialog
        mode="in"
        projects={[{ _id: "project-1", name: "Website" }]}
        selectedProjectId="project-1"
        isMoving={false}
        onSelectProject={onSelectProject}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Move in" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("disables dialog actions while the move is in progress", () => {
    render(
      <ProjectMoveDialog
        mode="out"
        projects={[]}
        selectedProjectId="project-1"
        isMoving
        onSelectProject={vi.fn()}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Move task out of project" }))
      .toBeTruthy();
    expect(screen.getByRole("button", { name: "Moving..." }).disabled).toBe(
      true,
    );
    expect(screen.getByRole("button", { name: "Cancel" }).disabled).toBe(true);
  });
});

describe("Project page states", () => {
  it("renders loading and error feedback with accessible roles", () => {
    const { rerender } = render(<ProjectLoadingState />);
    expect(screen.getByRole("status")).toBeTruthy();

    rerender(<ProjectErrorState />);
    expect(screen.getByRole("alert").textContent).toBe(
      "Project could not be loaded.",
    );
  });

  it("offers a route back to tasks when a project is missing", () => {
    render(
      <MemoryRouter>
        <ProjectNotFoundState />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Project not found" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to tasks" }).getAttribute("href"))
      .toBe("/tasks");
  });
});
