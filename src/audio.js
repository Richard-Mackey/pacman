import { state } from "./state.js";

let currentSirenIndex = -1;
let eyesPlaying = false;
let frightenedPlaying = false;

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

const frightenedAudio = {
  firstloop: new Audio("/fright_firstloop.wav"),
  main: new Audio("/fright.wav"),
};

export function playSiren(index) {
  if (index === currentSirenIndex) return;

  if (currentSirenIndex !== -1) {
    loopAudio[currentSirenIndex].main.pause();
    loopAudio[currentSirenIndex].main.currentTime = 0;
  }

  currentSirenIndex = index;
  playSound(loopAudio[index].firstloop);
  loopAudio[index].firstloop.addEventListener(
    "ended",
    () => {
      loopAudio[index].main.loop = true;
      playSound(loopAudio[index].main);
    },
    { once: true }
  );
}

export function getSirenIndex() {
  if (state.pelletsLeft > 230) return 0;
  if (state.pelletsLeft > 172) return 1;
  if (state.pelletsLeft > 115) return 2;
  if (state.pelletsLeft > 57) return 3;
  return 4;
}

export function stopSiren() {
  if (currentSirenIndex === -1) return;
  loopAudio[currentSirenIndex].firstloop.pause();
  loopAudio[currentSirenIndex].firstloop.currentTime = 0;
  loopAudio[currentSirenIndex].main.pause();
  loopAudio[currentSirenIndex].main.currentTime = 0;
  currentSirenIndex = -1;
}

export function playEyes() {
  if (eyesPlaying === true) return;
  eyesPlaying = true;
  playSound(eyesAudio.firstloop);
  eyesAudio.firstloop.addEventListener(
    "ended",
    () => {
      eyesAudio.main.loop = true;
      playSound(eyesAudio.main);
    },
    { once: true }
  );
}

export function stopEyes() {
  if (!eyesPlaying) {
    return;
  }
  eyesAudio.firstloop.pause();
  eyesAudio.firstloop.currentTime = 0;
  eyesAudio.main.pause();
  eyesAudio.main.currentTime = 0;
  eyesPlaying = false;
}

export function playFrightened() {
  if (frightenedPlaying === true) return;
  frightenedPlaying = true;
  playSound(frightenedAudio.firstloop);
  frightenedAudio.firstloop.addEventListener(
    "ended",
    () => {
      frightenedAudio.main.loop = true;
      playSound(frightenedAudio.main);
    },
    { once: true }
  );
}

export function stopFrightened() {
  if (!frightenedPlaying) {
    return;
  }
  frightenedAudio.firstloop.pause();
  frightenedAudio.firstloop.currentTime = 0;
  frightenedAudio.main.pause();
  frightenedAudio.main.currentTime = 0;
  frightenedPlaying = false;
}

export const pelletEatenSoundOne = new Audio("/eat_dot_0.wav");
export const pelletEatenSoundTwo = new Audio("/eat_dot_1.wav");
export const pacmanDeathSound = new Audio("/death_0.wav");
export const startMusic = new Audio("/start.wav");
export const eatGhost = new Audio("/eat_ghost.wav");
export const extraLife = new Audio("/extend.wav");

export function playSound(audio) {
  if (document.body.classList.contains("no-touch")) {
    audio.play();
  }
}
