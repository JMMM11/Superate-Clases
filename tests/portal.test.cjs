const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const server = require("../server.cjs");
test("Typing curriculum is public without exposing configuration JSON", async () => {
  const response = await fetch(base + "data/typing-curriculum.json");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /application\/json/);
  assert.equal((await response.json()).lessons.length, 94);
  for (const file of ["package.json", "tsconfig.json", "components.json"]) {
    assert.equal((await fetch(base + file)).status, 404);
  }
});
test("404 paths retain the GitHub Pages project directory", () => {
  const html = fs.readFileSync(path.join(__dirname, "../404.html"), "utf8");
  const inline = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const [address, expected] of [
    ["http://127.0.0.1/curso/no-existe", "/"],
    ["https://jmmm11.github.io/Superate-Clases/curso/no-existe", "/Superate-Clases/"],
    ["https://jmmm11.github.io/Superate-Clases/404.html", "/Superate-Clases/"],
  ]) {
    const location = new URL(address);
    const baseElement = { href: html.match(/<base[^>]+href="([^"]+)"/)[1] };
    vm.runInNewContext(inline, {
      location,
      document: { getElementById: () => baseElement },
    });
    const root = new URL(baseElement.href, location);
    assert.equal(root.pathname, expected);
    for (const file of ["styles.css", "js/app.js", "assets/photo-babbage-door.webp", "pages/home.html"]) {
      assert.equal(new URL(file, root).pathname, expected + file);
    }
  }
});
let base;
before(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/";
});
after(() => server.close());
test("Páginas y archivos locales", async () => {
  const pages =
    "index home classes classroom resources about exit-ticket presentation admin typing/index typing/games typing/stats typing/history typing/path typing/settings".split(
      " ",
    );
  const paths = new Set([
    "assets/building.webp",
    "assets/mark.svg",
    "js/loading.js",
    "js/states.js",
    "states.css",
    "js/interactions.js",
    "assets/students.webp",
    "assets/Inter.ttf",
    "assets/books.svg",
    "assets/editor.svg",
    "assets/slides.svg",
    "assets/network.svg",
    "assets/terminal.svg",
  ]);
  for (const name of pages) {
    const typing = name.startsWith("typing/");
    const result = await fetch(base + (name === "index" || typing ? "" : "pages/") + name + ".html");
    assert.equal(result.status, 200, name);
    const html = await result.text();
    assert.equal(html.includes('<base href="../"'), name !== "index", name);
    assert.ok(html.includes('data-page="' + (typing ? "typing" : name) + '"'), name);
    assert.ok(html.includes('src="js/loading.js"'));
    assert.ok(html.includes('src="js/states.js"'));
    if (name === "home") {
      assert.match(html, /poster="assets\/building.webp"/);
      assert.doesNotMatch(html, /film-control/);
    }
    if (name !== "index" && name !== "home" && !typing)
      assert.match(html, /class="skeleton"/);
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g))
      if (!url.startsWith("https:") && url !== "../") paths.add(url);
  }
  for (const file of paths) {
    const result = await fetch(base + file, { method: "HEAD" });
    assert.equal(result.status, 200, file);
    assert.ok(Number(result.headers.get("content-length")) > 0, file);
  }
});
test("El timelapse admite reproducción por segmentos", async () => {
  const video = await fetch(base + "assets/superate-timelapse.mp4", {
    headers: { Range: "bytes=0-31" },
  });
  assert.equal(video.status, 206);
  assert.equal(video.headers.get("content-type"), "video/mp4");
  assert.equal(
    Buffer.from(await video.arrayBuffer()).toString("ascii", 4, 8),
    "ftyp",
  );
});
test("Datos de las aulas y la biblioteca", () => {
  const data = ["news", "classes", "resources", "slides"]
    .map((name) =>
      fs.readFileSync(path.join(__dirname, "../data", name + ".js"), "utf8"),
    )
    .join("\n");
  const { passwords, materials, announcements, resources, topics, decks } =
    vm.runInNewContext(
      data + "\n;({passwords,materials,announcements,resources,topics,decks})",
    );
  assert.ok(
    passwords.Junior &&
      passwords.Freshman &&
      passwords.Junior !== passwords.Freshman,
  );
  function bilingual(pair) {
    assert.equal(pair.length, 2);
    assert.ok(pair.every((v) => v.trim()));
  }
  for (const level of Object.keys(passwords)) bilingual(announcements[level]);
  assert.equal(new Set(materials.map((m) => m.id)).size, materials.length);
  for (const m of materials) {
    bilingual(m.title);
    bilingual(m.text);
    if (m.url && !m.url.startsWith("https://"))
      assert.ok(
        fs.existsSync(path.join(__dirname, "..", m.url.split(/[?#]/)[0])),
        m.url,
      );
  }
  for (const [, url, topic, , en, es] of resources) {
    assert.equal(new URL(url).protocol, "https:");
    bilingual(topics[topic]);
    bilingual([en, es]);
  }
  for (const deck of Object.values(decks)) {
    bilingual(deck.title);
    bilingual(deck.subtitle);
    assert.ok(deck.slides.length);
  }
});

test("Las rutas inexistentes devuelven la página 404 del portal", async () => {
  for (const method of ["GET", "HEAD"]) {
    const response = await fetch(base + "curso/no-existe?demo=1", { method });
    assert.equal(response.status, 404);
    assert.match(response.headers.get("content-type"), /^text\/html/);
    const body = await response.text();
    if (method === "HEAD") assert.equal(body, "");
    else {
      assert.match(body, /data-page="404"/);
      assert.match(body, /<base id="site-base" href="\/Superate-Clases\/"/);
    }
  }
});
test("Presentaciones de estudiantes 2027 por nivel sin materiales docentes", async () => {
  const list = vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, "../data/presentations.js"), "utf8") +
      ";sessions2027",
  );
  assert.equal(list.length, 35);
  assert.equal(new Set(list.map((item) => item.file)).size, 35);
  for (const [level, total] of [
    ["Junior", 18],
    ["Freshman", 17],
  ]) {
    const rows = list.filter((item) => item.level === level);
    assert.equal(rows.length, total);
    for (const item of rows) {
      assert.equal(item.file, `presentations/2027/${level}/${item.id}.html`);
      assert.match(item.date, /^2027-0[34]-[0-3][0-9]$/);
      assert.ok(item.title.trim());
      const cover = await fetch(
        base + "assets/cover-" + level + "-" + item.id + ".webp",
        { method: "HEAD" },
      );
      assert.equal(cover.status, 200);
      assert.equal(cover.headers.get("content-type"), "image/webp");
      const response = await fetch(base + item.file);
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.match(html, /<title>[^<]+<\/title>/i);
      assert.doesNotMatch(
        html,
        /solo para el docente|id="materiales"|\.docx|planning|(?:<img[^>]+src="|url\()Imagenes\//i,
      );
    }
  }
  for (const file of [
    "2027.zip",
    "presentations/2027/Junior/planning.html",
    "presentations/2027/Freshman/index.html",
  ])
    assert.equal((await fetch(base + file)).status, 404);
});

test("Cabecera compartida y efectos con carga diferida", async () => {
  // pages/typing.html solo redirige a typing/; las secciones de Typing Lab viven en typing/.
  const files = ["index.html", "404.html"]
    .concat(
      fs.readdirSync(path.join(__dirname, "../pages")).map((f) => "pages/" + f),
      fs.readdirSync(path.join(__dirname, "../typing")).filter((f) => f.endsWith(".html")).map((f) => "typing/" + f),
    )
    .filter((f) => f !== "pages/typing.html");
  assert.equal(files.length, 16);
  for (const file of files) {
    const html = await (await fetch(base + file)).text();
    assert.equal(
      (html.match(/<script defer src="js\/navigation.js"/g) || []).length,
      file === "index.html" ? 0 : 1,
      file,
    );
    assert.doesNotMatch(
      html,
      /<nav\b|<script[^>]*src="assets\/(nav-water|campus-react|footer-silk)/,
    );
  }
  const nav = await fetch(base + "js/navigation.js");
  const js = await nav.text();
  assert.equal((js.match(/<nav id="menu"/g) || []).length, 1);
  const cached = await fetch(base + "js/navigation.js", {
    headers: { "If-None-Match": nav.headers.get("etag") },
  });
  assert.equal(cached.status, 304);
  for (const entry of ["js/navigation.js", "js/app.js"]) {
    const code = await (await fetch(base + entry)).text();
    const asset = code.match(/assets\/[\w-]+\.js\?v=[\da-f]+/)[0];
    const response = await fetch(base + asset, {
      headers: { "Accept-Encoding": "gzip" },
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("cache-control"), /immutable/);
    assert.equal(response.headers.get("content-encoding"), "gzip");
    const shared = (await response.text()).match(
      /campus-react\.js\?v=[0-9a-f]+/,
    )[0];
    assert.equal(
      (await fetch(base + "assets/" + shared, { method: "HEAD" })).status,
      200,
    );
  }
});
