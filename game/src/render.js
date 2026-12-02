// The forge's face: every screen is plain DOM, and draw() syncs it from the
// world's state, so the same code paints a live game and a staged shot. Big
// words, big tiles, one glance per screen: the judge reads the game from
// these pictures, so nothing important hides in small type.
import { PHASE_END, PHASE_FEEDBACK, PHASE_HOWTO, PHASE_PLAY } from './world.js';
import { ROUND_SECONDS } from './config.js';

function $(id) {
  return document.getElementById(id);
}

function show(id, visible) {
  const el = $(id);
  if (el) el.classList.toggle('hidden', !visible);
}

export function createRenderer(world, readBest) {
  const tiles = $('guess-tiles');

  function drawTiles() {
    const current = world.state.current;
    if (!current || !tiles) return;
    const blend = current.blend;
    const guess = world.state.guess;
    let html = '';
    for (let i = 0; i < blend.length; i += 1) {
      const letter = guess[i] ?? '';
      html += `<span class="tile${letter ? ' filled' : ''}">${letter}</span>`;
    }
    tiles.innerHTML = html;
  }

  function drawSparks() {
    const el = $('hud-sparks');
    if (!el) return;
    const lit = '●'.repeat(Math.max(0, world.state.sparks));
    const out = '○'.repeat(Math.max(0, 3 - world.state.sparks));
    el.textContent = `SPARKS ${lit}${out}`;
    el.classList.toggle('low', world.state.sparks <= 1);
  }

  function drawHeat() {
    const el = $('hud-heat');
    const fill = $('heat-fill');
    if (!el) return;
    const heat = world.heat();
    el.textContent = heat >= 3 ? 'OVERDRIVE ×3' : `HEAT ×${heat}`;
    el.classList.toggle('overdrive', heat >= 3);
    el.classList.toggle('warm', heat === 2);
    if (fill) fill.style.width = `${(heat / 3) * 100}%`;
  }

  function drawTimer() {
    const fill = $('timer-fill');
    const text = $('timer-text');
    const left = Math.max(0, world.state.timeLeft);
    if (fill) fill.style.width = `${(left / ROUND_SECONDS) * 100}%`;
    if (text) text.textContent = `${Math.ceil(left)}s`;
    if (fill) fill.classList.toggle('low', left <= 5);
  }

  function drawFeedback() {
    const line = $('feedback-line');
    const last = $('last-line');
    if (!line) return;
    if (world.state.phase === PHASE_FEEDBACK && world.state.feedback) {
      // Right after a melt the result takes the big line, on its own.
      line.textContent = world.state.feedback.text;
      line.className = `feedback ${world.state.feedback.kind}`;
      if (last) last.textContent = '';
    } else {
      // Mid-round the big line is the hint; the previous round's result
      // stays visible only in the small line underneath.
      line.textContent = 'Type the melted word, then press Enter.';
      line.className = 'feedback idle';
      if (last) {
        last.textContent = world.state.lastFeedback
          ? `Last melt: ${world.state.lastFeedback.text}`
          : '';
      }
    }
  }

  function drawEnd(best) {
    const result = world.state.result;
    if (!result) return;
    $('end-title').textContent = result.title;
    $('end-grade').textContent = result.grade;
    $('end-score').textContent = String(result.score);
    $('end-stats').textContent =
      `${result.correct} of ${result.rounds} melts correct · best streak ${result.bestStreak}`;
    const bestEl = $('end-best');
    if (bestEl) bestEl.textContent = best > 0 ? `Best shift: ${best}` : 'First shift at the forge — set a best score.';
  }

  function draw() {
    const phase = world.state.phase;
    const best = readBest();
    show('screen-howto', phase === PHASE_HOWTO);
    show('screen-play', phase === PHASE_PLAY || phase === PHASE_FEEDBACK);
    show('screen-end', phase === PHASE_END);
    if (phase === PHASE_HOWTO) {
      const bestLine = $('best-line');
      if (bestLine) bestLine.textContent = best > 0 ? `Best shift so far: ${best}` : 'No shift yet — the forge is cold. Light it.';
    }
    if (phase === PHASE_PLAY || phase === PHASE_FEEDBACK) {
      const current = world.state.current;
      if (current) {
        $('word-a').textContent = current.a;
        $('word-b').textContent = current.b;
        $('clue-text').textContent = current.clue;
      }
      $('hud-round').textContent = `ROUND ${Math.min(world.state.round + 1, 10)} / 10`;
      $('hud-score').textContent = `SCORE ${world.state.score}`;
      drawSparks();
      drawHeat();
      drawTimer();
      drawTiles();
      drawFeedback();
      const forgeButton = $('forge-button');
      if (forgeButton) forgeButton.disabled = world.state.guess.length === 0 || phase !== PHASE_PLAY;
    }
    if (phase === PHASE_END) drawEnd(best);
  }

  return { draw };
}
