// The Clockwork Conservatory: game state, input, markers, lens and HUD.
// Two canvases paint the same procedural glasshouse (scene.js); the right
// one carries this level's hidden edits (differences.js).

import { LEVELS, levelDifferences, PANEL_W as W, PANEL_H as H } from './differences.js';
import { drawScene } from './scene.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const left = $('leftPanel'), right = $('rightPanel');
const lctx = left.getContext('2d'), rctx = right.getContext('2d');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const state = {
  level: 0, unlocked: 1, found: new Set(), score: 0, streak: 1,
  hints: 3, secondsLeft: 150, playing: false, paused: false,
  hintAt: null, hintUntil: 0, wrongAt: null, wrongUntil: 0,
  lens: false, mouse: null, cursor: { x: W / 2, y: H / 2 },
  particles: [], startedAt: 0, frozenT: null,
};

function diffs() { return levelDifferences(state.level); }
function remain() { return diffs().filter((d) => !state.found.has(d.id)); }

function fmt(s) { return `${Math.floor(s / 60)}:${String(Math.max(0, Math.ceil(s % 60))).padStart(2, '0')}`; }

function refreshHud() {
  const total = diffs().length, got = state.found.size, leftN = total - got;
  $('levelName').textContent = `Level ${state.level + 1} · ${LEVELS[state.level].name}`;
  $('foundCount').textContent = `${got} / ${total}`;
  $('remainCount').textContent = leftN === 0 ? 'all differences found!' : `${leftN} difference${leftN === 1 ? '' : 's'} remain`;
  $('timer').textContent = fmt(state.secondsLeft);
  $('timer').style.color = state.secondsLeft <= 20 ? '#ff8a80' : '#fff';
  $('score').textContent = state.score;
  $('streak').textContent = `×${state.streak}`;
  $('hints').textContent = state.hints;
  $('timerFill').style.width = `${Math.max(0, (state.secondsLeft / LEVELS[state.level].seconds) * 100)}%`;
  $('pips').innerHTML = diffs().map((d) => `<i class="${state.found.has(d.id) ? 'on' : ''}"></i>`).join('');
  $('foundChips').innerHTML = diffs().filter((d) => state.found.has(d.id))
    .map((d) => `<span>✓ ${d.label}</span>`).join('');
  $('levelDots').innerHTML = LEVELS.map((l, i) =>
    `<button type="button" data-level="${i}" title="${l.name}" class="${i === state.level ? 'current' : ''} ${i >= state.unlocked ? 'locked' : ''}">${i + 1}</button>`).join('');
  for (const b of $('levelDots').querySelectorAll('button'))
    b.onclick = () => { if (+b.dataset.level < state.unlocked) startLevel(+b.dataset.level); };
  $('zoomBtn').classList.toggle('active', state.lens);
}

function message(text) { $('message').textContent = text; }

function startLevel(index) {
  state.level = index;
  state.found = new Set();
  state.streak = 1;
  state.hints = LEVELS[index].hints;
  state.secondsLeft = LEVELS[index].seconds;
  state.playing = true; state.paused = false;
  state.hintAt = null; state.wrongAt = null; state.particles = [];
  $('overlay').hidden = true;
  message(`Find ${diffs().length} differences between the twin glasshouses. Click either picture.`);
  refreshHud();
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 0.9, hue: [45, 130, 350, 200][i % 4] });
  }
}

function guess(x, y) {
  if (!state.playing || state.paused) return;
  const hit = remain().find((d) => Math.hypot(d.x - x, d.y - y) <= d.r + 8);
  if (hit) {
    state.found.add(hit.id);
    const gained = 100 * state.streak;
    state.score += gained;
    burst(hit.x, hit.y);
    sfx.found(state.streak);
    state.streak = Math.min(8, state.streak + 1);
    const leftN = remain().length;
    message(leftN ? `Found: ${hit.label}! +${gained} · ${leftN} still hiding…` : `Found: ${hit.label}! That was the last one!`);
    if (leftN === 0) levelClear();
  } else if (diffs().some((d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 8)) {
    message('Already marked — that one is found. Keep hunting!');
    return;
  } else {
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.streak = 1;
    state.wrongAt = { x, y }; state.wrongUntil = performance.now() + 650;
    sfx.wrong();
    message('Not a difference — 5 seconds gone. Compare the same spot on both sides.');
  }
  refreshHud();
}

function levelClear() {
  state.playing = false;
  const bonus = Math.ceil(state.secondsLeft) * 5;
  state.score += bonus;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.level + 2));
  sfx.clear();
  for (let i = 0; i < 5; i++) burst(90 + i * 95, 120 + (i % 2) * 90);
  const last = state.level === LEVELS.length - 1;
  $('overlayTitle').textContent = last ? '🏆 Conservatory mastered!' : 'Level clear! 🎉';
  $('overlayText').textContent = `All ${diffs().length} differences found · time bonus +${bonus} · score ${state.score}`;
  $('overlayBtn').textContent = last ? 'Play again from Level 1' : `Next: ${LEVELS[state.level + 1].name} →`;
  $('overlay').hidden = false;
  refreshHud();
}

