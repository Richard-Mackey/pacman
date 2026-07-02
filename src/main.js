// npx serve //
import {
  state,
  restartButton,
  pauseButton,
  upButton,
  downButton,
  leftButton,
  rightButton,
  myCanvas,
  ctx,
  ghosts,
  pacman,
  grid,
  popUpScore,
} from "./state.js";
import { isWall, countPellets, ghostMovement, move } from "./movement.js";
import {
  playing,
  won,
  lost,
  scatter,
  chase,
  frightened,
  exiting,
  eaten,
  inHouse,
  normal,
  nextLevel,
  losingAnimation,
  tileSize,
  wall,
  empty,
  pellet,
  power,
  tunnel,
  door,
  waitingToStart,
  startGrid,
  columns,
  paused,
} from "./constants.js";

import {
  playSiren,
  getSirenIndex,
  stopSiren,
  playEyes,
  stopEyes,
  pelletEatenSoundOne,
  pelletEatenSoundTwo,
  playFrightened,
  stopFrightened,
  pacmanDeathSound,
  startMusic,
  eatGhost,
  extraLife,
  playSound,
} from "./audio.js";

import { drawGhost, draw, drawMaze } from "./drawing.js";

restartButton.addEventListener("click", restart);
pauseButton.addEventListener("click", togglePause);

function togglePause() {
  if (state.gameState === playing) {
    pauseButton.textContent = "Resume";
    state.gameState = paused;
    stopSiren();
    stopEyes();
    stopFrightened();
  } else if (state.gameState === paused) {
    pauseButton.textContent = "Pause";
    state.gameState = playing;
    if (ghosts.some((g) => g.state === eaten)) {
      playEyes();
    }
    if (ghosts.some((g) => g.state === frightened)) {
      playFrightened();
    }
    if (
      !ghosts.some((g) => g.state === eaten) &&
      !ghosts.some((g) => g.state === frightened)
    ) {
      playSiren(getSirenIndex());
    }
  }
}

myCanvas.width = 28 * tileSize;
myCanvas.height = 31 * tileSize;

function startGame() {
  if (state.gameState === waitingToStart) {
    if (document.body.classList.contains("no-touch")) {
      playSound(startMusic);
      startMusic.addEventListener(
        "ended",
        () => {
          state.gameState = playing;
          playSiren(0);
        },
        { once: true }
      );
    } else {
      state.gameState = playing;
      playSiren(0);
    }
  }
}

function init() {
  state.gameState = waitingToStart;
  state.pelletsLeft = countPellets();
  state.pelletsEaten = 0;

  if ("ontouchstart" in window === false) {
    document.body.classList.add("no-touch");
  }

  window.addEventListener("keydown", (event) => {
    startGame();
    switch (event.key) {
      case "ArrowLeft":
        pacman.desiredDirection.dx = -1;
        pacman.desiredDirection.dy = 0;
        break;

      case "ArrowRight":
        pacman.desiredDirection.dx = 1;
        pacman.desiredDirection.dy = 0;
        break;

      case "ArrowUp":
        pacman.desiredDirection.dy = -1;
        pacman.desiredDirection.dx = 0;
        break;
      case "ArrowDown":
        pacman.desiredDirection.dy = 1;
        pacman.desiredDirection.dx = 0;
        break;
    }
  });

  downButton.addEventListener("touchstart", (event) => {
    startGame();
    pacman.desiredDirection.dy = 1;
    pacman.desiredDirection.dx = 0;
    event.preventDefault();
  });

  upButton.addEventListener("touchstart", (event) => {
    startGame();
    pacman.desiredDirection.dy = -1;
    pacman.desiredDirection.dx = 0;
    event.preventDefault();
  });

  leftButton.addEventListener("touchstart", (event) => {
    startGame();
    pacman.desiredDirection.dx = -1;
    pacman.desiredDirection.dy = 0;
    event.preventDefault();
  });

  rightButton.addEventListener("touchstart", (event) => {
    startGame();
    pacman.desiredDirection.dx = 1;
    pacman.desiredDirection.dy = 0;
    event.preventDefault();
  });

  state.score = 0;
  state.ghostModeSchedule = scatter;
  state.modeTimer = 0;
  state.chompTimer = 0;
}

//time tracking and frame rate
let lastTime;

