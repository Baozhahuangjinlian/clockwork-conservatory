// Procedural painting of one glasshouse panel. drawScene(ctx, level, variant)
// paints the original when variant is an empty Set, and the twin when variant
// holds the ids of this level's differences (see differences.js). Every prop
// is drawn from code so both panels stay pixel-twins except the hidden edits.

import { PANEL_W as W, PANEL_H as H } from './differences.js';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
}
function leaf(ctx, x, y, size, angle, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.55, size, 0);
  ctx.quadraticCurveTo(size * 0.7, size * 0.55, 0, 0);
  ctx.fillStyle = fill; ctx.fill(); ctx.restore();
}
function flower(ctx, x, y, petal, centre = '#ffd93d', r = 7) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, petal);
  }
  circle(ctx, x, y, r * 0.55, centre);
}
function plantPot(ctx, x, y, scale, bloom) {
  ctx.fillStyle = '#b5563c';
  ctx.beginPath();
  ctx.moveTo(x - 16 * scale, y); ctx.lineTo(x + 16 * scale, y);
  ctx.lineTo(x + 11 * scale, y + 26 * scale); ctx.lineTo(x - 11 * scale, y + 26 * scale);
  ctx.closePath(); ctx.fill();
  rect(ctx, x - 18 * scale, y - 6 * scale, 36 * scale, 8 * scale, '#8f3f2a');
  for (let i = -2; i <= 2; i++) leaf(ctx, x, y - 6 * scale, 30 * scale, -Math.PI / 2 + i * 0.42, i % 2 ? '#3e7d4e' : '#57a05e');
  if (bloom) { flower(ctx, x - 12 * scale, y - 30 * scale, bloom); flower(ctx, x + 12 * scale, y - 36 * scale, bloom); flower(ctx, x, y - 44 * scale, bloom); }
}

function drawSkyAndGlass(ctx, level, t) {
  const p = level.palette;
  const grad = ctx.createLinearGradient(0, 0, 0, 300);
  grad.addColorStop(0, p.skyTop); grad.addColorStop(1, p.skyBot);
  rect(ctx, 0, 0, W, H, grad);
  // distant hills + trees through the glass
  ctx.fillStyle = p.hill;
  ctx.beginPath(); ctx.moveTo(0, 250);
  ctx.quadraticCurveTo(120, 180, 250, 238); ctx.quadraticCurveTo(400, 175, W, 240);
  ctx.lineTo(W, 320); ctx.lineTo(0, 320); ctx.closePath(); ctx.fill();
  for (const [x, y, s] of [[40, 238, 26], [150, 226, 20], [420, 230, 24], [520, 240, 18]]) {
    rect(ctx, x - 3, y, 6, 26, '#6a4c2f');
    circle(ctx, x, y - s * 0.5, s, '#3e7d4e'); circle(ctx, x - s * 0.6, y - s * 0.2, s * 0.65, '#57a05e');
    circle(ctx, x + s * 0.6, y - s * 0.2, s * 0.65, '#2f6a44');
  }
  if (level.night) {
    for (let i = 0; i < 46; i++) {
      const x = (i * 97) % W, y = (i * 53) % 210;
      circle(ctx, x, y, i % 5 === 0 ? 2.2 : 1.2, '#ffffffcc');
    }
  }
  if (level.rain) {
    ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 60; i++) {
      const x = (i * 61 + t * 90) % W, y = (i * 83 + t * 260) % 300;
      line(ctx, x, y, x - 5, y + 15, '#ffffff77', 1.4);
    }
  }
  // arched glasshouse frame
  ctx.strokeStyle = p.trim; ctx.lineWidth = 7;
  for (const cx of [93, 280, 467]) {
    ctx.beginPath();
    ctx.moveTo(cx - 82, 320); ctx.lineTo(cx - 82, 130);
    ctx.quadraticCurveTo(cx - 82, 28, cx, 28);
    ctx.quadraticCurveTo(cx + 82, 28, cx + 82, 130);
    ctx.lineTo(cx + 82, 320); ctx.stroke();
    line(ctx, cx, 30, cx, 320, p.trim, 3.5);
    line(ctx, cx - 82, 150, cx + 82, 150, p.trim, 3.5);
    line(ctx, cx - 82, 235, cx + 82, 235, p.trim, 3.5);
  }
  // glass sheen
  ctx.fillStyle = '#ffffff18';
  ctx.beginPath(); ctx.moveTo(60, 320); ctx.lineTo(200, 30); ctx.lineTo(270, 30); ctx.lineTo(150, 320); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(360, 320); ctx.lineTo(480, 30); ctx.lineTo(520, 30); ctx.lineTo(420, 320); ctx.closePath(); ctx.fill();
}