function timeUp() {
  state.playing = false;
  const leftN = remain().length;
  $('overlayTitle').textContent = '⏰ Time up!';
  $('overlayText').textContent = `${leftN} difference${leftN === 1 ? '' : 's'} stayed hidden in the ${LEVELS[state.level].name}. Score ${state.score}.`;
  $('overlayBtn').textContent = 'Try this glasshouse again';
  $('overlay').hidden = false;
}

function useHint() {
  if (!state.playing || state.paused) return;
  if (state.hints <= 0) { message('No hints left — trust your eyes and the lens (Z).'); return; }
  const target = remain()[Math.floor(Math.random() * remain().length)];
  if (!target) return;
  state.hints--; state.score = Math.max(0, state.score - 50);
  state.hintAt = target; state.hintUntil = performance.now() + 2600;
  sfx.hint();
  message('The pulsing ring hides one difference — look inside it on both panels.');
  refreshHud();
}

function drawMarkers(ctx, now) {
  for (const d of diffs()) {
    if (!state.found.has(d.id)) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffdf5d'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#1d7a3a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#1d7a3a'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.72 - 5, d.y - d.r * 0.72);
    ctx.lineTo(d.x + d.r * 0.72 - 1, d.y - d.r * 0.72 + 4);
    ctx.lineTo(d.x + d.r * 0.72 + 6, d.y - d.r * 0.72 - 5);
    ctx.stroke();
  }
  if (state.hintAt && now < state.hintUntil && !state.found.has(state.hintAt.id)) {
    const pulse = 46 + Math.sin(now / 160) * 10;
    ctx.beginPath(); ctx.arc(state.hintAt.x, state.hintAt.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff6fb5'; ctx.lineWidth = 4; ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
  }
  if (state.wrongAt && now < state.wrongUntil) {
    const { x, y } = state.wrongAt;
    ctx.strokeStyle = '#e2554d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
}

function drawLens(ctx, canvas, level, variant, t) {
  if (!state.lens || !state.mouse || state.mouse.canvas !== canvas) return;
  const { x, y } = state.mouse, R = 74, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
  drawScene(ctx, level, variant, t);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#d9b45b'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.18, y + R * 1.18);
  ctx.strokeStyle = '#6a4c2f'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
}

let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
  const t = state.frozenT ?? now / 1000;
  if (state.playing && !state.paused && !SHOT) {
    const before = Math.ceil(state.secondsLeft);
    state.secondsLeft -= dt;
    if (Math.ceil(state.secondsLeft) !== before) {
      if (state.secondsLeft <= 10 && state.secondsLeft > 0) sfx.tick();
      refreshHud();
    }
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; refreshHud(); timeUp(); }
  }
  const level = LEVELS[state.level];
  const variant = new Set(level.diffs);
  drawScene(lctx, level, new Set(), t);
  drawScene(rctx, level, variant, t);
  drawMarkers(lctx, now); drawMarkers(rctx, now);
  // keyboard crosshair on both panels
  for (const ctx of [lctx, rctx]) {
    ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(state.cursor.x, state.cursor.y, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(state.cursor.x - 19, state.cursor.y); ctx.lineTo(state.cursor.x - 7, state.cursor.y);
    ctx.moveTo(state.cursor.x + 7, state.cursor.y); ctx.lineTo(state.cursor.x + 19, state.cursor.y);
    ctx.moveTo(state.cursor.x, state.cursor.y - 19); ctx.lineTo(state.cursor.x, state.cursor.y - 7);
    ctx.moveTo(state.cursor.x, state.cursor.y + 7); ctx.lineTo(state.cursor.x, state.cursor.y + 19);
    ctx.stroke();
  }
  drawLens(lctx, left, level, new Set(), t);
  drawLens(rctx, right, level, variant, t);
  // particles on both panels
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt;
    for (const ctx of [lctx, rctx]) {
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${p.hue} 90% 62% / ${Math.max(0, p.life)})`; ctx.fill();
    }
  }
  if (state.paused) {
    for (const ctx of [lctx, rctx]) {
      ctx.fillStyle = '#10241bcc'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 42px Georgia, serif';
      ctx.textAlign = 'center'; ctx.fillText('Paused', W / 2, H / 2);
    }
  }
  requestAnimationFrame(frame);
}

function panelPos(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return { x: ((event.clientX - r.left) / r.width) * W, y: ((event.clientY - r.top) / r.height) * H };
}
for (const canvas of [left, right]) {
  canvas.addEventListener('click', (e) => { const p = panelPos(canvas, e); state.cursor = p; guess(p.x, p.y); });
  canvas.addEventListener('mousemove', (e) => { state.mouse = { ...panelPos(canvas, e), canvas }; });
  canvas.addEventListener('mouseleave', () => { state.mouse = null; });
}
$('hintBtn').onclick = useHint;
$('zoomBtn').onclick = () => { state.lens = !state.lens; message(state.lens ? 'Lens on: hover either picture to magnify it.' : 'Lens off.'); refreshHud(); };
$('pauseBtn').onclick = () => { state.paused = !state.paused; $('pauseBtn').textContent = state.paused ? 'Resume (P)' : 'Pause (P)'; };
$('restartBtn').onclick = () => startLevel(state.level);
$('overlayBtn').onclick = () => {
  const cleared = remain().length === 0;
  startLevel(cleared ? (state.level + 1) % LEVELS.length : state.level);
};
window.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 26 : 11;
  if (e.key === 'ArrowLeft') state.cursor.x = Math.max(0, state.cursor.x - step);
  else if (e.key === 'ArrowRight') state.cursor.x = Math.min(W, state.cursor.x + step);
  else if (e.key === 'ArrowUp') state.cursor.y = Math.max(0, state.cursor.y - step);
  else if (e.key === 'ArrowDown') state.cursor.y = Math.min(H, state.cursor.y + step);
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); guess(state.cursor.x, state.cursor.y); }
  else if (e.key.toLowerCase() === 'h') useHint();
  else if (e.key.toLowerCase() === 'z') $('zoomBtn').click();
  else if (e.key.toLowerCase() === 'p') $('pauseBtn').click();
  else if (e.key.toLowerCase() === 'r') startLevel(state.level);
  else return;
  e.preventDefault();
});

// Screenshot presets (?shot=cover|hint|lens|clear): real game states, frozen
// clock, so the dossier pictures show mid-hunt play exactly as rendered.
function applyShot(name) {
  state.frozenT = 2.35;
  if (name === 'cover') {
    startLevel(0);
    for (const id of ['lantern', 'clock', 'cat', 'book', 'moon', 'sign']) state.found.add(id);
    state.score = 2100; state.streak = 4; state.secondsLeft = 84; state.hints = 3;
    state.cursor = { x: 438, y: 322 };
    burst(280, 168);
    message('Found: sign rewritten! +400 · 4 still hiding…');
  } else if (name === 'hint') {
    startLevel(2); state.unlocked = 5;
    for (const id of ['cat', 'book', 'bunting', 'jars']) state.found.add(id);
    state.score = 1450; state.streak = 3; state.secondsLeft = 71; state.hints = 1;
    state.hintAt = diffs().find((d) => d.id === 'butterfly');
    state.hintUntil = performance.now() + 60000;
    state.cursor = { x: 152, y: 212 };
    message('The pulsing ring hides one difference — look inside it on both panels.');
  } else if (name === 'lens') {
    startLevel(4); state.unlocked = 5;
    for (const id of ['lantern', 'clock', 'teapot', 'bird', 'flowers', 'bunting', 'can', 'jars']) state.found.add(id);
    state.score = 3900; state.streak = 6; state.secondsLeft = 52; state.hints = 2;
    state.lens = true;
    state.mouse = { x: 128, y: 348, canvas: right };
    state.cursor = { x: 128, y: 348 };
    message('Lens on: hover either picture to magnify it. 6 still hiding…');
  } else if (name === 'clear') {
    startLevel(1); state.unlocked = 5;
    for (const d of diffs()) state.found.add(d.id);
    state.score = 3250; state.streak = 8; state.secondsLeft = 47; state.hints = 2;
    state.cursor = { x: 280, y: 366 };
    $('overlayTitle').textContent = 'Level clear! 🎉';
    $('overlayText').textContent = 'All 10 differences found · time bonus +235 · score 3250';
    $('overlayBtn').textContent = 'Next: Rainy Teahouse →';
    $('overlay').hidden = false;
    state.playing = false;
    message('Every difference found — the twin glasshouses match again.');
  }
  refreshHud();
}

if (SHOT) applyShot(SHOT); else startLevel(0);
requestAnimationFrame(frame);
