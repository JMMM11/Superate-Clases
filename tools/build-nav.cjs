// Compilación local. Las dos entradas comparten una sola copia de React.
const { buildSync } = require("esbuild");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const hash = (bytes) =>
  createHash("sha256").update(bytes).digest("hex").slice(0, 12);
const { outputFiles } = buildSync({
  entryPoints: {
    "nav-water": "components/navigation.tsx",
    "footer-silk": "components/footer.tsx",
  },
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2020",
  splitting: true,
  chunkNames: "campus-react",
  outdir: "assets",
  write: false,
  legalComments: "eof",
  define: {
    "process.env.NODE_ENV": '"production"',
    NAV_UTILITIES: JSON.stringify(
      fs.readFileSync("assets/nav-utilities.css", "utf8"),
    ),
  },
  banner: {
    js: "/* Supérate Classes · Nimbus UI Waterline by guglielmogiannattasio.it · Prism Silk Footer */",
  },
});
const vendor = outputFiles.find(
  (f) => path.basename(f.path) === "campus-react.js",
);
const version = hash(vendor.contents);
fs.writeFileSync(vendor.path, vendor.contents);
for (const [name, source] of [
  ["nav-water", "navigation.js"],
  ["footer-silk", "app.js"],
]) {
  const bundle = outputFiles.find(
    (f) => path.basename(f.path) === name + ".js",
  );
  const code = bundle.text.replaceAll(
    "./campus-react.js",
    "./campus-react.js?v=" + version,
  );
  fs.writeFileSync(bundle.path, code);
  const original = fs.readFileSync(source, "utf8");
  const pattern = new RegExp(name + "\\.js\\?v=[\\da-f]+");
  if (!pattern.test(original))
    throw new Error("Falta la importación en " + source);
  const next = original.replace(pattern, name + ".js?v=" + hash(code));
  if (next !== original) fs.writeFileSync(source, next);
}
