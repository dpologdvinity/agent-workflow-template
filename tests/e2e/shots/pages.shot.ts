/**
 * Screenshot "tests": one PNG per page/state in screenshots/. They run in the
 * `screenshots` Playwright project (npm run screenshots); CI uploads the folder
 * as an artifact, comments on the PR and archives it (see docs/screenshots.md).
 * Add a shot here whenever a change alters what a user sees.
 */
import { test } from "@playwright/test";

const shots: {
  name: string;
  hash: string;
  prepare?: (page: import("@playwright/test").Page) => Promise<void>;
}[] = [
  { name: "board", hash: "#/" },
  {
    name: "board-with-new-task",
    hash: "#/",
    prepare: async (page) => {
      await page.getByLabel("Task title").fill("Archive the screenshots");
      await page.getByRole("button", { name: "Add task" }).click();
    },
  },
  { name: "about", hash: "#/about" },
  { name: "not-found", hash: "#/missing" },
];

for (const shot of shots) {
  test(`screenshot: ${shot.name}`, async ({ page }) => {
    await page.goto(`/${shot.hash}`);
    await shot.prepare?.(page);
    await page.screenshot({ path: `screenshots/${shot.name}.png`, fullPage: true });
  });
}
