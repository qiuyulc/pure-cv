import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "visual-results");
await mkdir(output, { recursive: true });
const fixture = JSON.parse(await readFile(join(root, "docs/test2.json"), "utf8"));
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: ["--single-process", "--no-zygote"],
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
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
  await page.addInitScript(() => localStorage.setItem("pure-cv:workspace-layout", "side"));

  for (const template of ["classic", "sidebar"]) {
    if (template === "classic") {
      await page.addInitScript(({ resume }) => {
        if (!localStorage.getItem("pure-cv:resume:v1")) localStorage.setItem("pure-cv:resume:v1", JSON.stringify(resume));
      },
        { resume: { ...fixture, template } });
      await page.goto("http://pure-cv.test/");
    } else {
      await page.evaluate((resume) => localStorage.setItem("pure-cv:resume:v1", JSON.stringify(resume)),
        { ...fixture, template });
      await page.reload();
    }
    await page.locator(template === "classic" ? ".paper-pages .pagedjs_page" : ".paper-pages .paper-frame").first().waitFor();

    await page.getByRole("button", { name: "收起编辑区" }).click();
    await page.locator(".paper-pages .resume-header").click();
    assert.equal(await page.locator('.drawer-tab[data-state="active"]').textContent(), "基本信息");
    assert.equal(await page.locator(".workspace.drawer-open").count(), 1);

    await page.locator(".paper-pages [data-edit-section=summary]").first().click();
    assert.equal(await page.locator('.drawer-tab[data-state="active"]').textContent(), "个人简介");

    const key = "skills:skill-05";
    await page.locator(`.paper-pages [data-page-item="${key}"]`).last().click();
    assert.equal(await page.locator('.drawer-tab[data-state="active"]').textContent(), "专业技能");
    const tabStyle = await page.locator('.drawer-tab-item.is-active').evaluate((item) => {
      const list = item.closest('.drawer-tabs').getBoundingClientRect();
      const rect = item.getBoundingClientRect();
      const button = item.querySelector('.drawer-tab');
      return {
        background: getComputedStyle(item).backgroundColor,
        buttonBackground: getComputedStyle(button).backgroundColor,
        visible: rect.left >= list.left - 1 && rect.right <= list.right + 1,
      };
    });
    assert.notEqual(tabStyle.background, "rgba(0, 0, 0, 0)", `${template}: active div has no background`);
    assert.equal(tabStyle.buttonBackground, "rgba(0, 0, 0, 0)", `${template}: tab button has a background`);
    assert.ok(tabStyle.visible, `${template}: active tab is outside the tab list`);
    assert.equal(await page.locator(`.item-editor.is-preview-selected[data-editor-item="${key}"]`).count(), 1);
    const visible = await page.locator(`.item-editor[data-editor-item="${key}"]`).evaluate((item) => {
      const pane = item.closest(".editor-pane").getBoundingClientRect();
      const rect = item.getBoundingClientRect();
      return rect.top >= pane.top && rect.top < pane.bottom;
    });
    assert.ok(visible, `${template}: selected item was not scrolled into view`);
    await page.screenshot({ path: join(output, `preview-edit-${template}.png`) });

    await page.locator(`.paper-pages [data-page-item="experience:exp-02"]`).first().focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator('.drawer-tab[data-state="active"]').textContent(), "工作经历");
    assert.equal(await page.locator('.item-editor.is-preview-selected[data-editor-item="experience:exp-02"]').count(), 1);
    await page.locator('.drawer-tab').filter({ hasText: "专业技能" }).click();
    await page.locator('.drawer-tab').filter({ hasText: "工作经历" }).click();
    const tabOutline = await page.locator('.drawer-tab[data-state="active"]').evaluate((button) => getComputedStyle(button).outlineStyle);
    assert.equal(tabOutline, "none", `${template}: active tab button has an outline`);
    assert.equal(await page.locator('.item-editor.is-preview-selected').count(), 0, `${template}: stale selection after changing tabs`);
    assert.deepEqual(errors, [], `${template}: browser errors`);
    console.log(`${template}: preview opens matching editor tab and item`);
  }
} finally {
  await browser.close().catch(() => {});
}
