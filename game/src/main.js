// Boot and the one loop: input is read every keypress, the world advances in
// real time while a round runs (several small steps in a slow frame, none in
// a fast one), and the renderer paints what is there. The game moves between
// three screens: how-to-play, play, and end of shift.
//
// ?seed=N fixes the deck of blends. ?shot=howto|play|overdrive|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, PHASE_END, PHASE_HOWTO } from './world.js';
import { ACTION_AGAIN, ACTION_START, ACTION_SUBMIT, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const world = createWorld(createRandom(seed));

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

const renderer = createRenderer(world, readBest);
const status = document.getElementById('status');

function announce() {
  if (!status) return;
  const state = world.state;
  if (state.phase === PHASE_HOWTO) status.textContent = 'Wordforge: melt two words into one. Press Enter to start your shift.';
  else if (state.phase === PHASE_END && state.result) status.textContent = `${state.result.title}. Score ${state.result.score}, grade ${state.result.grade}.`;
  else if (state.current) status.textContent = `Round ${state.round + 1} of 10. Melt ${state.current.a} and ${state.current.b}. ${state.current.clue}`;
}

function runShot(name) {
  const scene = stageShot(name, world);
  // In a staged scene the best score shown is the scene's own, not the
  // browser's stored one, so the end screen reads as a finished shift.
  const shotRenderer = createRenderer(world, () => scene.best);
  let painted = 0;
  function paint() {
    shotRenderer.draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(world, (action) => {
    if (action === ACTION_START && world.state.phase === PHASE_HOWTO) {
      world.startShift();
      announce();
    } else if (action === ACTION_SUBMIT) {
      world.submitGuess();
      announce();
    } else if (action === ACTION_AGAIN && world.state.phase === PHASE_END) {
      if (world.state.result) saveBest(Math.max(readBest(), world.state.result.score));
      world.startShift();
      announce();
    }
  });
  let last = performance.now();
  let savedEnd = false;
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    world.advance(dt);
    if (world.state.phase === PHASE_END && !savedEnd) {
      savedEnd = true;
      if (world.state.result) saveBest(Math.max(readBest(), world.state.result.score));
    }
    if (world.state.phase === PHASE_HOWTO) savedEnd = false;
    renderer.draw();
    requestAnimationFrame(frame);
  }
  announce();
  renderer.draw();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
