import { test, expect, type Page } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".monaco-editor").first()).toBeVisible({
    timeout: 30000,
  });
});
const frame = (p: Page) => p.frameLocator("iframe");
async function edit(p: Page, s: string) {
  await p
    .locator(".view-lines")
    .first()
    .click({ position: { x: 20, y: 10 } });
  await p.keyboard.press("Control+a");
  await p.keyboard.insertText(s);
}
test("live HTML and isolated frame", async ({ page: p }) => {
  await edit(
    p,
    '<h2>Hello</h2><script>try{parent.document.body.remove()}catch{document.querySelector("h2").append(" safe")}</script>',
  );
  await expect(frame(p).locator("h2")).toHaveText("Hello safe");
  await expect(p.locator("aside")).toHaveText("광고");
  await p.waitForTimeout(400);
  await p.reload();
  await expect(frame(p).locator("h2")).toHaveText("Hello safe");
});
test("tree changes and undo", async ({ page: p }) => {
  await p.getByText("트리", { exact: true }).click();
  await p.getByText("자식 추가").click();
  await p.getByLabel("텍스트").fill("새 단락");
  await p.getByText("적용").click();
  await expect(frame(p).locator("body")).toContainText("새 단락");
  await p.getByTitle("트리 편집 취소").click();
  await expect(frame(p).locator("body")).toContainText("새 요소");
  await p.getByText("코드", { exact: true }).click();
  await expect(p.locator(".monaco-editor").first()).toBeVisible();
});
test("TS completions and React state", async ({ page: p }) => {
  await p.selectOption(".language select", "TypeScript");
  await edit(p, 'const a: string = "text"; a.');
  await p.keyboard.press("Control+Space");
  await expect(p.locator(".suggest-widget")).toContainText("charAt", {
    timeout: 30000,
  });
  await p.selectOption(".language select", "TSX");
  await frame(p).getByRole("button").click();
  await expect(frame(p).getByRole("button")).toHaveText("클릭 1회");
});
test("runtimes", async ({ page: p }) => {
  test.setTimeout(130000);
  for (const [name, result] of Object.entries({
    JavaScript: "안녕하세요!",
    TypeScript: "안녕하세요!",
    JSX: "클릭 0회",
    SQL: "42",
    Lua: "Hello, Lua!",
    WAT: "42",
    "직접 설정": "안녕하세요!",
    Markdown: "Markdown",
    JSON: "world",
    CSS: "Miniplitter",
    Python: "2.2360679",
  })) {
    await p.selectOption(".language select", name);
    await expect(frame(p).locator("body")).toContainText(result, {
      timeout: 40000,
    });
  }
  await p.selectOption(".language select", "SVG");
  await expect(frame(p).locator("circle")).toBeVisible();
});
test("phone and expanded view", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 740 });
  await expect(p.locator(".left")).toBeVisible();
  await expect(p.locator("iframe")).toBeInViewport();
  await p.getByTitle("확대").click();
  await expect(p.locator(".left")).toBeHidden();
  await p.keyboard.press("Escape");
  await expect(p.locator(".left")).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
test("tree drag, reorder and delete", async ({ page: p }) => {
  await p.getByText("트리", { exact: true }).click();
  const rows = p.locator(".row");
  const h = rows.filter({ hasText: "<h1>" });
  await h.dragTo(rows.filter({ hasText: "<article>" }));
  await expect(frame(p).locator("article > h1")).toHaveCount(1);
  await h.getByTitle("위로").click();
  await expect(frame(p).locator("article > h1 + section")).toHaveCount(1);
  await h.getByTitle("요소 삭제").click();
  await expect(frame(p).locator("h1")).toHaveCount(0);
});
test("Emmet and Python Web APIs", async ({ page: p }) => {
  test.setTimeout(75000);
  await edit(p, "ul>li*3");
  await p.keyboard.press("Control+Space");
  await expect(p.locator(".suggest-widget")).toContainText("ul>li*3", {
    timeout: 10000,
  });
  await p.keyboard.press("Enter");
  await expect(frame(p).locator("li")).toHaveCount(3);
  await p.selectOption(".language select", "Python");
  await p
    .context()
    .grantPermissions(["clipboard-read", "clipboard-write"], {
      origin: new URL(p.url()).origin,
    });
  const source =
    'from js import URL\nwith open("draft.txt", "w") as f:\n    f.write(URL.new("https://example.org/path").pathname)\nprint(open("draft.txt").read())';
  await p.evaluate((text) => navigator.clipboard.writeText(text), source);
  await p
    .locator(".view-lines")
    .first()
    .click({ position: { x: 20, y: 10 } });
  await p.keyboard.press("Control+a");
  await p.keyboard.press("Control+v");
  await expect(frame(p).locator("body")).toContainText("/path", {
    timeout: 30000,
  });
});
