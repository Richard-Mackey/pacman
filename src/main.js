// npx serve //

const myCanvas = document.getElementById("pacman");
const ctx = myCanvas.getContext("2d");
const restartButton = document.getElementById("restartButton");
restartButton.addEventListener("click", restart);
let score;
let highScore = Number(localStorage.getItem("pacmanHighScore"));
let pelletsLeft;
let pelletsEaten;
let ghostsEaten;
let currentSirenIndex = -1;
const popUpScore = [];

const playing = 1;
const won = 2;
const lost = 3;
let livesRemaining = 4;
const waitingToStart = 5;

let gameState;

let level = 1;

const scatter = 1;
const chase = 2;
const frightened = 3;
const exiting = 4;
const eaten = 5;
const inHouse = 6;
const normal = 7;
const nextLevel = 8;
const losingAnimation = 9;

const tileSize = 16;
myCanvas.width = 28 * tileSize;
myCanvas.height = 31 * tileSize;

let ghostModeSchedule;

let modeTimer;
let chompTimer;
let deathAnimationTimer;
let nextLevelTimer;
let popUpTimer;
let eyesPlaying = false;

const loopAudio = [
  {
    firstloop: new Audio("/siren0_firstloop.wav"),
    main: new Audio("/siren0.wav"),
  },
  {
    firstloop: new Audio("/siren1_firstloop.wav"),
    main: new Audio("/siren1.wav"),
  },
  {
    firstloop: new Audio("/siren2_firstloop.wav"),
    main: new Audio("/siren2.wav"),
  },
  {
    firstloop: new Audio("/siren3_firstloop.wav"),
    main: new Audio("/siren3.wav"),
  },
  {
    firstloop: new Audio("/siren4_firstloop.wav"),
    main: new Audio("/siren4.wav"),
  },
];

const eyesAudio = {
  firstloop: new Audio("/eyes_firstloop.wav"),
  main: new Audio("/eyes.wav"),
};

function playSiren(index) {
  if (index === currentSirenIndex) return;

  if (currentSirenIndex !== -1) {
    loopAudio[currentSirenIndex].main.pause();
    loopAudio[currentSirenIndex].main.currentTime = 0;
  }

  currentSirenIndex = index;
  loopAudio[index].firstloop.play();
  loopAudio[index].firstloop.addEventListener(
    "ended",
    () => {
      loopAudio[index].main.loop = true;
      loopAudio[index].main.play();
    },
    { once: true }
  );
}

function getSirenIndex() {
  if (pelletsLeft > 230) return 0;
  if (pelletsLeft > 172) return 1;
  if (pelletsLeft > 115) return 2;
  if (pelletsLeft > 57) return 3;
  return 4;
}

function stopSiren() {
  if (currentSirenIndex === -1) return;
  loopAudio[currentSirenIndex].main.pause();
  loopAudio[currentSirenIndex].main.currentTime = 0;
  currentSirenIndex = -1;
}

function playEyes() {
  if (eyesPlaying === true) return;
  eyesPlaying = true;
  eyesAudio.firstloop.play();
  eyesAudio.firstloop.addEventListener(
    "ended",
    () => {
      eyesAudio.main.loop = true;
      eyesAudio.main.play();
    },
    { once: true }
  );
}

function stopEyes() {
  if (!eyesPlaying) {
    return;
  }
  eyesAudio.main.pause();
  eyesAudio.main.currentTime = 0;
  eyesPlaying = false;
}

const pelletEatenSoundOne = new Audio("/eat_dot_0.wav");
const pelletEatenSoundTwo = new Audio("/eat_dot_1.wav");
const frightSound = new Audio("/fright.wav");
const pacmanDeathSound = new Audio("/death_0.wav");
const startMusic = new Audio("/start.wav");
const eatGhost = new Audio("/eat_ghost.wav");

