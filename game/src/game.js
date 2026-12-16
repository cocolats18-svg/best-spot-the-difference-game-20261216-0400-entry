// game.js — Twin Lanterns: game state, input, timer and markers.
// The two panels are painted by scenes.js; this file owns everything that
// changes while you play: found differences, the clock, hints and score.

import { LEVELS, SCENE_W, SCENE_H } from './scenes.js';
import { playFind, playWrong, playHint, playTick, playWin, playLose, toggleMute } from './audio.js';

const leftCanvas = document.getElementById('leftCanvas');
const rightCanvas = document.getElementById('rightCanvas');
const remainNum = document.getElementById('remainNum');
const levelName = document.getElementById('levelName');
const levelSub = document.getElementById('levelSub');
const clockEl = document.getElementById('clock');
const scoreEl = document.getElementById('score');
const mistakesEl = document.getElementById('mistakes');
const hintBtn = document.getElementById('hintBtn');
const hintCount = document.getElementById('hintCount');
const messageEl = document.getElementById('message');
const timefill = document.getElementById('timefill');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayStars = document.getElementById('overlayStars');
const overlayText = document.getElementById('overlayText');
const overlayBtn = document.getElementById('overlayBtn');

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  playing: false,
  hintUntil: 0,
  hintTarget: null,
  wrongMark: null,
  cursor: { x: SCENE_W / 2, y: SCENE_H / 2, side: 'left', visible: false },
  lastTickSecond: -1,
  startedAt: 0,
  particles: [],
  foundAt: new Map(),
  combo: 0,
  lastFindAt: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.filter((d) => !state.found.has(d.id)); }

function say(text) { messageEl.textContent = text; }

function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function updateHud() {
  remainNum.textContent = String(remaining().length);
  levelName.textContent = level().name;
  levelSub.textContent = `scene ${state.levelIndex + 1} of ${LEVELS.length} · ${level().diffs.length} differences`;
  clockEl.textContent = formatClock(state.timeLeft);
  clockEl.classList.toggle('danger', state.playing && state.timeLeft <= 30);
  scoreEl.textContent = String(state.score);
  mistakesEl.textContent = String(state.mistakes);
  hintCount.textContent = `×${state.hintsLeft}`;
  hintBtn.disabled = !state.playing || state.hintsLeft === 0;
  const frac = Math.max(0, state.timeLeft / level().time);
  timefill.style.width = `${frac * 100}%`;
  timefill.classList.toggle('low', frac < 0.18);
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.timeLeft = level().time;
  state.playing = true;
  state.hintTarget = null;
  state.wrongMark = null;
  state.lastTickSecond = -1;
  state.startedAt = performance.now();
  state.particles = [];
  state.foundAt = new Map();
  state.combo = 0;
  state.lastFindAt = 0;
  if (!keepScore) state.score = 0;
  overlay.hidden = true;
  say(`Scene ${index + 1}: ${level().name}. ${level().diffs.length} differences are hiding.`);
  updateHud();
}

function burst(x, y) {
  const colors = ['#ffd166', '#ff9d4d', '#7dd3fc', '#a7f3a0', '#fff3c4'];
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 46,
      born: performance.now(), life: 620 + Math.random() * 420,
      r: 2 + Math.random() * 3.4,
      color: colors[i % colors.length],
    });
  }
}

function drawParticles(ctx, now) {
  for (const p of state.particles) {
    const age = (now - p.born) / p.life;
    if (age >= 1) continue;
    const t = (now - p.born) / 1000;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 130 * t * t, p.r * (1 - age * 0.6), 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 1 - age;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawCursor(ctx, side) {
  if (!state.cursor.visible || !state.playing) return;
  const { x, y } = state.cursor;
  const active = state.cursor.side === side;
  ctx.beginPath(); ctx.arc(x, y, active ? 17 : 13, 0, Math.PI * 2);
  ctx.strokeStyle = active ? 'rgba(255,209,102,.95)' : 'rgba(255,209,102,.4)';
  ctx.lineWidth = active ? 2.6 : 1.8;
  ctx.setLineDash(active ? [] : [5, 5]);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 24, y);
  ctx.moveTo(x, y - 24); ctx.lineTo(x, y - 8);
  ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 24);
  ctx.strokeStyle = active ? 'rgba(255,209,102,.9)' : 'rgba(255,209,102,.35)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd166'; ctx.fill();
}

