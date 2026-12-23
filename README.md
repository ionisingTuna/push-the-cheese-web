# Push the Cheese (web)

> Promo video: [Watch the 8 second promo](promo/promo.mp4)

Two players, one screen. Each player taps their own half of the screen to
shove the cheese toward the opponent's edge. Get the cheese past the edge to
score. First to 3 wins.

A web port of **Push the Cheese 2** (Solar2D/Lua, private repo
`ionisingTuna/push-the-cheese-2`). Same rules, same 15-pixels-per-tap shove.

## Screenshots

![Push the Cheese board with Red leading Blue by one point](./two-player-match.png)

A local two-player match after Red scores the first point.

## Run it

No build step, no dependencies - it's a static page:

- open `index.html` in a browser, or
- serve the folder (`python3 -m http.server`, `npx serve`, ...) and open the URL.

Landscape works best. Made for touch, but a mouse or keyboard works too.

## Controls

- **Red** (left half): tap/click the left half, or press `A`
- **Blue** (right half): tap/click the right half, or press `L`

## Sound

The original played recorded voice lines for the score ("nil", "one", "two",
"one all", "two all", "red wins", "blue wins"). Those recordings stay in the
original repo; this version reads the same calls aloud with the Web Speech
API (`speechSynthesis`). On a browser without speech synthesis the game plays
fine silently.

## Development

- `npm run check` - syntax-check `game.js`
- `npm test` - run the game-logic tests (`node:test`, no dependencies)

`game.js` keeps the game logic (scoring, announcements, win condition, tap
physics) in pure functions at the top so the tests can exercise it without a
browser; the DOM wiring sits below. CI runs both commands on every push and
pull request.

## Architecture

```mermaid
flowchart TD
    A["index.html and style.css: game screen and controls"] --> B["game.js: handle input and update play state"]
    B --> C["Move players and check cheese, hazards and outcomes"]
    C --> D["Update the page and play available sounds"]
    E["Node tests"] --> F["Exported game logic without the browser UI"]
```

## Local setup

```mermaid
flowchart TD
    A["Download or clone the repo"] --> B["Open index.html or serve the folder locally"]
    A --> C["Node.js: npm run check"]
    A --> D["Node.js: npm test"]
```