// initial pacman position and movement
const pacman = {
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

const ghosts = [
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

function init() {
  gameState = waitingToStart;
  pelletsLeft = countPellets();
  pelletsEaten = 0;

  window.addEventListener("keydown", (event) => {
    if (gameState === waitingToStart) {
      startMusic.play();
      startMusic.addEventListener(
        "ended",
        () => {
          gameState = playing;
          playSiren(0);
        },
        { once: true }
      );
      return;
    }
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
  score = 0;
  ghostModeSchedule = scatter;
  modeTimer = 0;
  chompTimer = 0;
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
    gameState !== playing &&
    gameState !== losingAnimation &&
    gameState !== nextLevel
  ) {
    return;
  }
  if (gameState === losingAnimation) {
    deathAnimationTimer = deathAnimationTimer - dt;

    if (deathAnimationTimer <= 0 && livesRemaining > 1) {
      livesRemaining--;
      gameState = playing;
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
        ghost.speed = 80 + (level - 1) * 10;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
      ghostModeSchedule = scatter;
      modeTimer = 0;
      return;
    }
    if (deathAnimationTimer <= 0 && livesRemaining === 1) {
      livesRemaining = 0;
      gameState = lost;
      if (highScore < score) {
        highScore = score;
        localStorage.setItem("pacmanHighScore", highScore);
      }
    }
    return;
  }

  if (gameState === nextLevel) {
    nextLevelTimer = nextLevelTimer - dt;
    if (nextLevelTimer <= 0) {
      for (let i = 0; i < grid.length; i++) {
        grid[i] = Array.from(startGrid[i]);
      }
      level++;
      gameState = playing;
      playSiren(0);
      numberOfPellets = 0;
      numberOfPower = 0;
      ghostsEaten = 0;
      deathAnimationTimer = 0;
      pelletsLeft = countPellets();
      pelletsEaten = 0;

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
        // ghosts move +10 faster on each level
        ghost.speed = 80 + (level - 1) * 10;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
      ghostModeSchedule = scatter;
      modeTimer = 0;
    }
    return;
  }
  modeTimer = modeTimer + dt;
  chompTimer = chompTimer + dt;
  for (let i = popUpScore.length - 1; i >= 0; i--) {
    popUpScore[i].popUpTimer = popUpScore[i].popUpTimer - dt;
    if (popUpScore[i].popUpTimer <= 0) {
      popUpScore.splice(i, 1);
    }
  }

  if (ghostModeSchedule === scatter && modeTimer > 7) {
    ghostModeSchedule = chase;
    modeTimer = 0;
  }
  if (ghostModeSchedule === chase && modeTimer > 20) {
    ghostModeSchedule = scatter;
    modeTimer = 0;
  }
  for (const ghost of ghosts) {
    if (ghost.state === frightened) {
      ghost.frightenedTimer = ghost.frightenedTimer - dt;

      if (ghost.frightenedTimer <= 0) {
        frightSound.pause();
        frightSound.currentTime = 0;
        ghost.state = normal;
        ghost.speed = 80 + (level - 1) * 10;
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
      score += 10;
      pelletsLeft--;
      pelletsEaten++;
      playSiren(getSirenIndex());
      if (pelletsEaten % 2 === 0) {
        pelletEatenSoundOne.play();
      } else {
        pelletEatenSoundTwo.play();
      }
    } else if (here === power) {
      grid[myTy][myTx] = empty;
      score += 50;
      pelletsLeft--;
      pelletsEaten++;
      playSiren(getSirenIndex());
      ghostsEaten = 0;
      frightSound.loop = true;
      frightSound.play();
      for (const ghost of ghosts) {
        if (
          ghost.state === eaten ||
          ghost.state === inHouse ||
          ghost.state === exiting
        ) {
          continue;
        } else ghost.state = frightened;

        ghost.frightenedTimer = Math.max(2, 10 - (level - 1));

        ghost.speed = (80 + (level - 1) * 10) / 2;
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
      if (pelletsEaten >= 10) {
        ghost.state = exiting;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
    }
    if (ghost.type === "clyde" && ghost.state === inHouse) {
      if (pelletsEaten >= 20) {
        ghost.state = exiting;
        ghost.direction.dx = 0;
        ghost.direction.dy = 0;
      }
    }
    if (ghost.type === "inky" && ghost.state === inHouse) {
      if (pelletsEaten >= 30) {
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
      ghost.speed = 80 + (level - 1) * 10;
    }
    if (
      ghost.state !== eaten &&
      ghost.state !== inHouse &&
      ghost.state !== exiting &&
      (ghostCrossed || (ghost.direction.dx === 0 && ghost.direction.dy === 0))
    ) {
      if (ghostModeSchedule === chase) {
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
    if (
      Math.floor(pacman.x / tileSize) === Math.floor(ghost.x / tileSize) &&
      Math.floor(pacman.y / tileSize) === Math.floor(ghost.y / tileSize)
    ) {
      if (ghost.state === frightened) {
        ghost.state = eaten;
        playEyes();
        eatGhost.play();
        ghostsEaten++;

        popUpScore.push({
          x: ghost.x,
          y: ghost.y,
          score: 100 * Math.pow(2, ghostsEaten),
          popUpTimer: 1,
        });

        score += 100 * Math.pow(2, ghostsEaten);

        ghost.target = { tx: 13, ty: 13 };
        ghost.speed = 160;
      }
      if (ghost.state === normal) {
        gameState = losingAnimation;
        stopSiren();
        stopEyes();
        frightSound.pause();
        frightSound.currentTime = 0;
        pacmanDeathSound.play();
        deathAnimationTimer = 2.5;
        return;
      }
    }
  }

  if (pelletsLeft === 0 && level < 10) {
    gameState = nextLevel;
    nextLevelTimer = 2;
    modeTimer = 0;
  } else if (pelletsLeft === 0) {
    gameState = won;
    if (highScore < score) {
      highScore = score;
      localStorage.setItem("pacmanHighScore", highScore);
    }
  }
}

function drawGhost(ghost) {
  if (ghost.state === eaten) {
    // just eyes after being eaten
    ctx.save();
    ctx.translate(ghost.x + tileSize / 2, ghost.y + tileSize / 2);
    // sclera of eyes
    ctx.beginPath();
    ctx.arc(5, -5, 3, 0, 2 * Math.PI);
    ctx.arc(-5, -5, 3, 0, 2 * Math.PI);
    ctx.fillStyle = "white";
    ctx.fill();
    // pupils
    ctx.beginPath();
    ctx.arc(5, -5, 1.5, 0, 2 * Math.PI);
    ctx.arc(-5, -5, 1.5, 0, 2 * Math.PI);
    ctx.fillStyle = "black";
    ctx.fill();

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(ghost.x + tileSize / 2, ghost.y + tileSize / 2);

  ctx.beginPath();
  //top half of ghost
  ctx.arc(0, 0, 10, 0, Math.PI, true);
  // wavy bottom part
  ctx.arc(-7, 0, 3, Math.PI, 0, true);
  ctx.arc(0, 0, 4, Math.PI, 0, true);
  ctx.arc(7, 0, 3, Math.PI, 0, true);

  if (ghost.state === frightened) {
    if (ghost.frightenedTimer < 3) {
      if (Math.floor(ghost.frightenedTimer * 10) % 2) {
        ctx.fillStyle = "blue";
      } else {
        ctx.fillStyle = "white";
      }
    } else {
      ctx.fillStyle = "blue";
    }
  } else {
    ctx.fillStyle = ghost.colour;
  }

  ctx.fill();
  // sclera of eyes
  ctx.beginPath();
  ctx.arc(5, -5, 3, 0, 2 * Math.PI);
  ctx.arc(-5, -5, 3, 0, 2 * Math.PI);
  ctx.fillStyle = "white";
  ctx.fill();
  // pupils
  ctx.beginPath();
  ctx.arc(5, -5, 1.5, 0, 2 * Math.PI);
  ctx.arc(-5, -5, 1.5, 0, 2 * Math.PI);
  ctx.fillStyle = "black";
  ctx.fill();

  ctx.restore();
}
// draw reads state
function draw() {
  if (gameState === playing) {
    restartButton.disabled = true;
  } else {
    restartButton.disabled = false;
  }
  ctx.clearRect(0, 0, myCanvas.width, myCanvas.height);

  drawMaze();

  ctx.beginPath();

  if (gameState !== losingAnimation) {
    // draw and animate pacman
    ctx.save();
    ctx.translate(pacman.x + tileSize / 2, pacman.y + tileSize / 2);

    ctx.beginPath();
    if (pacman.direction.dx !== 0 || pacman.direction.dy !== 0) {
      ctx.rotate(Math.atan2(pacman.direction.dy, pacman.direction.dx));
    } else {
      ctx.rotate(Math.atan2(pacman.lastDirectionY, pacman.lastDirectionX));
    }
    ctx.moveTo(0, 0);
    let mouthAngle1 = 0;
    let mouthAngle2 = 0;
    if (Math.floor(10 * chompTimer) % 2 === 0) {
      mouthAngle1 = 0;
      mouthAngle2 = Math.PI * 2;
    } else {
      mouthAngle1 = 0.25;
      mouthAngle2 = -0.25;
    }
    if (pacman.direction.dx === 0 && pacman.direction.dy === 0) {
      mouthAngle1 = 0.25;
      mouthAngle2 = -0.25;
    }
    ctx.arc(0, 0, 10, mouthAngle1, mouthAngle2);
    ctx.closePath();
    ctx.restore();
    ctx.fillStyle = "yellow";
    ctx.fill();
  } else {
    ctx.save();
    ctx.translate(pacman.x + tileSize / 2, pacman.y + tileSize / 2);
    ctx.beginPath();
    ctx.rotate(Math.atan2(pacman.direction.dy, pacman.direction.dx));
    ctx.moveTo(0, 0);
    let progress = 1 - deathAnimationTimer;
    let startAngle = progress * Math.PI;
    let endAngle = 2 * Math.PI - startAngle;
    ctx.arc(0, 0, 10, startAngle, endAngle);
    ctx.closePath();
    ctx.restore();
    ctx.fillStyle = "yellow";
    ctx.fill();
  }

  for (const ghost of ghosts) {
    if (gameState === losingAnimation) {
      break;
    }
    drawGhost(ghost);
  }

  for (let i = popUpScore.length - 1; i >= 0; i--) {
    ctx.font = "30px Arial";
    ctx.fillStyle = "yellow";
    ctx.fillText(popUpScore[i].score, popUpScore[i].x, popUpScore[i].y);
  }

  document.getElementById("high-score").textContent =
    "High Score: " + highScore;
  document.getElementById("current-level").textContent = "Level: " + level;
  document.getElementById("current-score").textContent = "Score: " + score;
  document.getElementById("number-of-lives").textContent =
    "Lives: " + livesRemaining;
  if (gameState === waitingToStart) {
    document.getElementById("press-key").textContent = "Press any key to start";
  } else {
    document.getElementById("press-key").textContent = "";
  }
  if (gameState === won) {
    document.getElementById("current-score").textContent = "You Win!";
  }
  if (gameState === lost) {
    document.getElementById("current-score").textContent = "You Lose!";
  }
}

const wall = 1;
const empty = 0;
const pellet = 2;
const power = 3;
const tunnel = 4;
const door = 8;

// prettier-ignore
const startGrid = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], //1

  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 1], //2

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1], //3

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1], //4

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1], //5

  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1], //6

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1], //7

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1], //8

  [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1], //9

  [1, 1, 1, 1, 1, 1 ,2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1], //10

  [0, 0, 0, 0, 0, 1 ,2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 0, 0, 0, 0, 0], //11

  [0, 0, 0, 0, 0, 1, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0], //12

  [0, 0, 0, 0, 0, 1, 2, 1, 1, 2, 1, 1, 1, 8, 8, 1, 1, 1, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0], //13

  [1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1], //14

  [4, 0, 0, 0, 0, 0, 2, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 0, 0, 0, 0, 0, 4], //15

  [1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1], //16

  [0, 0, 0, 0, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0], //17

  [0, 0, 0, 0, 0, 1, 2, 1, 1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0], //18

  [0, 0, 0, 0, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 0, 0, 0, 0, 0], //19

  [1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1], //20

  [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1], //21

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1], //22

  [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1], //23

  [1, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 1], //24

  [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1], //25

  [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1], //26

  [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1], //27

  [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1], //28

  [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1], //29

  [1, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 1], //30

  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], //31
];

