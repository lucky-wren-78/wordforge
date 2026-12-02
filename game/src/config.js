// Every tuning number and colour in one place. The forge is a fixed 1280x720
// logical stage; the page scales to the window, so no rule below depends on
// the screen size.
export const STAGE = { width: 1280, height: 720 };

/** Rounds in one shift at the forge, and the sparks (lives) a shift starts with. */
export const SHIFT = { rounds: 10, sparks: 3 };

/** Seconds on the clock for each round. */
export const ROUND_SECONDS = 25;

/** Seconds the forge shows the result of a round before the next one starts. */
export const FEEDBACK_SECONDS = 2.5;

/** Scoring: a correct melt pays a flat base plus a time bonus for seconds left. */
export const SCORE = { base: 100, perSecondLeft: 4 };

/**
 * Heat, the streak multiplier. A streak of 2-3 melts runs the forge at x2, a
 * streak of 4 or more at x3 (OVERDRIVE). Any wrong melt or timeout cools the
 * forge back to x1.
 */
export const HEAT = { warmStreak: 2, overdriveStreak: 4, warm: 2, overdrive: 3 };

/** Grades for a finished shift, by final score (a perfect shift pays 6000). */
export const GRADES = [
  { min: 4500, name: 'MASTER SMITH' },
  { min: 3000, name: 'SMITH' },
  { min: 1500, name: 'JOURNEYMAN' },
  { min: 0, name: 'APPRENTICE' },
];

/** How many blends the forge knows; each shift draws 10 of them, seeded. */
export const DECK_SIZE = 10;

export const PALETTE = {
  backdrop: '#171310',
  panel: '#241c17',
  panelEdge: '#3a2d22',
  ember: '#ff7a1a',
  amber: '#f5a623',
  gold: '#ffd166',
  text: '#f5ead9',
  muted: '#b8a894',
  good: '#7dc383',
  bad: '#e5534b',
  tile: '#2e241c',
  tileEdge: '#57432e',
  tileFilled: '#3d2f1e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best shift score is kept between visits (this browser only). */
export const BEST_KEY = 'wordforge.best';