function drawSunOrMoon(ctx, level, variant) {
  const moon = variant.has('moon') !== !!level.night;
  if (moon) {
    circle(ctx, 88, 76, 24, '#f7ead1');
    circle(ctx, 100, 66, 20, level.palette.skyTop);
    circle(ctx, 78, 84, 4, '#e3d3ac'); circle(ctx, 70, 68, 3, '#e3d3ac');
  } else {
    circle(ctx, 88, 76, 30, '#ffd93d55'); circle(ctx, 88, 76, 22, '#ffd93d');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, 88 + Math.cos(a) * 27, 76 + Math.sin(a) * 27, 88 + Math.cos(a) * 36, 76 + Math.sin(a) * 36, '#f2b04e', 4);
    }
  }
  // clouds
  for (const [x, y] of [[210, 62], [400, 96]]) {
    ellipse(ctx, x, y, 34, 13, '#ffffffd9'); ellipse(ctx, x - 22, y + 4, 22, 10, '#ffffffd9'); ellipse(ctx, x + 24, y + 4, 24, 11, '#ffffffd9');
  }
}

function drawBuntingAndLanterns(ctx, level, variant, t) {
  const cols = ['#e2554d', '#f2b04e', '#57a05e', '#4e89c9', '#9b5de5', '#ef6f9c'];
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(W / 2, 66, W, 18);
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2.5; ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const u = (i + 0.5) / 14;
    const x = u * W, y = 18 + Math.sin(u * Math.PI) * 34;
    let c = cols[i % cols.length];
    if (variant.has('bunting') && i === 8) c = '#2ec4b6';
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 24); ctx.closePath(); ctx.fill();
  }
  // hanging lanterns on strings
  const spots = [[120, 66], [228, 52], [448, 66], [516, 96]];
  spots.forEach(([x, y], i) => {
    if (variant.has('lantern') && i === 2) { line(ctx, x, 0, x, y - 6, '#5a4632', 2); return; }
    const sway = Math.sin(t * 1.4 + i * 1.7) * 3;
    line(ctx, x, 0, x + sway, y - 12, '#5a4632', 2);
    circle(ctx, x + sway, y + 8, 21, level.palette.glow + '66');
    ellipse(ctx, x + sway, y + 8, 15, 19, i % 2 ? '#f2b04e' : '#ef6f6f');
    ellipse(ctx, x + sway, y + 8, 8, 19, '#ffffff44');
    rect(ctx, x + sway - 8, y - 14, 16, 6, '#6a4c2f');
    rect(ctx, x + sway - 8, y + 25, 16, 5, '#6a4c2f');
    line(ctx, x + sway, y + 30, x + sway, y + 42, '#d9b45b', 3);
  });
}

function drawClockAndSign(ctx, level, variant) {
  // clock on the centre arch
  circle(ctx, 280, 92, 34, '#6a4c2f'); circle(ctx, 280, 92, 29, '#fdf6e3');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 280 + Math.cos(a) * 23, 92 + Math.sin(a) * 23, 280 + Math.cos(a) * 27, 92 + Math.sin(a) * 27, '#6a4c2f', 2.5);
  }
  const hourA = variant.has('clock') ? -0.4 : -2.2;
  const minA = variant.has('clock') ? 2.4 : 0.9;
  line(ctx, 280, 92, 280 + Math.cos(hourA) * 15, 92 + Math.sin(hourA) * 15, '#20301f', 4.5);
  line(ctx, 280, 92, 280 + Math.cos(minA) * 22, 92 + Math.sin(minA) * 22, '#20301f', 3);
  circle(ctx, 280, 92, 4, '#e2554d');
  // hanging sign
  line(ctx, 248, 128, 256, 148, '#5a4632', 2.5); line(ctx, 312, 128, 304, 148, '#5a4632', 2.5);
  ctx.fillStyle = '#2c5a4a';
  ctx.beginPath(); ctx.roundRect(228, 148, 104, 38, 9); ctx.fill();
  ctx.strokeStyle = '#d9b45b'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(variant.has('sign') ? 'PEA ROOM' : 'TEA ROOM', 280, 168);
}

