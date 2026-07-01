import {
  state,
  ghosts,
  pacman,
  grid,
  popUpScore,
  restartButton,
  ctx,
  myCanvas,
} from "./state.js";

import {
  losingAnimation,
  tileSize,
  playing,
  won,
  lost,
  waitingToStart,
  wall,
  pellet,
  power,
  eaten,
  frightened,
} from "./constants.js";

export function drawGhost(ghost) {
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
export function draw() {
  if (state.gameState === playing) {
    restartButton.disabled = true;
  } else {
    restartButton.disabled = false;
  }
  ctx.clearRect(0, 0, myCanvas.width, myCanvas.height);

  drawMaze();

  ctx.beginPath();

  if (state.gameState !== losingAnimation) {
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
    if (Math.floor(10 * state.chompTimer) % 2 === 0) {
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
    let progress = 1 - state.deathAnimationTimer;
    let startAngle = progress * Math.PI;
    let endAngle = 2 * Math.PI - startAngle;
    ctx.arc(0, 0, 10, startAngle, endAngle);
    ctx.closePath();
    ctx.restore();
    ctx.fillStyle = "yellow";
    ctx.fill();
  }

  for (const ghost of ghosts) {
    if (state.gameState === losingAnimation) {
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
    "High Score: " + state.highScore;
  document.getElementById("current-level").textContent =
    "Level: " + state.level;
  document.getElementById("current-score").textContent =
    "Score: " + state.score;
  document.getElementById("number-of-lives").textContent =
    "Lives: " + state.livesRemaining;
  if (
    state.gameState === waitingToStart &&
    document.body.classList.contains("no-touch")
  ) {
    document.getElementById("press-key").textContent = "Press any key to start";
  } else if (state.gameState === waitingToStart) {
    document.getElementById("press-key").textContent =
      "Press any button to start";
  } else {
    document.getElementById("press-key").textContent = "";
  }
  if (state.gameState === won) {
    document.getElementById("current-score").textContent = "You Win!";
  }
  if (state.gameState === lost) {
    document.getElementById("current-score").textContent = "You Lose!";
  }
}

export function drawMaze() {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const pixelX = x * tileSize;
      const pixelY = y * tileSize;
      ctx.strokeStyle = "#1919a6";
      ctx.lineWidth = 3;
      const innerGap = 2;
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
        if (Math.floor(10 * state.chompTimer) % 2 === 0) {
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
