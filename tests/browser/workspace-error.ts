import { expect, type Page } from "@playwright/test";
import { getTranslation } from "../../apps/web/src/i18n/translations";

export async function checkDelayedWorkspaceError(page: Page, role: "studio" | "judge" | "moderator") {
  const studio = role === "studio";
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/v1/events/dance-express/workspace?role=" + role, async route => {
    await waiting;
    await route.fulfill({ status: 500, json: {} });
  });
  await page.goto(studio ? "/app/applications/current" : "/app/" + role);
  const link = page.getByRole("main").getByRole("link", {
    name: getTranslation(studio ? "Application.title" : "DanceExpress.assignments", "en"), exact: true,
  });
  await link.focus();
  release();
  await expect(page.locator(".ui-error-summary").getByRole("alert")).toBeVisible();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(studio ? "/app/applications" : "/app/" + role + "/assignments");
}
