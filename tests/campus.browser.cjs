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
    await go("pages/home.html");
    assert.equal(await p.locator("html").getAttribute("lang"), "en");
    // EN/ES: español al elegirlo, y de vuelta al inglés.
    await p.locator('.lang-switch [lang="es"]').tap();
    await p.waitForFunction(() => document.documentElement.lang === "es");
    await p.waitForSelector("#copy h1");
    assert.deepEqual(await p.locator("#menu a").allTextContents(), [
      "Inicio",
      "Clases",
      "Recursos",
      "Acerca de",
    ]);
    assert.equal(await p.locator("#copy h1").textContent(), "Supérate Classes");
    await p.locator('.lang-switch [lang="en"]').tap();
    await p.waitForFunction(() => document.documentElement.lang === "en");
    assert.deepEqual(await p.locator("#menu a").allTextContents(), [
      "Home",
      "Classes",
      "Resources",
      "About",
    ]);
    await p.waitForSelector("#copy h1");
    assert.equal(await p.locator("#copy a, #copy button").count(), 0);
    assert.equal(await p.locator("#copy h1").textContent(), "Supérate Classes");
    assert.equal(await p.locator(".culture-grid h3").count(), 3);
    assert.equal(await p.locator("nav").count(), 1);
    assert.equal(await p.locator("#menu a").count(), 4);
    assert.equal(
      await p.locator("#menu").evaluate((n) => getComputedStyle(n).position),
      "fixed",
    );
    assert(!files.some((url) => url.includes("nav-water.js")));
    await p.waitForSelector('#menu[data-dock="ready"]');
    const dock = await p.locator("#menu").elementHandle();
    for (const link of await p.locator("#menu a").all()) {
      assert(await link.getAttribute("aria-label"));
      const { width, height } = await link.boundingBox();
      assert(width >= 44 && height >= 44);
    }
    for (const route of ["resources", "about", "home"]) {
      await p.locator(`#menu a[href="pages/${route}.html"]`).tap();
      await p.waitForSelector(`body[data-page="${route}"] main h1`);
      assert(await dock.evaluate((node) => node === document.querySelector("#menu")));
    }
    await p.locator('#menu a[href="pages/classes.html"]').tap();
    await p.waitForSelector(".class-card");
    const password = p.locator("#class-password");
    for (const card of await p.locator(".class-card").all()) {
      await card.tap();
      assert.equal(await password.getAttribute("type"), "password");
      assert.equal(await password.inputValue(), "");
      await password.fill("test-typo");
      await p.locator("dialog .btn").tap();
      await p.waitForSelector('input[aria-invalid="true"]');
      await p.getByRole("button", { name: "Show password" }).tap();
      assert.equal(await password.getAttribute("type"), "text");
      assert.equal(await password.inputValue(), "test-typo");
      await p.getByRole("button", { name: "Hide password" }).tap();
      assert.equal(await password.getAttribute("type"), "password");
      await p.locator(".password-toggle").tap();
      await p.keyboard.press("Escape");
      await p.waitForSelector('#class-password[type="password"]', { state: "attached" });
    }
    assert.equal(
      await p.locator("#menu [aria-current]").getAttribute("href"),
      "pages/classes.html",
    );
    await p.evaluate(() => sessionStorage.setItem("access:Freshman", "yes"));
    await go("pages/presentation.html?level=Freshmen");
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
    assert.equal(await p.locator("figcaption").first().textContent(), "Our technology classroom");
    const month = p.locator("#month");
    if (await p.evaluate(() => CSS.supports("appearance", "base-select"))) {
      await month.tap();
      assert(await month.evaluate((node) => node.matches(":open")));
      await p.keyboard.press("End");
      await p.keyboard.press("Enter");
      assert.equal(await month.inputValue(), "04");
    } else await p.selectOption("#month", "04");
    assert.equal(await p.locator(".session").count(), 9);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await go("pages/resources.html");
    await p.fill("#glossary-search", "funcion");
    assert(await p.getByText("Function (función)").isVisible());
    assert(await p.locator("#glossary dt", { hasText: "FODA" }).isHidden());
    await p.fill("#glossary-search", "");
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
