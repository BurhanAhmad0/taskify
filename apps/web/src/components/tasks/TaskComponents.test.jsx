// @vitest-environment happy-dom
// =============================
// Task Components Test
// =============================
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

const { useTaskCard } = vi.hoisted(() => ({
  useTaskCard: vi.fn(),
}));

vi.mock("../../hooks/useTaskCard.js", () => ({ useTaskCard }));

import TaskCard from "./TaskCard.jsx";
import CreateTaskForm from "./CreateTaskForm.jsx";
import TaskDetailDisplay from "./TaskDetailDisplay.jsx";
import TaskDetailForm from "./TaskDetailForm.jsx";
import TaskSkeleton from "./TaskSkeleton.jsx";
import LoadingSpinner from "../ui/LoadingSpinner.jsx";

afterEach(cleanup);

beforeEach(() => {
  useTaskCard.mockReturnValue({
    isUpdating: false,
    handleCompletionChange: vi.fn(),
  });
});

describe("CreateTaskForm", () => {
  const task = {
    title: "Test task",
    author: "Ada",
    content: "Task description",
    taskDeadline: "2026-12-31",
    taskPriority: "high",
  };

  it("renders fields and submits creation", async () => {
    const user = userEvent.setup();
    const createTask = vi.fn().mockResolvedValue(undefined);
    const setIsCreatingNewTask = vi.fn();
    const handleInputFields = vi.fn();

    render(
      <CreateTaskForm
        task={task}
        createTask={createTask}
        setIsCreatingNewTask={setIsCreatingNewTask}
        handleInputFields={handleInputFields}
      />,
    );

    expect(screen.getByLabelText("Title").value).toBe("Test task");
    expect(screen.getByLabelText("Details").value).toBe("Task description");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(createTask).toHaveBeenCalledOnce();
    expect(setIsCreatingNewTask).toHaveBeenCalledWith(false);
  });

  it("keeps the form open after a rejected creation and supports cancel", async () => {
    const user = userEvent.setup();
    const createTask = vi.fn().mockRejectedValue(new Error("network"));
    const onCancel = vi.fn();
    const setIsCreatingNewTask = vi.fn();

    render(
      <CreateTaskForm
        task={task}
        createTask={createTask}
        setIsCreatingNewTask={setIsCreatingNewTask}
        handleInputFields={vi.fn()}
        onCancel={onCancel}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(setIsCreatingNewTask).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

describe("TaskCard", () => {
  const task = {
    _id: "task-1",
    taskTitle: "Prepare release",
    taskContent: "Finish the release checklist.",
    author: "Ada",
    createdAt: "2026-01-01T00:00:00.000Z",
    taskDeadline: "2026-12-31",
    taskPriority: "high",
    isCompleted: false,
  };

  it("shows task information, completion, and available move actions", async () => {
    const user = userEvent.setup();
    const handleCompletionChange = vi.fn();
    const onMoveIn = vi.fn();
    const onMoveOut = vi.fn();
    useTaskCard.mockReturnValue({ isUpdating: false, handleCompletionChange });

    render(
      <MemoryRouter>
        <TaskCard
          task={task}
          handleTaskCompletionStatus={vi.fn()}
          onMoveIn={onMoveIn}
          onMoveOut={onMoveOut}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: "Prepare release" }).getAttribute("href"))
      .toBe("/task/task-1");
    expect(screen.getByText("Finish the release checklist.")).toBeTruthy();
    expect(screen.getByText("high")).toBeTruthy();
    expect(screen.getByRole("checkbox").checked).toBe(false);

    await user.click(screen.getByRole("checkbox"));
    expect(handleCompletionChange).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Move task in" }));
    await user.click(screen.getByRole("button", { name: "Move task out" }));
    expect(onMoveIn).toHaveBeenCalledWith("task-1");
    expect(onMoveOut).toHaveBeenCalledWith("task-1");
  });

  it("disables task actions while a move is in progress", () => {
    useTaskCard.mockReturnValue({
      isUpdating: true,
      handleCompletionChange: vi.fn(),
    });

    render(
      <MemoryRouter>
        <TaskCard
          task={task}
          handleTaskCompletionStatus={vi.fn()}
          onMoveIn={vi.fn()}
          movingAction="in"
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("checkbox").disabled).toBe(true);
    expect(screen.getByRole("button", { name: "Moving task in" }).disabled).toBe(
      true,
    );
  });
});

describe("TaskDetailDisplay and TaskDetailForm", () => {
  it("displays task details and omits optional badges when absent", () => {
    const { rerender } = render(
      <TaskDetailDisplay
        task={{
          taskTitle: "Release prep",
          taskContent: "Prepare release notes",
          taskDeadline: "2026-12-31",
          taskPriority: "medium",
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Release prep" })).toBeTruthy();
    expect(screen.getByText("Prepare release notes")).toBeTruthy();
    expect(screen.getByText("medium")).toBeTruthy();

    rerender(
      <TaskDetailDisplay
        task={{ taskTitle: "No deadline", taskContent: "Just details" }}
      />,
    );
    expect(screen.queryByText("medium")).toBeNull();
  });

  it("forwards changes from task editor fields", () => {
    const setTaskTitle = vi.fn();
    const setTaskContent = vi.fn();
    const setTaskPriority = vi.fn();
    const setTaskDeadline = vi.fn();

    render(
      <TaskDetailForm
        taskTitle="Title"
        taskContent="Details"
        taskPriority="low"
        taskDeadline=""
        setTaskTitle={setTaskTitle}
        setTaskContent={setTaskContent}
        setTaskPriority={setTaskPriority}
        setTaskDeadline={setTaskDeadline}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "New title" },
    });
    fireEvent.change(screen.getByLabelText("Content"), {
      target: { value: "New content" },
    });
    fireEvent.change(screen.getByLabelText("Priority"), {
      target: { value: "high" },
    });
    fireEvent.change(screen.getByLabelText("Deadline"), {
      target: { value: "2026-12-31" },
    });

    expect(setTaskTitle).toHaveBeenCalledWith("New title");
    expect(setTaskContent).toHaveBeenCalledWith("New content");
    expect(setTaskPriority).toHaveBeenCalledWith("high");
    expect(setTaskDeadline).toHaveBeenCalledWith("2026-12-31");
  });
});

describe("loading indicators", () => {
  it("renders the spinner as decorative content", () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
  });

  it("renders a hidden task skeleton placeholder", () => {
    const { container } = render(<TaskSkeleton />);
    expect(container.firstElementChild.getAttribute("aria-hidden")).toBe("true");
  });
});
