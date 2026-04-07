import { expect, test } from "@playwright/test";

test("navigates from home to help and into spectating", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("修仙功法对战")).toBeVisible();
  await page.getByRole("button", { name: "玩法说明" }).click();

  await expect(page.getByText("先看懂这个修仙循环")).toBeVisible();
  await page.getByRole("button", { name: "直接观战" }).click();

  await expect(page.getByText("当前对战")).toBeVisible();
  await expect(page.getByText("本场日志")).toBeVisible();

  await page.getByRole("button", { name: "4x" }).click();
  await expect(page.locator(".log-item").first()).toBeVisible();
});
