// =============================
// Task Manager E2E
// =============================
import { expect, test } from "@playwright/test";

test("protects the workspace from unauthenticated visitors", async ({
  page,
}) => {
  await page.goto("/tasks");

  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: "Sign in to your workspace" }),
  ).toBeVisible();
});

test("signs up and manages a task through a project", async ({ page }) => {
  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const email = `e2e-${uniqueId}@example.test`;
  const taskTitle = `E2E task ${uniqueId}`;
  const projectName = `E2E project ${uniqueId}`;

  await page.goto("/signup");
  await page.getByLabel("First name").fill("Test");
  await page.getByLabel("Last name").fill("User");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill("E2e-test-password-123");
  await page.getByRole("button", { name: "Sign up" }).click();

  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole("heading", { name: "My tasks" })).toBeVisible();

  await page.getByRole("button", { name: "Create project" }).click();
  await page.getByLabel("Project name").fill(projectName);
  await page.getByLabel("Description").fill("Created by the browser E2E test.");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  const projectLink = page.getByRole("link", { name: projectName });
  await expect(projectLink).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Project tasks" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Create Task" }).click();
  await page.getByLabel("Title").fill(taskTitle);
  await page.getByLabel("Author").fill("E2E Test");
  await page.getByLabel("Deadline").fill("2030-12-31");
  await page.getByLabel("Details").fill("Created by the browser E2E test.");
  await page.getByLabel("Priority").selectOption("high");
  await page.getByRole("button", { name: "Save" }).click();

  const projectTaskCard = page
    .getByRole("article")
    .filter({ hasText: taskTitle });
  await expect(projectTaskCard).toBeVisible();
  await projectTaskCard.locator('input[type="checkbox"]').check();
  await expect(projectTaskCard.locator('input[type="checkbox"]')).toBeChecked();

  await page.reload();
  const persistedTaskCard = page
    .getByRole("article")
    .filter({ hasText: taskTitle });
  await expect(persistedTaskCard).toBeVisible();
  await expect(
    persistedTaskCard.locator('input[type="checkbox"]'),
  ).toBeChecked();

  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Profile" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
});
