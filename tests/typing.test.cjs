const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Core = require("../typing/typing-engine.js");
const curriculum = JSON.parse(
  fs.readFileSync(
    require("node:path").join(__dirname, "../data/typing-curriculum.json"),
    "utf8",
  ),
);

test("PPM counts correct positions and excludes paused time", () => {
  let time = 0;
  const session = new Core.Session("hello world", { now: () => time });
  session.update("h");
  time = 30000;
  session.update("hello");
  assert.equal(session.stats().wpm, 2);
  session.pause();
  time += 120000;
  assert.equal(session.stats().seconds, 30);
  assert.equal(session.update("hello world").entered, 5);
  session.resume();
  time += 30000;
  session.update("hello world");
  const result = session.finish();
  assert.equal(result.seconds, 60);
  assert.equal(result.wpm, 2);
  assert.equal(result.accuracy, 100);
  assert.equal(result.passed, true);
});
test("Correcting a letter preserves attempt accuracy and weak-key history", () => {
  let time = 0;
  const session = new Core.Session("fj", { now: () => time, minAccuracy: 90 });
  session.update("x");
  session.update("");
  session.update("f");
  time = 10000;
  session.update("fj");
  const result = session.finish();
  assert.equal(result.attempts, 3);
  assert.equal(result.errors, 1);
  assert.equal(result.correct, 2);
  assert.equal(result.accuracy, 66.67);
  assert.equal(result.errorsByKey.f, 1);
  assert.equal(result.passed, false);
  assert.equal(result.stars, 0);
});
test("Accented characters normalize, Tab and line breaks are preserved", () => {
  const session = new Core.Session("á\tñ\ncafé", { now: () => 0 });
  session.update("a\u0301\tn\u0303\ncafe\u0301");
  assert.equal(session.stats().correct, 8);
  assert.equal(session.stats().progress, 100);
  assert.equal(session.stats().errors, 0);
});
test("Timers do not run before the first character; finished sessions cannot change", () => {
  let time = 0;
  const session = new Core.Session("test", { now: () => time });
  time = 60000;
  assert.equal(session.duration(), 0);
  session.update("t");
  time += 1000;
  const result = session.finish(true);
  assert.equal(result.seconds, 1);
  session.update("test");
  session.resume();
  time += 10000;
  assert.equal(session.stats().entered, 1);
  assert.equal(session.duration(), 1000);
  assert.equal(result.passed, false);
});
test("Star scores reward meeting both the speed target and accuracy", () => {
  let time = 0;
  const session = new Core.Session("a".repeat(100), {
    now: () => time,
    targetWpm: 20,
    minAccuracy: 90,
  });
  session.update("a");
  time = 60000;
  session.update("a".repeat(100));
  assert.equal(session.finish().stars, 5);
});
test("All curriculum levels are open; first three rows include practice and dynamic reviews", () => {
  assert.equal(Core.validateCurriculum(curriculum), curriculum);
  assert.equal(curriculum.defaultLayout, "us");
  assert.equal(curriculum.lessons.length, 94);
  for (const section of ["home", "upper", "lower"]) {
    const rows = curriculum.lessons.filter((l) => l.section === section);
    for (const type of ["keys", "review", "practice", "game", "dynamic"])
      assert.ok(
        rows.some((l) => l.type === type),
        section + " / " + type,
      );
  }
  assert.ok(
    curriculum.lessons.some(
      (l) => l.id === "lower-tab" && l.text.includes("\t"),
    ),
  );
  assert.ok(curriculum.lessons.some((l) => l.targetWpm === 75));
  assert.throws(() =>
    Core.validateCurriculum({
      ...curriculum,
      lessons: [curriculum.lessons[0], curriculum.lessons[0]],
    }),
  );
});
test("Adaptive practice selects difficult keys from the current lesson", () => {
  const text = Core.dynamicText("fj ", { f: 8, x: 90 }, 40);
  assert.ok(text.length >= 40);
  assert.match(text, /^[f ]+$/);
  assert.equal(text.includes("x"), false);
});
test("Session progress is anonymous and only successful attempts update best results", () => {
  const progress = Core.createProgress();
  assert.deepEqual(Object.keys(progress), ["history", "best"]);
  Core.record(
    progress,
    { passed: false, stars: 0, accuracy: 50, wpm: 100 },
    "home-fj",
  );
  assert.equal(Object.keys(progress.best).length, 0);
  Core.record(
    progress,
    { passed: true, stars: 4, accuracy: 95, wpm: 20 },
    "home-fj",
  );
  Core.record(
    progress,
    { passed: true, stars: 3, accuracy: 99, wpm: 18 },
    "home-fj",
  );
  assert.equal(progress.best["home-fj"].wpm, 20);
  assert.equal(progress.best["home-fj"].accuracy, 99);
  assert.equal(progress.best["home-fj"].stars, 4);
});