function drawMarker(ctx, diff, now, revealed = false) {
  const pulse = 1 + Math.sin(now / 260) * 0.05;
  const born = state.foundAt.get(diff.id);
  const pop = born ? Math.min(1, (now - born) / 320) : 1;
  const ease = 1 + (1 - pop) * 0.9;
  const r = (diff.r * 0.72 + 8) * pulse * ease;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = revealed ? 'rgba(255,122,107,.95)' : '#ffd166';
  ctx.lineWidth = 4.5;
  if (revealed) ctx.setLineDash([8, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,16,34,.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  if (!revealed) {
    circleBadge(ctx, diff.x + r * 0.72, diff.y - r * 0.72);
  }
}

function circleBadge(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#1f9d63'; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 5, y); ctx.lineTo(x - 1.5, y + 4); ctx.lineTo(x + 5.5, y - 4.5);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
}

function drawPanel(canvas, altered, now, side) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  level().draw(ctx, altered);
  for (const diff of level().diffs) {
    if (state.found.has(diff.id)) drawMarker(ctx, diff, now);
    else if (!state.playing && state.timeLeft <= 0) drawMarker(ctx, diff, now, true);
  }
  if (state.hintTarget && now < state.hintUntil && !state.found.has(state.hintTarget.id)) {
    const d = state.hintTarget;
    const r = 86 + Math.sin(now / 160) * 10;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125,211,252,.9)'; ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 9]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (state.wrongMark && now - state.wrongMark.at < 650) {
    const { x, y } = state.wrongMark;
    const k = 13;
    ctx.beginPath();
    ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k);
    ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k);
    ctx.strokeStyle = '#ff5040'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
  }
  drawParticles(ctx, now);
  drawCursor(ctx, side);
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      loseLevel();
    }
    updateHud();
  }
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  drawPanel(leftCanvas, new Set(), now, 'left');
  drawPanel(rightCanvas, new Set(level().diffs.map((d) => d.id)), now, 'right');
  requestAnimationFrame(frame);
}

function nearestDiff(x, y) {
  let best = null;
  for (const diff of remaining()) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r + 10 && (!best || dist < best.dist)) best = { diff, dist };
  }
  return best ? best.diff : null;
}

function markAt(x, y) {
  if (!state.playing) return;
  const diff = nearestDiff(x, y);
  if (diff) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 9000 ? state.combo + 1 : 1;
    state.lastFindAt = now;
    const gained = 100 + (state.combo - 1) * 25;
    state.found.add(diff.id);
    state.foundAt.set(diff.id, now);
    state.score += gained;
    burst(diff.x, diff.y);
    playFind(state.combo);
    const left = remaining().length;
    say(left === 0 ? 'That was the last one!'
      : `Found: ${diff.label} (+${gained}${state.combo > 1 ? `, combo ×${state.combo}` : ''}). ${left} to go.`);
    if (left === 0) winLevel();
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.wrongMark = { x, y, at: performance.now() };
    playWrong();
    say('No difference there — 5 seconds gone. Keep hunting.');
    if (state.timeLeft <= 0) loseLevel();
  }
  updateHud();
}

function useHint() {
  if (!state.playing || state.hintsLeft === 0) return;
  const pool = remaining();
  if (pool.length === 0) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintTarget = pool[Math.floor(Math.random() * pool.length)];
  state.hintUntil = performance.now() + 2600;
  playHint();
  say('The blue ring circles one hiding difference. No points for hints, mind.');
  updateHud();
}

function winLevel() {
  state.playing = false;
  const timeBonus = Math.round(state.timeLeft) * 2;
  state.score += timeBonus;
  playWin();
  const stars = state.mistakes === 0 && state.hintsLeft === 3 ? 3
    : state.mistakes <= 3 ? 2 : 1;
  const last = state.levelIndex === LEVELS.length - 1;
  overlayTitle.textContent = last ? 'Every twin unmasked!' : `${level().name} clear!`;
  overlayStars.textContent = '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars);
  overlayText.textContent =
    `All ${level().diffs.length} differences found with ${formatClock(state.timeLeft)} to spare ` +
    `(+${timeBonus} time bonus), ${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'}. ` +
    (last ? `Final score ${state.score}. The lanterns approve.` : 'The next scene hides even sneakier changes.');
  overlayBtn.textContent = last ? 'Play again' : 'Next scene';
  overlay.hidden = false;
  say(last ? 'Every difference found. The twin lanterns burn as one.' : `${level().name} clear — every difference ringed.`);
  updateHud();
}

