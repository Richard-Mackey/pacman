import { state, grid } from "./state.js";
import {
  wall,
  door,
  pellet,
  power,
  tileSize,
  eaten,
  exiting,
  frightened,
  tunnel,
  columns,
} from "./constants.js";

// used to check if pacman or ghosts are at a wall
export function isWall(tx, ty, blockedByDoor) {
  if (ty < 0 || tx < 0 || ty >= grid.length || tx >= grid[0].length) {
    return true;
  }
  // checks grid - if grid contians door at this location then blocked
  if (blockedByDoor && grid[ty][tx] === door) {
    return true;
  }
  return grid[ty][tx] === wall;
}

export function countPellets() {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === pellet) {
        state.numberOfPellets++;
      }
      if (grid[y][x] === power) {
        state.numberOfPower++;
      }
    }
  }
  return state.numberOfPellets + state.numberOfPower;
}

export function ghostMovement(ghost) {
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

export function move(entity, dt) {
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
