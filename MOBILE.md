# Mobile Plan

## Goals
- Game is fully playable on a phone in portrait orientation
- Desktop experience is unchanged

## 1. Responsive layout
- Canvas scales to fit viewport width, maintaining aspect ratio
- Score, lives, and any UI elements reflow sensibly on small screens
- No horizontal scrolling

## 2. D-pad controls
- Four arrow buttons arranged in a cross, overlaid below the canvas
- Bottom centre of the screen
- Only visible on touch devices (`'ontouchstart' in window`)
- Each button sets `pacman.desiredDirection` on `touchstart`
- `preventDefault()` on touch events to stop browser scroll/zoom

## 3. Implementation order
1. Responsive CSS (canvas scaling + layout reflow)
2. D-pad HTML structure
3. Touch event listeners

## Open questions
- What does the current HTML/CSS layout look like? (need to audit before touching)
- Should the D-pad appear below the canvas or float over the bottom of it?
- Should there be a "tap to start" instead of "press any key"?
