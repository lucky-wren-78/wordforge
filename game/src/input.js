// Keyboard and mouse input: typing melts letters, Enter forges the guess,
// Backspace erases, and the on-screen buttons do the same for the mouse.
// The callbacks are the world's own actions, so input knows no rules.
import { PHASE_END, PHASE_HOWTO, PHASE_PLAY } from './world.js';

export const ACTION_START = 'start';
export const ACTION_SUBMIT = 'submit';
export const ACTION_AGAIN = 'again';

export function createInput(world, onAction) {
  function act(action) {
    onAction(action);
  }

  function onKeyDown(event) {
    const phase = world.state.phase;
    if (phase === PHASE_HOWTO && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      act(ACTION_START);
      return;
    }
    if (phase === PHASE_END && (event.key === 'Enter' || event.key === 'r' || event.key === 'R')) {
      event.preventDefault();
      act(ACTION_AGAIN);
      return;
    }
    if (phase !== PHASE_PLAY) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      act(ACTION_SUBMIT);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      world.eraseLetter();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      world.typeLetter(event.key);
    }
  }

  document.addEventListener('keydown', onKeyDown);

  // The buttons, wired by id: START on the how-to screen, FORGE IT while
  // playing, PLAY AGAIN on the end screen.
  const startButton = document.getElementById('start-button');
  if (startButton) startButton.addEventListener('click', () => act(ACTION_START));
  const forgeButton = document.getElementById('forge-button');
  if (forgeButton) forgeButton.addEventListener('click', () => act(ACTION_SUBMIT));
  const againButton = document.getElementById('again-button');
  if (againButton) againButton.addEventListener('click', () => act(ACTION_AGAIN));
}
