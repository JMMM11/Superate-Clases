// Cinta curva de fotos para About. WebGL2 sin dependencias.
// Avanza sola y sin fin; clic o Enter centra una foto; flechas y Home la eligen.
// Si no hay WebGL2, queda la galería HTML de respaldo.
const FOV = (53.4 * Math.PI) / 180;
const CAM_Z = 41.18;
const NEAR = 0.1;
const FAR = 2000;
const SPEED = 120; // px por segundo del avance automático
const HOLD = 2; // segundos quieta después de elegir una foto
const RADIUS = 20; // esquinas en px CSS
const DEPTH = 0.32; // profundidad de la curva, en fracción de halfW
const BANK = 0.26; // inclinación de las fotos en la curva
const DROP = 0.2; // la cinta baja hacia la derecha, en fracción de halfH
const WAVE = 0.12; // ondulación vertical que completa la S
const SEG_X = 64;
const SEG_Y = 40;

const VERT = `#version 300 es
in vec2 uv;
uniform float cx, w, h, halfW, depthAmp, aspect, f;
out vec2 vUv;
out float vX, vZ;
void main() {
  float x = cx + (uv.x - 0.5) * w;
  float y = (uv.y - 0.5) * h;
  float q = x / halfW * 1.15 - 0.2;
  float g = exp(-q * q);
  float shape = sin(3.14159265 * q) * g;
  float d = (3.14159265 * cos(3.14159265 * q) - 2.0 * q * sin(3.14159265 * q)) * g;
  float a = -${BANK} * d / 3.14159265;
  float s = clamp(x / halfW, -1.0, 1.0);
  // Forma de S: baja hacia la derecha y ondula con la curva de profundidad.
  float yy = y * cos(a) - halfW / aspect * (${DROP} * 0.5 * (s * (1.5 - 0.5 * s * s) + 1.0) + ${WAVE} * shape);
  float z = y * sin(a) - depthAmp * shape;
  z += -0.12 * halfW * s * (1.5 - 0.5 * s * s);
  float ze = z - ${CAM_Z.toFixed(2)};
  vUv = uv;
  vX = x;
  vZ = z;
  gl_Position = vec4(x * f / aspect, yy * f,
    ${((FAR + NEAR) / (NEAR - FAR)).toFixed(6)} * ze + ${((2 * FAR * NEAR) / (NEAR - FAR)).toFixed(6)}, -ze);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
in float vX, vZ;
uniform sampler2D tex;
uniform vec2 sizePx;
uniform float halfW, depthAmp;
out vec4 color;
void main() {
  vec2 p = (vUv - 0.5) * sizePx;
  vec2 b = sizePx * 0.5 - ${RADIUS.toFixed(1)};
  float dist = length(max(abs(p) - b, 0.0)) - ${RADIUS.toFixed(1)};
  float alpha = clamp(0.5 - dist, 0.0, 1.0);
  if (alpha <= 0.0) discard;
  vec3 c = texture(tex, vUv).rgb;
  // Pendiente analítica de la superficie para la luz.
  float q = vX / halfW * 1.15 - 0.2;
  float g = exp(-q * q);
  float d = (3.14159265 * cos(3.14159265 * q) - 2.0 * q * sin(3.14159265 * q)) * g;
  float s = clamp(vX / halfW, -1.0, 1.0);
  float dzdx = -depthAmp * d * 1.15 / halfW - 0.12 * (1.5 - 1.5 * s * s);
  vec3 n = normalize(vec3(-dzdx, 0.0, 1.0));
  vec3 l = normalize(vec3(-0.4, 0.5, 1.0));
  float diff = max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0), 48.0);
  float depth = clamp(-vZ / (depthAmp * 2.4), 0.0, 1.0);
  c = mix(c, vec3(0.059), 0.8 * depth * depth);
  c = c * (0.88 + 0.12 * diff) + 0.35 * spec * 0.25;
  color = vec4(c * alpha, alpha);
}`;

