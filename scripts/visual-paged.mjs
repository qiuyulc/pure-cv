import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "visual-results");
await mkdir(output, { recursive: true });

for (const sample of ["test", "test2"]) {
  for (const template of ["classic", "sidebar"]) {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      headless: true,
      args: ["--single-process", "--no-zygote"],
    });
    try {
      const resume = JSON.parse(await readFile(join(root, "docs", `${sample}.json`), "utf8"));
      resume.template = template;
      const fixtureIds = ["experience", "education", "projects", "skills"].flatMap((key) => resume[key].map((item) => `${key}:${item.id}`));
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.stack || error.message));
      await page.addInitScript((data) => localStorage.setItem("pure-cv:resume:v1", JSON.stringify(data)), resume);
      await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.hostname !== "pure-cv.test") return route.abort();
        const path = url.pathname === "/" ? "/index.html" : url.pathname;
        const file = join(root, "dist", path);
        const type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" }[extname(path)];
        try { await route.fulfill({ status: 200, contentType: type || "application/octet-stream", body: await readFile(file) }); }
        catch { await route.fulfill({ status: 404, body: "Not found" }); }
      });
      await page.goto("http://pure-cv.test/");
      const selector = template === "classic" ? ".pagedjs_page" : ".paper-frame";
      await page.waitForFunction(({ name, selector }) =>
        document.querySelector(".paper-source .resume-identity h1")?.textContent === name && document.querySelectorAll(selector).length > 0,
      { name: resume.profile.name, selector }, { timeout: 30000 });
      await page.waitForTimeout(300);
      const result = await page.evaluate(({ selector, fixtureIds }) => {
        const pages = Array.from(document.querySelectorAll(selector));
        const actual = new Set(Array.from(document.querySelectorAll(`${selector} [data-page-item]`), (item) => item.getAttribute("data-page-item")));
        const expected = new Set(Array.from(document.querySelectorAll(".paper-source [data-page-item]"), (item) => item.getAttribute("data-page-item")));
        const overflow = pages.flatMap((page, index) => {
          const bottom = page.getBoundingClientRect().bottom;
          return Array.from(page.querySelectorAll("[data-page-item]"))
            .filter((item) => item.getBoundingClientRect().bottom > bottom + 2)
            .map((item) => `${index + 1}:${item.getAttribute("data-page-item")}`);
        });
        return {
          pages: pages.length,
          expected: expected.size,
          rendered: actual.size,
          missing: fixtureIds.filter((id) => !actual.has(id)),
          missingFromSource: fixtureIds.filter((id) => !expected.has(id)),
          overflow,
        };
      }, { selector, fixtureIds });
      assert.equal(result.expected, fixtureIds.length);
      assert.deepEqual(result.missingFromSource, []);
      assert.deepEqual(result.missing, []);
      assert.deepEqual(result.overflow, []);

      const name = `${sample}-${template}`;
      const screenshotStyle = await page.addStyleTag({ content: `
        .app-header, .drawer-shell { display: none !important; }
        html, body, #root, .app-shell, .workspace, .right-pane, .preview-pane {
          height: auto !important; min-height: 0 !important; overflow: visible !important;
        }
      ` });
      const papers = page.locator(selector);
      await papers.first().screenshot({ path: join(output, `${name}-first.png`) });
      await papers.last().screenshot({ path: join(output, `${name}-last.png`) });
      await screenshotStyle.evaluate((element) => element.remove());

      if (sample === "test2" && template === "classic") {
        await page.evaluate(() => {
          window.marginSamples = [];
          window.sampleMargins = true;
          const sampleMargin = () => {
            if (!window.sampleMargins) return;
            const paper = document.querySelector(".paged-worker:not(.is-pending) .pagedjs_page");
            const area = paper?.querySelector(".pagedjs_area");
            window.marginSamples.push(paper && area
              ? area.getBoundingClientRect().left - paper.getBoundingClientRect().left
              : 0);
            requestAnimationFrame(sampleMargin);
          };
          requestAnimationFrame(sampleMargin);
        });
        const input = page.getByLabel("姓名", { exact: true });
        await input.fill("分页交互测试");
        await page.waitForFunction(() => document.querySelector(".pagedjs_page .resume-identity h1")?.textContent === "分页交互测试");
        await input.fill(resume.profile.name);
        await page.waitForFunction((name) => document.querySelector(".pagedjs_page .resume-identity h1")?.textContent === name, resume.profile.name);
        await page.getByRole("tab", { name: "工作经历" }).click();
        const date = page.getByLabel("开始时间", { exact: true }).first();
        const originalDate = await date.inputValue();
        await date.fill("2022.05");
        await page.waitForTimeout(500);
        await date.fill(originalDate);
        await page.waitForTimeout(500);
        const margins = await page.evaluate(() => {
          window.sampleMargins = false;
          return window.marginSamples;
        });
        assert.ok(margins.length > 10, "expected multiple animation frames during editing");
        assert.ok(margins.every((margin) => margin > margins[0] * 0.8), `page margin flashed: ${Math.min(...margins)}px`);
        await page.locator('input[name="resume-template"][value="sidebar"]').check();
        await page.waitForFunction(() => document.querySelectorAll(".paper-frame").length > 0);
        await page.locator('input[name="resume-template"][value="classic"]').check();
        await page.waitForFunction(() => document.querySelectorAll(".pagedjs_page").length > 0);
        await page.waitForTimeout(300);
        assert.equal(await page.locator(".pagedjs_page").count(), result.pages);
      }

      const pdf = join(output, `${name}.pdf`);
      await page.pdf({ path: pdf, format: "A4", printBackground: true, preferCSSPageSize: true });
      const pdfText = (await readFile(pdf)).toString("latin1");
      const pdfPages = [...pdfText.matchAll(/\/Type \/Pages\s*\/Count (\d+)/g)].map((match) => Number(match[1])).at(-1);
      assert.equal(pdfPages, result.pages, `${name}: PDF and preview page counts differ`);
      assert.deepEqual(errors, [], `${name}: browser errors`);
      console.log(JSON.stringify({ name, ...result, pdfPages, errors }));
    } finally {
      await browser.close().catch(() => {});
    }
  }
}
