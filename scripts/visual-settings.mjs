import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "visual-results");
await mkdir(output, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: ["--single-process", "--no-zygote"],
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "pure-cv.test") return route.abort();
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[extname(path)];
    try {
      await route.fulfill({ status: 200, contentType: type || "application/octet-stream", body: await readFile(join(root, "dist", path)) });
    } catch {
      await route.fulfill({ status: 404, body: "Not found" });
    }
  });

  await page.goto("http://pure-cv.test/");
  await page.waitForSelector(".pagedjs_page");
  await page.getByRole("button", { name: "设置" }).click();
  await page.getByText("左右布局", { exact: true }).click();
  await page.getByRole("button", { name: "关闭设置" }).click();
  await page.waitForTimeout(300);

  async function measure() {
    return page.evaluate(() => {
      const workspace = document.querySelector(".workspace");
      const editor = document.querySelector(".drawer-shell");
      const preview = document.querySelector(".right-pane");
      const e = editor.getBoundingClientRect();
      const p = preview.getBoundingClientRect();
      return {
        workspace: workspace.className,
        editor: { left: e.left, right: e.right, top: e.top, bottom: e.bottom },
        preview: { left: p.left, right: p.right, top: p.top, bottom: p.bottom },
        viewport: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
  }

  const wide = await measure();
  assert.ok(wide.workspace.includes("layout-side"));
  assert.ok(Math.abs(wide.editor.right - wide.preview.left) <= 2, JSON.stringify(wide));
  assert.equal(wide.editor.top, wide.preview.top);
  assert.ok(wide.scrollWidth <= wide.viewport + 1);
  await page.screenshot({ path: join(output, "settings-side-desktop.png") });
  const nameInput = page.getByLabel("姓名", { exact: true });
  const originalName = await nameInput.inputValue();
  await nameInput.fill("左右布局预览测试");
  await page.waitForFunction(() => document.querySelector(".pagedjs_page .resume-identity h1")?.textContent === "左右布局预览测试");
  await nameInput.fill(originalName);
  await page.waitForFunction((name) => document.querySelector(".pagedjs_page .resume-identity h1")?.textContent === name, originalName);
  const previewPages = await page.locator(".pagedjs_page").count();
  const pdfPath = join(output, "settings-side.pdf");
  await page.pdf({ path: pdfPath, format: "A4", printBackground: true, preferCSSPageSize: true });
  const pdfText = (await readFile(pdfPath)).toString("latin1");
  const pdfPages = [...pdfText.matchAll(/\/Type \/Pages\s*\/Count (\d+)/g)].map((match) => Number(match[1])).at(-1);
  assert.equal(pdfPages, previewPages, "side layout changed printed page count");

  await page.getByRole("button", { name: "设置" }).click();
  await page.screenshot({ path: join(output, "settings-dialog.png") });
  await page.getByRole("button", { name: "关闭设置" }).click();

  await page.setViewportSize({ width: 1024, height: 768 });
  const narrow = await measure();
  assert.ok(Math.abs(narrow.editor.right - narrow.preview.left) <= 2, JSON.stringify(narrow));
  assert.ok(narrow.scrollWidth <= narrow.viewport + 1, JSON.stringify(narrow));
  await page.screenshot({ path: join(output, "settings-side-narrow.png") });
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.reload();
  await page.waitForSelector(".pagedjs_page");
  assert.ok((await measure()).workspace.includes("layout-side"), "layout preference did not persist");
  await page.getByRole("button", { name: "收起编辑区" }).click();
  const collapsed = await measure();
  assert.ok(collapsed.workspace.includes("drawer-closed"));
  assert.ok(collapsed.editor.right <= 38, JSON.stringify(collapsed));
  await page.screenshot({ path: join(output, "settings-side-collapsed.png") });

  await page.getByRole("button", { name: "编辑简历" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await measure();
  assert.ok(mobile.workspace.includes("layout-side"));
  assert.equal(mobile.preview.left, 0);
  assert.ok(mobile.editor.top > mobile.preview.top, JSON.stringify(mobile));
  assert.ok(mobile.scrollWidth <= mobile.viewport + 1, JSON.stringify(mobile));
  await page.screenshot({ path: join(output, "settings-side-mobile.png") });
  await page.getByRole("button", { name: "设置" }).click();
  const dialogBounds = await page.getByRole("dialog").boundingBox();
  assert.ok(dialogBounds && dialogBounds.x >= 0 && dialogBounds.x + dialogBounds.width <= mobile.viewport);
  await page.screenshot({ path: join(output, "settings-dialog-mobile.png") });
  await page.getByRole("button", { name: "关闭设置" }).click();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "设置" }).click();
  await page.getByText("上下布局", { exact: true }).click();
  await page.getByRole("button", { name: "关闭设置" }).click();
  const stacked = await measure();
  assert.ok(stacked.workspace.includes("layout-stacked"));
  assert.equal(stacked.preview.left, 0);
  await page.screenshot({ path: join(output, "settings-stacked-desktop.png") });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ wide, narrow, collapsed, mobile, stacked, pdfPages, errors }));
} finally {
  await browser.close().catch(() => {});
}
