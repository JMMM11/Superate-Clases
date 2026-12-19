const { test } = require("node:test");
const assert = require("node:assert/strict");
const Games = require("../typing/typing-games.js");

test("Game results require the visible unit goal and accuracy, with partial credit for progress", () => {
  const text = "color: blue;\nreturn value;";
  const challenge = Games.createChallenge("code", text, 60);
  assert.equal(Games.evaluate(challenge, text, 95).passed, true);
  assert.equal(Games.evaluate(challenge, text, 95).stars, 5);
  assert.equal(Games.evaluate(challenge, text, 80).passed, false);
  assert.equal(Games.evaluate(challenge, "color: blue;\n", 100).passed, false);
  assert.equal(Games.evaluate(challenge, "", 100).stars, 0);
});

test("Word games count complete correct words and corrections without duplicate credit", () => {
  const challenge = Games.createChallenge(
    "balloons",
    "learn build create share think future",
    60,
  );
  assert.equal(Games.score(challenge, "learn").correct, 0);
  assert.equal(Games.score(challenge, "learnx").correct, 0);
  assert.equal(Games.score(challenge, "learn ").correct, 1);
  assert.equal(Games.score(challenge, "learn ").correct, 1);
  assert.equal(
    Games.score(challenge, "learn build create share think ").milestones,
    1,
  );
  const wrong = Games.score(challenge, "learn buXld create ");
  assert.equal(wrong.correct, 2);
  assert.equal(wrong.bestStreak, 1);
  assert.equal(Games.score(challenge, "learn build create ").bestStreak, 3);
  assert.equal(Games.score(challenge, "").correct, 0);
});

test("Code game requires a whole exact line, symbols, spacing and Enter", () => {
  const challenge = Games.createChallenge(
    "code",
    "const score = 0;\ncolor: blue;",
    60,
  );
  assert.equal(Games.score(challenge, "const score = 0;").correct, 0);
  assert.equal(Games.score(challenge, "const score = 0; ").correct, 0);
  assert.equal(Games.score(challenge, "const score = 0;\n").correct, 1);
  assert.equal(Games.score(challenge, "const score = O;\n").correct, 0);
  const result = Games.score(challenge, "const score = 0;\ncolor: blue;");
  assert.equal(result.correct, 2);
  assert.equal(result.milestones, 2);
  assert.equal(result.percent, 100);
});

test("Sprint has coherent phrases and ten-word checkpoints; round goals scale with duration", () => {
  const text = Games.createText("sprint");
  assert.ok(
    text.startsWith(
      "Every small step helps you learn something new. Take your time",
    ),
  );
  const challenge = Games.createChallenge("sprint", text, 60);
  const firstTen = challenge.units[9].end + 1;
  assert.equal(Games.score(challenge, text.slice(0, firstTen)).milestones, 1);
  assert.equal(challenge.goal, 25);
  assert.equal(Games.createChallenge("sprint", text, 300).goal, 125);
  assert.ok(
    Games.createText("code", () => 0).startsWith(
      "<h1>Hello!</h1>\n<h1>Hello!</h1>",
    ),
  );
  assert.equal(Games.createChallenge("balloons", "a b", 300).goal, 2);
});