// copies start grid as shallow copy
const grid = startGrid.map((row) => Array.from(row));

let numberOfPellets = 0;
let numberOfPower = 0;
const columns = grid[0].length;

function countPellets() {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === pellet) {
        numberOfPellets++;
      }
      if (grid[y][x] === power) {
        numberOfPower++;
      }
    }
  }
  return numberOfPellets + numberOfPower;
}

function drawMaze() {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const pixelX = x * tileSize;
      const pixelY = y * tileSize;
      ctx.strokeStyle = "#1919a6";
      ctx.lineWidth = 2;
      const innerGap = 3;
      if (grid[y][x] === wall) {
        // top edge
        if (!isWallDrawingCheck(x, y - 1, false)) {
          const topY = y === 0 ? pixelY + ctx.lineWidth / 2 : pixelY;
          ctx.beginPath();
          ctx.moveTo(pixelX, topY);
          ctx.lineTo(pixelX + tileSize, topY);
          ctx.stroke();

          if (isGhostHouseWall(x, y)) {
            ctx.beginPath();
            ctx.moveTo(pixelX, pixelY + innerGap);
            ctx.lineTo(pixelX + tileSize, pixelY + innerGap);
            ctx.stroke();
          }
        }
        // bottom edge
        if (!isWallDrawingCheck(x, y + 1, false)) {
          const bottomY =
            y === grid.length - 1
              ? pixelY + tileSize - ctx.lineWidth / 2
              : pixelY + tileSize;
          ctx.beginPath();
          ctx.moveTo(pixelX, bottomY);
          ctx.lineTo(pixelX + tileSize, bottomY);
          ctx.stroke();

          if (isGhostHouseWall(x, y)) {
            ctx.beginPath();
            ctx.moveTo(pixelX, pixelY + tileSize - innerGap);
            ctx.lineTo(pixelX + tileSize, pixelY + tileSize - innerGap);
            ctx.stroke();
          }
        }

        // left edge
        if (!isWallDrawingCheck(x - 1, y, false)) {
          const leftX = x === 0 ? pixelX + ctx.lineWidth / 2 : pixelX;
          ctx.beginPath();
          ctx.moveTo(leftX, pixelY);
          ctx.lineTo(leftX, pixelY + tileSize);
          ctx.stroke();

          if (isGhostHouseWall(x, y)) {
            ctx.beginPath();
            ctx.moveTo(pixelX + innerGap, pixelY);
            ctx.lineTo(pixelX + innerGap, pixelY + tileSize);
            ctx.stroke();
          }
        }
        // right edge
        if (!isWallDrawingCheck(x + 1, y, false)) {
          const rightX =
            x === grid[0].length - 1
              ? pixelX + tileSize - ctx.lineWidth / 2
              : pixelX + tileSize;
          ctx.beginPath();
          ctx.moveTo(rightX, pixelY);
          ctx.lineTo(rightX, pixelY + tileSize);
          ctx.stroke();

          if (isGhostHouseWall(x, y)) {
            ctx.beginPath();
            ctx.moveTo(pixelX - innerGap + tileSize, pixelY);
            ctx.lineTo(pixelX - innerGap + tileSize, pixelY + tileSize);
            ctx.stroke();
          }
        }
      }

      if (grid[y][x] === pellet) {
        ctx.beginPath();

        ctx.arc(
          pixelX + tileSize / 2,
          pixelY + tileSize / 2,
          3,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "#ffb8ae";
        ctx.fill();
      }
      if (grid[y][x] === power) {
        ctx.beginPath();

        ctx.arc(
          pixelX + tileSize / 2,
          pixelY + tileSize / 2,
          7,
          0,
          Math.PI * 2
        );
        if (Math.floor(10 * chompTimer) % 2 === 0) {
          ctx.fillStyle = "#ffb8ae";
        } else {
          ctx.fillStyle = "white";
        }
        ctx.fill();
      }
    }
  }
}