function drawShelves(ctx, level, variant) {
  // left book shelf
  rect(ctx, 18, 168, 104, 8, '#6a4c2f'); rect(ctx, 18, 232, 104, 8, '#6a4c2f');
  const bookCols = ['#e2554d', '#4e89c9', '#57a05e', '#f2b04e', '#9b5de5', '#ef6f9c', '#2ec4b6'];
  for (let i = 0; i < 7; i++) {
    if (variant.has('book') && i === 3) continue;
    const h = 34 + (i % 3) * 6;
    rect(ctx, 26 + i * 13, 168 - h, 11, h, bookCols[i]);
    rect(ctx, 26 + i * 13, 168 - h + 6, 11, 3, '#ffffff88');
  }
  for (let i = 0; i < 5; i++) {
    rect(ctx, 30 + i * 18, 200, 13, 32, bookCols[(i + 2) % 7]);
    rect(ctx, 30 + i * 18, 206, 13, 3, '#ffffff88');
  }
  plantPot(ctx, 108, 206, 0.62, '#ef6f9c');
  // right jam shelf
  rect(ctx, 446, 196, 104, 8, '#6a4c2f'); rect(ctx, 446, 258, 104, 8, '#6a4c2f');
  const jamCols = ['#e2554d', '#f2b04e', '#9b5de5', '#57a05e'];
  for (let i = 0; i < 4; i++) {
    let c = jamCols[i];
    if (variant.has('jars') && i === 2) c = '#2ec4b6';
    const x = 462 + i * 24;
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - 9, 172, 18, 24, 4); ctx.fill();
    rect(ctx, x - 10, 166, 20, 7, '#d9b45b');
    ellipse(ctx, x - 3, 182, 3, 7, '#ffffff66');
  }
  plantPot(ctx, 472, 232, 0.66, '#f2b04e');
  plantPot(ctx, 524, 232, 0.58, '#9b5de5');
}

function drawBirdsAndButterfly(ctx, level, variant, t) {
  const birds = [[150, 104], [172, 118], [196, 100]];
  birds.forEach(([x, y], i) => {
    if (variant.has('bird') && i === 1) return;
    const flap = Math.sin(t * 6 + i * 2) * 4;
    ctx.strokeStyle = '#20301f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 13, y + flap); ctx.quadraticCurveTo(x - 4, y - 7, x, y);
    ctx.quadraticCurveTo(x + 4, y - 7, x + 13, y + flap); ctx.stroke();
  });
  // butterfly
  const bx = 152 + Math.sin(t * 1.8) * 6, by = 212 + Math.cos(t * 2.3) * 5;
  const wing = variant.has('butterfly') ? '#2ec4b6' : '#9b5de5';
  const open = 0.55 + Math.abs(Math.sin(t * 7)) * 0.45;
  ellipse(ctx, bx - 11 * open, by - 6, 12 * open, 8, wing, -0.6);
  ellipse(ctx, bx + 11 * open, by - 6, 12 * open, 8, wing, 0.6);
  ellipse(ctx, bx - 9 * open, by + 7, 9 * open, 6, wing, 0.5);
  ellipse(ctx, bx + 9 * open, by + 7, 9 * open, 6, wing, -0.5);
  ellipse(ctx, bx, by, 3, 11, '#20301f');
  circle(ctx, bx, by - 12, 4, '#20301f');
}

function drawFloorAndRug(ctx, level, variant) {
  const p = level.palette;
  rect(ctx, 0, 318, W, H - 318, p.floor);
  ctx.strokeStyle = '#00000022'; ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) line(ctx, i * 70, 318, i * 70 - 30, H, '#00000022', 2);
  line(ctx, 0, 356, W, 356, '#00000022', 2); line(ctx, 0, 396, W, 396, '#00000022', 2);
  // rug
  ellipse(ctx, 280, 402, 190, 26, '#8e3b46');
  ellipse(ctx, 280, 402, 168, 20, '#c65d5d');
  for (let i = 0; i < 5; i++) {
    if (variant.has('rug') && i === 4) continue;
    const x = 168 + i * 56;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.moveTo(x, 392); ctx.lineTo(x + 13, 402); ctx.lineTo(x, 412); ctx.lineTo(x - 13, 402);
    ctx.closePath(); ctx.fill();
  }
}

