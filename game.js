/*
 * Push the Cheese - web version
 *
 * A port of Push the Cheese 2 (Solar2D/Lua, private repo ionisingTuna/push-the-cheese-2).
 * Two players, one screen. Each player taps their own half to shove the cheese
 * toward the opponent's edge. First to 3 wins. The score is read aloud,
 * red side first - the original used recorded voice lines; this version uses
 * the Web Speech API.
 */
"use strict";

/* ------------------------------------------------------------------ *
 * Pure game logic (shared with the node tests - no DOM in here)
 * ------------------------------------------------------------------ */

var WIN_SCORE = 3;
var PUSH_STEP = 15; // pixels the cheese moves per tap, same as the original

function scoreWord(score) {
  if (score === 1) return "one";
  if (score === 2) return "two";
  return "nil";
}

// What gets said after a goal: tied scores get their own call
// ("one all", "two all"), otherwise red first then blue.
function announcePlan(redScore, blueScore) {
  if (redScore === 1 && blueScore === 1) return ["one all"];
  if (redScore === 2 && blueScore === 2) return ["two all"];
  return [scoreWord(redScore), scoreWord(blueScore)];
}

// side: "red" scored (cheese passed the right edge) or "blue" (left edge).
// Returns the new { red, blue } scores.
function applyGoal(scores, side) {
  var next = { red: scores.red, blue: scores.blue };
  if (side === "red") next.red += 1;
  else next.blue += 1;
  return next;
}

function winnerOf(scores) {
  if (scores.red >= WIN_SCORE) return "red";
  if (scores.blue >= WIN_SCORE) return "blue";
  return null;
}

// Where the cheese lands after one tap, and whether that tap scored.
// direction: 1 (red pushed right) or -1 (blue pushed left).
// Returns { x, goal: "red" | "blue" | null }.
function pushOutcome(x, direction, leftEdge, rightEdge, cheeseSize) {
  var nextX = x + direction * PUSH_STEP;
  if (nextX > rightEdge - cheeseSize / 2) return { x: nextX, goal: "red" };
  if (nextX < leftEdge + cheeseSize / 2) return { x: nextX, goal: "blue" };
  return { x: nextX, goal: null };
}

var logic = {
  WIN_SCORE: WIN_SCORE,
  PUSH_STEP: PUSH_STEP,
  scoreWord: scoreWord,
  announcePlan: announcePlan,
  applyGoal: applyGoal,
  winnerOf: winnerOf,
  pushOutcome: pushOutcome
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = logic;
}

/* ------------------------------------------------------------------ *
 * Browser wiring
 * ------------------------------------------------------------------ */

if (typeof window !== "undefined" && typeof document !== "undefined") {
  (function () {
    var CHEESE_SIZE = 64;

    var board = document.getElementById("board");
    var cheeseEl = document.getElementById("cheese");
    var redText = document.getElementById("score-red");
    var blueText = document.getElementById("score-blue");
    var overlay = document.getElementById("overlay");
    var overlayTitle = document.getElementById("overlay-title");
    var overlayBody = document.getElementById("overlay-body");
    var overlayButton = document.getElementById("overlay-button");

    var scores = { red: 0, blue: 0 };
    var cheeseX; // logical centre position, in px from the board's left edge
    var gameOver = false;

    function centreX() {
      return board.clientWidth / 2;
    }

    function renderCheese() {
      cheeseEl.style.left = cheeseX + "px";
    }

    function updateScoreboard() {
      redText.textContent = String(scores.red);
      blueText.textContent = String(scores.blue);
    }

    function say(text, delayMs) {
      if (!("speechSynthesis" in window)) return;
      window.setTimeout(function () {
        var utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
      }, delayMs || 0);
    }

    function announceScore() {
      var plan = announcePlan(scores.red, scores.blue);
      plan.forEach(function (text, index) {
        say(text, index * 1000); // red first, blue after a beat
      });
    }

    function showOverlay(title, body, buttonLabel) {
      overlayTitle.textContent = title;
      overlayBody.textContent = body;
      overlayButton.textContent = buttonLabel;
      overlay.classList.remove("hidden");
    }

    function resetGame() {
      scores = { red: 0, blue: 0 };
      cheeseX = centreX();
      gameOver = false;
      updateScoreboard();
      renderCheese();
    }

    function capitalise(name) {
      return name.charAt(0).toUpperCase() + name.slice(1);
    }

    function onWin(winner) {
      gameOver = true;
      var name = capitalise(winner);
      say(name + " wins");
      showOverlay(name + " Wins", name + " Wins", "OK");
    }

    function goal(side) {
      scores = applyGoal(scores, side);
      cheeseX = centreX();
      updateScoreboard();
      renderCheese();

      var winner = winnerOf(scores);
      if (winner) onWin(winner);
      else announceScore();
    }

    function pushCheese(direction) {
      var outcome = pushOutcome(cheeseX, direction, 0, board.clientWidth, CHEESE_SIZE);
      cheeseX = outcome.x;
      if (outcome.goal) goal(outcome.goal);
      else renderCheese();
    }

    // Tap your own half to shove the cheese toward the opponent's edge.
    // Red is on the left and pushes right; blue is on the right and pushes left.
    board.addEventListener("pointerdown", function (event) {
      if (gameOver || !overlay.classList.contains("hidden")) return;
      pushCheese(event.clientX < centreX() ? 1 : -1);
    });

    // Keyboard: A for red, L for blue (desktop stand-in for two thumbs).
    document.addEventListener("keydown", function (event) {
      if (gameOver || !overlay.classList.contains("hidden")) return;
      if (event.key === "a" || event.key === "A") pushCheese(1);
      else if (event.key === "l" || event.key === "L") pushCheese(-1);
    });

    overlayButton.addEventListener("click", function (event) {
      event.stopPropagation();
      overlay.classList.add("hidden");
      if (gameOver) resetGame();
    });

    window.addEventListener("resize", function () {
      cheeseX = Math.min(Math.max(cheeseX, 0), board.clientWidth);
      renderCheese();
    });

    resetGame();
  })();
}
