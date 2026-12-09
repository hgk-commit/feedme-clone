import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 URL 입력칸이 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("URL to Markdown");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "웹 페이지를 LLM에 바로 넘기세요",
  );
  await expect(page.getByLabel("페이지 URL")).toBeVisible();
});
