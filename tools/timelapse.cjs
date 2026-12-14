// Render local de un ciclo solar acelerado. Requiere FFmpeg en PATH.
const { spawn, execFileSync } = require("node:child_process");
const { once } = require("node:events");
const photo = "fuentes/¡Supérate! Foundation Building Facade.png";
// H.264 4:2:0 necesita dimensiones pares. Se omite solo la última fila.
const w = 1620,
  h = 970,
  fps = 24,
  frames = fps * 16;
const source = execFileSync(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-i",
    photo,
    "-vf",
    `crop=${w}:${h}:0:0`,
    "-pix_fmt",
    "rgb24",
    "-f",
    "rawvideo",
    "-",
  ],
  { maxBuffer: w * h * 4 },
);
const output = new Uint8ClampedArray(source.length);
const clamp = (x) => Math.max(0, Math.min(x, 1));
const smooth = (x) => x * x * (3 - 2 * x);
const mix = (a, b, x) => a + (b - a) * x;
// El ruido periódico mantiene la misma velocidad al cerrar el bucle.
let seed = 8261;
const random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const period = 960;
const clouds = new Float32Array(period * h);
const sky = new Float32Array(w * h);
for (let octave = 0; octave < 7; octave++) {
  const cols = 5 << octave;
  const unit = period / cols;
  const noise = Float32Array.from(
    { length: cols * (Math.ceil((h * 1.9) / unit) + 2) },
    random,
  );
  for (let y = 0; y < h; y++) {
    const v = (y * 1.9) / unit,
      j = Math.floor(v) * cols,
      dy = smooth(v % 1);
    for (let x = 0; x < period; x++) {
      const u = x / unit,
        i = Math.floor(u),
        next = (i + 1) % cols,
        dx = smooth(u % 1);
      clouds[y * period + x] +=
        Math.pow(0.54, octave) *
        mix(
          mix(noise[j + i], noise[j + next], dx),
          mix(noise[j + cols + i], noise[j + cols + next], dx),
          dy,
        );
    }
  }
}
for (let i = 0; i < sky.length; i++) {
  const x = i % w,
    y = Math.floor(i / w);
  const [r, g, b] = [source[i * 3], source[i * 3 + 1], source[i * 3 + 2]];
  const roof = 436 + Math.abs(x - 804) * (x < 804 ? 0.27 : 0.21);
  if (y < roof)
    sky[i] = smooth(clamp((b - r - 7) / 42)) * smooth(clamp((b - 80) / 95));
}
function frame(t) {
  const angle = 2 * Math.PI * (t - 0.23);
  const noon = 0.5 + 0.5 * Math.cos(angle);
  const gold = Math.pow(Math.sin(angle), 2);
  const sunX = w * (0.54 + 0.39 * Math.sin(angle));
  const sunY = 470 - 476 * noon;
  const light = 0.24 + 0.72 * noon;
  const shift = period * (1 - t);
  const offset = Math.floor(shift),
    frac = shift - offset;
  for (let y = 0; y < h; y++) {
    const row = y * period;
    const sy = (y - sunY) ** 2;
    for (let x = 0; x < w; x++) {
      const p = y * w + x,
        k = p * 3;
      const u = (x + offset) % period;
      const density = mix(
        clouds[row + u],
        clouds[row + ((u + 1) % period)],
        frac,
      );
      const vapor = smooth(clamp((density - 0.93) * 2.75));
      const shade = 1 - 0.23 * vapor;
      const d = (x - sunX) ** 2 + sy;
      const halo =
        (1 / (1 + d / 26000) + 1.6 / (1 + d / 920)) * noon * (0.28 + gold);
      const mask = sky[p];
      const exposure = shade * light;
      let red = source[k] * (exposure + 0.18 * gold);
      let green = source[k + 1] * (exposure + 0.022 * gold);
      let blue =
        source[k + 2] * (0.31 + 0.62 * noon - 0.08 * gold) * shade +
        16 * (1 - noon);
      if (mask > 0) {
        const cloud = vapor * 0.83;
        red = mix(
          red,
          mix(source[k] * 0.82, 249, cloud) * (0.19 + 0.81 * noon) + gold * 98,
          mask,
        );
        green = mix(
          green,
          mix(source[k + 1], 249, cloud) * (0.25 + 0.75 * noon) + gold * 12,
          mask,
        );
        blue = mix(
          blue,
          mix(source[k + 2], 254, cloud) * (0.43 + 0.57 * noon) - gold * 29,
          mask,
        );
      }
      output[k] = red + 145 * halo;
      output[k + 1] = green + 110 * halo;
      output[k + 2] = blue + 61 * halo;
    }
  }
}
async function render() {
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-i", photo,
    "-c:v", "libwebp", "-quality", "93", "-compression_level", "6",
    "assets/building.webp",
  ]);
  const encoder = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "-s",
      w + "x" + h,
      "-r",
      String(fps),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-crf",
      "18",
      "-threads",
      "4",
      "-preset",
      "fast",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "assets/superate-timelapse.mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const finished = once(encoder, "close");
  for (let i = 0; i < frames; i++) {
    frame(i / frames);
    if (!encoder.stdin.write(Buffer.from(output)))
      await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  const [status] = await finished;
  if (status !== 0) throw Error("FFmpeg " + status);
}
render();
