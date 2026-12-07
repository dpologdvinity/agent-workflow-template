import { expect, test } from "@playwright/test";

test("shows the board and adds a task", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Task board" })).toBeVisible();
  await page.getByLabel("Task title").fill("Review the screenshots");
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(page.getByRole("list", { name: "Tasks" }).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByText("1 of 3 done")).toBeVisible();
});

test("completing a task updates the summary and the filters", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("checkbox").nth(1).check();
  await expect(page.getByText("2 of 2 done")).toBeVisible();
  await page.getByRole("button", { name: "open" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("navigates between routes and handles unknown ones", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "About" }).click();
  await expect(page.getByRole("heading", { name: "About" })).toBeVisible();
  await page.goto("/#/missing");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