function drawFountain(ctx, level, variant, t) {
  ellipse(ctx, 280, 374, 74, 20, '#7a8b99');
  ellipse(ctx, 280, 368, 74, 20, '#a8bfcc');
  ellipse(ctx, 280, 368, 62, 15, '#6fc3df');
  rect(ctx, 272, 316, 16, 46, '#8fa5b3');
  ellipse(ctx, 280, 318, 34, 10, '#a8bfcc'); ellipse(ctx, 280, 316, 27, 7, '#6fc3df');
  circle(ctx, 280, 306, 8, '#d9b45b');
  ctx.strokeStyle = '#bfe9f7'; ctx.lineWidth = 2.5;
  for (const dx of [-26, -12, 12, 26]) {
    ctx.beginPath(); ctx.moveTo(280, 308);
    ctx.quadraticCurveTo(280 + dx, 322, 280 + dx * 1.7, 364); ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const x = 232 + ((i * 37 + t * 26) % 96);
    circle(ctx, x, 366 + (i % 3) * 4, 2.2, '#ffffffbb');
  }
  if (variant.has('fish')) {
    ellipse(ctx, 280, 366, 15, 7, '#f28c28');
    ctx.fillStyle = '#f28c28';
    ctx.beginPath(); ctx.moveTo(294, 366); ctx.lineTo(306, 358); ctx.lineTo(306, 374); ctx.closePath(); ctx.fill();
    circle(ctx, 270, 364, 2.4, '#20301f');
    ellipse(ctx, 282, 360, 6, 3.4, '#ffb35c', -0.4);
  }
}

function drawCat(ctx, level, variant, t) {
  const fur = variant.has('cat') ? '#5b7a99' : '#e8934c';
  const stripe = variant.has('cat') ? '#3d5a76' : '#c46a2a';
  const x = 128, y = 356;
  const wag = Math.sin(t * 2.6) * 7;
  ctx.strokeStyle = fur; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 34, y + 12);
  ctx.quadraticCurveTo(x + 62, y + 4, x + 58, y - 26 + wag); ctx.stroke();
  ellipse(ctx, x, y + 8, 40, 24, fur);
  for (let i = -1; i <= 1; i++) line(ctx, x + i * 16, y - 12, x + i * 16 + 5, y + 4, stripe, 5);
  circle(ctx, x - 34, y - 12, 21, fur);
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.moveTo(x - 50, y - 24); ctx.lineTo(x - 46, y - 42); ctx.lineTo(x - 34, y - 28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 28, y - 29); ctx.lineTo(x - 20, y - 44); ctx.lineTo(x - 14, y - 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7b6c2';
  ctx.beginPath(); ctx.moveTo(x - 46, y - 28); ctx.lineTo(x - 44, y - 38); ctx.lineTo(x - 37, y - 29); ctx.closePath(); ctx.fill();
  const blink = (t % 3.4) > 3.22;
  if (blink) { line(ctx, x - 44, y - 14, x - 36, y - 14, '#20301f', 2.5); line(ctx, x - 28, y - 14, x - 20, y - 14, '#20301f', 2.5); }
  else { circle(ctx, x - 40, y - 14, 3.4, '#20301f'); circle(ctx, x - 24, y - 14, 3.4, '#20301f'); }
  ctx.fillStyle = '#e2554d';
  ctx.beginPath(); ctx.moveTo(x - 35, y - 6); ctx.lineTo(x - 29, y - 6); ctx.lineTo(x - 32, y - 1); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    line(ctx, x - 32 + s * 8, y - 4 + i * 3, x - 32 + s * 26, y - 8 + i * 5, '#ffffffaa', 1.6);
  ellipse(ctx, x - 22, y + 28, 13, 6, fur); ellipse(ctx, x + 18, y + 28, 13, 6, fur);
  circle(ctx, x - 32, y + 4, 5, '#d9b45b'); // bell
}

