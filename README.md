# Pac-Man

A browser-based Pac-Man clone built with vanilla JavaScript and the Canvas API.

## Running

```
npx serve
```

Then open `http://localhost:3000` in your browser.

## Controls

- **Arrow keys** — move Pac-Man
- **Any key** — start the game
- **Restart button** — restart after game over

## Features

### Gameplay
- 10 levels with increasing ghost speed
- 4 ghosts with individual AI behaviours (Blinky, Pinky, Clyde, Inky)
- Ghost scatter/chase mode cycle (7s scatter → 20s chase, repeating)
- Frightened mode on power pellet — ghosts flash when timer is nearly up
- Ghost chain scoring: 200 → 400 → 800 → 1600 per ghost eaten in one power pellet
- Score popups displayed at ghost position when eaten
- 4 lives
- High score persisted via `localStorage`
- Tunnel wraparound on left/right edges

### Visuals
- Pac-Man with animated mouth (chomp cycle, rotates with direction, freezes when stationary)
- Classic ghost shape (semicircle head, wavy skirt, eyes with pupils)
- Frightened ghost (blue, white flash when nearly over, eyes only when eaten)
- Neighbour-aware wall rendering (outline stroke only on exposed edges)
- Flashing power pellets
- Score popups
- Lives and level display
- High score display

### Audio
- Start jingle
- Background siren — 5 tiers that increase in pitch/speed as pellets are eaten
- Alternating chomp sounds on pellet eat
- Frightened mode music (loops while active)
- Ghost eaten sound
- Death sound

## Missing / Not Yet Implemented
- Tunnel darkening (visual hint for passageways)
- Eyes return-to-house audio
- Frightened intro → loop audio transition (`fright_firstloop.wav` unused)
- Fruit bonus items
- Extra life sound (`extend.wav` unused)
