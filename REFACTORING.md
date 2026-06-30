# Refactoring Plan

## Approach

Splitting `src/main.js` (1143 lines) into ES Modules. Using `type="module"` in `index.html` — no build step required.

## Target Module Structure

- `constants.js` - all shared game constants
- `state.js` — all shared game data (variables, entity positions)
- `audio.js` — all sound objects and playback functions
- `drawing.js` — `draw`, `drawGhost`, `drawMaze`
- `movement.js` — `ghostMovement`, `move`, `isWall`, grid helpers
- `main.js` — game loop (`init`, `step`, `update`, `restart`)

## Key Decision

All modules import shared state directly from `state.js` rather than receiving it as function arguments. Keeps function signatures clean; acceptable coupling since state always exists.

## Progress

- [x] `constants.js`
- [x] `state.js`
- [x] `audio.js`
- [x] `drawing.js`
- [x] `movement.js`
- [x] `main.js` (trim down)
- [x] Update `index.html` to use `type="module"`

## Blocker: read-only imported bindings

`main.js` needs to reassign state variables like `gameState`, `score`, `livesRemaining` etc. throughout `init()`, `update()`, and `restart()`. But imported `let` bindings are read-only — you cannot do `gameState = playing` from another module.

This was discovered previously when `audio.js` tried to reassign `currentSirenIndex` (imported from `state.js`) and got a TypeError. The fix there was to make those variables private to `audio.js`. But `gameState`, `score`, etc. are read by multiple modules, so they can't be hidden away.

**To resolve next session:** decide on an approach. Options:
1. Export setter functions from `state.js` (e.g. `export function setGameState(val) { gameState = val; }`) for every variable that `main.js` mutates
2. Group all mutable state into a single exported object so mutations are property assignments (`state.gameState = playing`) rather than variable reassignments

## Session Notes

- Started from commit: "Pac-man game before refactoring"