function step(timestamp) {
  if (lastTime === undefined) {
    lastTime = timestamp;
  }

  const delta = timestamp - lastTime;
  const dt = delta / 1000;
  lastTime = timestamp;

  update(dt);
  draw();

  requestAnimationFrame(step);
}

// update - changes state
function update(dt) {
  if (
    state.gameState !== playing &&
    state.gameState !== losingAnimation &&
    state.gameState !== nextLevel
  ) {
    return;
  }
  if (
    state.gameState === playing &&
    state.score >= 10000 &&
    state.extraLifeGiven === false
  ) {
    state.extraLifeGiven = true;
    state.livesRemaining += 1;
    playSound(extraLife);
  }

  if (state.gameState === losingAnimation) {
    state.deathAnimationTimer = state.deathAnimationTimer - dt;

    if (state.deathAnimationTimer <= 0 && state.livesRemaining > 1) {
      state.livesRemaining--;
      state.gameState = playing;
      playSiren(getSirenIndex());
      stopEyes();
      pacman.x = pacman.start_x;
      pacman.y = pacman.start_y;
      pacman.direction.dx = 0;
      pacman.direction.dy = 0;
      for (const ghost of ghosts) {
        ghost.x = ghost.start_x;
        ghost.y = ghost.start_y;
        if (ghost.type === "blinky") {
          ghost.state = normal;
        } else {
          ghost.state = inHouse;
        }
        ghost.frightenedTimer = 0;
        ghost.speed = 80 + (state.level - 1) * 10;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
      state.ghostModeSchedule = scatter;
      state.modeTimer = 0;
      return;
    }
    if (state.deathAnimationTimer <= 0 && state.livesRemaining === 1) {
      state.livesRemaining = 0;
      state.gameState = lost;
      if (state.highScore < state.score) {
        state.highScore = state.score;
        localStorage.setItem("pacmanHighScore", state.highScore);
      }
    }
    return;
  }

  if (state.gameState === nextLevel) {
    state.nextLevelTimer = state.nextLevelTimer - dt;
    if (state.nextLevelTimer <= 0) {
      for (let i = 0; i < grid.length; i++) {
        grid[i] = Array.from(startGrid[i]);
      }
      state.level++;
      state.gameState = playing;
      playSiren(0);
      state.numberOfPellets = 0;
      state.numberOfPower = 0;
      state.ghostsEaten = 0;
      state.deathAnimationTimer = 0;
      state.pelletsLeft = countPellets();
      state.pelletsEaten = 0;

      pacman.x = pacman.start_x;
      pacman.y = pacman.start_y;
      for (const ghost of ghosts) {
        ghost.x = ghost.start_x;
        ghost.y = ghost.start_y;
        if (ghost.type === "blinky") {
          ghost.state = normal;
        } else {
          ghost.state = inHouse;
        }
        ghost.frightenedTimer = 0;
        // ghosts move +10 faster on each state.level
        ghost.speed = 80 + (state.level - 1) * 10;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
      state.ghostModeSchedule = scatter;
      state.modeTimer = 0;
    }
    return;
  }
  state.modeTimer = state.modeTimer + dt;
  state.chompTimer = state.chompTimer + dt;
  for (let i = popUpScore.length - 1; i >= 0; i--) {
    popUpScore[i].popUpTimer = popUpScore[i].popUpTimer - dt;
    if (popUpScore[i].popUpTimer <= 0) {
      popUpScore.splice(i, 1);
    }
  }

  if (state.ghostModeSchedule === scatter && state.modeTimer > 7) {
    state.ghostModeSchedule = chase;
    state.modeTimer = 0;
  }
  if (state.ghostModeSchedule === chase && state.modeTimer > 20) {
    state.ghostModeSchedule = scatter;
    state.modeTimer = 0;
  }
  for (const ghost of ghosts) {
    if (ghost.state === frightened) {
      ghost.frightenedTimer = ghost.frightenedTimer - dt;

      if (ghost.frightenedTimer <= 0) {
        stopFrightened();
        ghost.state = normal;
        ghost.speed = 80 + (state.level - 1) * 10;
      }
    }
  }
  const crossed = move(pacman, dt);
  const myTx = pacman.x / tileSize;
  const myTy = pacman.y / tileSize;
  // At an alignment (just crossed, or starting stationary)? Make decisions.
  if (crossed || (pacman.direction.dx === 0 && pacman.direction.dy === 0)) {
    // Try to adopt desired direction
    if (
      !isWall(
        myTx + pacman.desiredDirection.dx,
        myTy + pacman.desiredDirection.dy,
        true
      )
    ) {
      pacman.direction.dx = pacman.desiredDirection.dx;
      pacman.direction.dy = pacman.desiredDirection.dy;
    }

    // If current direction now leads to a wall, stop
    if (isWall(myTx + pacman.direction.dx, myTy + pacman.direction.dy, true)) {
      // remembers last direction when hits a wall to stop animation and continue to point in correct orientation
      pacman.lastDirectionX = pacman.direction.dx;
      pacman.lastDirectionY = pacman.direction.dy;
      pacman.direction.dx = 0;
      pacman.direction.dy = 0;
    }
    const here = grid[myTy][myTx];
    if (here === pellet) {
      grid[myTy][myTx] = empty;
      state.score += 10;
      state.pelletsLeft--;
      state.pelletsEaten++;
      playSiren(getSirenIndex());
      if (state.pelletsEaten % 2 === 0) {
        playSound(pelletEatenSoundOne);
      } else {
        playSound(pelletEatenSoundTwo);
      }
    } else if (here === power) {
      grid[myTy][myTx] = empty;
      state.score += 50;
      state.pelletsLeft--;
      state.pelletsEaten++;
      playSiren(getSirenIndex());
      state.ghostsEaten = 0;
      playFrightened();
      for (const ghost of ghosts) {
        if (
          ghost.state === eaten ||
          ghost.state === inHouse ||
          ghost.state === exiting
        ) {
          continue;
        } else ghost.state = frightened;

        ghost.frightenedTimer = Math.max(2, 10 - (state.level - 1));

        ghost.speed = (80 + (state.level - 1) * 10) / 2;
      }
    }
  }

  // ghostCrossed is true if the ghost crossed a tile boundary in this frame
  // returns false otherwise
  for (const ghost of ghosts) {
    const ghostCrossed = move(ghost, dt);
    if (ghost.type === "blinky" && ghost.state === inHouse) {
      ghost.state = exiting;
      ghost.direction.dx = 0;
      ghost.direction.dy = 0;
    }
    if (ghost.type === "pinky" && ghost.state === inHouse) {
      if (state.pelletsEaten >= 10) {
        ghost.state = exiting;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
    }
    if (ghost.type === "clyde" && ghost.state === inHouse) {
      if (state.pelletsEaten >= 20) {
        ghost.state = exiting;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
    }
    if (ghost.type === "inky" && ghost.state === inHouse) {
      if (state.pelletsEaten >= 30) {
        ghost.state = exiting;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
    }
    if (ghost.state === exiting) {
      ghost.target.tx = 13;
      ghost.target.ty = 11;
      if (ghost.y / tileSize <= 11) {
        ghost.state = normal;
      }
    }
    if (
      ghost.state === eaten &&
      ghost.y / tileSize >= 13 &&
      ghost.y / tileSize <= 15 &&
      ghost.x / tileSize >= 11 &&
      ghost.x / tileSize <= 17
    ) {
      ghost.state = inHouse;
      if (!ghosts.some((g) => g.state === eaten)) {
        stopEyes();
      }
      ghost.speed = 80 + (state.level - 1) * 10;
    }
    if (
      ghost.state !== eaten &&
      ghost.state !== inHouse &&
      ghost.state !== exiting &&
      (ghostCrossed || (ghost.direction.dx === 0 && ghost.direction.dy === 0))
    ) {
      if (state.ghostModeSchedule === chase) {
        if (ghost.type === "blinky") {
          ghost.target.tx = pacman.x / tileSize;
          ghost.target.ty = pacman.y / tileSize;
        }
        if (ghost.type === "pinky") {
          // 4 tiles in front. accounts for direction.
          // if direction, dx=0, then pacman.direction.dx=0 etc
          ghost.target.tx = pacman.x / tileSize + 4 * pacman.direction.dx;
          ghost.target.ty = pacman.y / tileSize + 4 * pacman.direction.dy;
        }
      }
      const ghostTx = ghost.x / tileSize;
      const ghostTy = ghost.y / tileSize;
      if (ghost.type === "clyde") {
        if (
          (myTx - ghostTx) * (myTx - ghostTx) +
            (myTy - ghostTy) * (myTy - ghostTy) >=
          64
        ) {
          ghost.target.tx = myTx;
          ghost.target.ty = myTy;
        } else {
          ghost.target.tx = ghost.scatterTarget.tx;
          ghost.target.ty = ghost.scatterTarget.ty;
        }
      }
      if (ghost.type === "inky") {
        const pivotPointX = pacman.x / tileSize + 2 * pacman.direction.dx;
        const pivotPointY = pacman.y / tileSize + 2 * pacman.direction.dy;
        const blinkyObject = ghosts.find((g) => g.type === "blinky");
        const blinkyPosX = blinkyObject.x / tileSize;
        const blinkyPosY = blinkyObject.y / tileSize;
        ghost.target.tx = 2 * pivotPointX - blinkyPosX;
        ghost.target.ty = 2 * pivotPointY - blinkyPosY;
      }
    } else if (
      ghost.state !== exiting &&
      ghost.state !== inHouse &&
      ghost.state !== eaten
    ) {
      ghost.target.tx = ghost.scatterTarget.tx;
      ghost.target.ty = ghost.scatterTarget.ty;
    }

    const newDirection = ghostMovement(ghost);
    if (
      ghostCrossed ||
      (ghost.direction.dx === 0 && ghost.direction.dy === 0)
    ) {
      ghost.direction.dx = newDirection.dx;
      ghost.direction.dy = newDirection.dy;
    }
    // check whether pacman and ghost collide
    // omit square root - leave distance as 20 squared = 400
    if (
      (pacman.x - ghost.x) * (pacman.x - ghost.x) +
        (pacman.y - ghost.y) * (pacman.y - ghost.y) <=
      400
    ) {
      if (ghost.state === frightened) {
        ghost.state = eaten;
        playEyes();
        playSound(eatGhost);
        state.ghostsEaten++;

        popUpScore.push({
          x: ghost.x,
          y: ghost.y,
          score: 100 * Math.pow(2, state.ghostsEaten),
          popUpTimer: 1,
        });

        state.score += 100 * Math.pow(2, state.ghostsEaten);

        ghost.target = { tx: 13, ty: 13 };
        ghost.speed = 160;
      }
      if (ghost.state === normal) {
        state.gameState = losingAnimation;
        stopSiren();
        stopEyes();
        stopFrightened();
        playSound(pacmanDeathSound);
        state.deathAnimationTimer = 2.5;
        return;
      }
    }
  }

  if (state.pelletsLeft === 0 && state.level < 10) {
    state.gameState = nextLevel;
    state.nextLevelTimer = 2;
    state.modeTimer = 0;
  } else if (state.pelletsLeft === 0) {
    state.gameState = won;
    if (state.highScore < state.score) {
      state.highScore = state.score;
      localStorage.setItem("pacmanHighScore", state.highScore);
    }
  }
}

function restart() {
  // loop that replaces each row in-place,
  // leaving grid itself (the outer const) untouched,
  // but refreshing all the data inside it.
  for (let i = 0; i < grid.length; i++) {
    grid[i] = Array.from(startGrid[i]);
  }
  state.gameState = playing;
  stopSiren();
  stopEyes();
  state.level = 1;
  state.score = 0;
  state.numberOfPellets = 0;
  state.numberOfPower = 0;
  state.ghostsEaten = 0;
  state.deathAnimationTimer = 0;
  state.livesRemaining = 4;
  state.pelletsLeft = countPellets();
  state.pelletsEaten = 0;
  state.extraLifeGiven = false;
  pacman.x = pacman.start_x;
  pacman.y = pacman.start_y;
  pacman.direction.dx = 0;
  pacman.direction.dy = 0;
  for (const ghost of ghosts) {
    ghost.x = ghost.start_x;
    ghost.y = ghost.start_y;
    if (ghost.type === "blinky") {
      ghost.state = normal;
    } else {
      ghost.state = inHouse;
    }
    ghost.frightenedTimer = 0;
    ghost.speed = 80;
    ghost.direction.dx = 0;
    ghost.direction.dy = 0;
  }
  state.ghostModeSchedule = scatter;
  state.modeTimer = 0;
}

init();
requestAnimationFrame(step);