// function to check if a tile is a wall tile in the grid
function isWallDrawingCheck(tx, ty) {
  if (ty < 0 || tx < 0 || ty >= grid.length || tx >= grid[0].length) {
    return false;
  }
  return grid[ty][tx] === wall;
}

function isGhostHouseWall(x, y) {
  return x >= 10 && x <= 17 && y >= 12 && y <= 16;
}

// used to check if pacman or ghosts are at a wall
function isWall(tx, ty, blockedByDoor) {
  if (ty < 0 || tx < 0 || ty >= grid.length || tx >= grid[0].length) {
    return true;
  }
  // checks grid - if grid contians door at this location then blocked
  if (blockedByDoor && grid[ty][tx] === door) {
    return true;
  }
  return grid[ty][tx] === wall;
}

function ghostMovement(ghost) {
  let direction = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];
  let bestxDirection = 0;
  let bestyDirection = 0;
  let bestDistance = Infinity;
  const randomArray = [];
  const ghostTx = Math.floor(ghost.x / tileSize);
  const ghostTy = Math.floor(ghost.y / tileSize);
  for (let i = 0; i < direction.length; i++) {
    const candidate = direction[i];
    const nextX = ghostTx + candidate.dx;
    const nextY = ghostTy + candidate.dy;
    if (
      // isWall takes ty, tx and blockedByDoor
      //blockedByDoor unless ghost is eaten or exiting
      isWall(nextX, nextY, ghost.state !== eaten && ghost.state !== exiting)
    ) {
      continue;
    }
    if (
      candidate.dx === -ghost.direction.dx &&
      candidate.dy === -ghost.direction.dy
    ) {
      continue;
    }
    // only pushes candiadates that pass both checks
    randomArray.push(candidate);
    const distX = nextX - ghost.target.tx;
    const distY = nextY - ghost.target.ty;
    const distance = distX * distX + distY * distY;
    if (distance < bestDistance) {
      bestDistance = distance;
      bestxDirection = candidate.dx;
      bestyDirection = candidate.dy;
    }
  }
  if (ghost.state === frightened) {
    const randomDirection = Math.floor(Math.random() * randomArray.length);
    // returns candidate object from randomArray, which contains both dx and dy from direction object
    return randomArray[randomDirection];
  }
  return { dx: bestxDirection, dy: bestyDirection };
}

