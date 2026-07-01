import { normal, inHouse, tileSize, startGrid } from "./constants.js";

// export state object, allowing exported values to be changed
export const state = {
  // undefined as is a declaration
  score: undefined,
  highScore: Number(localStorage.getItem("pacmanHighScore")),
  pelletsLeft: undefined,
  pelletsEaten: undefined,
  ghostsEaten: undefined,
  livesRemaining: 4,
  gameState: undefined,
  level: 1,
  ghostModeSchedule: undefined,
  modeTimer: undefined,
  chompTimer: undefined,
  deathAnimationTimer: undefined,
  nextLevelTimer: undefined,
  popUpTimer: undefined,
  numberOfPellets: 0,
  numberOfPower: 0,
  extraLifeGiven: false,
};

export const popUpScore = [];
export const myCanvas = document.getElementById("pacman");
export const ctx = myCanvas.getContext("2d");
export const restartButton = document.getElementById("restartButton");
export const pauseButton = document.getElementById("pauseButton");
export const upButton = document.getElementById("up-button");
export const leftButton = document.getElementById("left-button");
export const rightButton = document.getElementById("right-button");
export const downButton = document.getElementById("down-button");

// initial pacman position and movement
export const pacman = {
  start_x: 1 * tileSize,
  start_y: 1 * tileSize,
  x: 1 * tileSize,
  y: 1 * tileSize,
  speed: 80,
  direction: { dx: 0, dy: 0 },
  desiredDirection: { dx: 0, dy: 0 },
  lastDirectionX: 0,
  lastDirectionY: 0,
};

export const ghosts = [
  {
    type: "blinky",
    colour: "red",
    start_x: 12 * tileSize,
    start_y: 11 * tileSize,
    // set x and y to start_x and start_y initially
    // first load uses x and y directly, restart sets them to start_x and start_y
    x: 12 * tileSize,
    y: 11 * tileSize,
    speed: 80,
    direction: { dx: 0, dy: 0 },
    desiredDirection: { dx: 0, dy: 0 },
    target: { tx: 2, ty: 2 },
    scatterTarget: { tx: 26, ty: 1 },
    state: normal,
    frightenedTimer: 0,
  },
  {
    type: "pinky",
    colour: "pink",
    start_x: 13 * tileSize,
    start_y: 14 * tileSize,
    x: 13 * tileSize,
    y: 14 * tileSize,
    speed: 80,
    direction: { dx: 0, dy: 0 },
    desiredDirection: { dx: 0, dy: 0 },
    target: { tx: 2, ty: 2 },
    scatterTarget: { tx: 1, ty: 1 },
    state: inHouse,
    frightenedTimer: 0,
  },
  {
    type: "clyde",
    colour: "orange",
    start_x: 14 * tileSize,
    start_y: 14 * tileSize,
    x: 14 * tileSize,
    y: 14 * tileSize,
    speed: 80,
    direction: { dx: 0, dy: 0 },
    desiredDirection: { dx: 0, dy: 0 },
    target: { tx: 2, ty: 2 },
    scatterTarget: { tx: 1, ty: 1 },
    state: inHouse,
    frightenedTimer: 0,
  },
  {
    type: "inky",
    colour: "cyan",
    start_x: 15 * tileSize,
    start_y: 14 * tileSize,
    x: 15 * tileSize,
    y: 14 * tileSize,
    speed: 80,
    direction: { dx: 0, dy: 0 },
    desiredDirection: { dx: 0, dy: 0 },
    target: { tx: 2, ty: 2 },
    scatterTarget: { tx: 26, ty: 1 },
    state: inHouse,
    frightenedTimer: 0,
  },
];

// copies start grid as shallow copy
export const grid = startGrid.map((row) => Array.from(row));