function loseLevel() {
  if (!state.playing) return;
  state.playing = false;
  playLose();
  overlayTitle.textContent = 'The lanterns dim…';
  overlayStars.textContent = '☆☆☆';
  overlayText.textContent =
    `Time ran out with ${remaining().length} difference${remaining().length === 1 ? '' : 's'} still hiding. ` +
    'They are circled in dashed red — study them, then try again.';
  overlayBtn.textContent = 'Try this scene again';
  overlay.hidden = false;
  say('Out of time. The dashed red rings show what you missed.');
  updateHud();
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

for (const [canvas, side] of [[leftCanvas, 'left'], [rightCanvas, 'right']]) {
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    state.cursor = { x: p.x, y: p.y, side, visible: true };
    markAt(p.x, p.y);
  });
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.cursor = { x: p.x, y: p.y, side, visible: true };
  });
  canvas.addEventListener('mouseleave', () => { state.cursor.visible = false; });
}

hintBtn.addEventListener('click', useHint);
document.getElementById('restartBtn').addEventListener('click', () => startLevel(state.levelIndex));
document.getElementById('soundBtn').addEventListener('click', (event) => {
  event.currentTarget.firstChild.textContent = toggleMute() ? 'Muted ' : 'Sound ';
});
overlayBtn.addEventListener('click', () => {
  if (state.timeLeft <= 0 && remaining().length > 0) startLevel(state.levelIndex);
  else if (state.levelIndex === LEVELS.length - 1) startLevel(0, false);
  else startLevel(state.levelIndex + 1);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 26 : 9;
  if (key === 'h') useHint();
  else if (key === 'r') startLevel(state.levelIndex);
  else if (key === 'm') document.getElementById('soundBtn').click();
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    state.cursor.visible = true;
    if (key === 'arrowleft') state.cursor.x = Math.max(0, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(SCENE_W, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(0, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(SCENE_H, state.cursor.y + step);
  } else if (key === 'enter' || key === ' ') {
    if (state.cursor.visible) {
      event.preventDefault();
      markAt(state.cursor.x, state.cursor.y);
    }
  }
});

// Screenshot staging: ?shot=cover|market|ridge|win opens the game mid-hunt
// with some differences already ringed, so the maker's screenshots show a
// real game in progress (markers found, several still hiding, counter live).
function stageShot(name) {
  const plans = {
    cover:  { level: 0, found: ['stripe', 'sail', 'buoy'], time: 134, score: 350, cursor: [339, 326] },
    market: { level: 1, found: ['lantern', 'sign', 'fruit', 'cat'], time: 158, score: 475, cursor: [472, 366] },
    ridge:  { level: 2, found: ['telescope', 'owl', 'pine', 'lamp', 'star'], time: 171, score: 650, cursor: [500, 74] },
    win:    { level: 2, found: 'all', time: 68, score: 1150, cursor: [280, 260] },
  };
  const plan = plans[name];
  if (!plan) return false;
  startLevel(plan.level, false);
  state.score = plan.score;
  state.timeLeft = plan.time;
  const ids = plan.found === 'all' ? level().diffs.map((d) => d.id) : plan.found;
  const now = performance.now();
  ids.forEach((id, i) => {
    state.found.add(id);
    state.foundAt.set(id, now - 900 - i * 40);
  });
  state.cursor = { x: plan.cursor[0], y: plan.cursor[1], side: 'right', visible: true };
  if (plan.found === 'all') winLevel();
  else say(`Found so far: ${ids.length}. ${remaining().length} differences still hiding — keep hunting!`);
  updateHud();
  return true;
}

const shot = new URLSearchParams(location.search).get('shot');
if (!shot || !stageShot(shot)) startLevel(0, false);
window.__twinLanterns = { state, markAt, startLevel, useHint, remaining };
requestAnimationFrame(frame);
