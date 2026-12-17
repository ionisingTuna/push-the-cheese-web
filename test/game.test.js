"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  WIN_SCORE,
  PUSH_STEP,
  scoreWord,
  announcePlan,
  applyGoal,
  winnerOf,
  pushOutcome
} = require("../game.js");

test("scoreWord matches the original voice lines", () => {
  assert.equal(scoreWord(0), "nil");
  assert.equal(scoreWord(1), "one");
  assert.equal(scoreWord(2), "two");
  assert.equal(scoreWord(3), "nil"); // 3 ends the game, never read out
});

test("tied scores get their own call", () => {
  assert.deepEqual(announcePlan(1, 1), ["one all"]);
  assert.deepEqual(announcePlan(2, 2), ["two all"]);
});

test("untied scores are read red first, then blue", () => {
  assert.deepEqual(announcePlan(1, 0), ["one", "nil"]);
  assert.deepEqual(announcePlan(0, 2), ["nil", "two"]);
  assert.deepEqual(announcePlan(2, 1), ["two", "one"]);
});

test("applyGoal increments only the scoring side", () => {
  assert.deepEqual(applyGoal({ red: 0, blue: 0 }, "red"), { red: 1, blue: 0 });
  assert.deepEqual(applyGoal({ red: 2, blue: 1 }, "blue"), { red: 2, blue: 2 });
});

test("first to WIN_SCORE wins", () => {
  assert.equal(WIN_SCORE, 3);
  assert.equal(winnerOf({ red: 3, blue: 1 }), "red");
  assert.equal(winnerOf({ red: 0, blue: 3 }), "blue");
  assert.equal(winnerOf({ red: 2, blue: 2 }), null);
});

test("a tap moves the cheese one PUSH_STEP in the tapper's direction", () => {
  const width = 800;
  const centre = width / 2;
  assert.deepEqual(pushOutcome(centre, 1, 0, width, 64), { x: centre + PUSH_STEP, goal: null });
  assert.deepEqual(pushOutcome(centre, -1, 0, width, 64), { x: centre - PUSH_STEP, goal: null });
});

test("red scores past the right edge, blue past the left", () => {
  const width = 800;
  const cheeseSize = 64;
  // one tap short of the line: no goal
  assert.equal(pushOutcome(width - cheeseSize / 2 - PUSH_STEP, 1, 0, width, cheeseSize).goal, null);
  // on the line and beyond: goal
  assert.equal(pushOutcome(width - cheeseSize / 2, 1, 0, width, cheeseSize).goal, "red");
  assert.equal(pushOutcome(cheeseSize / 2, -1, 0, width, cheeseSize).goal, "blue");
  assert.equal(pushOutcome(cheeseSize / 2 + PUSH_STEP, -1, 0, width, cheeseSize).goal, null);
});

test("a full game plays out: red reaches 3 and wins", () => {
  const width = 800;
  let x = width / 2;
  let scores = { red: 0, blue: 0 };
  while (!winnerOf(scores)) {
    const outcome = pushOutcome(x, 1, 0, width, 64);
    x = outcome.x;
    if (outcome.goal) {
      scores = applyGoal(scores, outcome.goal);
      x = width / 2; // cheese resets to centre after a goal
    }
  }
  assert.deepEqual(scores, { red: 3, blue: 0 });
  assert.equal(winnerOf(scores), "red");
});
