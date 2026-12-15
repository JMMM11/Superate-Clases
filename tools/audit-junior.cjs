const fs = require("fs"),
  path = require("path");
const { chromium } = require("playwright-core");
const selected = process.argv[3];
if (selected && !/^\d{2}\.html$/.test(selected))
  throw Error("Use a file such as 10.html");
const phase = process.argv[2] || "review",
  out = path.resolve(".checks/junior-audit/" + phase);
fs.mkdirSync(out, { recursive: true });
const server = require("../server.cjs").listen(0, "127.0.0.1");
function inspect() {
  const s = document.querySelector(".slide.active"),
    r = s.getBoundingClientRect(),
    scale = r.width / 1920;
  const box = (e) => {
    const x = e.getBoundingClientRect();
    return {
      x: (x.left - r.left) / scale,
      y: (x.top - r.top) / scale,
      w: x.width / scale,
      h: x.height / scale,
    };
  };
  const desc = (e) =>
    e.tagName.toLowerCase() +
    (e.id ? "#" + e.id : "") +
    (typeof e.className === "string"
      ? "." + e.className.trim().replace(/\s+/g, ".")
      : "");
  const visible = (e) => {
    const c = getComputedStyle(e);
    return (
      c.display !== "none" &&
      c.visibility !== "hidden" &&
      Number(c.opacity) !== 0
    );
  };
  const texts = [],
    walk = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    if (
      !n.textContent.trim() ||
      n.parentElement.closest("svg,script,style") ||
      !visible(n.parentElement)
    )
      continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const rr of range.getClientRects()) {
      if (rr.width < 1 || rr.height < 1) continue;
      texts.push({
        text: n.textContent.trim().slice(0, 100),
        el: desc(n.parentElement),
        x: (rr.left - r.left) / scale,
        y: (rr.top - r.top) / scale,
        w: rr.width / scale,
        h: rr.height / scale,
      });
    }
  }
  const intersect = (a, b) =>
    Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 3 &&
    Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 5;
  const overlap = [];
  for (let i = 0; i < texts.length; i++)
    for (let j = i + 1; j < texts.length; j++)
      if (intersect(texts[i], texts[j])) overlap.push([texts[i], texts[j]]);
  const fixtures = [...s.querySelectorAll(".time,.brand,.stamp")]
    .filter(visible)
    .map((e) => ({ el: desc(e), ...box(e) }));
  const fixtureOverlap = [];
  for (const t of texts)
    for (const f of fixtures)
      if (
        !t.el.includes(".time") &&
        !t.el.includes(".stamp") &&
        intersect(t, f)
      )
        fixtureOverlap.push({ text: t, fixture: f });
  const outsideElements = [...s.querySelectorAll("*")]
    .filter(
      (e) =>
        !e.closest("svg") &&
        visible(e) &&
        !e.closest(".marquee,.dv-spark,.spin,.float"),
    )
    .map((e) => ({ el: desc(e), ...box(e) }))
    .filter(
      (x) =>
        x.w > 1 &&
        x.h > 1 &&
        (x.x < -2 || x.y < -2 || x.x + x.w > 1922 || x.y + x.h > 1082),
    );
  const outside = texts.filter(
    (t) => t.x < -2 || t.y < -2 || t.x + t.w > 1922 || t.y + t.h > 1082,
  );
  const overflow = [s, ...s.querySelectorAll("*")]
    .filter(
      (e) =>
        !e.closest("svg") &&
        visible(e) &&
        e.clientWidth > 0 &&
        e.clientHeight > 0 &&
        (e.scrollWidth > e.clientWidth + 2 ||
          e.scrollHeight > e.clientHeight + 2),
    )
    .map((e) => ({
      el: desc(e),
      sw: e.scrollWidth,
      cw: e.clientWidth,
      sh: e.scrollHeight,
      ch: e.clientHeight,
      ...box(e),
      text: e.innerText?.slice(0, 100),
    }));
  return {
    slide: s.id,
    title: s.querySelector("h1,h2")?.innerText,
    overlap,
    fixtureOverlap,
    outside,
    outsideElements,
    overflow,
  };
}
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  const results = [];
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    // Advance timed demonstrations quickly, preserving their completed content.
    await p.addInitScript(() => {
      const timeout = window.setTimeout,
        interval = window.setInterval;
      window.setTimeout = (f, ms, ...a) => timeout(f, ms / 100, ...a);
      window.setInterval = (f, ms, ...a) =>
        interval(f, Math.max(1, ms / 100), ...a);
    });
    for (const file of fs
      .readdirSync("presentations/2027/Junior")
      .filter((f) => f.endsWith(".html") && (!selected || f === selected))) {
      errors = [];
      await p.goto(
        "http://127.0.0.1:" +
          server.address().port +
          "/presentations/2027/Junior/" +
          file,
        { waitUntil: "load" },
      );
      await p.evaluate(() => document.fonts.ready);
      const count = await p.locator(".slide:not([data-hidden])").count();
      for (let i = 0; i < count; i++) {
        await p.waitForTimeout(260);
        await p.waitForFunction(
          () =>
            [...document.querySelectorAll(".slide.active [data-type]")].every(
              (e) => e.textContent === e.dataset.type,
            ),
          {},
          { timeout: 12000 },
        );
        await p.evaluate(() => {
          for (const a of document.getAnimations())
            if (a.effect?.getTiming().iterations !== Infinity)
              try {
                a.finish();
              } catch {}
        });
        const result = await p.evaluate(inspect);
        const name =
          file.slice(0, -5) +
          "-" +
          String(i + 1).padStart(2, "0") +
          "-" +
          width;
        await p.screenshot({
          path: path.join(out, name + ".jpg"),
          type: "jpeg",
          quality: 72,
          animations: "disabled",
        });
        results.push({
          file,
          index: i + 1,
          width,
          ...result,
          errors: [...errors],
          screenshot: name + ".jpg",
        });
        await p.keyboard.press("ArrowRight");
      }
      console.log(phase, width, file, count);
      fs.writeFileSync(
        path.join(out, "results.json"),
        JSON.stringify(results, null, 2),
      );
    }
    await p.close();
  }
  // Contact sheets preserve order and show every captured slide at both sizes.
  const p = await b.newPage({ viewport: { width: 1920, height: 1152 } });
  for (const width of [1920, 1280])
    for (const file of fs
      .readdirSync("presentations/2027/Junior")
      .filter((f) => f.endsWith(".html") && (!selected || f === selected))) {
      const rows = results.filter((x) => x.file === file && x.width === width);
      for (let i = 0; i < rows.length; i += 16) {
        await p.setContent(
          "<style>*{box-sizing:border-box}body{margin:0;background:#eee;display:grid;grid-template-columns:repeat(4,480px)}figure{margin:0;height:288px}img{display:block;width:480px;height:270px}figcaption{font:14px Arial;height:18px}</style>" +
            rows
              .slice(i, i + 16)
              .map(
                (x) =>
                  '<figure><img src="data:image/jpeg;base64,' +
                  fs
                    .readFileSync(path.join(out, x.screenshot))
                    .toString("base64") +
                  '"><figcaption>' +
                  file +
                  " #" +
                  x.index +
                  " " +
                  x.slide +
                  " " +
                  width +
                  "</figcaption></figure>",
              )
              .join(""),
        );
        await p.screenshot({
          path: path.join(
            out,
            "sheet-" + file.slice(0, -5) + "-" + width + "-" + i / 16 + ".jpg",
          ),
          quality: 85,
        });
      }
    }
  await b.close();
  server.close();
  console.log("DONE", results.length);
})().catch((e) => {
  console.error(e);
  server.close();
  process.exit(1);
});