export function mountRibbon(gallery) {
  const figures = [...gallery.querySelectorAll("figure")];
  const items = figures.map((fig) => {
    const img = fig.querySelector("img");
    return {
      src: img.getAttribute("src"),
      alt: img.alt,
      ratio: img.width / img.height,
      caption: fig.querySelector("figcaption")?.textContent || "",
    };
  });
  const host = document.createElement("div");
  host.className = "ribbon";
  host.setAttribute("role", "group");
  host.setAttribute("aria-roledescription", "carousel");
  host.setAttribute("aria-label", "Photos of our learning space");
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
  });
  if (!gl) return () => {};
  host.append(canvas);
  const buttons = items.map((item, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.tabIndex = -1;
    b.setAttribute("aria-label", `Photo ${i + 1} of ${items.length}: ${item.alt}`);
    host.append(b);
    return b;
  });
  gallery.replaceWith(host);

  // Programa y malla compartida.
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.useProgram(program);
  const u = {};
  for (const name of ["cx", "w", "h", "halfW", "depthAmp", "aspect", "f", "tex", "sizePx"])
    u[name] = gl.getUniformLocation(program, name);
  const verts = [];
  for (let j = 0; j <= SEG_Y; j++)
    for (let i = 0; i <= SEG_X; i++) verts.push(i / SEG_X, j / SEG_Y);
  const index = [];
  for (let j = 0; j < SEG_Y; j++)
    for (let i = 0; i < SEG_X; i++) {
      const a = j * (SEG_X + 1) + i;
      index.push(a, a + 1, a + SEG_X + 1, a + 1, a + SEG_X + 2, a + SEG_X + 1);
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const textures = items.map(() => gl.createTexture());
  const images = items.map((item) => {
    const img = new Image();
    img.decoding = "async";
    img.src = item.src;
    return img;
  });
  const f = 1 / Math.tan(FOV / 2);
  const halfH = Math.tan(FOV / 2) * CAM_Z;
  let view = { width: 1, height: 1, aspect: 1, halfW: 1, unit: 1 };
  let cards = [];
  let total = 1;
  let current = 0;
  let target = 0;
  let active = Math.min(1, items.length - 1);
  let hold = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const wrap = (x) => x - total * Math.floor((x + total / 2) / total);
  // Misma deformación que el vertex shader, para alinear los botones.
  function deform(x, y) {
    const q = (x / view.halfW) * 1.15 - 0.2;
    const g = Math.exp(-q * q);
    const shape = Math.sin(Math.PI * q) * g;
    const d = (Math.PI * Math.cos(Math.PI * q) - 2 * q * Math.sin(Math.PI * q)) * g;
    const a = (-BANK * d) / Math.PI;
    const s = Math.max(-1, Math.min(1, x / view.halfW));
    const z =
      y * Math.sin(a) -
      view.halfW * DEPTH * shape -
      0.12 * view.halfW * s * (1.5 - 0.5 * s * s);
    const ze = CAM_Z - z;
    return [
      ((x * f) / view.aspect / ze + 1) * 0.5 * view.width,
      (1 - (((y * Math.cos(a) - halfH * (DROP * 0.5 * (s * (1.5 - 0.5 * s * s) + 1) + WAVE * shape)) * f) / ze + 1) * 0.5) * view.height,
    ];
  }

  function paint(i) {
    const card = cards[i];
    const img = images[i];
    if (!card || !img.naturalWidth) return;
    const scale = Math.min(2, 1100 / card.px);
    const cw = Math.round(card.px * scale);
    const ch = Math.round(card.py * scale);
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d");
    const k = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const iw = img.naturalWidth * k;
    const ih = img.naturalHeight * k;
    ctx.drawImage(img, (cw - iw) / 2, (ch - ih) / 2, iw, ih);
    if (items[i].caption) {
      const grad = ctx.createLinearGradient(0, ch * 0.6, 0, ch);
      grad.addColorStop(0, "#0000");
      grad.addColorStop(1, "#0009");
      ctx.fillStyle = grad;
      ctx.fillRect(0, ch * 0.6, cw, ch * 0.4);
      ctx.fillStyle = "#fff";
      ctx.font = `italic 500 ${Math.round(15 * scale)}px Inter, sans-serif`;
      ctx.fillText(items[i].caption, 18 * scale, ch - 18 * scale);
    }
    gl.bindTexture(gl.TEXTURE_2D, textures[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    card.ready = true;
  }

  function layout() {
    const box = host.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    view.width = box.width;
    view.height = box.height;
    view.aspect = box.width / box.height;
    view.halfW = halfH * view.aspect;
    view.unit = (2 * halfH) / box.height; // mundo por px CSS
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const h = 2 * halfH * 0.52;
    const gap = 20 * view.unit;
    const maxW = box.width < 700 ? 2 * view.halfW * 0.88 : Infinity;
    const old = cards.length ? current : null;
    let x = 0;
    cards = items.map((item) => {
      const w = Math.min(h * item.ratio, maxW);
      const card = { w, h, px: w / view.unit, py: h / view.unit, center: x + w / 2 };
      x += w + gap;
      return card;
    });
    total = x;
    cards.forEach((_, i) => paint(i));
    if (old === null) current = target = cards[active].center;
  }

  function center(i, instant) {
    active = (i + items.length) % items.length;
    target = current + wrap(cards[active].center - current);
    if (instant || reduce.matches) current = target;
    hold = HOLD;
    buttons.forEach((b, k) => (b.tabIndex = k === active ? 0 : -1));
    request();
  }
  buttons.forEach((b, i) => (b.onclick = () => center(i)));
  host.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step === undefined && e.key !== "Home") return;
    e.preventDefault();
    center(e.key === "Home" ? 0 : active + step);
    buttons[active].hidden = false;
    buttons[active].focus();
  });

  let frame = 0;
  let last = 0;
  let visible = true;
  function draw(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    const paused = reduce.matches || host.contains(document.activeElement);
    if (hold > 0) hold -= dt;
    else if (!paused) target += SPEED * view.unit * dt;
    current = reduce.matches ? target : current + (target - current) * (1 - Math.exp(-7 * dt));

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.halfW, view.halfW);
    gl.uniform1f(u.depthAmp, view.halfW * DEPTH);
    gl.uniform1f(u.aspect, view.aspect);
    gl.uniform1f(u.f, f);
    // Primero las del fondo (los extremos de la curva).
    const order = cards
      .map((card, i) => ({ i, x: wrap(card.center - current) }))
      .sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
    let nearest = 0;
    let best = Infinity;
    for (const { i, x } of order) {
      const card = cards[i];
      if (Math.abs(x) < best) (best = Math.abs(x)), (nearest = i);
      const button = buttons[i];
      if (Math.abs(x) - card.w / 2 > view.halfW * 1.4) {
        button.hidden = button !== document.activeElement;
        continue;
      }
      if (card.ready) {
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform1f(u.cx, x);
        gl.uniform1f(u.w, card.w);
        gl.uniform1f(u.h, card.h);
        gl.uniform2f(u.sizePx, card.px, card.py);
        gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
      }
      // Zona de clic según el borde deformado proyectado.
      let l = Infinity, t = Infinity, r = -Infinity, bt = -Infinity;
      for (let k = 0; k <= 8; k++) {
        const ex = x - card.w / 2 + (card.w * k) / 8;
        for (const ey of [-card.h / 2, card.h / 2]) {
          const [px, py] = deform(ex, ey);
          l = Math.min(l, px); r = Math.max(r, px);
          t = Math.min(t, py); bt = Math.max(bt, py);
        }
      }
      l = Math.max(l, 0);
      r = Math.min(r, view.width);
      button.hidden = r - l < 24 && button !== document.activeElement;
      button.style.cssText = `left:${l}px;top:${t}px;width:${Math.max(r - l, 0)}px;height:${bt - t}px`;
    }
    if (!host.contains(document.activeElement) && nearest !== active) {
      active = nearest;
      buttons.forEach((b, k) => (b.tabIndex = k === active ? 0 : -1));
    }
    if (visible && !document.hidden && !reduce.matches) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    layout();
    request();
  });
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0; // sin saltos al volver
    if (visible) request();
  });
  const onVisibility = () => {
    last = 0;
    if (!document.hidden) request();
  };
  const onMotion = () => request();
  document.addEventListener("visibilitychange", onVisibility);
  reduce.addEventListener("change", onMotion);
  host.addEventListener("focusin", request);

  Promise.all([
    document.fonts?.ready,
    ...images.map((img) => img.decode().catch(() => {})),
  ]).then(() => {
    if (!host.isConnected) return;
    resize.observe(host);
    seen.observe(host);
  });

  return function unmount() {
    cancelAnimationFrame(frame);
    resize.disconnect();
    seen.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    reduce.removeEventListener("change", onMotion);
    textures.forEach((t) => gl.deleteTexture(t));
    gl.deleteBuffer(vbo);
    gl.deleteBuffer(ibo);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
