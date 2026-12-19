/* Tutor web del campus. Estado anónimo en memoria, sin cuentas ni seguimiento. */
(() => {
  "use strict";
  const host = document.getElementById("typing-app");
  if (!host || !window.TypingCore) return;
  const Core = window.TypingCore;
  const esc = escapeText;
  const settings = { ...Core.defaults };
  const progress = Core.createProgress();
  const symbols = {
    keyboard:
      "M2 5h20v14H2zM5 9h1m3 0h1m3 0h1m3 0h2M5 12h1m3 0h1m3 0h1m3 0h2M7 16h10",
    info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5",
    lessons: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    stats: "M4 20V10h4v10M10 20V4h4v16M16 20v-7h4v7",
    history: "M3 5h18M3 12h18M3 19h18M7 2v6m0 1v6m0 1v6",
    map: "m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16",
    settings: "M3 6h18M3 12h18M3 18h18M7 3v6m10 0v6m-6 0v6",
    play: "m9 5 10 7-10 7z",
    pause: "M7 4v16m10-16v16",
    reset: "M4 10a8 8 0 1 1 1 8M4 3v7h7",
    clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
    target:
      "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.01",
    star: "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
    game: "M8 8h8a6 6 0 0 1 5 9l-2 2-4-3H9l-4 3-2-2A6 6 0 0 1 8 8M6 10v6m-3-3h6m8-2h.01m2 3h.01",
    bolt: "m13 2-9 12h7l-1 8 10-13h-7z",
    hand: "M6 12V6a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-6a2 2 0 0 1 4 0v8-4a2 2 0 0 1 4 0v6c0 5-4 8-8 8-3 0-5-1-7-4l-4-5a2 2 0 0 1 3-3l4 4",
    download: "M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",
    flag: "M4 22V3q4-3 8 0t8 0v10q-4 3-8 0t-8 0",
    back: "M20 12H4m6-6-6 6 6 6",
    close: "m5 5 14 14M5 19 19 5",
    check: "m4 12 5 5L20 6",
    down: "m6 9 6 6 6-6",
    plus: "M12 4v16M4 12h16",
    book: "M3 4q5-2 9 2 4-4 9-2v16q-5-2-9 1-4-3-9-1zM12 6v15",
    spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    volume: "m3 9 5 0 5-5v16l-5-5H3zm14-1a6 6 0 0 1 0 8",
  };
  const ico = (name) => icon(symbols[name] || symbols.keyboard);
  const stars = (count = 0) =>
    `<span class="tl-stars" aria-label="${count} de 5 estrellas">${Array.from({ length: 5 }, (_, i) => `<span class="${i < count ? "earned" : ""}">${ico("star")}</span>`).join("")}</span>`;
  const button = (action, label, symbol = "", className = "") =>
    `<button type="button" data-action="${action}" class="tl-button ${className}">${symbol ? ico(symbol) : ""}${label}</button>`;
  const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const navItems = [
    ["lessons", "Lecciones"],
    ["game", "Minijuegos"],
    ["stats", "Estadísticas"],
    ["history", "Historial"],
    ["map", "Mi recorrido"],
    ["settings", "Ajustes"],
  ];
  let course,
    view = "lessons",
    sectionId = "home",
    run = null,
    ticker = null,
    composition = false;
  let lastResult = null,
    gameKind = "balloons",
    gameSeconds = 60,
    audio = null;
  const allKeys = "abcdefghijklmnopqrstuvwxyz";
  const lessonIcons = {
    intro: "book",
    keys: "keyboard",
    review: "target",
    practice: "clock",
    game: "game",
    dynamic: "spark",
  };

  function announce(message) {
    const live = host.querySelector("#tl-status");
    if (live) live.textContent = message;
  }
  function setAppearance() {
    const dark =
      settings.appearance === "dark" ||
      (settings.appearance === "system" &&
        matchMedia("(prefers-color-scheme: dark)").matches);
    host.dataset.dark = String(dark);
    host.dataset.theme = settings.theme;
    host.dataset.font = settings.font;
    host.dataset.keys = settings.keyStyle;
    host.classList.toggle("tl-high-contrast", settings.contrast);
    host.style.setProperty("--tl-type-size", settings.fontSize + "px");
  }
  function masthead() {
    const sum = Core.summary(progress);
    return `<div class="tl-masthead"><a class="tl-wordmark" href="pages/typing.html">${ico("keyboard")}<span>Supérate <b>Typing Lab</b></span></a><div class="tl-masthead-meta"><span>${ico("clock")} ${Math.floor(sum.seconds / 60)} min de práctica</span><span class="tl-open-badge">Sin cuenta. A tu ritmo.</span></div></div>`;
  }
  function shell(content, title) {
    host.innerHTML = `${masthead()}<div class="tl-layout"><aside class="tl-sidebar" aria-label="Herramientas de mecanografía">${navItems.map(([id, label]) => `<button type="button" data-view="${id}" ${view === id ? 'aria-current="page"' : ""}>${ico(id)}<span>${label}</span></button>`).join("")}<a href="${params.has("level") ? "pages/classroom.html?level=" + level : "pages/classes.html"}">${ico("back")}<span>Volver al campus</span></a></aside><div class="tl-workspace" id="tl-workspace" tabindex="-1" aria-label="${esc(title)}">${content}</div></div><div id="tl-status" role="status" aria-live="polite" class="tl-status"></div><p class="tl-privacy">${ico("info")} Acceso libre en cualquier equipo. Los resultados y ajustes duran mientras esta página esté abierta; no se crea un perfil.</p>`;
    setAppearance();
  }
  const heading = (label, title, copy) =>
    `<div class="tl-kicker">${ico("keyboard")}${label}</div><h1 class="tl-title">${title}</h1><p class="tl-lead">${copy}</p>`;
  function miniKeyboard() {
    return `<div class="tl-hero-art" aria-hidden="true"><span class="tl-orbit tl-orbit-one"></span><span class="tl-orbit tl-orbit-two"></span><div class="tl-art-note">Encuentra tu ritmo.</div><div class="tl-mini-board">${[
      "QWERTYUIOP",
      "ASDFGHJKL",
      "ZXCVBNM",
    ]
      .map(
        (row) =>
          `<div>${Array.from(row)
            .map((k) => `<i class="${"FJ".includes(k) ? "home" : ""}">${k}</i>`)
            .join("")}</div>`,
      )
      .join(
        "",
      )}<div><i class="tl-mini-space"></i></div></div><span class="tl-art-code">&lt;learn /&gt;</span></div>`;
  }
  function sectionPicker() {
    const selected = course.sections.find((s) => s.id === sectionId);
    return `<details class="tl-picker"><summary>${selected ? esc(selected.title) : "Todas las etapas"}${ico("down")}</summary><div class="tl-picker-options">${[{ id: "all", title: "Todas las etapas" }, ...course.sections].map((s) => `<button type="button" data-section="${s.id}" ${sectionId === s.id ? 'aria-current="true"' : ""}>${esc(s.title)}</button>`).join("")}</div></details>`;
  }
  function lessonsView() {
    const completed = Object.keys(progress.best).length;
    const next =
      course.lessons.find((l) => !progress.best[l.id]) || course.lessons[0];
    shell(
      `<section class="tl-hero"><div>${heading("TU ESPACIO DE PRÁCTICA", "Grandes ideas.<br><em>Dedos en movimiento.</em>", "Aprende a escribir con confianza. Elige cualquier nivel, encuentra tu ritmo y deja que las ideas fluyan.")}<div class="tl-actions">${button("continue", completed ? "Continuar práctica" : "Empezar a practicar", "play", "tl-primary")}${button("placement", "Probar mi nivel", "target")}</div><p class="tl-caption">${course.lessons.length} lecciones originales. Teclado US en inglés.</p></div>${miniKeyboard()}</section><section class="tl-course"><div class="tl-section-heading"><div><h2>Tu próxima idea empieza aquí</h2><p>Todos los niveles están abiertos. Elige por dónde empezar.</p></div>${sectionPicker()}</div><div class="tl-course-meter"><span>${completed} / ${course.lessons.length} exploradas en esta sesión</span><progress value="${completed}" max="${course.lessons.length}" aria-label="Progreso de esta sesión"></progress></div>${course.sections
        .filter((s) => sectionId === "all" || s.id === sectionId)
        .map(
          (s) =>
            `<section class="tl-lesson-section"><div class="tl-section-subheading"><h3>${esc(s.title)}</h3><span>Meta ${s.targetWpm} PPM</span></div><p>${esc(s.description)}</p><div class="tl-lesson-grid">${course.lessons
              .filter((l) => l.section === s.id)
              .map((l) => {
                const best = progress.best[l.id];
                const index = course.lessons.indexOf(l);
                return `<button class="tl-lesson ${next.id === l.id ? "tl-next" : ""} ${best ? "tl-done" : ""}" data-lesson="${l.id}" aria-label="${index + 1}. ${esc(l.title)}${best ? ", completada" : ""}"><span class="tl-lesson-number">${String(index + 1).padStart(2, "0")}</span>${best ? `<span class="tl-lesson-check">${ico("check")}</span>` : ""}<span class="tl-lesson-icon">${ico(lessonIcons[l.type])}</span>${l.type === "keys" ? `<span class="tl-key-pair">${esc(l.keys.trim().slice(0, 7) || "Space")}</span>` : ""}<strong>${esc(l.title)}</strong>${best ? stars(best.stars) : `<small>${{ intro: "Antes de empezar", keys: "Teclas nuevas", review: "Repaso", practice: "Práctica", game: "Minijuego", dynamic: "Refuerzo adaptado" }[l.type]}</small>`}</button>`;
              })
              .join("")}</div></section>`,
        )
        .join(
          "",
        )}</section><section class="tl-free-banner"><div>${ico("plus")}<h2>¿Ya tienes algo en mente?</h2><p>Practica con tu propio texto o entra en un reto rápido.</p></div><div class="tl-actions">${button("free", "Mi propio texto", "book")}${button("games", "Explorar minijuegos", "game")}</div></section>`,
      "Lecciones",
    );
  }
  function stopTimer() {
    if (ticker) clearInterval(ticker);
    ticker = null;
  }
  function stopSpeech() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }
  function changeView(target) {
    stopTimer();
    stopSpeech();
    run = null;
    view = target;
    ({
      lessons: lessonsView,
      game: gamesView,
      stats: statsView,
      history: historyView,
      map: mapView,
      settings: settingsView,
      free: freeView,
    })[target]?.();
    const workspace = host.querySelector("#tl-workspace");
    workspace?.focus({ preventScroll: true });
  }
  function errorsTotal() {
    return Core.summary(progress).weak;
  }
  function openLesson(id) {
    const lesson = course.lessons.find((l) => l.id === id);
    if (!lesson) return;
    stopTimer();
    stopSpeech();
    view = "lessons";
    if (lesson.type === "intro") {
      run = { lesson, intro: true };
      shell(
        `<section class="tl-intro-panel">${heading("ANTES DE EMPEZAR", esc(lesson.title), esc(lesson.text))}<div class="tl-home-demo" aria-hidden="true">${Array.from(
          "ASDF JKL;",
        )
          .map((k) =>
            k === " "
              ? '<span class="gap"></span>'
              : `<kbd class="${"FJ".includes(k) ? "marked" : ""}">${k}</kbd>`,
          )
          .join(
            "",
          )}</div><div class="tl-intro-tip">${ico("hand")} Las marcas de F y J son tu punto de referencia. Precisión primero, velocidad después.</div><div class="tl-actions">${button("intro-done", "Entendido, vamos a practicar", "play", "tl-primary")}${button("lessons", "Volver a lecciones", "back")}</div></section>`,
        lesson.title,
      );
      return;
    }
    const text =
      lesson.type === "dynamic"
        ? Core.dynamicText(lesson.keys, errorsTotal(), 110)
        : lesson.text;
    startRun(lesson, text, lesson.type === "game" ? 60 : 0, lesson.game || "");
  }
  function startRun(lesson, text, seconds = 0, game = "") {
    stopTimer();
    stopSpeech();
    run = {
      lesson,
      engine: new Core.Session(text, lesson),
      seconds,
      game,
      intro: false,
      saved: false,
    };
    const isPlacement = lesson.id === "placement";
    shell(
      `<div class="tl-practice-top"><div><p class="tl-kicker">${ico(game ? "game" : "keyboard")}${isPlacement ? "PRUEBA DE NIVEL" : game ? "RETO RÁPIDO" : "PRÁCTICA"}</p><h1 class="tl-practice-title">${esc(lesson.title)}</h1></div><div class="tl-actions">${button("pause", "Pausar", "pause")}${button("restart", "Reiniciar", "reset")}${button("exit", "Salir", "close")}</div></div><div class="tl-metrics" aria-label="Resultados en vivo"><div><strong id="tl-wpm">0</strong><span>PPM</span></div><div><strong id="tl-accuracy">100<small>%</small></strong><span>Precisión</span></div><div><strong id="tl-time">${formatTime(seconds)}</strong><span>${seconds ? "Restante" : "Tiempo activo"}</span></div><div><strong id="tl-progress">0<small>%</small></strong><span>Recorrido</span></div></div>${game ? `<div class="tl-game-arena" data-game="${game}" aria-hidden="true"><span class="tl-game-track"></span><span class="tl-game-token" id="tl-game-word"></span><span class="tl-game-landmark">${ico(game === "code" ? "keyboard" : "flag")}</span></div>` : ""}<section class="tl-practice-panel"><div class="tl-exercise-meta"><span>${ico("target")} Meta ${lesson.targetWpm} PPM y ${lesson.minAccuracy}% de precisión</span><span id="tl-caps" hidden>Bloq Mayús activado</span></div><div id="tl-pause-layer" class="tl-pause-layer" hidden><div>${ico("pause")}<h2>Respira. Tu tiempo está en pausa.</h2>${button("pause", "Continuar", "play", "tl-primary")}</div></div><p class="tl-visible-label" id="tl-prompt">Escribe el texto de arriba en el campo inferior. El tiempo comienza con tu primera tecla.</p><div class="tl-target-scroll"><div id="tl-target" class="tl-target" aria-hidden="true"></div></div><details class="tl-text-alternative"><summary>Leer el texto completo</summary><p id="tl-source-text">${esc(text)}</p></details><label class="tl-input-label" for="tl-input">Tu escritura <span>Escape para pausar</span></label><textarea id="tl-input" class="tl-input" rows="2" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-describedby="tl-prompt tl-key-hint" placeholder="Haz clic aquí y empieza a escribir…"></textarea><div class="tl-input-footer"><span id="tl-key-hint"></span><span id="tl-typing-message" role="status"></span></div><progress id="tl-run-progress" max="100" value="0" aria-label="Avance del ejercicio"></progress></section><section class="tl-keyboard-panel" ${settings.keyboard ? "" : "hidden"}>${virtualKeyboard()}<div id="tl-finger-guide" ${settings.hands ? "" : "hidden"}></div></section><p class="tl-session-tip">${ico("hand")} ${esc(lesson.hint || "Busca las marcas de F y J. Relaja los hombros y deja que la precisión marque el ritmo.")}</p><div class="tl-actions tl-practice-bottom">${button("practice-settings", "Ajustes de lectura y teclado", "settings")}${isPlacement && !run.engine.attempts ? "<span>Un minuto para orientarte. No bloquea ningún nivel.</span>" : ""}</div>`,
      lesson.title,
    );
    const input = host.querySelector("#tl-input");
    input.addEventListener("input", (event) => {
      if (!event.isComposing && !composition) inputChanged();
    });
    input.addEventListener("compositionstart", () => {
      composition = true;
    });
    input.addEventListener("compositionend", () => {
      composition = false;
      inputChanged();
    });
    input.addEventListener("paste", (event) => {
      event.preventDefault();
      host.querySelector("#tl-typing-message").textContent =
        "Para medir tu práctica, escribe el texto sin pegarlo.";
    });
    input.addEventListener("drop", (event) => event.preventDefault());
    input.addEventListener("keydown", (event) => {
      host.querySelector("#tl-caps").hidden =
        !event.getModifierState("CapsLock");
      if (
        event.key === "Tab" &&
        run?.engine.target[Array.from(input.value.normalize("NFC")).length] ===
          "\t" &&
        !run.engine.paused
      ) {
        event.preventDefault();
        input.value += "\t";
        inputChanged();
      }
    });
    renderRun();
    input.focus({ preventScroll: true });
    ticker = setInterval(tick, 150);
  }
  function inputChanged() {
    if (!run?.engine || run.engine.finished || run.engine.paused) return;
    const input = host.querySelector("#tl-input");
    const before = run.engine.errors;
    run.engine.update(input.value);
    input.value = run.engine.input;
    beep(run.engine.errors > before);
    renderRun();
    if (run.engine.stats().entered === run.engine.target.length) completeRun();
  }
  function tick() {
    if (!run?.engine || run.engine.finished) return;
    updateMetrics();
    if (run.seconds && run.engine.duration() >= run.seconds * 1000) {
      completeRun();
      return;
    }
    if (run.engine.duration() >= 5 * 60 * 1000 && !run.breakShown) {
      run.breakShown = true;
      togglePause(true);
      announce(
        "Llevas cinco minutos. Haz una pausa breve para relajar las manos.",
      );
    }
  }
  function updateMetrics() {
    if (!run?.engine) return;
    const stats = run.engine.stats();
    const percentage = run.seconds
      ? Math.min(100, Math.floor((stats.seconds / run.seconds) * 100))
      : stats.progress;
    host.querySelector("#tl-wpm").textContent = stats.wpm;
    host.querySelector("#tl-accuracy").innerHTML =
      Math.round(stats.accuracy) + "<small>%</small>";
    host.querySelector("#tl-time").textContent = formatTime(
      run.seconds ? Math.max(0, run.seconds - stats.seconds) : stats.seconds,
    );
    host.querySelector("#tl-progress").innerHTML =
      percentage + "<small>%</small>";
    host.querySelector("#tl-run-progress").value = percentage;
  }
  function renderRun() {
    const chars = run.engine.target,
      typed = Array.from(run.engine.input);
    const target = host.querySelector("#tl-target");
    const start = Math.max(0, Math.floor(typed.length / 140) * 140 - 70);
    target.innerHTML = chars
      .slice(start, start + 420)
      .map((char, offset) => {
        const i = start + offset;
        return `<span class="${i === typed.length ? "current " : ""}${i >= typed.length ? "pending" : char === typed[i] ? (run.engine.corrected.has(i) ? "corrected" : "correct") : "incorrect"}" ${i === typed.length ? 'id="tl-caret"' : ""}>${char === "\t" ? "⇥" : char === "\n" ? "↵\n" : char === " " ? " " : esc(char)}</span>`;
      })
      .join("");
    const caret = host.querySelector("#tl-caret");
    if (caret) {
      const scroll = host.querySelector(".tl-target-scroll");
      scroll.scrollTop = Math.max(
        0,
        caret.offsetTop - target.offsetTop - scroll.clientHeight / 2,
      );
    }
    highlightKey(chars[typed.length]);
    updateMetrics();
    if (run.game) {
      const rest = chars.slice(typed.length).join("");
      host.querySelector("#tl-game-word").textContent =
        rest.split(/\s/).find(Boolean) || "Siguiente";
      let wordStart = 0,
        score = 0;
      for (let i = 0; i < typed.length; i++)
        if (/\s/.test(chars[i])) {
          if (
            i > wordStart &&
            chars.slice(wordStart, i).join("") ===
              typed.slice(wordStart, i).join("")
          )
            score++;
          wordStart = i + 1;
        }
      const arena = host.querySelector(".tl-game-arena");
      arena.dataset.score = score;
      arena.style.setProperty("--game-progress", `${4 + (score % 7) * 11}%`);
      if (score > (run.words || 0) && !reduced.matches)
        host
          .querySelector("#tl-game-word")
          .animate([{ transform: "scale(.88)" }, { transform: "scale(1)" }], {
            duration: 180,
            easing: "ease-out",
          });
      run.words = score;
      host
        .querySelector(".tl-game-arena")
        .classList.toggle(
          "has-error",
          typed.length > 0 && typed.at(-1) !== chars[typed.length - 1],
        );
    }
  }
  function togglePause(force) {
    if (!run?.engine || run.engine.finished) return;
    const pause = force === true || !run.engine.paused;
    pause ? run.engine.pause() : run.engine.resume();
    host.querySelector("#tl-pause-layer").hidden = !pause;
    const input = host.querySelector("#tl-input");
    input.disabled = pause;
    host
      .querySelector(".tl-practice-panel")
      .classList.toggle("tl-paused", pause);
    host.querySelectorAll('[data-action="pause"]').forEach((b) => {
      b.innerHTML =
        ico(pause ? "play" : "pause") + (pause ? "Continuar" : "Pausar");
    });
    if (pause)
      host
        .querySelector("#tl-pause-layer button")
        .focus({ preventScroll: true });
    else input.focus({ preventScroll: true });
  }
  function completeRun() {
    if (!run?.engine || run.saved) return;
    stopTimer();
    run.saved = true;
    const result = run.engine.finish(!!run.seconds);
    const lesson = run.lesson;
    const row = {
      ...result,
      date: new Date().toISOString(),
      title: lesson.title,
      lessonId: lesson.id,
    };
    progress.history.push(row);
    if (progress.history.length > 1000) progress.history.shift();
    if (course.lessons.some((l) => l.id === lesson.id))
      Core.record(progress, result, lesson.id);
    lastResult = {
      result,
      lesson,
      text: run.engine.text,
      seconds: run.seconds,
      game: run.game,
    };
    resultsView();
  }
  function resultsView() {
    const { result: r, lesson } = lastResult;
    const lastIndex = course.lessons.findIndex((l) => l.id === lesson.id);
    const next = course.lessons[lastIndex + 1];
    const weak = Object.entries(r.errorsByKey)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const recommended =
      course.sections
        .filter((s) => s.targetWpm <= r.wpm && r.accuracy >= s.minAccuracy)
        .at(-1) || course.sections[0];
    shell(
      `<section class="tl-result"><div class="tl-result-symbol">${ico(r.passed ? "check" : "target")}</div>${heading("UNA PRÁCTICA MÁS, UN PASO ADELANTE", lesson.id === "final-project" && r.passed ? "¡Completaste el recorrido!" : r.passed ? "Vas encontrando tu ritmo." : "Cada intento cuenta.", lesson.id === "placement" ? `Puedes empezar por «${esc(recommended.title)}». Es una orientación: todos los niveles siguen abiertos.` : r.passed ? "Buen trabajo. Repite para ganar soltura o sigue explorando." : `La meta de esta práctica es ${lesson.minAccuracy}% de precisión. Baja el ritmo y vuelve a intentarlo.`)}${stars(r.stars)}<div class="tl-result-metrics"><div><strong>${r.wpm}</strong><span>PPM</span></div><div><strong>${Math.round(r.accuracy)}%</strong><span>Precisión</span></div><div><strong>${formatTime(r.seconds)}</strong><span>Tiempo activo</span></div><div><strong>${r.correct}</strong><span>Caracteres correctos</span></div></div><div class="tl-result-weak"><h2>${weak.length ? "Un pequeño refuerzo para la próxima" : "Una práctica sin errores"}</h2><p>${weak.length ? "Estas teclas necesitaron más atención. Puedes reforzarlas en la práctica dinámica." : "Sigue buscando un movimiento cómodo y constante."}</p><div class="tl-weak-keys">${weak.map(([key, n]) => `<span><kbd>${esc(key === " " ? "Space" : key === "\t" ? "Tab" : key === "\n" ? "Enter" : key)}</kbd>${n} ${n === 1 ? "error" : "errores"}</span>`).join("")}</div></div><div class="tl-actions">${button("repeat", "Repetir práctica", "reset", "tl-primary")}${next && lastIndex >= 0 ? `<button class="tl-button" data-lesson="${next.id}">${ico("play")} Siguiente lección</button>` : button("lessons", "Elegir otra lección", "lessons")}${weak.length ? button("weak-practice", "Reforzar estas teclas", "target") : ""}</div><p class="tl-caption">PPM = caracteres correctos ÷ 5 ÷ minutos activos. Corregir un error no elimina ese intento de la precisión.</p></section>`,
      "Resultado de la práctica",
    );
    run = null;
    host.querySelector("#tl-workspace").focus({ preventScroll: true });
  }

  function virtualKeyboard() {
    const rows =
      settings.layout === "latam"
        ? ["|1234567890'¿", "qwertyuiop´+", "asdfghjklñ{", "<zxcvbnm,.-"]
        : ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
    const offsets = [0, 0.5, 0.85, 1.35];
    return `<div class="tl-keyboard" aria-label="Guía del teclado ${settings.layout === "latam" ? "Latinoamérica" : "US"}">${rows
      .map(
        (row, index) =>
          `<div class="tl-key-row" style="--row-offset:${offsets[index]}">${index === 1 ? '<kbd class="wide" data-key="Tab">Tab</kbd>' : index === 3 ? '<kbd class="wide" data-key="ShiftLeft">Shift</kbd>' : ""}${Array.from(
            row,
          )
            .map(
              (k) =>
                `<kbd data-key="${esc(k)}" data-finger="${finger(k).index}">${esc(k.toUpperCase())}${"fj".includes(k) ? "<i></i>" : ""}</kbd>`,
            )
            .join(
              "",
            )}${index === 2 ? '<kbd class="wide" data-key="Enter">Enter</kbd>' : index === 3 ? '<kbd class="wide" data-key="ShiftRight">Shift</kbd>' : ""}</div>`,
      )
      .join(
        "",
      )}<div class="tl-key-row tl-space-row"><kbd data-key=" " class="tl-space" data-finger="4">Space</kbd></div></div>`;
  }
  function finger(char) {
    const key = (char || " ").toLowerCase();
    const groups = [
      "`1qaz",
      "2wsx",
      "3edc",
      "45rtfgvb",
      " ",
      "67yuhjnm",
      "8ik,",
      "9ol.",
      "0p;:/[]\\'\"-=ñ´+¿{}<>",
    ];
    const index = Math.max(
      0,
      groups.findIndex((g) => g.includes(key)),
    );
    return {
      index,
      hand: index <= 3 ? "izquierda" : index === 4 ? "" : "derecha",
      name: [
        "Meñique",
        "Anular",
        "Medio",
        "Índice",
        "Pulgar",
        "Índice",
        "Medio",
        "Anular",
        "Meñique",
      ][index],
    };
  }
  function keyCombination(char) {
    if (!char) return { key: "", shift: false };
    if (char === "\t") return { key: "Tab", shift: false };
    if (char === "\n") return { key: "Enter", shift: false };
    const shifted =
      settings.layout === "latam"
        ? {
            "!": "1",
            '"': "2",
            "#": "3",
            $: "4",
            "%": "5",
            "&": "6",
            "/": "7",
            "(": "8",
            ")": "9",
            "=": "0",
            "?": "'",
            "¡": "¿",
            "*": "+",
            "}": "{",
            ">": "<",
            ":": ".",
            _: "-",
          }
        : {
            "~": "`",
            "!": "1",
            "@": "2",
            "#": "3",
            $: "4",
            "%": "5",
            "^": "6",
            "&": "7",
            "*": "8",
            "(": "9",
            ")": "0",
            _: "-",
            "+": "=",
            "{": "[",
            "}": "]",
            "|": "\\",
            ":": ";",
            '"': "'",
            "<": ",",
            ">": ".",
            "?": "/",
          };
    if (Object.hasOwn(shifted, char))
      return { key: shifted[char], shift: true };
    const plain = char.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return {
      key:
        settings.layout === "latam" && char.toLowerCase() === "ñ"
          ? "ñ"
          : plain.toLowerCase(),
      shift: char !== char.toLowerCase(),
      accent: plain !== char,
    };
  }
  function highlightKey(char) {
    const combo = keyCombination(char),
      info = finger(combo.key);
    host
      .querySelectorAll("kbd[data-key]")
      .forEach((key) =>
        key.classList.toggle(
          "tl-key-next",
          key.dataset.key === combo.key ||
            (combo.shift &&
              key.dataset.key ===
                (info.hand === "izquierda" ? "ShiftRight" : "ShiftLeft")),
        ),
      );
    const name =
      char === " "
        ? "Space"
        : char === "\t"
          ? "Tab"
          : char === "\n"
            ? "Enter"
            : char || "";
    host.querySelector("#tl-key-hint").textContent = char
      ? `Siguiente: ${name}${combo.shift ? " con Shift" : ""}${combo.accent ? " (carácter acentuado)" : ""}`
      : "Texto completado";
    const guide = host.querySelector("#tl-finger-guide");
    guide.innerHTML = `${handDrawing(info.index)}<span>${esc(info.name)} ${esc(info.hand)}${combo.shift ? ". Shift con la otra mano." : ". Regresa a la fila guía."}</span>`;
  }
  function handDrawing(active) {
    return `<svg class="tl-hands" viewBox="0 0 240 80" aria-hidden="true">${[
      0, 1, 2, 3, 4, 5, 6, 7, 8,
    ]
      .map((i) => {
        const x = i < 5 ? 12 + i * 22 : 138 + (i - 5) * 22;
        const h = [36, 48, 58, 50, 25, 50, 58, 48, 36][i];
        return `<rect x="${x}" y="${68 - h}" width="16" height="${h}" rx="8" class="${i === active ? "active" : ""}"/>`;
      })
      .join("")}</svg>`;
  }
  function beep(error) {
    if (!settings.sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audio ||= new Audio();
      audio.resume().catch(() => {});
      const tone = audio.createOscillator(),
        gain = audio.createGain();
      tone.type = "sine";
      tone.frequency.value = error ? 180 : 430;
      gain.gain.setValueAtTime(0.025, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.045);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start();
      tone.stop(audio.currentTime + 0.05);
    } catch {
      settings.sound = false;
    }
  }
  function gameText(kind) {
    const groups = {
      balloons: [
        "learn",
        "build",
        "create",
        "share",
        "bright",
        "river",
        "campus",
        "idea",
        "growth",
        "future",
      ],
      code: [
        "const",
        "return",
        "class",
        "style",
        "button",
        "input",
        "value",
        "function",
        "query",
        "result",
      ],
      sprint: [
        "take",
        "one",
        "small",
        "step",
        "keep",
        "your",
        "eyes",
        "on",
        "the",
        "next",
        "idea",
      ],
    };
    const words = groups[kind] || groups.balloons;
    return Array.from(
      { length: 3500 },
      () => words[Math.floor(Math.random() * words.length)],
    ).join(" ");
  }
  function gamesView() {
    const games = [
      [
        "balloons",
        "Ideas al vuelo",
        "Escribe cada palabra para impulsar la siguiente idea.",
        "spark",
      ],
      [
        "code",
        "Código en órbita",
        "Reconoce palabras del código y atrapa su ritmo.",
        "keyboard",
      ],
      [
        "sprint",
        "La milla extra",
        "Una carrera tranquila: tú, el teclado y tu siguiente paso.",
        "flag",
      ],
    ];
    shell(
      `${heading("UN RETO, UN NUEVO RITMO", "Aprende jugando.", "Rondas cortas para soltar los dedos. Solo compites con tu propio ritmo.")}<section class="tl-game-options">${games.map(([id, title, copy, symbol]) => `<button type="button" class="tl-game-choice" data-game-kind="${id}" aria-pressed="${gameKind === id}"><div class="tl-game-preview" data-game="${id}">${ico(symbol)}<i></i><i></i></div><strong>${title}</strong><p>${copy}</p>${gameKind === id ? "<span>Seleccionado</span>" : "<span>Elegir reto</span>"}</button>`).join("")}</section><section class="tl-panel tl-game-launch"><div><h2>¿Cuánto tiempo tienes?</h2><p>El tiempo se cuenta desde tu primera tecla y se detiene al pausar.</p><div class="tl-choice-row" role="group" aria-label="Duración de la ronda">${[60, 180, 300].map((s) => `<button type="button" data-game-time="${s}" aria-pressed="${s === gameSeconds}">${s / 60} ${s === 60 ? "minuto" : "minutos"}</button>`).join("")}</div></div>${button("start-game", "Comenzar ronda", "play", "tl-primary")}</section>`,
      "Minijuegos",
    );
  }
  function freeView() {
    shell(
      `${heading("PRÁCTICA LIBRE", "Tus palabras.<br>Tu propio ritmo.", "Pega un texto que quieras practicar. Se utiliza solo en esta página y no se incluye en el reporte.")}<form id="tl-free-form" class="tl-panel"><label for="tl-custom-text">Texto de práctica (20 a 3.000 caracteres)</label><textarea id="tl-custom-text" rows="7" minlength="20" maxlength="3000" required placeholder="Escribe o pega aquí tu texto…"></textarea><p class="tl-caption">Se respetan mayúsculas, tildes, espacios y saltos de línea. Usa US-International si tu texto contiene caracteres del español.</p><div class="tl-actions"><button type="submit" class="tl-button tl-primary">${ico("play")} Practicar mi texto</button>${button("dictation", "Dictado de palabras en español", "volume")}</div><p id="tl-free-error" role="alert"></p></form>`,
      "Práctica libre",
    );
    host.querySelector("#tl-free-form").onsubmit = (event) => {
      event.preventDefault();
      const text = Core.normalize(
        host.querySelector("#tl-custom-text").value,
      ).trim();
      if (text.length < 20 || text.length > 3000) {
        host.querySelector("#tl-free-error").textContent =
          "Utiliza un texto de entre 20 y 3.000 caracteres.";
        return;
      }
      startRun(
        {
          id: "free",
          title: "Mi propio texto",
          targetWpm: 30,
          minAccuracy: 90,
        },
        text,
      );
    };
  }
  function dictationView() {
    const words = [
      "canción",
      "tecnología",
      "mañana",
      "pingüino",
      "árbol",
      "precisión",
      "aprender",
      "equipo",
      "café",
      "corazón",
    ];
    let index = 0;
    shell(
      `${heading("ESPAÑOL EN EL TECLADO", "Escucha. Piensa. Escribe.", "Un dictado breve de palabras originales del ejercicio. Requiere una voz española instalada en el navegador.")}<section class="tl-panel tl-dictation"><p>Palabra <b id="tl-dict-index">1</b> de ${words.length}</p>${button("speak", "Escuchar palabra", "volume", "tl-primary")}<form id="tl-dict-form"><label for="tl-dict-input">La palabra que escuchaste</label><input id="tl-dict-input" autocomplete="off" spellcheck="false" required><button class="tl-button" type="submit">Comprobar</button></form><p id="tl-dict-feedback" role="status"></p><p class="tl-caption">La disponibilidad y el tratamiento del audio dependen de las voces del navegador. Selecciona US-International en Windows para escribir tildes y ñ.</p></section>`,
      "Dictado",
    );
    const speak = () => {
      const voices =
        "speechSynthesis" in window
          ? speechSynthesis
              .getVoices()
              .filter((v) => v.lang.startsWith("es") && v.localService)
          : [];
      if (!voices.length) {
        host.querySelector("#tl-dict-feedback").textContent =
          "No hay una voz española local disponible. Puedes practicar la palabra leyendo: " +
          words[index];
        return;
      }
      stopSpeech();
      const utterance = new SpeechSynthesisUtterance(words[index]);
      utterance.voice = voices[0];
      utterance.lang = voices[0].lang;
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    };
    host.querySelector('[data-action="speak"]').onclick = speak;
    host.querySelector("#tl-dict-form").onsubmit = (event) => {
      event.preventDefault();
      const field = host.querySelector("#tl-dict-input");
      if (field.value.normalize("NFC").trim().toLowerCase() !== words[index]) {
        host.querySelector("#tl-dict-feedback").textContent =
          "Revisa las letras y las tildes. Puedes volver a escuchar.";
        return;
      }
      index++;
      if (index === words.length) {
        host.querySelector(".tl-dictation").innerHTML =
          `<h2>¡Terminaste las ${words.length} palabras!</h2><p>La atención a las tildes también es parte de escribir con precisión.</p>${button("free", "Volver a práctica libre", "back")}`;
        return;
      }
      field.value = "";
      field.focus();
      host.querySelector("#tl-dict-index").textContent = index + 1;
      host.querySelector("#tl-dict-feedback").textContent =
        "Correcto. Escucha la siguiente palabra.";
    };
  }

  function chart(history) {
    const rows = history.slice(-15),
      width = 640,
      height = 180;
    const max = Math.max(40, ...rows.map((r) => r.wpm));
    const points = rows
      .map(
        (r, i) =>
          `${30 + (i / Math.max(1, rows.length - 1)) * 580},${155 - (r.wpm / max) * 125}`,
      )
      .join(" ");
    return `<figure class="tl-chart"><figcaption>Velocidad en las últimas ${rows.length} prácticas</figcaption><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Evolución de PPM. Los valores exactos están en Historial."><path d="M30 30H620M30 92H620M30 155H620" class="tl-chart-grid"/><text x="0" y="35">${max}</text><text x="8" y="159">0</text><polyline points="${points}"/>${rows.map((r, i) => `<circle cx="${30 + (i / Math.max(1, rows.length - 1)) * 580}" cy="${155 - (r.wpm / max) * 125}" r="5"><title>${r.wpm} PPM, ${r.accuracy}% de precisión</title></circle>`).join("")}</svg></figure>`;
  }
  function statsView() {
    const s = Core.summary(progress),
      avg = s.history.length
        ? Math.round(
            s.history.reduce((n, h) => n + h.accuracy, 0) / s.history.length,
          )
        : 0;
    const weak = Object.entries(s.weak)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
    shell(
      `${heading("LO QUE YA ESTÁS CONSTRUYENDO", "Mira cómo vas.", "Estas cifras corresponden a la práctica de esta página. Puedes descargar un reporte antes de salir.")}<div class="tl-result-metrics"><div><strong>${s.maxWpm}</strong><span>Mejor PPM</span></div><div><strong>${avg}%</strong><span>Precisión media</span></div><div><strong>${formatTime(s.seconds)}</strong><span>Tiempo practicado</span></div><div><strong>${s.correct}</strong><span>Caracteres correctos</span></div></div><section class="tl-panel">${s.history.length ? chart(s.history) : `<div class="tl-empty">${ico("stats")}<h2>Tu primer dato llega con tu primera práctica</h2><p>No necesitas un perfil para empezar.</p>${button("lessons", "Elegir lección", "play", "tl-primary")}</div>`}</section><section class="tl-panel"><h2>Teclas que piden un poco más de atención</h2><p>${weak.length ? "Los colores más intensos indican más errores en esta sesión." : "Después de practicar, aquí aparecerán las teclas que puedes reforzar."}</p><div class="tl-heatmap">${Array.from(
        allKeys + "1234567890;,. ",
      )
        .map((key) => {
          const n = s.weak[key] || 0;
          return `<span class="${n ? "has-errors" : ""}" style="--heat:${Math.min(0.85, 0.15 + (n / Math.max(1, weak[0]?.[1])) * 0.65)}"><kbd>${key === " " ? "Space" : key.toUpperCase()}</kbd><small>${n}</small></span>`;
        })
        .join(
          "",
        )}</div>${weak.length ? button("weak-practice", "Practicar mis teclas difíciles", "target") : ""}</section><div class="tl-actions">${button("export", "Descargar reporte de sesión", "download")}${button("history", "Ver historial", "history")}</div>`,
      "Estadísticas",
    );
  }
  function historyView() {
    const history = progress.history.slice().reverse();
    shell(
      `${heading("CADA INTENTO DEJA UNA PISTA", "Tu sesión, paso a paso.", "Una vista de tus prácticas mientras esta página siga abierta. No incluye nombres ni cuentas.")}<div class="tl-actions">${button("export", "Descargar reporte", "download")}</div>${history.length ? `<div class="tl-table-scroll"><table class="tl-history"><caption>Prácticas de la sesión actual</caption><thead><tr><th scope="col">Práctica</th><th scope="col">Hora</th><th scope="col">PPM</th><th scope="col">Precisión</th><th scope="col">Tiempo</th><th scope="col">Resultado</th></tr></thead><tbody>${history.map((row) => `<tr><th scope="row">${esc(row.title)}</th><td>${new Date(row.date).toLocaleTimeString("es-PA", { hour: "2-digit", minute: "2-digit" })}</td><td>${row.wpm}</td><td>${Math.round(row.accuracy)}%</td><td>${formatTime(row.seconds)}</td><td>${stars(row.stars)}</td></tr>`).join("")}</tbody></table></div>` : `<section class="tl-panel tl-empty">${ico("history")}<h2>Aquí aparecerá tu primer intento</h2>${button("lessons", "Ir a las lecciones", "play", "tl-primary")}</section>`}`,
      "Historial",
    );
  }
  function mapView() {
    shell(
      `${heading("ELIGE TU PROPIO CAMINO", "De una tecla<br>a una nueva habilidad.", "Explora las doce etapas en el orden que te sirva. Puedes cambiar de nivel cuando quieras.")}<div class="tl-map">${course.sections
        .map((s, i) => {
          const list = course.lessons.filter((l) => l.section === s.id),
            done = list.filter((l) => progress.best[l.id]).length;
          return `<button type="button" data-section="${s.id}" class="${done === list.length ? "complete" : ""}"><span class="tl-map-number">${String(i + 1).padStart(2, "0")}</span><span><strong>${esc(s.title.split(" / ")[1])}</strong><small>${done} de ${list.length} exploradas / meta ${s.targetWpm} PPM</small></span>${ico(done === list.length ? "check" : "play")}</button>`;
        })
        .join("")}</div>`,
      "Mi recorrido",
    );
  }
  function radioGroup(name, legend, options, current) {
    return `<fieldset class="tl-fieldset"><legend>${legend}</legend><div class="tl-radio-row">${options.map(([value, label]) => `<label><input type="radio" name="${name}" value="${value}" ${String(current) === String(value) ? "checked" : ""}><span>${label}</span></label>`).join("")}</div></fieldset>`;
  }
  function settingsContent() {
    return `<div class="tl-settings-grid"><section class="tl-panel"><h2>Lectura y apariencia</h2>${radioGroup(
      "appearance",
      "Apariencia",
      [
        ["light", "Clara"],
        ["dark", "Oscura"],
        ["system", "Del sistema"],
      ],
      settings.appearance,
    )}${radioGroup(
      "font",
      "Tipo de letra",
      [
        ["mono", "Monoespaciada"],
        ["sans", "Sans"],
        ["serif", "Serif"],
      ],
      settings.font,
    )}${radioGroup(
      "fontSize",
      "Tamaño del texto",
      [
        [22, "Normal"],
        [28, "Mediano"],
        [34, "Grande"],
        [42, "Muy grande"],
      ],
      settings.fontSize,
    )}${radioGroup(
      "theme",
      "Fondo de práctica",
      Core.themes.map((t) => [t.id, t.name]),
      settings.theme,
    )}<label class="tl-toggle"><span>Señales de alto contraste<small>Acierto subrayado y error con borde, además del color.</small></span><input type="checkbox" data-setting="contrast" ${settings.contrast ? "checked" : ""}></label></section><section class="tl-panel"><h2>Tu teclado</h2>${radioGroup(
      "layout",
      "Distribución de referencia",
      [
        ["us", "English (US)"],
        ["intl", "US-International"],
        ["latam", "Español Latinoamérica"],
      ],
      settings.layout,
    )}<p class="tl-caption">La guía no cambia la configuración de Windows. Para tildes y ñ con un teclado inglés, configura US-International también en el equipo.</p>${radioGroup(
      "keyStyle",
      "Estilo de las teclas",
      [
        ["classic", "Clásico"],
        ["glass", "Vidrio"],
        ["outline", "Contorno"],
        ["color", "Por dedo"],
      ],
      settings.keyStyle,
    )}${[
      ["keyboard", "Mostrar teclado", "Ilumina la siguiente tecla."],
      ["hands", "Guía de dedos", "Te indica qué dedo usar."],
      ["sound", "Sonido de las teclas", "Tonos suaves de acierto y error."],
    ]
      .map(
        ([id, label, copy]) =>
          `<label class="tl-toggle"><span>${label}<small>${copy}</small></span><input type="checkbox" data-setting="${id}" ${settings[id] ? "checked" : ""}></label>`,
      )
      .join(
        "",
      )}</section></div><p class="tl-caption">Todos los ajustes están disponibles desde el inicio y se aplican solo en esta página.</p>`;
  }
  function settingsView() {
    shell(
      `${heading("ENCUENTRA TU COMODIDAD", "Haz espacio para tu ritmo.", "Ajusta la lectura y el teclado. No hay compras, desbloqueos ni cuenta.")}${settingsContent()}<div class="tl-settings-preview"><p>Vista previa del texto de práctica</p><div class="tl-target">Learn. Create. Share.</div>${virtualKeyboard()}</div>`,
      "Ajustes",
    );
  }
  function practiceSettings() {
    if (!run?.engine) return;
    if (!run.engine.paused) togglePause(true);
    const dialog = document.createElement("dialog");
    dialog.className = "tl-settings-dialog";
    dialog.setAttribute("aria-labelledby", "tl-settings-title");
    dialog.innerHTML = `<div><h2 id="tl-settings-title">Ajustes de práctica</h2><button type="button" class="tl-button" data-close-settings>${ico("close")} Volver</button></div>${settingsContent()}`;
    host.append(dialog);
    dialog.showModal();
    dialog.querySelector("[data-close-settings]").onclick = () =>
      dialog.close();
    dialog.addEventListener(
      "close",
      () => {
        dialog.remove();
        const panel = host.querySelector(".tl-keyboard-panel");
        panel.hidden = !settings.keyboard;
        panel.innerHTML = `${virtualKeyboard()}<div id="tl-finger-guide" ${settings.hands ? "" : "hidden"}></div>`;
        renderRun();
        host
          .querySelector("#tl-pause-layer button")
          .focus({ preventScroll: true });
      },
      { once: true },
    );
  }
  function exportSession() {
    if (!progress.history.length) {
      announce("Completa al menos una práctica antes de descargar el reporte.");
      return;
    }
    const file = {
      app: "Supérate Typing Lab",
      version: 1,
      exported: new Date().toISOString(),
      note: "Resultados de una sesión anónima. No incluye el texto de práctica.",
      results: progress.history.map(
        ({
          date,
          title,
          wpm,
          accuracy,
          seconds,
          correct,
          stars,
          errorsByKey,
        }) => ({
          date,
          title,
          wpm,
          accuracy,
          seconds: Math.round(seconds),
          correct,
          stars,
          errorsByKey,
        }),
      ),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(file, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "superate-typing-" + Core.dateKey() + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(
      "Reporte descargado. No contiene nombres ni tu texto personalizado.",
    );
  }
  host.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      if (viewButton.dataset.view === "settings" && run?.engine)
        practiceSettings();
      else changeView(viewButton.dataset.view);
      return;
    }
    const sectionButton = event.target.closest("[data-section]");
    if (sectionButton) {
      sectionId = sectionButton.dataset.section;
      changeView("lessons");
      return;
    }
    const lessonButton = event.target.closest("[data-lesson]");
    if (lessonButton) {
      openLesson(lessonButton.dataset.lesson);
      return;
    }
    const gameButton = event.target.closest("[data-game-kind]");
    if (gameButton) {
      gameKind = gameButton.dataset.gameKind;
      gamesView();
      return;
    }
    const timeButton = event.target.closest("[data-game-time]");
    if (timeButton) {
      gameSeconds = Number(timeButton.dataset.gameTime);
      host
        .querySelectorAll("[data-game-time]")
        .forEach((b) =>
          b.setAttribute("aria-pressed", String(b === timeButton)),
        );
      return;
    }
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (!action) return;
    if (["lessons", "history", "free", "stats"].includes(action))
      return changeView(action);
    if (action === "games") return changeView("game");
    if (action === "continue")
      return openLesson(
        (course.lessons.find((l) => !progress.best[l.id]) || course.lessons[0])
          .id,
      );
    if (action === "intro-done") {
      const id = run.lesson.id;
      progress.best[id] = { passed: true, stars: 0, wpm: 0, accuracy: 100 };
      const next =
        course.lessons[course.lessons.findIndex((l) => l.id === id) + 1];
      next ? openLesson(next.id) : changeView("lessons");
      return;
    }
    if (action === "pause") return togglePause();
    if (action === "restart")
      return startRun(run.lesson, run.engine.text, run.seconds, run.game);
    if (action === "repeat")
      return startRun(
        lastResult.lesson,
        lastResult.text,
        lastResult.seconds,
        lastResult.game,
      );
    if (action === "exit")
      return changeView(view === "game" ? "game" : "lessons");
    if (action === "practice-settings") return practiceSettings();
    if (action === "placement")
      return startRun(
        {
          id: "placement",
          title: "Encuentra tu punto de partida",
          targetWpm: 30,
          minAccuracy: 90,
        },
        "A new idea can begin with one question. Take your time, keep your hands relaxed and focus on the next word. Learning to type gives your ideas more room to grow. "
          .repeat(80)
          .trim(),
        60,
      );
    if (action === "start-game") {
      view = "game";
      return startRun(
        {
          id: "game-" + gameKind,
          title: {
            balloons: "Ideas al vuelo",
            code: "Código en órbita",
            sprint: "La milla extra",
          }[gameKind],
          targetWpm: 25,
          minAccuracy: 90,
        },
        gameText(gameKind),
        gameSeconds,
        gameKind,
      );
    }
    if (action === "weak-practice") {
      const errors =
        lastResult && view !== "stats"
          ? lastResult.result.errorsByKey
          : errorsTotal();
      const keys = Object.keys(errors).join("") || allKeys;
      return startRun(
        {
          id: "weak",
          title: "Tu práctica a medida",
          targetWpm: 21,
          minAccuracy: 90,
        },
        Core.dynamicText(keys, errors, 120),
      );
    }
    if (action === "dictation") return dictationView();
    if (action === "export") return exportSession();
    if (action === "retry-load") load();
  });
  host.addEventListener("change", (event) => {
    const input = event.target;
    if (input.matches("input[data-setting]"))
      settings[input.dataset.setting] = input.checked;
    else if (input.matches('input[type="radio"]'))
      settings[input.name] =
        input.name === "fontSize" ? Number(input.value) : input.value;
    else return;
    setAppearance();
    if (view === "settings") {
      const preview = host.querySelector(".tl-settings-preview");
      preview.querySelector(".tl-keyboard").outerHTML = virtualKeyboard();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      run?.engine &&
      !host.querySelector("dialog[open]")
    ) {
      event.preventDefault();
      togglePause();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && run?.engine && !run.engine.paused) togglePause(true);
  });
  window.addEventListener("blur", () => {
    if (run?.engine && !run.engine.paused) togglePause(true);
  });
  window.addEventListener("pagehide", () => {
    stopTimer();
    stopSpeech();
    if (run?.engine) run.engine.pause();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && run?.engine && !run.engine.finished)
      ticker = setInterval(tick, 150);
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener(
    "change",
    setAppearance,
  );
  async function load() {
    host.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(
        new URL("data/typing-curriculum.json", document.baseURI),
      );
      if (!response.ok) throw Error();
      course = Core.validateCurriculum(await response.json());
      lessonsView();
    } catch {
      host.innerHTML = `<section class="tl-panel tl-empty"><h1>No pudimos abrir las lecciones</h1><p>Revisa la conexión y vuelve a intentarlo.</p>${button("retry-load", "Volver a cargar", "reset", "tl-primary")}<a href="pages/classes.html">Volver al campus</a></section>`;
    } finally {
      host.setAttribute("aria-busy", "false");
    }
  }
  load();
})();
