// Captura solo la portada de los HTML ya preparados para estudiantes.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const server = require("../server.cjs");
const items = vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "../data/presentations.js"), "utf8") +
    ";sessions2027",
);
async function capture() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const root = "http://127.0.0.1:" + server.address().port + "/";
    const page = await browser.newPage({
      viewport: { width: 480, height: 270 },
      reducedMotion: "reduce",
    });
    await page.route("**/*", (r) =>
      r.request().url().startsWith(root) ? r.continue() : r.abort(),
    );
    const cdp = await page.context().newCDPSession(page);
    for (const item of items) {
      const response = await page.goto(root + item.file);
      if (!response.ok()) throw Error(item.file);
      await page.addStyleTag({
        content:
          "*,*::after,*::before{animation:none!important;transition:none!important}#hint{display:none!important}",
      });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForSelector("section.slide.active", { timeout: 3000 });
      const result = await cdp.send("Page.captureScreenshot", {
        format: "webp",
        quality: 83,
      });
      fs.writeFileSync(
        path.join(
          __dirname,
          "../assets/cover-" + item.level + "-" + item.id + ".webp",
        ),
        Buffer.from(result.data, "base64"),
      );
    }
    console.log(items.length, "portadas");
  } finally {
    await browser.close();
    server.close();
  }
}
capture().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