function drawTeaTable(ctx, level, variant, t) {
  const x = 438, y = 340;
  ellipse(ctx, x, y + 40, 62, 10, '#00000026');
  rect(ctx, x - 58, y, 116, 9, '#6a4c2f');
  rect(ctx, x - 50, y + 9, 8, 36, '#5a3d24'); rect(ctx, x + 42, y + 9, 8, 36, '#5a3d24');
  rect(ctx, x - 58, y - 4, 116, 5, '#fdf6e3');
  // teapot
  const pot = variant.has('teapot') ? '#4e89c9' : '#e2554d';
  ellipse(ctx, x, y - 20, 27, 20, pot);
  ellipse(ctx, x - 8, y - 26, 10, 6, '#ffffff55', -0.5);
  ctx.strokeStyle = pot; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 22, y - 24); ctx.quadraticCurveTo(x + 42, y - 30, x + 44, y - 40); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 30, y - 20, 11, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke();
  circle(ctx, x, y - 42, 6, '#d9b45b');
  for (let i = 0; i < 3; i++) {
    const sx = x + 44 + Math.sin(t * 3 + i * 2) * 3, sy = y - 50 - ((t * 14 + i * 9) % 26);
    circle(ctx, sx, sy, 3.4, '#ffffff99');
  }
  // cups + cake stand
  for (const dx of [-44, 34]) {
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.roundRect(x + dx - 10, y - 16, 20, 13, 3); ctx.fill();
    ellipse(ctx, x + dx, y - 16, 10, 3.4, '#8a5a2b');
  }
  line(ctx, x - 6, y - 2, x - 6, y - 14, '#d9b45b', 3);
  ellipse(ctx, x - 6, y - 15, 20, 4.5, '#d9b45b');
  ctx.fillStyle = '#f7b6c2'; ctx.beginPath(); ctx.roundRect(x - 20, y - 28, 28, 13, 3); ctx.fill();
  rect(ctx, x - 20, y - 22, 28, 3.5, '#fdf6e3');
  circle(ctx, x - 6, y - 31, 4.5, '#e2554d');
}

function drawForegroundProps(ctx, level, variant) {
  plantPot(ctx, 508, 356, 1.05, '#ef6f9c');
  if (variant.has('flowers')) flower(ctx, 508, 306, '#ffd93d', '#e2554d', 9);
  plantPot(ctx, 40, 322, 0.9, '#4e89c9');
  plantPot(ctx, 352, 330, 0.72, '#f2b04e');
  // watering can
  if (!variant.has('can')) {
    const x = 204, y = 392;
    ctx.fillStyle = '#2ec4b6'; ctx.beginPath(); ctx.roundRect(x - 20, y - 16, 40, 28, 6); ctx.fill();
    ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 18, y - 8); ctx.lineTo(x - 38, y - 22); ctx.stroke();
    ellipse(ctx, x - 42, y - 24, 7, 5, '#25a99b', -0.7);
    ctx.beginPath(); ctx.arc(x + 4, y - 18, 13, Math.PI, 0); ctx.stroke();
    ellipse(ctx, x - 6, y - 6, 7, 11, '#ffffff44');
  }
  // mushrooms
  const shrooms = variant.has('mushrooms') ? [[30, 402], [52, 408]] : [[26, 404], [44, 396], [60, 406]];
  for (const [x, y] of shrooms) {
    rect(ctx, x - 4, y - 10, 8, 12, '#fdf6e3');
    ctx.fillStyle = '#e2554d';
    ctx.beginPath(); ctx.arc(x, y - 9, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
    circle(ctx, x - 5, y - 15, 2.6, '#fff'); circle(ctx, x + 4, y - 18, 2.2, '#fff'); circle(ctx, x + 1, y - 11, 1.8, '#fff');
  }
  // vines framing the top corners
  for (const side of [0, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = side ? W - 8 - (i % 3) * 16 : 8 + (i % 3) * 16;
      const y = 14 + i * 17;
      leaf(ctx, x, y, 24, side ? Math.PI + 0.7 : -0.7, i % 2 ? '#3e7d4e' : '#57a05e');
    }
  }
  if (level.night) {
    for (let i = 0; i < 16; i++) {
      const x = (i * 131) % W, y = 240 + ((i * 47) % 150);
      circle(ctx, x, y, 5, '#ffe9a855'); circle(ctx, x, y, 2, '#ffe9a8');
    }
  }
}

export function drawScene(ctx, level, variant, t) {
  ctx.clearRect(0, 0, W, H);
  drawSkyAndGlass(ctx, level, t);
  drawSunOrMoon(ctx, level, variant);
  drawBuntingAndLanterns(ctx, level, variant, t);
  drawClockAndSign(ctx, level, variant);
  drawShelves(ctx, level, variant);
  drawBirdsAndButterfly(ctx, level, variant, t);
  drawFloorAndRug(ctx, level, variant);
  drawFountain(ctx, level, variant, t);
  drawTeaTable(ctx, level, variant, t);
  drawCat(ctx, level, variant, t);
  drawForegroundProps(ctx, level, variant);
  // warm vignette so both panels share one light
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, '#00000000'); v.addColorStop(1, '#1d2a1a33');
  rect(ctx, 0, 0, W, H, v);
}
