// The forge's rules and state, with no drawing and no browser in it: the deck
// of blends, the round clock, the streak heat, the sparks, the score and the
// end of a shift. advance() moves time forward in fixed steps, so a live game
// and a staged screenshot drive the same rules. Nothing here touches the DOM.
import { DECK_SIZE, FEEDBACK_SECONDS, GRADES, HEAT, ROUND_SECONDS, SCORE, SHIFT } from './config.js';
import { shuffled } from './random.js';
import { BLENDS } from './words.js';

export const PHASE_HOWTO = 'howto';
export const PHASE_PLAY = 'play';
export const PHASE_FEEDBACK = 'feedback';
export const PHASE_END = 'end';

export const EVENT_CORRECT = 1;
export const EVENT_WRONG = 2;
export const EVENT_TIMEOUT = 4;
export const EVENT_OVER = 8;

/** The heat multiplier for a streak: x1 cold, x2 warm, x3 OVERDRIVE. */
export function heatForStreak(streak) {
  if (streak >= HEAT.overdriveStreak) return HEAT.overdrive;
  if (streak >= HEAT.warmStreak) return HEAT.warm;
  return 1;
}

/** The grade a final score earns. */
export function gradeForScore(score) {
  for (const grade of GRADES) if (score >= grade.min) return grade.name;
  return 'APPRENTICE';
}

export function createWorld(random) {
  const state = {
    phase: PHASE_HOWTO,
    deck: [],
    round: 0,
    current: null,
    guess: '',
    score: 0,
    streak: 0,
    bestStreak: 0,
    sparks: SHIFT.sparks,
    timeLeft: ROUND_SECONDS,
    correctCount: 0,
    feedback: null,
    lastFeedback: null,
    feedbackLeft: 0,
    result: null,
  };

  function reset() {
    state.phase = PHASE_HOWTO;
    state.deck = [];
    state.round = 0;
    state.current = null;
    state.guess = '';
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.sparks = SHIFT.sparks;
    state.timeLeft = ROUND_SECONDS;
    state.correctCount = 0;
    state.feedback = null;
    state.lastFeedback = null;
    state.feedbackLeft = 0;
    state.result = null;
  }

  function startShift() {
    reset();
    state.deck = shuffled(BLENDS, random).slice(0, DECK_SIZE);
    state.phase = PHASE_PLAY;
    state.round = 0;
    state.current = state.deck[0];
    state.timeLeft = ROUND_SECONDS;
  }

  function heat() {
    return heatForStreak(state.streak);
  }

  function finishShift(title) {
    state.phase = PHASE_END;
    state.result = {
      title,
      grade: gradeForScore(state.score),
      score: state.score,
      correct: state.correctCount,
      rounds: SHIFT.rounds,
      bestStreak: state.bestStreak,
    };
  }

  /** Move to the next round, or end the shift when the deck is done. */
  function nextRound() {
    state.feedback = null;
    state.guess = '';
    if (state.sparks <= 0) {
      finishShift('THE FORGE GOES COLD');
      return EVENT_OVER;
    }
    state.round += 1;
    if (state.round >= SHIFT.rounds) {
      finishShift('SHIFT COMPLETE');
      return EVENT_OVER;
    }
    state.current = state.deck[state.round];
    state.timeLeft = ROUND_SECONDS;
    state.phase = PHASE_PLAY;
    return 0;
  }

  function showFeedback(kind, text, points) {
    state.feedback = { kind, text, points };
    state.lastFeedback = state.feedback;
    state.feedbackLeft = FEEDBACK_SECONDS;
    state.phase = PHASE_FEEDBACK;
  }

  /** Judge the typed guess against the round's blend. Returns event flags. */
  function submitGuess() {
    if (state.phase !== PHASE_PLAY || state.guess.length === 0) return 0;
    const blend = state.current.blend;
    if (state.guess === blend) {
      const points = (SCORE.base + Math.round(state.timeLeft) * SCORE.perSecondLeft) * heat();
      state.score += points;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.correctCount += 1;
      showFeedback('correct', `${blend} — melted! +${points}`, points);
      return EVENT_CORRECT;
    }
    state.streak = 0;
    state.sparks -= 1;
    showFeedback('wrong', `Not quite — the blend was ${blend}.`, 0);
    return EVENT_WRONG;
  }

  /** Type one letter (A-Z only, at most the blend's length). */
  function typeLetter(letter) {
    if (state.phase !== PHASE_PLAY) return;
    const clean = letter.toUpperCase();
    if (!/^[A-Z]$/.test(clean)) return;
    if (state.guess.length >= state.current.blend.length) return;
    state.guess += clean;
  }

  function eraseLetter() {
    if (state.phase !== PHASE_PLAY) return;
    state.guess = state.guess.slice(0, -1);
  }

  /**
   * Move the clock forward by `seconds`. In play the round clock runs down
   * (at zero the round is missed); in feedback the result shows briefly and
   * the next round starts on its own.
   */
  function advance(seconds) {
    if (state.phase === PHASE_PLAY) {
      state.timeLeft -= seconds;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.streak = 0;
        state.sparks -= 1;
        showFeedback('timeout', `Out of time — the blend was ${state.current.blend}.`, 0);
        return EVENT_TIMEOUT;
      }
      return 0;
    }
    if (state.phase === PHASE_FEEDBACK) {
      state.feedbackLeft -= seconds;
      if (state.feedbackLeft <= 0) return nextRound();
      return 0;
    }
    return 0;
  }

  return { state, reset, startShift, submitGuess, typeLetter, eraseLetter, advance, nextRound, heat, gradeForScore };
}
