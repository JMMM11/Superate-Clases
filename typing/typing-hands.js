/* Guía de manos dibujada en SVG: cada dedo se mide contra las teclas reales del DOM
   y se anima desde la fila guía hasta su tecla. Modos: "over" (sobre el teclado),
   "below" (manos compactas debajo) y "off". */
(() => {
  "use strict";
  const states = new WeakMap();
  // Un tono por dedo; los índices izquierdo y derecho son distintos a propósito.
  const colors = ["#2F3273", "#03588C", "#04B2D9", "#97BF04", "#F2B705", "#E8833A", "#04B2D9", "#03588C", "#2F3273"];
  const n = value => Math.round(value * 10) / 10;
  const pt = p => `${n(p.x)} ${n(p.y)}`;
  const still = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function measure(board) {
    const area = board.querySelector(".tl-keyboard-keys");
    const rect = area.getBoundingClientRect();
    const rows = area.querySelectorAll(".tl-key-row");
    if (!rect.width || !rows.length) return null;
    // La altura sale de las filas: el SVG compacto vive dentro del área y no debe contarse.
    const height = rows[rows.length - 1].getBoundingClientRect().bottom - rect.top;
    const keys = new Map();
    for (const key of area.querySelectorAll("kbd[data-key]")) {
      const box = key.getBoundingClientRect();
      // El Enter latino ocupa dos tramos: queda el tramo inferior.
      keys.set(key.dataset.key, { x: box.x - rect.x + box.width / 2, y: box.y - rect.y + box.height / 2, width: box.width });
    }
    const unit = keys.get("f").width;
    return { width: rect.width, height, keys, unit, extra: unit * 1.05 };
  }

  // Posición final de las 10 puntas (9 índices: el 4 es el pulgar izquierdo, el 9 el derecho).
  function targets(model, combo, active, shiftIndex, compact) {
    const { keys, unit: u } = model;
    const home = ["a", "s", "d", "f", null, "j", "k", "l", keys.has(";") ? ";" : "ñ"];
    const space = keys.get(" ");
    const result = [];
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const rest = keys.get(home[i]);
      const goal = active === i ? keys.get(combo.key) : shiftIndex === i ? keys.get(i < 4 ? "ShiftLeft" : "ShiftRight") : null;
      // La punta toca la parte baja de la tecla para no tapar la letra.
      const spot = compact ? rest : goal || rest;
      result[i] = { x: spot.x, y: spot.y + u * .36 - (compact && goal ? u * .4 : 0), on: !!goal };
    }
    const thumbRest = side => ({ x: keys.get(side < 0 ? "f" : "j").x - side * u * 1.05, y: space.y + u * .12 });
    result[4] = thumbRest(-1);
    result[9] = thumbRest(1);
    if (active === 4) {
      const left = compact ? result[4] : { x: space.x - u * .6, y: space.y + u * .1 };
      result[4] = { ...left, y: left.y - (compact ? u * .4 : 0), on: true };
    }
    return result;
  }

  // Dedo cónico: base ancha en el nudillo, punta redondeada.
  function finger(a, b, w0, w1) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux, k = w1 * .62;
    const p = (q, w, s) => ({ x: q.x + nx * w / 2 * s, y: q.y + ny * w / 2 * s });
    const p1 = p(a, w0, 1), p2 = p(b, w1, 1), p3 = p(b, w1, -1), p4 = p(a, w0, -1);
    return `M${pt(p1)} L${pt(p2)} C${pt({ x: p2.x + ux * k, y: p2.y + uy * k })} ${pt({ x: p3.x + ux * k, y: p3.y + uy * k })} ${pt(p3)} L${pt(p4)} Z`;
  }

  function hand(model, tips, right) {
    const { keys, unit: u, height, extra } = model;
    const s = right ? -1 : 1; // hacia el pulgar
    const ids = right ? [8, 7, 6, 5] : [0, 1, 2, 3];
    const home = (right ? [keys.has(";") ? ";" : "ñ", "l", "k", "j"] : ["a", "s", "d", "f"]).map(k => keys.get(k));
    const homeY = home[3].y;
    const rowGap = (keys.get("z")?.y ?? homeY + u) - homeY;
    const widths = [u * .46, u * .52, u * .56, u * .56];
    const knuckles = home.map((key, i) => ({ x: key.x + s * [.32, .14, 0, -.06][i] * u, y: homeY + rowGap * 1.45 + [u * .24, u * .07, 0, u * .04][i] }));
    const wristY = height + extra - 4;
    const outer = knuckles[0].x - s * widths[0] * .62, inner = knuckles[3].x + s * (widths[3] * .5 + u * .16);
    const top = Math.min(...knuckles.map(k => k.y)) - u * .28;
    // Palma: se estrecha hacia la muñeca, con el borde inferior redondo y el monte del pulgar.
    const wOut = outer + s * u * .5, wIn = inner - s * u * .3;
    const palm = `M${pt({ x: outer, y: knuckles[0].y })} C${pt({ x: outer - s * u * .06, y: knuckles[0].y + u * .55 })} ${pt({ x: wOut - s * u * .2, y: wristY - u * .35 })} ${pt({ x: wOut, y: wristY - u * .08 })} Q${pt({ x: (wOut + wIn) / 2, y: wristY + u * .1 })} ${pt({ x: wIn, y: wristY - u * .08 })} C${pt({ x: inner + s * u * .32, y: wristY - u * .45 })} ${pt({ x: inner + s * u * .3, y: knuckles[3].y + u * .55 })} ${pt({ x: inner, y: knuckles[3].y + u * .06 })} Q${pt({ x: (outer + inner) / 2, y: top })} ${pt({ x: outer, y: knuckles[0].y })} Z`;
    const thumbId = right ? 9 : 4;
    const thumbBase = { x: knuckles[3].x + s * u * .5, y: knuckles[3].y + u * .78 };
    const parts = ids.map((id, i) => ({ id, d: finger(knuckles[i], tips[id], widths[i] * 1.1, widths[i] * .84), tip: tips[id] }));
    parts.push({ id: thumbId, d: finger(thumbBase, tips[thumbId], u * .6, u * .46), tip: tips[thumbId] });
    const shape = parts.map(p => `<path d="${p.d}"/>`).join("");
    const lit = parts.filter(p => p.tip.on).map(p => `<path class="tl-hand-active" d="${p.d}" style="--finger-color:${colors[p.id === 9 ? 4 : p.id]}"/><circle class="tl-hand-dot" cx="${n(p.tip.x)}" cy="${n(p.tip.y)}" r="${n(u * .1)}" fill="${colors[p.id === 9 ? 4 : p.id]}"/>`).join("");
    return `<g class="tl-hand-shape"><g class="tl-hand-edge"><path d="${palm}"/>${shape}</g><g class="tl-hand-skin"><path d="${palm}"/>${shape}</g></g>${lit}`;
  }

  function tick(state, time) {
    const dt = Math.min(.05, (time - (state.last || time)) / 1000);
    state.last = time;
    const ease = 1 - Math.exp(-dt * 16);
    const press = Math.max(0, 1 - (performance.now() - state.pressAt) / 160);
    let moving = press > 0;
    state.current = state.goal.map((goal, i) => {
      const from = state.current[i];
      const x = from.x + (goal.x - from.x) * ease, y = from.y + (goal.y - from.y) * ease;
      if (Math.abs(goal.x - x) + Math.abs(goal.y - y) > .3) moving = true;
      return { x, y, on: goal.on };
    });
    // Pulsación: la punta que acaba de escribir baja un poco y vuelve.
    const dip = Math.sin(press * Math.PI) * state.model.unit * .12;
    overlay(state, state.current.map((c, i) => state.pressed.has(i) ? { ...c, y: c.y + dip } : c));
    state.frame = moving ? requestAnimationFrame(t => tick(state, t)) : 0;
    if (!moving) state.last = 0;
  }
  function overlay(state, tips) {
    state.overlay.innerHTML = hand(state.model, tips, false) + hand(state.model, tips, true);
  }

  function render(board, combo, info, mode) {
    if (mode === true) mode = "over";
    const compact = mode === "below";
    board.classList.toggle("has-hand-guide", mode === "over");
    board.classList.toggle("has-hand-compact", compact);
    let state = states.get(board);
    if (!mode || mode === "off") {
      if (state) cancelAnimationFrame(state.frame);
      board.querySelector(".tl-hands-overlay")?.remove();
      states.delete(board);
      return;
    }
    const model = measure(board);
    if (!model) return;
    if (!state || !state.overlay.isConnected || state.compact !== compact || state.model.width !== model.width) {
      if (state) cancelAnimationFrame(state.frame);
      board.querySelector(".tl-hands-overlay")?.remove();
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.classList.add("tl-hands-overlay");
      svg.classList.toggle("is-compact", compact);
      svg.setAttribute("aria-hidden", "true");
      board.querySelector(".tl-keyboard-keys").append(svg);
      state = { overlay: svg, compact, frame: 0, last: 0, pressAt: 0, pressed: new Set() };
      states.set(board, state);
    }
    state.model = model;
    board.style.setProperty("--tl-hands-extra", `${model.extra}px`);
    const homeY = model.keys.get("f").y;
    state.overlay.setAttribute("viewBox", compact
      ? `0 ${n(homeY - model.unit * .5)} ${n(model.width)} ${n(model.height + model.extra - homeY + model.unit * .5)}`
      : `0 0 ${n(model.width)} ${n(model.height + model.extra)}`);
    const active = combo.key ? info.index : -1;
    const shiftIndex = combo.shift ? (info.index <= 3 ? 8 : 0) : -1;
    state.goal = targets(model, combo, active, shiftIndex, compact);
    if (!state.current || still()) {
      state.current = state.goal.map(g => ({ ...g }));
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      overlay(state, state.current);
      return;
    }
    if (!state.frame) state.frame = requestAnimationFrame(t => tick(state, t));
  }

  // Llamar justo después de un acierto, antes de pasar a la siguiente tecla.
  function press(board) {
    const state = board && states.get(board);
    if (!state || still() || !state.goal) return;
    state.pressed = new Set(state.goal.map((g, i) => g.on ? i : -1).filter(i => i >= 0));
    state.pressAt = performance.now();
    if (!state.frame) state.frame = requestAnimationFrame(t => tick(state, t));
  }

  window.TypingHands = { render, press };
})();
