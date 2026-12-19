/* Retos originales de mecanografía. El código mostrado es texto, nunca se ejecuta. */
(function (root) {
  "use strict";
  const games = {
    balloons: {
      title: "Ideas al vuelo",
      icon: "spark",
      skill: "Soltura con palabras",
      description:
        "Completa palabras cortas en inglés y reúne una idea por cada cinco aciertos.",
      instruction:
        "Escribe cada palabra y pulsa Space. Solo cuentan las palabras completas y correctas; usa Backspace para corregir.",
      unit: "palabras",
      singular: "palabra",
      milestone: ["idea reunida", "ideas reunidas"],
      goalPerMinute: 20,
      targetWpm: 20,
      samples: [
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
        "team",
        "dream",
        "think",
        "help",
        "code",
      ],
    },
    code: {
      title: "Código en órbita",
      icon: "keyboard",
      skill: "Símbolos y mayúsculas",
      description:
        "Reconstruye líneas de HTML, CSS y JavaScript, incluidos sus signos y espacios.",
      instruction:
        "Copia cada línea y pulsa Enter. Respeta mayúsculas, espacios, comillas y símbolos. Cada línea exacta completa un módulo.",
      unit: "líneas",
      singular: "línea",
      milestone: ["módulo completado", "módulos completados"],
      goalPerMinute: 4,
      targetWpm: 15,
      samples: [
        "<h1>Hello!</h1>",
        "<button>Start</button>",
        "color: blue;",
        "display: flex;",
        "gap: 12px;",
        "const score = 0;",
        "let ready = true;",
        "return value;",
        'console.log("Hi");',
        "padding: 16px;",
      ],
    },
    sprint: {
      title: "La milla extra",
      icon: "flag",
      skill: "Ritmo con frases",
      description:
        "Recorre un texto con sentido. Cada diez palabras correctas alcanzas una nueva estación.",
      instruction:
        "Copia las frases completas con sus mayúsculas y puntos. Cada diez palabras correctas suman una estación; sigue a tu ritmo hasta que termine el tiempo.",
      unit: "palabras",
      singular: "palabra",
      milestone: ["estación alcanzada", "estaciones alcanzadas"],
      goalPerMinute: 25,
      targetWpm: 25,
      samples: [
        "Every small step helps you learn something new.",
        "Take your time and keep your hands relaxed.",
        "A good idea grows when you share it.",
        "Build a little, test your work, and try again.",
        "Your next project can start with one question.",
        "Help a classmate and keep moving forward.",
      ],
    },
  };
  function createText(kind, random = Math.random) {
    const game = games[kind] || games.balloons;
    if (kind === "sprint")
      return Array.from(
        { length: 400 },
        (_, i) => game.samples[i % game.samples.length],
      ).join(" ");
    const separator = kind === "code" ? "\n" : " ";
    return Array.from(
      { length: kind === "code" ? 400 : 3500 },
      () => game.samples[Math.floor(random() * game.samples.length)],
    ).join(separator);
  }
  function createChallenge(kind, text, seconds) {
    const game = games[kind] || games.balloons;
    const source = text.normalize("NFC");
    const units = Array.from(
      source.matchAll(kind === "code" ? /[^\n]+/g : /\S+/g),
      (match) => ({
        text: match[0],
        start: match.index,
        end: match.index + match[0].length,
      }),
    );
    return {
      kind,
      source,
      units,
      goal: Math.min(
        units.length,
        Math.ceil((game.goalPerMinute * (seconds || 60)) / 60),
      ),
    };
  }
  function score(challenge, input) {
    const typed = input.normalize("NFC");
    let correct = 0,
      streak = 0,
      bestStreak = 0;
    for (const unit of challenge.units) {
      if (
        typed.length <= unit.end &&
        !(typed.length === unit.end && unit.end === challenge.source.length)
      )
        break;
      if (
        typed.slice(unit.start, unit.end) === unit.text &&
        (unit.end === challenge.source.length ||
          typed[unit.end] === challenge.source[unit.end])
      ) {
        correct++;
        streak++;
        bestStreak = Math.max(bestStreak, streak);
      } else streak = 0;
    }
    const active = challenge.units.find((unit) => unit.end >= typed.length);
    return {
      correct,
      streak,
      bestStreak,
      prompt: active?.text || "Recorrido completo",
      milestones: Math.floor(
        correct /
          (challenge.kind === "code"
            ? 1
            : challenge.kind === "sprint"
              ? 10
              : 5),
      ),
      percent: Math.min(
        100,
        challenge.goal ? Math.floor((correct / challenge.goal) * 100) : 0,
      ),
    };
  }
  const formatScore = (kind, count) =>
    `${count} ${count === 1 ? games[kind].singular : games[kind].unit} ${count === 1 ? "correcta" : "correctas"}`;
  const formatMilestones = (kind, count) =>
    `${count} ${games[kind].milestone[count === 1 ? 0 : 1]}`;
  function evaluate(challenge, input, accuracy, minAccuracy = 90) {
    const result = score(challenge, input);
    const passed = result.correct >= challenge.goal && accuracy >= minAccuracy;
    const ratio = Math.min(
      result.correct / Math.max(1, challenge.goal),
      accuracy / minAccuracy,
    );
    return {
      ...result,
      passed,
      stars: passed
        ? 5
        : result.correct
          ? Math.max(1, Math.min(4, Math.floor(ratio * 4)))
          : 0,
    };
  }
  const api = {
    games,
    createText,
    createChallenge,
    score,
    evaluate,
    formatScore,
    formatMilestones,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.TypingGames = api;
})(typeof window !== "undefined" ? window : globalThis);
