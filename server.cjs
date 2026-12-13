// Servidor de vista previa para el equipo local. Ejecuta node server.cjs.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  svg: "image/svg+xml",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  ttf: "font/ttf",
};
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const type = types[path.extname(name).slice(1)];
  const file = path.join(__dirname, name);
  if (
    !type ||
    (!/^presentations\/2027\/(?:Junior|Freshman)\/\d{2}\.html$/.test(name) &&
      !/^(?:assets\/|data\/)?[\w-]+\.\w+$/.test(name)) ||
    !fs.existsSync(file)
  ) {
    const missing = fs.readFileSync(path.join(__dirname, "404.html"));
    res.writeHead(404, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": missing.length,
      "Cache-Control": "no-store",
    });
    res.end(req.method === "HEAD" ? undefined : missing);
    return;
  }
  const size = fs.statSync(file).size;
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) {
    res.writeHead(416, { "Content-Range": "bytes */" + size });
    res.end();
    return;
  }
  if (range)
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
  res.writeHead(range ? 206 : 200, {
    "Content-Type": type,
    "Content-Length": end - start + 1,
    "Accept-Ranges": "bytes",
  });
  if (req.method === "HEAD") return res.end();
  const stream = fs.createReadStream(file, { start, end });
  res.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy());
  stream.pipe(res);
});

module.exports = server;
if (require.main === module) {
  const port = Number(process.env.PORT || 5500);
  server.on("error", (error) => {
    if (error.code !== "EADDRINUSE" || process.env.PORT) throw error;
    console.warn("Puerto 5500 ocupado. Se usará otro puerto para esta sesión.");
    server.listen(0, "127.0.0.1");
  });
  server.on("listening", () =>
    console.log("Supérate Classes · http://127.0.0.1:" + server.address().port),
  );
  server.listen(port, "127.0.0.1");
}
