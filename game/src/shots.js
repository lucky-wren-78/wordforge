// The screenshot scenes behind ?shot=howto|play|overdrive|end. Each one plays
// the real rules forward from a fresh world with fixed answers and fixed
// clocks, so the frame is what a short game really looks like and the same
// seed always gives the same frame.
import { FEEDBACK_SECONDS } from './config.js';
import { PHASE_END, PHASE_PLAY } from './world.js';

function typeWord(world, word) {
  for (const letter of word) world.typeLetter(letter);
}

function wrongGuessFor(blend) {
  return `Q${blend.slice(1)}`;
}

/** Play one round correctly after letting `seconds` run off its clock. */
function playCorrect(world, seconds) {
  world.advance(seconds);
  typeWord(world, world.state.current.blend);
  world.submitGuess();
  world.advance(FEEDBACK_SECONDS);
}

/** Play one round wrongly after letting `seconds` run off its clock. */
function playWrong(world, seconds) {
  world.advance(seconds);
  typeWord(world, wrongGuessFor(world.state.current.blend));
  world.submitGuess();
  world.advance(FEEDBACK_SECONDS);
}

/**
 * Set `world` to the named scene (howto, play, overdrive or end; any other
 * name is howto) and return the screen to draw and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'overdrive' && name !== 'end') {
    return { screen: 'howto', best: 0 };
  }
  world.startShift();
  if (name === 'play') {
    // Two clean melts, one miss, then round 4 in progress with two letters
    // typed and the miss still showing as the last melt.
    playCorrect(world, 13);
    playCorrect(world, 17);
    playWrong(world, 5);
    world.advance(6);
    typeWord(world, world.state.current.blend.slice(0, 2));
    return { screen: PHASE_PLAY, best: 0 };
  }
  if (name === 'overdrive') {
    // Five clean melts in a row heat the forge to OVERDRIVE x3; round 6 is
    // in progress with most of its blend already typed.
    for (let i = 0; i < 5; i += 1) playCorrect(world, 10);
    world.advance(4);
    typeWord(world, world.state.current.blend.slice(0, 9));
    return { screen: PHASE_PLAY, best: 0 };
  }
  // end: a full shift, 8 melts right and 2 wrong, ending on SHIFT COMPLETE.
  playCorrect(world, 10);
  playCorrect(world, 10);
  playWrong(world, 10);
  playCorrect(world, 10);
  playCorrect(world, 10);
  playCorrect(world, 10);
  playWrong(world, 10);
  playCorrect(world, 10);
  playCorrect(world, 10);
  playCorrect(world, 10);
  return { screen: PHASE_END, best: world.state.score };
}
