import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { preview } from "vite";
import axe from "axe-core";

test("Production portfolio", async (t) => {
  const server = await preview({ preview: { port: 4182, host: "127.0.0.1" } });
  t.after(() => server.close());
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  t.after(() => browser.close());
  for (const width of [360, 768, 1440]) {
    await t.test(width + "px", async () => {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (!r.ok()) errors.push(r.url());
      });
      await page.goto(server.resolvedUrls.local[0]);
      await page.waitForSelector("h1");
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      await page.addScriptTag({ content: axe.source });
      assert.deepEqual(
        await page.evaluate(async () =>
          (await window.axe.run()).violations.map((v) => [
            v.id,
            v.nodes[0].target,
          ]),
        ),
        [],
      );
      for (const id of [
        "about",
        "skills",
        "experience",
        "projects",
        "education",
        "home",
      ]) {
        if (width <= 1000) await page.click(".menu");
        await page.click('nav a[href="#' + id + '"]');
        assert.equal(new URL(page.url()).hash, "#" + id);
        assert.ok(
          await page
            .locator("#" + id)
            .evaluate((el) => el.getBoundingClientRect().top < innerHeight),
        );
      }
      const clients = ["TMF Health", "Capital One", "State of Delaware"];
      for (const [i, client] of clients.entries()) {
        const stop = page.locator(".timeline button").nth(i);
        await stop.click();
        assert.equal(await stop.getAttribute("aria-pressed"), "true");
        assert.ok(
          (await page.locator(".summary").innerText()).includes(client),
        );
        assert.equal(
          await page.locator(".primary").getAttribute("href"),
          "#project-" + i,
        );
        assert.equal(await page.locator("#project-" + i).count(), 1);
      }
      await page.click(".primary");
      assert.equal(new URL(page.url()).hash, "#project-2");
      assert.equal(await page.locator("summary").count(), 3);
      for (const item of await page.locator("summary").all())
        await item.click();
      assert.equal(await page.locator("details[open]").count(), 3);
      await page.click(".talk");
      assert.equal(new URL(page.url()).hash, "#contact");
      assert.deepEqual(errors, []);
      await page.close();
    });
  }
});
