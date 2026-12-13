// Requiere npm ci y Chrome local. Ejecutar con node tests/campus.browser.cjs.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const server = require("../server.cjs");
async function run() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await new Promise((done) => server.listen(0, "127.0.0.1", done));
    const origin = "http://127.0.0.1:" + server.address().port + "/";
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const errors = [],
      files = [];
    p.on("pageerror", (error) => errors.push(error.message));
    p.on("request", (request) => files.push(request.url()));
    const go = (file) =>
      p.goto(origin + file, { waitUntil: "domcontentloaded" });
    await p.addInitScript(() =>
      localStorage.setItem("superate:language", JSON.stringify("es")),
    );
    await go("home.html");
    assert.equal(await p.locator("html").getAttribute("lang"), "en");
    assert.equal(await p.locator("#language,.tools").count(), 0);
    assert.deepEqual(await p.locator("#menu a").allTextContents(), [
      "Home",
      "Classes",
      "Resources",
      "About",
    ]);
    await p.waitForSelector("#copy .btn");
    assert.equal(await p.locator("nav").count(), 1);
    assert.equal(await p.locator("#menu a").count(), 4);
    const colors = await p
      .locator("#copy .btn")
      .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).color));
    assert.notEqual(colors[0], colors[1]);
    assert.equal(
      await p.locator("#menu").evaluate((n) => getComputedStyle(n).position),
      "fixed",
    );
    assert(!files.some((url) => url.includes("nav-water.js")));
    await p.locator('#menu a[href="classes.html"]').tap();
    await p.waitForSelector(".class-card");
    assert.equal(
      await p.locator("#menu [aria-current]").getAttribute("href"),
      "classes.html",
    );
    await p.evaluate(() => sessionStorage.setItem("access:Freshman", "yes"));
    await go("presentation.html?level=Freshmen");
    await p.waitForSelector(".session-cover img");
    assert.equal(await p.locator(".session").count(), 17);
    for (const [width, columns] of [
      [375, 1],
      [768, 2],
      [1440, 3],
      [390, 1],
    ]) {
      await p.setViewportSize({ width, height: 890 });
      await p.waitForFunction(
        (count) =>
          getComputedStyle(
            document.querySelector(".sessions"),
          ).gridTemplateColumns.split(" ").length === count,
        columns,
      );
      assert.equal(await p.locator("#menu").count(), 1);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 1440) await p.waitForSelector("#menu .nimbus-nav");
    }
    await p.selectOption("#month", "04");
    assert.equal(await p.locator(".session").count(), 9);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await go("resources.html");
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await p.waitForSelector("footer time");
    assert.equal(await p.locator("canvas").count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      "OK: menú único, botones, rutas, cuadrícula, filtros y movimiento reducido",
    );
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