function move(entity, dt) {
  const prevX = entity.x;
  const prevY = entity.y;

  // Move freely
  entity.x += entity.direction.dx * entity.speed * dt;
  entity.y += entity.direction.dy * entity.speed * dt;

  // Detect alignment crossing on the motion axis
  let crossed = false;

  // crossed if, for example moving right,
  // the current tile (floor) is different from the previous tile (floor vs ceil)
  if (
    entity.direction.dx > 0 &&
    Math.floor(entity.x / tileSize) > Math.floor(prevX / tileSize)
  ) {
    entity.x = Math.floor(entity.x / tileSize) * tileSize; // snap to the alignment just crossed
    crossed = true;
  } else if (
    entity.direction.dx < 0 &&
    Math.ceil(entity.x / tileSize) < Math.ceil(prevX / tileSize)
  ) {
    entity.x = Math.ceil(entity.x / tileSize) * tileSize;
    crossed = true;
  } else if (
    entity.direction.dy > 0 &&
    Math.floor(entity.y / tileSize) > Math.floor(prevY / tileSize)
  ) {
    entity.y = Math.floor(entity.y / tileSize) * tileSize;
    crossed = true;
  } else if (
    entity.direction.dy < 0 &&
    Math.ceil(entity.y / tileSize) < Math.ceil(prevY / tileSize)
  ) {
    entity.y = Math.ceil(entity.y / tileSize) * tileSize;
    crossed = true;
  }

  if (crossed) {
    const tx = Math.floor(entity.x / tileSize);
    const ty = Math.floor(entity.y / tileSize);

    if (grid[ty][tx] === tunnel) {
      if (tx === 0) {
        entity.x = (columns - 1) * tileSize;
      } else if (tx === columns - 1) {
        entity.x = 0;
      }
    }
  }
  return crossed;
}

function restart() {
  // loop that replaces each row in-place,
  // leaving grid itself (the outer const) untouched,
  // but refreshing all the data inside it.
  for (let i = 0; i < grid.length; i++) {
    grid[i] = Array.from(startGrid[i]);
  }
  gameState = playing;
  stopSiren();
  stopEyes();
  level = 1;
  score = 0;
  numberOfPellets = 0;
  numberOfPower = 0;
  ghostsEaten = 0;
  deathAnimationTimer = 0;
  livesRemaining = 4;
  pelletsLeft = countPellets();
  pelletsEaten = 0;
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
  ghostModeSchedule = scatter;
  modeTimer = 0;
}

init();
requestAnimationFrame(step);
