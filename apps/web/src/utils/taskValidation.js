// =============================
// Task Validation
// =============================
const trimString = (value) => (typeof value === "string" ? value.trim() : "");

// Normalizes task values before sending or validating them.
export const normalizeTaskInput = (task = {}) => ({
  ...task,
  title: trimString(task.title),
  content: trimString(task.content),
  author: trimString(task.author),
  taskDeadline: trimString(task.taskDeadline),
  taskPriority: trimString(task.taskPriority),
});

// Validates values required to create a task.
export const getTaskValidationError = (task) => {
  if (task.title.length < 3 || task.title.length > 100) {
    return "Task title must be between 3 and 100 characters.";
  }
  if (task.content.length < 5 || task.content.length > 2000) {
    return "Task details must be between 5 and 2000 characters.";
  }
  if (!task.author) {
    return "Author is required.";
  }
  if (!task.taskDeadline || Number.isNaN(Date.parse(task.taskDeadline))) {
    return "Choose a valid task deadline.";
  }
  if (!["low", "medium", "high"].includes(task.taskPriority)) {
    return "Choose a valid task priority.";
  }
  return null;
};

// Validates values supplied when updating a task.
export const getTaskUpdateValidationError = (task) => {
  const title = trimString(task.title);
  const content = trimString(task.content);
  const deadline = trimString(task.deadline);

  if (title.length < 3 || title.length > 100) {
    return "Task title must be between 3 and 100 characters.";
  }
  if (content.length < 5 || content.length > 2000) {
    return "Task details must be between 5 and 2000 characters.";
  }
  if (!["low", "medium", "high"].includes(task.priority)) {
    return "Choose a valid task priority.";
  }
  if (deadline && Number.isNaN(Date.parse(deadline))) {
    return "Choose a valid task deadline.";
  }
  return null;
};
// Normalizes task input and validates task form values.
