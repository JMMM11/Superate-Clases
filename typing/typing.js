/* Tutor web del campus. Cada sección es una página de typing/; el estado anónimo vive en sessionStorage de la pestaña, sin cuentas ni seguimiento. */
(() => {
  "use strict";
  const host = document.getElementById("typing-app");
  if (!host || !window.TypingCore) return;
  const Core = window.TypingCore;
  const Games = window.TypingGames;
  const esc = escapeText;
  const settings = { ...Core.defaults };
  const progress = Core.createProgress();
  // Una página HTML por sección: el botón Atrás del navegador vuelve a la sección anterior.
  const pages = {
    lessons: "typing/index.html",
    game: "typing/games.html",
    stats: "typing/stats.html",
    history: "typing/history.html",
    map: "typing/path.html",
    settings: "typing/settings.html",
  };
  const pageView = pages[document.body.dataset.typingView] ? document.body.dataset.typingView : "lessons";
  const storeKey = "superate-typing-session";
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
    view = pageView,
    sectionId = new URLSearchParams(location.search).get("section") || "home",
    run = null,
    ticker = null,
    composition = false;
  let lastResult = null,
    gameKind = "balloons",
    gameSeconds = 60,
    audio = null;
  try {
    const saved = JSON.parse(sessionStorage.getItem(storeKey) || "{}");
    for (const key in Core.defaults)
      if (typeof saved.settings?.[key] === typeof Core.defaults[key]) settings[key] = saved.settings[key];
    if (Array.isArray(saved.history)) progress.history = saved.history.slice(-1000);
    if (saved.best && typeof saved.best === "object") progress.best = saved.best;
    if (Games.games[saved.gameKind]) gameKind = saved.gameKind;
    if ([60, 120, 180, 300].includes(saved.gameSeconds)) gameSeconds = saved.gameSeconds;
  } catch {}
  addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(storeKey, JSON.stringify({ settings, history: progress.history, best: progress.best, gameKind, gameSeconds }));
    } catch {}
  });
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
    document.body.dataset.typingTheme = settings.theme;
    host.dataset.theme = settings.theme;
    host.dataset.font = settings.font;
    host.dataset.keys = settings.keyStyle;
    host.classList.toggle("tl-high-contrast", settings.contrast);
    host.style.setProperty("--tl-type-size", settings.fontSize + "px");
  }
  function pageTools() {
    const sum = Core.summary(progress);
    return `<div class="tl-page-tools"><div class="tl-breadcrumb"><a href="pages/resources.html">${ico("back")} Resources</a><span aria-hidden="true">/</span><span>Typing Lab</span></div><span class="tl-session-time">${ico("clock")} ${Math.floor(sum.seconds / 60)} min de práctica</span></div>`;
  }
  let handObserver = null;
  let observedKeyboard = null;
  let handFrame = null;
  function shell(content, title) {
    handObserver?.disconnect();
    handObserver = null;
    observedKeyboard = null;
    cancelAnimationFrame(handFrame);
    host.innerHTML = `${pageTools()}<div class="tl-section-nav" role="group" aria-label="Secciones de mecanografía">${navItems.map(([id, label]) => `<a href="${pages[id]}" data-view="${id}"${pageView === id ? ' aria-current="page"' : ""}>${ico(id)}<span>${label}</span></a>`).join("")}</div><div class="tl-workspace" id="tl-workspace" tabindex="-1" aria-label="${esc(title)}">${content}</div><div id="tl-status" role="status" aria-live="polite" class="tl-status"></div><p class="tl-privacy">${ico("info")} Práctica libre, sin cuenta. Los resultados y ajustes duran mientras esta página esté abierta.</p>`;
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
        )}</section><section class="tl-games-banner"><div>${ico("game")}<h2>Un reto para cada habilidad</h2><p>Practica palabras, símbolos de código o frases completas en rondas de uno a cinco minutos.</p></div><div class="tl-actions">${button("games", "Elegir un minijuego", "game")}</div></section>`,
      "Lecciones",
    );
    host
      .querySelector(".tl-hero .tl-caption")
      .insertAdjacentHTML(
        "afterend",
        button(
          "posture",
          "Cómo colocar las manos",
          "hand",
          "tl-posture-launch",
        ),
      );
  }
  function stopTimer() {
    if (ticker) clearInterval(ticker);
    ticker = null;
  }
  function changeView(target) {
    if (target !== pageView) {
      location.assign(pages[target] + (target === "lessons" && sectionId !== "home" ? "?section=" + encodeURIComponent(sectionId) : ""));
      return;
    }
    // Una práctica abierta tiene su propia entrada de historial: salir equivale a Atrás.
    if (history.state?.pushed) return history.back();
    if (history.state?.typing) history.replaceState(null, "", location.pathname);
    showView(target);
  }
  function remember(state, query) {
    query = location.pathname + query; // <base href="../"> haría que "?x" apunte a la raíz
    const current = history.state;
    if (current?.typing) history.replaceState({ ...current, ...state }, "", query);
    else history.pushState({ typing: 1, pushed: 1, ...state }, "", query);
  }
  function showView(target) {
    stopTimer();
    run = null;
    view = target;
    ({
      lessons: lessonsView,
      game: gamesView,
      stats: statsView,
      history: historyView,
      map: mapView,
      settings: settingsView,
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
    remember({ lesson: id }, "?lesson=" + encodeURIComponent(id));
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
    run = {
      lesson,
      engine: new Core.Session(text, lesson),
      seconds,
      game,
      intro: false,
      saved: false,
      challenge: game ? Games.createChallenge(game, text, seconds) : null,
    };
    const isPlacement = lesson.id === "placement";
    shell(
      `<div class="tl-practice-top"><div><p class="tl-kicker">${ico(game ? "game" : "keyboard")}${isPlacement ? "PRUEBA DE NIVEL" : game ? "RETO RÁPIDO" : "PRÁCTICA"}</p><h1 class="tl-practice-title">${esc(lesson.title)}</h1></div><div class="tl-actions">${button("pause", "Pausar", "pause")}${button("restart", "Reiniciar", "reset")}${button("exit", "Salir", "close")}</div></div><div class="tl-metrics" aria-label="Resultados en vivo"><div><strong id="tl-wpm">0</strong><span>PPM</span></div><div><strong id="tl-accuracy">100<small>%</small></strong><span>Precisión</span></div><div><strong id="tl-time">${formatTime(seconds)}</strong><span>${seconds ? "Restante" : "Tiempo activo"}</span></div><div><strong id="tl-progress">0<small>%</small></strong><span>Recorrido</span></div></div>${game ? gameArena(game) : ""}<section class="tl-practice-panel"><div class="tl-exercise-meta"><span>${ico("target")} Meta ${game ? `${run.challenge.goal} ${Games.games[game].unit}` : `${lesson.targetWpm} PPM`} y ${lesson.minAccuracy}% de precisión</span><span id="tl-caps" hidden>Bloq Mayús activado</span></div><div id="tl-pause-layer" class="tl-pause-layer" hidden><div>${ico("pause")}<h2>Respira. Tu tiempo está en pausa.</h2>${button("pause", "Continuar", "play", "tl-primary")}</div></div><p class="tl-visible-label" id="tl-prompt">Escribe el texto de arriba en el campo inferior. El tiempo comienza con tu primera tecla.</p><div class="tl-target-scroll"><div id="tl-target" class="tl-target" aria-hidden="true"></div></div><details class="tl-text-alternative"><summary>Leer el texto completo</summary><p id="tl-source-text">${esc(text)}</p></details><label class="tl-input-label" for="tl-input">Tu escritura <span>Escape para pausar</span></label><textarea id="tl-input" class="tl-input" rows="2" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-describedby="tl-prompt tl-key-hint" placeholder="Haz clic aquí y empieza a escribir…"></textarea><div class="tl-input-footer"><span id="tl-key-hint"></span><span id="tl-typing-message" role="status"></span></div><progress id="tl-run-progress" max="100" value="0" aria-label="Avance del ejercicio"></progress></section><section class="tl-keyboard-panel" ${settings.keyboard ? "" : "hidden"}>${virtualKeyboard()}<div id="tl-finger-guide" ${settings.hands !== "off" ? "" : "hidden"}></div></section><p class="tl-session-tip">${ico("hand")} ${esc(lesson.hint || "Busca las marcas de F y J. Relaja los hombros y deja que la precisión marque el ritmo.")}</p><div class="tl-actions tl-practice-bottom">${button("practice-settings", "Ajustes de lectura y teclado", "settings")}${isPlacement && !run.engine.attempts ? "<span>Un minuto para orientarte. No bloquea ningún nivel.</span>" : ""}</div>`,
      lesson.title,
    );
    host
      .querySelector(".tl-practice-bottom")
      .insertAdjacentHTML(
        "afterbegin",
        button("posture", "Guía de manos", "hand"),
      );
    if (game)
      host.querySelector("#tl-prompt").textContent =
        Games.games[game].instruction;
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
      showPressedKey(event, true);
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
    input.addEventListener("keyup", (event) => showPressedKey(event, false));
    input.addEventListener("blur", clearPressedKeys);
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
    if (run.engine.errors === before)
      window.TypingHands?.press(host.querySelector(".tl-keyboard-panel .tl-keyboard"));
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
      const score = Games.score(run.challenge, run.engine.input);
      const game = Games.games[run.game];
      const arena = host.querySelector(".tl-game-arena");
      host.querySelector("#tl-game-word").textContent = score.prompt;
      host.querySelector("#tl-game-score").textContent = Games.formatScore(
        run.game,
        score.correct,
      );
      host.querySelector("#tl-game-note").textContent =
        run.game === "code"
          ? `${Games.formatMilestones(run.game, score.milestones)}. Enter al final de cada línea.`
          : run.game === "sprint"
            ? `${Games.formatMilestones(run.game, score.milestones)}. Siguiente: ${(score.milestones + 1) * 10} palabras.`
            : `${Games.formatMilestones(run.game, score.milestones)}. Mejor racha: ${score.bestStreak} palabras.`;
      host.querySelector("#tl-game-goal").textContent =
        `Meta de la ronda: ${run.challenge.goal} ${game.unit}`;
      host.querySelector("#tl-game-goal-progress").value = score.percent;
      arena.style.setProperty("--game-progress", `${score.percent}%`);
      if (score.correct > (run.words || 0) && !reduced.matches)
        host.querySelector("#tl-game-word").animate(
          [
            { opacity: 0.45, transform: "translateY(4px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 180, easing: "ease-out" },
        );
      run.words = score.correct;
      arena.classList.toggle(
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
    const gameScore = run.challenge
      ? Games.evaluate(
          run.challenge,
          run.engine.input,
          result.accuracy,
          lesson.minAccuracy,
        )
      : null;
    if (gameScore) {
      result.passed = gameScore.passed;
      result.stars = gameScore.stars;
    }
    const row = {
      ...result,
      date: new Date().toISOString(),
      title: lesson.title,
      lessonId: lesson.id,
      ...(gameScore
        ? {
            game: run.game,
            gameScore: gameScore.correct,
            milestones: gameScore.milestones,
          }
        : {}),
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
      gameScore,
      goal: run.challenge?.goal,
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
      `<section class="tl-result"><div class="tl-result-symbol">${ico(r.passed ? "check" : "target")}</div>${heading("UNA PRÁCTICA MÁS, UN PASO ADELANTE", lesson.id === "final-project" && r.passed ? "¡Completaste el recorrido!" : r.passed ? "Vas encontrando tu ritmo." : "Cada intento cuenta.", lastResult.game ? (r.passed ? "¡Meta alcanzada! Prueba otra ronda o cambia de habilidad." : `La meta era ${lastResult.goal} ${Games.games[lastResult.game].unit} con ${lesson.minAccuracy}% de precisión. Sigue practicando: cada ronda te ayuda a ganar soltura.`) : lesson.id === "placement" ? `Puedes empezar por «${esc(recommended.title)}». Es una orientación: todos los niveles siguen abiertos.` : r.passed ? "Buen trabajo. Repite para ganar soltura o sigue explorando." : `La meta de esta práctica es ${lesson.minAccuracy}% de precisión. Baja el ritmo y vuelve a intentarlo.`)}${stars(r.stars)}<div class="tl-result-metrics"><div><strong>${r.wpm}</strong><span>PPM</span></div><div><strong>${Math.round(r.accuracy)}%</strong><span>Precisión</span></div><div><strong>${formatTime(r.seconds)}</strong><span>Tiempo activo</span></div><div><strong>${r.correct}</strong><span>Caracteres correctos</span></div></div><div class="tl-result-weak"><h2>${weak.length ? "Un pequeño refuerzo para la próxima" : "Una práctica sin errores"}</h2><p>${weak.length ? "Estas teclas necesitaron más atención. Puedes reforzarlas en la práctica dinámica." : "Sigue buscando un movimiento cómodo y constante."}</p><div class="tl-weak-keys">${weak.map(([key, n]) => `<span><kbd>${esc(key === " " ? "Space" : key === "\t" ? "Tab" : key === "\n" ? "Enter" : key)}</kbd>${n} ${n === 1 ? "error" : "errores"}</span>`).join("")}</div></div><div class="tl-actions">${button("repeat", "Repetir práctica", "reset", "tl-primary")}${next && lastIndex >= 0 ? `<button class="tl-button" data-lesson="${next.id}">${ico("play")} Siguiente lección</button>` : lastResult.game ? button("games", "Elegir otro minijuego", "game") : button("lessons", "Elegir otra lección", "lessons")}${weak.length ? button("weak-practice", "Reforzar estas teclas", "target") : ""}</div><p class="tl-caption">PPM = caracteres correctos ÷ 5 ÷ minutos activos. Corregir un error no elimina ese intento de la precisión.</p></section>`,
      "Resultado de la práctica",
    );
    if (lastResult.gameScore) {
      const game = Games.games[lastResult.game];
      const score = lastResult.gameScore;
      host
        .querySelector(".tl-result-metrics")
        .insertAdjacentHTML(
          "afterend",
          `<div class="tl-game-result"><h2>Tu ronda de ${esc(game.title)}</h2><p><strong>${Games.formatScore(lastResult.game, score.correct)}</strong> de una meta de ${lastResult.goal}. ${Games.formatMilestones(lastResult.game, score.milestones)}.</p><p>Mejor racha: ${score.bestStreak} ${score.bestStreak === 1 ? game.singular + " seguida" : game.unit + " seguidas"}. Solo se cuentan unidades completas; los errores corregidos siguen contando en la precisión.</p></div>`,
        );
    }
    run = null;
    host.querySelector("#tl-workspace").focus({ preventScroll: true });
  }

  function virtualKeyboard() {
    const latin = settings.layout === "latam";
    const label = latin
      ? "Español Latinoamérica"
      : settings.layout === "intl"
        ? "US-International"
        : "English (US)";
    const upper = latin
      ? {
          "|": "°",
          1: "!",
          2: '"',
          3: "#",
          4: "$",
          5: "%",
          6: "&",
          7: "/",
          8: "(",
          9: ")",
          0: "=",
          "'": "?",
          "¿": "¡",
          "´": "¨",
          "+": "*",
          "{": "[",
          "}": "]",
          "<": ">",
          ",": ";",
          ".": ":",
          "-": "_",
        }
      : {
          "`": "~",
          1: "!",
          2: "@",
          3: "#",
          4: "$",
          5: "%",
          6: "^",
          7: "&",
          8: "*",
          9: "(",
          0: ")",
          "-": "_",
          "=": "+",
          "[": "{",
          "]": "}",
          "\\": "|",
          ";": ":",
          "'": '"',
          ",": "<",
          ".": ">",
          "/": "?",
        };
    const key = (
      value,
      units = 1,
      text = value.toUpperCase(),
      special = "",
    ) => {
      const shifted = upper[value];
      const mainLabel =
        value === "Backspace"
          ? `<span class="tl-key-word">Backspace</span>${icon("M9 5h12v14H9l-7-7zM12 9l6 6m0-6-6 6")}`
          : esc(text);
      return `<kbd data-key="${esc(value)}" data-finger="${finger(value).index}" style="--key-span:${Math.round(units * 4)}" class="${special || value.length > 1 ? "tl-key-special " + special : ""}${shifted ? " tl-key-dual" : ""}">${shifted ? `<span class="tl-key-secondary">${esc(shifted)}</span>` : ""}<span class="tl-key-main">${mainLabel}</span>${"fj".includes(value) ? '<i aria-hidden="true"></i>' : ""}</kbd>`;
    };
    const letters = (text) =>
      Array.from(text)
        .map((value) => key(value))
        .join("");
    const rows = [
      letters(latin ? "|1234567890'¿" : "`1234567890-=") +
        key("Backspace", 2, "Backspace", "tl-key-backspace"),
      key("Tab", 1.5, "Tab") +
        letters(latin ? "qwertyuiop´+" : "qwertyuiop[]") +
        (latin
          ? key("Enter", 1.5, "Enter", "tl-key-enter-top")
          : key("\\", 1.5)),
      key("CapsLock", 1.75, "Caps") +
        letters(latin ? "asdfghjklñ{}" : "asdfghjkl;'") +
        key(
          "Enter",
          latin ? 1.25 : 2.25,
          latin ? "↵" : "Enter",
          latin ? "tl-key-enter-bottom" : "",
        ),
      key("ShiftLeft", latin ? 1.25 : 2.25, "Shift", "tl-key-shift") +
        letters(latin ? "<zxcvbnm,.-" : "zxcvbnm,./") +
        key("ShiftRight", 2.75, "Shift", "tl-key-shift"),
      key("ControlLeft", 1.25, "Ctrl") +
        key("MetaLeft", 1.25, "Win") +
        key("AltLeft", 1.25, "Alt") +
        key(" ", 6.25, "Space", "tl-space") +
        key("AltRight", 1.25, "Alt") +
        key("MetaRight", 1.25, "Win") +
        key("ContextMenu", 1.25, "Menu") +
        key("ControlRight", 1.25, "Ctrl"),
    ];
    return `<div class="tl-keyboard" role="img" aria-label="Guía del teclado ${label}"><div class="tl-keyboard-header"><span>${ico("keyboard")} ${label}</span><span class="tl-keyboard-status"><span class="tl-key-status-label">Referencia</span><b class="tl-key-status-value">F y J</b></span></div><div class="tl-keyboard-keys">${rows.map((row) => `<div class="tl-key-row">${row}</div>`).join("")}</div><div class="tl-keyboard-foot"><span><i></i> F y J: posición de inicio</span><span>QWERTY</span></div></div>`;
  }
  function finger(char) {
    const special = {
      Tab: 0,
      CapsLock: 0,
      ShiftLeft: 0,
      ControlLeft: 0,
      MetaLeft: 0,
      AltLeft: 4,
      AltRight: 4,
      MetaRight: 8,
      ContextMenu: 8,
      ControlRight: 8,
      ShiftRight: 8,
      Enter: 8,
      Backspace: 8,
    };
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
    const index =
      special[char] ??
      Math.max(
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
    host
      .querySelectorAll(".tl-key-status-label")
      .forEach(
        (label) => (label.textContent = char ? "Siguiente" : "Completado"),
      );
    host
      .querySelectorAll(".tl-key-status-value")
      .forEach(
        (value) =>
          (value.textContent = char
            ? (combo.shift ? "Shift + " : "") +
              (char === " "
                ? "Space"
                : char === "\t"
                  ? "Tab"
                  : char === "\n"
                    ? "Enter"
                    : char.toUpperCase())
            : "Listo"),
      );
    host
      .querySelectorAll(".tl-keyboard")
      .forEach((board) => board.classList.toggle("has-target", !!char));
    const name =
      char === " "
        ? "Space"
        : char === "\t"
          ? "Tab"
          : char === "\n"
            ? "Enter"
            : (char || "").toUpperCase();
    const hint = host.querySelector("#tl-key-hint");
    // El teclado ya muestra "Siguiente"; la pista queda solo para lectores de pantalla.
    hint.classList.toggle("tl-sr-only", settings.keyboard);
    hint.textContent = char
      ? `Siguiente: ${name}${combo.shift ? " con Shift" : ""}${combo.accent ? " (carácter acentuado)" : ""}`
      : "Texto completado";
    const guide = host.querySelector("#tl-finger-guide");
    const shiftText = combo.shift ? `Shift con el meñique ${info.hand === "izquierda" ? "derecho" : "izquierdo"}.` : "Después, vuelve a la fila guía.";
    guide.innerHTML = `<div class="tl-finger-cue">${ico("hand")}<span><strong>${char ? `${esc(info.name)}${info.hand ? ` ${info.hand === "izquierda" ? "izquierdo" : "derecho"}` : ""}` : "Manos en posición inicial"}</strong><span>${char ? esc(shiftText) : "Busca F y J para empezar otra práctica."}</span></span></div><div class="tl-finger-legend" aria-label="Colores por dedo"><span data-finger-tone="pinky">Meñique</span><span data-finger-tone="ring">Anular</span><span data-finger-tone="middle">Medio</span><span data-finger-tone="index-left">Índice izquierdo</span><span data-finger-tone="index-right">Índice derecho</span><span data-finger-tone="thumb">Pulgar</span></div>`;
    const board = host.querySelector(".tl-keyboard-panel .tl-keyboard");
    if (!board || !window.TypingHands) return;
    window.TypingHands.render(board, combo, info, settings.keyboard ? settings.hands : "off");
    if (board !== observedKeyboard && window.ResizeObserver) {
      handObserver?.disconnect();
      observedKeyboard = board;
      handObserver = new ResizeObserver(() => {
        cancelAnimationFrame(handFrame);
        handFrame = requestAnimationFrame(() => {
          if (run?.engine && board.isConnected) {
            const next = run.engine.target[Array.from(run.engine.input).length];
            const combination = keyCombination(next);
            window.TypingHands.render(board, combination, finger(combination.key), settings.keyboard ? settings.hands : "off");
          }
        });
      });
      handObserver.observe(board.querySelector(".tl-keyboard-keys"));
    }
  }
  function showPressedKey(event, pressed) {
    const modifiers = ["Shift", "Control", "Alt", "Meta"];
    const value = modifiers.includes(event.key)
      ? event.code
      : ["Tab", "Enter", "Backspace", "CapsLock", "ContextMenu"].includes(
            event.key,
          )
        ? event.key
        : event.key.length === 1
          ? keyCombination(event.key).key
          : "";
    host.querySelectorAll("kbd[data-key]").forEach((key) => {
      if (key.dataset.key === value)
        key.classList.toggle("tl-key-pressed", pressed);
    });
  }
  function clearPressedKeys() {
    host
      .querySelectorAll(".tl-key-pressed")
      .forEach((key) => key.classList.remove("tl-key-pressed"));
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
  function gameArena(kind) {
    const game = Games.games[kind];
    return `<section class="tl-game-arena" data-game="${kind}" aria-label="Avance del minijuego"><div class="tl-game-arena-heading"><span>${ico(game.icon)} ${game.skill}</span><span id="tl-game-score">0 ${game.unit} correctas</span></div><div class="tl-game-scene"><span class="tl-game-track" aria-hidden="true"></span><span class="tl-game-token" id="tl-game-word"></span><span class="tl-game-landmark" aria-hidden="true">${ico(game.icon)}</span></div><div class="tl-game-arena-foot"><span id="tl-game-note"></span><span id="tl-game-goal"></span></div><progress id="tl-game-goal-progress" max="100" value="0" aria-label="Avance hacia la meta del juego"></progress></section>`;
  }
  function gamesView() {
    const selected = Games.games[gameKind];
    shell(
      `${heading("ELIGE QUÉ QUIERES ENTRENAR", "Juega con un propósito.", "Tres retos de mecanografía: soltura con palabras, precisión con símbolos y ritmo al escribir frases. El tiempo empieza con tu primera tecla.")}<section class="tl-game-options" aria-label="Elige un minijuego">${Object.entries(
        Games.games,
      )
        .map(
          ([id, game]) =>
            `<button type="button" class="tl-game-choice" data-game-kind="${id}" aria-pressed="${gameKind === id}"><div class="tl-game-preview" data-game="${id}"><img src="assets/game-${id}.webp" alt="" loading="eager" decoding="async"></div><strong>${game.title}</strong><p>${game.description}</p><span>${gameKind === id ? "Seleccionado" : "Elegir reto"}</span></button>`,
        )
        .join(
          "",
        )}</section><section class="tl-game-brief" aria-labelledby="tl-game-brief-heading"><div><div class="tl-kicker">${ico(selected.icon)} ${selected.skill}</div><h2 id="tl-game-brief-heading">Cómo jugar a ${selected.title}</h2><p>${selected.instruction}</p></div><p class="tl-caption">Puedes corregir con Backspace. Los errores no quitan los aciertos anteriores. Pausar detiene el reloj.</p></section><section class="tl-panel tl-game-launch"><div><h2>Elige la duración</h2><p>Una ronda de 1, 3 o 5 minutos. No hay vidas ni niveles bloqueados.</p><div class="tl-choice-row" role="group" aria-label="Duración de la ronda">${[60, 180, 300].map((s) => `<button type="button" data-game-time="${s}" aria-pressed="${s === gameSeconds}">${s / 60} ${s === 60 ? "minuto" : "minutos"}</button>`).join("")}</div></div>${button("start-game", "Jugar a " + selected.title, "play", "tl-primary")}</section>`,
      "Minijuegos",
    );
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
      `${heading("ELIGE TU PROPIO CAMINO", "De una tecla<br>a una nueva habilidad.", "Explora las doce etapas en el orden que te sirva. Puedes cambiar de nivel cuando quieras.")}<div class="tl-map-layout"><div class="tl-map">${course.sections
        .map((s, i) => {
          const list = course.lessons.filter((l) => l.section === s.id),
            done = list.filter((l) => progress.best[l.id]).length;
          return `<button type="button" data-section="${s.id}" class="${done === list.length ? "complete" : ""}"><span class="tl-map-number">${String(i + 1).padStart(2, "0")}</span><span><strong>${esc(s.title.split(" / ")[1])}</strong><small>${done} de ${list.length} exploradas / meta ${s.targetWpm} PPM</small></span>${ico(done === list.length ? "check" : "play")}</button>`;
        })
        .join("")}</div><aside class="tl-map-art" aria-hidden="true"><img src="assets/typing-keyboard.webp" alt="" width="1200" height="676" loading="eager" decoding="async"><p>Empieza en F y J. Cada dedo vuelve a su casa.</p></aside></div>`,
      "Mi recorrido",
    );
  }
  function radioGroup(name, legend, options, current) {
    return `<fieldset class="tl-fieldset"><legend>${legend}</legend><div class="tl-radio-row">${options.map(([value, label]) => `<label><input type="radio" name="${name}" value="${value}" ${String(current) === String(value) ? "checked" : ""}><span>${label}</span></label>`).join("")}</div></fieldset>`;
  }
  function settingsContent() {
    return `<div class="tl-settings-grid"><section class="tl-panel"><h2>Lectura y apariencia</h2>${radioGroup(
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
    )}<div class="tl-key-preview" aria-hidden="true">${virtualKeyboard()}</div>${radioGroup(
      "hands",
      "Guía de manos",
      [
        ["over", "Manos sobre el teclado"],
        ["below", "Manos compactas debajo"],
        ["off", "Ocultar manos"],
      ],
      settings.hands,
    )}${[
      ["keyboard", "Mostrar teclado", "Ilumina la siguiente tecla."],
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
      `${heading("ENCUENTRA TU COMODIDAD", "Haz espacio para tu ritmo.", "Ajusta la lectura y el teclado. No hay compras, desbloqueos ni cuenta.")}${settingsContent()}<div class="tl-settings-preview"><p>Vista previa del texto de práctica</p><div class="tl-target">Learn. Create. Share.</div></div>`,
      "Ajustes",
    );
  }
  function postureGuide() {
    const opener = document.activeElement;
    const engine = run?.engine;
    const wasRunning = engine && !engine.paused && !engine.finished;
    if (wasRunning) togglePause(true);
    const dialog = document.createElement("dialog");
    dialog.className = "tl-settings-dialog tl-posture-dialog";
    dialog.setAttribute("aria-labelledby", "tl-posture-title");
    dialog.innerHTML = `<div><h2 id="tl-posture-title">Dales un punto de partida a tus manos</h2><button type="button" class="tl-button" data-close-posture>${ico("close")} Volver</button></div><p class="tl-posture-intro">Busca las marcas de F y J con los índices. Desde ahí, cada dedo encuentra su lugar.</p><figure class="tl-posture-figure"><img src="assets/typing-keyboard.webp" alt="Mano izquierda en A, S, D y F; mano derecha en J, K, L y punto y coma; pulgares cerca de Space." width="1200" height="676" loading="eager" decoding="async"><figcaption>Vista superior de la zona alfabética del teclado US. Las teclas azules forman la posición inicial de tus dedos.</figcaption></figure><div class="tl-posture-placement"><section><h3>Mano izquierda</h3><p><kbd>A</kbd> Meñique <kbd>S</kbd> Anular <kbd>D</kbd> Medio <kbd>F</kbd> Índice</p></section><section><h3>Mano derecha</h3><p><kbd>J</kbd> Índice <kbd>K</kbd> Medio <kbd>L</kbd> Anular <kbd>;</kbd> Meñique</p></section></div><ul class="tl-posture-tips"><li>Deja los dedos suavemente curvados y las muñecas alineadas con los antebrazos.</li><li>Usa un pulgar para Space. Después de alcanzar otra tecla, vuelve a la fila guía.</li><li>Mantén los hombros relajados y mira el texto. Empieza despacio y haz pausas.</li></ul><a class="tl-posture-zoom" href="assets/typing-keyboard.webp" target="_blank" rel="noopener noreferrer">${ico("map")} Abrir la ilustración en grande</a>`;
    host.append(dialog);
    dialog.querySelector("[data-close-posture]").onclick = () => dialog.close();
    dialog.addEventListener(
      "close",
      () => {
        dialog.remove();
        if (wasRunning && run?.engine === engine && !engine.finished)
          togglePause();
        else opener?.focus({ preventScroll: true });
      },
      { once: true },
    );
    dialog.showModal();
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
        panel.innerHTML = `${virtualKeyboard()}<div id="tl-finger-guide" ${settings.hands !== "off" ? "" : "hidden"}></div>`;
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
      "Reporte descargado. No contiene nombres ni el texto de los ejercicios.",
    );
  }
  host.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      const target = viewButton.dataset.view;
      // Los enlaces a otra sección navegan solos; en la misma página solo se cierra la práctica.
      if (target === "settings" && run?.engine) {
        event.preventDefault();
        practiceSettings();
      } else if (target === pageView || viewButton.tagName !== "A") {
        event.preventDefault();
        changeView(target);
      }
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
      host
        .querySelector(`[data-game-kind="${gameKind}"]`)
        .focus({ preventScroll: true });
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
    if (["lessons", "history", "stats"].includes(action))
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
      return changeView(pageView);
    if (action === "practice-settings") return practiceSettings();
    if (action === "posture") return postureGuide();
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
      remember({ play: gameKind }, "?play=" + gameKind);
      return startRun(
        {
          id: "game-" + gameKind,
          title: Games.games[gameKind].title,
          targetWpm: Games.games[gameKind].targetWpm,
          minAccuracy: 90,
        },
        Games.createText(gameKind),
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
    // Vista previa en vivo del teclado: también dentro del diálogo de ajustes de práctica.
    host
      .querySelectorAll(".tl-key-preview")
      .forEach((preview) => (preview.innerHTML = virtualKeyboard()));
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
    if (run?.engine) run.engine.pause();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && run?.engine && !run.engine.finished)
      ticker = setInterval(tick, 150);
  });
  addEventListener("popstate", (event) => {
    if (!course) return;
    if (event.state?.lesson) openLesson(event.state.lesson);
    else showView(pageView);
  });
  async function load() {
    host.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(
        new URL("data/typing-curriculum.json", document.baseURI),
      );
      if (!response.ok) throw Error();
      course = Core.validateCurriculum(await response.json());
      const lesson = new URLSearchParams(location.search).get("lesson");
      if (lesson && course.lessons.some((l) => l.id === lesson)) {
        history.replaceState({ typing: 1, lesson }, "");
        openLesson(lesson);
      } else showView(pageView);
    } catch {
      host.innerHTML = `<section class="tl-panel tl-empty"><h1>No pudimos abrir las lecciones</h1><p>Revisa la conexión y vuelve a intentarlo.</p>${button("retry-load", "Volver a cargar", "reset", "tl-primary")}<a href="pages/classes.html">Volver al campus</a></section>`;
    } finally {
      host.setAttribute("aria-busy", "false");
    }
  }
  load();
})();
