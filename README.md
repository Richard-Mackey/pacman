# Pac-Man

A browser-based Pac-Man clone built with vanilla JavaScript and the Canvas API. Fully playable on desktop and mobile.

## Running

```
npx serve
```

Then open `http://localhost:3000` in your browser.

## Controls

**Desktop**
- **Arrow keys** — move Pac-Man
- **Any key** — start the game
- **Restart button** — restart after game over
- **Pause button** — pause/resume

**Mobile / touch devices**
- **On-screen D-pad** — move Pac-Man (first tap also starts the game)
- **Restart / Pause buttons** — same as desktop

## Features

### Gameplay
- 10 levels with increasing ghost speed
- 4 ghosts with individual AI behaviours (Blinky, Pinky, Clyde, Inky)
- Ghost scatter/chase mode cycle (7s scatter → 20s chase, repeating)
- Frightened mode on power pellet, with intro jingle → looping music transition
- Ghosts flash when the frightened timer is nearly up
- Ghost chain scoring: 200 → 400 → 800 → 1600 per ghost eaten in one power pellet
- Score popups displayed at ghost position when eaten
- 4 lives, with an extra life awarded at 10,000 points
- High score persisted via `localStorage`
- Tunnel wraparound on left/right edges
- Pause/resume, freezing all gameplay and correctly restoring whichever audio (siren, frightened, or eyes) was playing beforehand

### Mobile support
- Responsive layout — score panel stacks above the canvas on narrow screens, sits beside it on desktop
- Canvas scales to fit the viewport while preserving aspect ratio
- On-screen D-pad (touch devices only), arranged in a cross via CSS Grid
- Touch-capability detection hides the D-pad on non-touch devices and adapts the "start" prompt text accordingly

### Visuals
- Retro black-and-yellow arcade styling throughout the UI
- Pac-Man with animated mouth (chomp cycle, rotates with direction, freezes when stationary)
- Classic ghost shape (semicircle head, wavy skirt, eyes with pupils)
- Frightened ghost (blue, white flash when nearly over, eyes only when eaten)
- Neighbour-aware wall rendering (outline stroke only on exposed edges)
- Flashing power pellets
- Score popups
- Lives, level, and high score display

### Audio
- Start jingle
- Background siren — 5 tiers that increase in pitch/speed as pellets are eaten
- Alternating chomp sounds on pellet eat
- Frightened mode music (intro → loop, plays while active)
- Eyes-returning-to-house sound
- Ghost eaten sound
- Extra life sound
- Death sound

## Missing / Not Yet Implemented
- Tunnel darkening (visual hint for passageways)
- Fruit bonus items

## Project structure
- `index.html` / `styles.css` — markup and styling
- `src/main.js` — game loop, input handling, state transitions
- `src/state.js` — shared mutable game state and DOM element references
- `src/constants.js` — game state enums, maze layout
- `src/movement.js` — movement and wall-collision helpers
- `src/drawing.js` — canvas rendering
- `src/audio.js` — sound effect and music playback
