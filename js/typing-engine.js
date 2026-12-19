/* Motor independiente del DOM. Un carácter equivale a una posición Unicode NFC. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TypingCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const normalize = (text) =>
    String(text).normalize("NFC").replace(/\r\n?/g, "\n");
  const defaults = {
    theme: "campus",
    appearance: "light",
    font: "mono",
    fontSize: 28,
    keyboard: true,
    hands: true,
    sound: false,
    contrast: false,
    layout: "us",
    keyStyle: "classic",
  };
  const themes = [
    { id: "campus", name: "Campus", description: "Luz y azul Supérate" },
    { id: "botanical", name: "Jardín", description: "Un espacio más natural" },
    {
      id: "blueprint",
      name: "Plano digital",
      description: "Una cuadrícula para concentrarte",
    },
  ];
  class Session {
    constructor(
      text,
      { now = () => performance.now(), targetWpm = 21, minAccuracy = 90 } = {},
    ) {
      this.text = normalize(text);
      this.target = Array.from(this.text);
      this.now = now;
      this.targetWpm = targetWpm;
      this.minAccuracy = minAccuracy;
      this.input = "";
      this.attempts = 0;
      this.errors = 0;
      this.errorsByKey = {};
      this.corrected = new Set();
      this.started = null;
      this.elapsed = 0;
      this.paused = false;
      this.finished = false;
    }
    duration() {
      return (
        this.elapsed +
        (this.started === null ? 0 : Math.max(0, this.now() - this.started))
      );
    }
    update(value) {
      if (this.paused || this.finished) return this.stats();
      const next = Array.from(normalize(value)).slice(0, this.target.length);
      const prev = Array.from(this.input);
      let prefix = 0;
      while (
        prefix < prev.length &&
        prefix < next.length &&
        prev[prefix] === next[prefix]
      )
        prefix++;
      let suffix = 0;
      while (
        suffix < prev.length - prefix &&
        suffix < next.length - prefix &&
        prev[prev.length - 1 - suffix] === next[next.length - 1 - suffix]
      )
        suffix++;
      if (next.length - suffix > prefix && this.started === null)
        this.started = this.now();
      for (let i = prefix; i < next.length - suffix; i++) {
        this.attempts++;
        if (next[i] !== this.target[i]) {
          this.errors++;
          this.corrected.add(i);
          const key = this.target[i];
          this.errorsByKey[key] = (this.errorsByKey[key] || 0) + 1;
        }
      }
      this.input = next.join("");
      return this.stats();
    }
    pause() {
      if (this.started !== null)
        this.elapsed += Math.max(0, this.now() - this.started);
      this.started = null;
      this.paused = true;
    }
    resume() {
      if (this.finished) return;
      this.paused = false;
      if (this.attempts) this.started = this.now();
    }
    stats() {
      const input = Array.from(this.input);
      const correct = input.reduce(
        (sum, letter, i) => sum + Number(letter === this.target[i]),
        0,
      );
      const seconds = this.duration() / 1000;
      const accuracy = this.attempts
        ? Math.round((10000 * (this.attempts - this.errors)) / this.attempts) /
          100
        : 100;
      const wpm = seconds >= 1 ? Math.round(correct / 5 / (seconds / 60)) : 0;
      return {
        correct,
        entered: input.length,
        total: this.target.length,
        attempts: this.attempts,
        errors: this.errors,
        seconds,
        accuracy,
        wpm,
        progress: this.target.length
          ? Math.round((input.length / this.target.length) * 100)
          : 0,
      };
    }
    finish(timed = false) {
      this.pause();
      this.finished = true;
      const stats = this.stats();
      const passed =
        (timed ? stats.correct >= 20 : stats.entered === stats.total) &&
        stats.accuracy >= this.minAccuracy;
      const stars = passed
        ? Math.min(
            5,
            Math.max(
              1,
              Math.round(
                3 * Math.min(stats.wpm / this.targetWpm, 1) +
                  (2 * stats.accuracy) / 100,
              ),
            ),
          )
        : 0;
      return { ...stats, passed, stars, errorsByKey: { ...this.errorsByKey } };
    }
  }
  function createProgress() {
    return { history: [], best: {} };
  }
  function dynamicText(keys, errors, length = 90) {
    const available = Array.from(
      new Set(Array.from(keys).filter((k) => k !== " " && k !== "\t")),
    );
    const weak = available
      .filter((k) => errors[k])
      .sort((a, b) => errors[b] - errors[a]);
    const pool = (weak.length ? weak.slice(0, 5) : available).slice(0, 12);
    if (!pool.length) return "fj fj jf jf fj jf";
    const words = [];
    for (let i = 0; words.join(" ").length < length; i++)
      words.push(
        Array.from(
          { length: 2 + (i % 3) },
          (_, j) => pool[(i * 3 + j) % pool.length],
        ).join(""),
      );
    return words.join(" ");
  }
  function record(student, result, lessonId) {
    if (lessonId && result.passed) {
      const old = student.best[lessonId];
      student.best[lessonId] = {
        passed: true,
        stars: Math.max(old?.stars || 0, result.stars),
        wpm: Math.max(old?.wpm || 0, result.wpm),
        accuracy: Math.max(old?.accuracy || 0, result.accuracy),
      };
    }
  }
  function dateKey(value = new Date()) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Panama",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(value));
  }
  function summary(student) {
    const history = student.history.filter((h) => !h.intro);
    const weak = {};
    for (const h of history)
      for (const [key, count] of Object.entries(h.errorsByKey || {}))
        weak[key] = (weak[key] || 0) + count;
    return {
      history,
      weak,
      seconds: history.reduce((n, h) => n + h.seconds, 0),
      correct: history.reduce((n, h) => n + h.correct, 0),
      maxWpm: Math.max(0, ...history.map((h) => h.wpm)),
    };
  }
  function validateCurriculum(data) {
    if (
      data?.version !== 1 ||
      !Array.isArray(data.sections) ||
      !Array.isArray(data.lessons) ||
      !data.lessons.length
    )
      throw Error("Currículo no válido.");
    const sections = new Set();
    const ids = new Set();
    for (const section of data.sections) {
      if (
        !section ||
        typeof section.id !== "string" ||
        !/^[a-z0-9-]+$/.test(section.id) ||
        sections.has(section.id) ||
        typeof section.title !== "string" ||
        !section.title.trim() ||
        typeof section.description !== "string" ||
        !Number.isFinite(section.targetWpm) ||
        section.targetWpm < 1
      )
        throw Error("Etapa no válida.");
      sections.add(section.id);
    }
    for (const lesson of data.lessons) {
      if (
        !lesson ||
        typeof lesson.id !== "string" ||
        !/^[a-z0-9-]+$/.test(lesson.id) ||
        ids.has(lesson.id) ||
        !sections.has(lesson.section) ||
        typeof lesson.title !== "string" ||
        !lesson.title.trim() ||
        !["intro", "keys", "review", "practice", "game", "dynamic"].includes(
          lesson.type,
        ) ||
        typeof lesson.text !== "string" ||
        !lesson.text.length ||
        lesson.text.length > 50000 ||
        typeof lesson.keys !== "string" ||
        !Number.isFinite(lesson.targetWpm) ||
        lesson.targetWpm < 1 ||
        !Number.isFinite(lesson.minAccuracy) ||
        lesson.minAccuracy < 0 ||
        lesson.minAccuracy > 100
      )
        throw Error("Revisa la lección " + lesson?.id);
      ids.add(lesson.id);
    }
    return data;
  }
  return {
    Session,
    normalize,
    defaults,
    themes,
    createProgress,
    dynamicText,
    record,
    summary,
    validateCurriculum,
    dateKey,
  };
});
