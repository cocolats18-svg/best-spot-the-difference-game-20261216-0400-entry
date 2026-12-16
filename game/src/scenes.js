// scenes.js — the three hand-drawn picture pairs of Twin Lanterns.
// Each scene is painted with plain canvas shapes. The twin panel is the same
// painting with a set of named alterations switched on; LEVELS lists where
// each alteration sits so the game can test clicks against it.

export const SCENE_W = 560;
export const SCENE_H = 520;

// ---------- small painting helpers ----------

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function stroke(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}

function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 44 * s, 15 * s, fill);
  ellipse(ctx, x - 26 * s, y + 5 * s, 28 * s, 11 * s, fill);
  ellipse(ctx, x + 28 * s, y + 5 * s, 30 * s, 12 * s, fill);
  ellipse(ctx, x + 2 * s, y - 10 * s, 26 * s, 13 * s, fill);
}

function gull(ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; ctx.stroke();
}

function smokePuffs(ctx, x, y, count, fill) {
  for (let i = 0; i < count; i++) {
    circle(ctx, x + i * 9, y - i * 16, 7 + i * 3, fill);
  }
}

function litWindow(ctx, x, y, w, h, lit) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, '#4a3428');
  rect(ctx, x, y, w, h, lit ? '#ffd97a' : '#33415e');
  if (lit) rect(ctx, x, y, w, h / 2, '#ffeeb8');
  stroke(ctx, [[x + w / 2, y], [x + w / 2, y + h]], '#4a3428', 2);
}

function pineTree(ctx, x, y, s, snowCap) {
  rect(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, '#4a3428');
  const tiers = [[46, 0], [36, 34], [25, 64]];
  for (const [w, lift] of tiers) {
    poly(ctx, [[x - w * s, y - 12 * s - lift * s], [x + w * s, y - 12 * s - lift * s],
               [x, y - 58 * s - lift * s]], '#1f4d3a');
  }
  if (snowCap) {
    poly(ctx, [[x - 13 * s, y - 104 * s], [x + 13 * s, y - 104 * s], [x, y - 122 * s]], '#eef4ff');
    ellipse(ctx, x - 20 * s, y - 46 * s, 15 * s, 5 * s, 'rgba(238,244,255,.85)');
    ellipse(ctx, x + 16 * s, y - 78 * s, 12 * s, 4 * s, 'rgba(238,244,255,.85)');
  }
}

function hangingLantern(ctx, x, y, r, body, glow) {
  if (glow) circle(ctx, x, y, r * 2.1, 'rgba(255,190,90,.16)');
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.45, r, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(90,40,10,.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  rect(ctx, x - r * 0.4, y - r - 4, r * 0.8, 5, '#5a3418');
  rect(ctx, x - r * 0.4, y + r - 1, r * 0.8, 5, '#5a3418');
  stroke(ctx, [[x, y + r + 4], [x, y + r + 13]], '#c93b2e', 2.5);
}

function catSilhouette(ctx, x, y, s, tailUp, fill) {
  ellipse(ctx, x, y, 17 * s, 13 * s, fill);                    // body
  circle(ctx, x + 13 * s, y - 13 * s, 10 * s, fill);           // head
  poly(ctx, [[x + 5 * s, y - 20 * s], [x + 9 * s, y - 30 * s], [x + 13 * s, y - 20 * s]], fill);
  poly(ctx, [[x + 14 * s, y - 21 * s], [x + 20 * s, y - 29 * s], [x + 22 * s, y - 18 * s]], fill);
  ctx.beginPath();                                             // tail
  if (tailUp) {
    ctx.moveTo(x - 15 * s, y + 4 * s);
    ctx.quadraticCurveTo(x - 30 * s, y - 6 * s, x - 24 * s, y - 26 * s);
  } else {
    ctx.moveTo(x - 15 * s, y + 6 * s);
    ctx.quadraticCurveTo(x - 32 * s, y + 12 * s, x - 38 * s, y + 2 * s);
  }
  ctx.strokeStyle = fill; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.stroke();
}

// ---------- scene 1: Harbor Dawn (7 differences) ----------

function drawHarbor(ctx, alt) {
  skyGradient(ctx, [[0, '#35507e'], [0.42, '#c96f5e'], [0.66, '#f2a56b'], [0.74, '#ffd9a0'], [1, '#ffd9a0']]);
  circle(ctx, 472, 292, 58, 'rgba(255,205,110,.35)');
  circle(ctx, 472, 292, 40, '#ffdf94');
  cloud(ctx, 128, 78, 1, 'rgba(255,205,180,.9)');
  cloud(ctx, 316, 54, 0.8, 'rgba(255,190,170,.85)');
  cloud(ctx, 478, 118, 0.7, 'rgba(255,205,180,.8)');
  gull(ctx, 196, 116, 1, '#2c3a58');
  gull(ctx, 242, 96, 0.8, '#2c3a58');
  gull(ctx, 392, 68, 0.9, '#2c3a58');
  if (alt.has('gull')) gull(ctx, 330, 128, 0.95, '#2c3a58');

  // distant headland
  poly(ctx, [[0, 356], [150, 318], [330, 344], [560, 322], [560, 386], [0, 386]], '#5d5a7d');

  // lighthouse on its rock
  poly(ctx, [[34, 392], [64, 356], [118, 356], [142, 392]], '#4c4a63');
  poly(ctx, [[66, 360], [74, 196], [100, 196], [108, 360]], '#f3ead8');
  poly(ctx, [[71, 300], [103, 300], [105, 336], [69, 336]], '#c93b2e');
  poly(ctx, [[73, 238], [101, 238], [102, 268], [72, 268]],
       alt.has('stripe') ? '#1f7a72' : '#c93b2e');
  rect(ctx, 70, 178, 34, 20, '#33415e');
  circle(ctx, 87, 188, 7, '#ffe9a8');
  poly(ctx, [[64, 178], [110, 178], [87, 152]], '#8c2f24');
  litWindow(ctx, 80, 276, 13, 18, true);

  // harbour houses
  const houses = [
    { x: 168, w: 96, h: 84, wall: '#e8b07d', roof: '#8c4a34' },
    { x: 278, w: 104, h: 96, wall: '#d98e6a', roof: '#6e3b52' },
    { x: 396, w: 92, h: 78, wall: '#e5c48f', roof: '#7a4a2e' },
  ];
  for (const hse of houses) {
    rect(ctx, hse.x, 384 - hse.h, hse.w, hse.h, hse.wall);
    poly(ctx, [[hse.x - 8, 384 - hse.h], [hse.x + hse.w + 8, 384 - hse.h],
               [hse.x + hse.w / 2, 384 - hse.h - 38]], hse.roof);
  }
  rect(ctx, 232, 262, 14, 30, '#9a6a52');                       // chimney
  smokePuffs(ctx, 240, 252, alt.has('smoke') ? 2 : 3, 'rgba(250,240,230,.85)');
  litWindow(ctx, 188, 322, 18, 24, true);
  litWindow(ctx, 224, 322, 18, 24, false);
  litWindow(ctx, 300, 314, 18, 24, true);
  litWindow(ctx, 330, 314, 18, 24, !alt.has('window'));
  litWindow(ctx, 416, 330, 18, 24, true);
  litWindow(ctx, 450, 330, 18, 24, true);
  rect(ctx, 330, 348, 22, 36, '#5a3a28');                       // door
  circle(ctx, 346, 367, 2.6, '#ffd97a');

  // water
  const water = ctx.createLinearGradient(0, 384, 0, 520);
  water.addColorStop(0, '#e8935f'); water.addColorStop(0.25, '#7a7d9e'); water.addColorStop(1, '#2e4a6e');
  ctx.fillStyle = water; ctx.fillRect(0, 384, SCENE_W, 136);
  const rnd = seeded(41);
  for (let i = 0; i < 46; i++) {
    const y = 392 + rnd() * 118, x = rnd() * 540, len = 14 + rnd() * 42;
    const nearSun = x > 400 && x < 545;
    stroke(ctx, [[x, y], [x + len, y]],
           nearSun ? 'rgba(255,214,140,.75)' : 'rgba(220,232,255,.4)', 2.4);
  }

  // buoy
  poly(ctx, [[138, 462], [162, 462], [156, 440], [144, 440]],
       alt.has('buoy') ? '#1f9d63' : '#d8402e');
  rect(ctx, 142, 448, 16, 6, '#f3ead8');
  ellipse(ctx, 150, 466, 22, 4, 'rgba(255,255,255,.35)');

  // rowboat
  poly(ctx, [[196, 452], [268, 452], [252, 472], [212, 472]], '#6e4a30');
  rect(ctx, 196, 446, 72, 7, '#8a5f3d');
  stroke(ctx, [[238, 450], [272, 430]], '#5a3a28', 4);

  // sailboat
  stroke(ctx, [[408, 300], [408, 442]], '#4a3428', 5);
  poly(ctx, [[414, 312], [414, 428], [472, 428]], '#fdf6e3');
  poly(ctx, [[402, 322], [402, 428], [356, 428]], '#f3d9ae');
  if (alt.has('sail')) {
    ctx.beginPath(); ctx.arc(436, 382, 13, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(443, 382, 10.5, Math.PI * 1.6, Math.PI * 0.4, true);
    ctx.closePath(); ctx.fillStyle = '#c93b2e'; ctx.fill();
  } else {
    star(ctx, 436, 382, 15, '#c93b2e');
  }
  poly(ctx, [[408, 296], [408, 312], [436, 304]], alt.has('flag') ? '#2470c9' : '#d8402e');
  poly(ctx, [[352, 436], [478, 436], [458, 462], [372, 462]], '#7a3b2e');
  rect(ctx, 352, 430, 126, 8, '#9a5a40');

  // dock foreground
  rect(ctx, 0, 484, SCENE_W, 36, '#5d4230');
  for (let x = 8; x < SCENE_W; x += 46) rect(ctx, x, 484, 3, 36, '#4a3428');
  rect(ctx, 44, 448, 38, 36, '#8a5f3d');                        // crate
  stroke(ctx, [[44, 448], [82, 484]], '#6e4a30', 3);
  stroke(ctx, [[82, 448], [44, 484]], '#6e4a30', 3);
  roundRect(ctx, 92, 452, 28, 32, 6, '#7a4a2e');               // barrel
  rect(ctx, 92, 460, 28, 4, '#4a3428'); rect(ctx, 92, 474, 28, 4, '#4a3428');
  stroke(ctx, [[516, 484], [516, 408]], '#33415e', 5);         // lamp post
  hangingLantern(ctx, 516, 396, 13, '#ffb347', true);
  catSilhouette(ctx, 300, 472, 0.85, true, '#2c2438');
}

// ---------- scene 2: Night Market (8 differences) ----------

function marketStall(ctx, x, w, awningA, awningB, goods) {
  rect(ctx, x, 268, w, 150, '#3a2c4a');                        // shadowed interior
  for (let i = 0; i < 6; i++) {                                // striped awning
    const sx = x - 8 + (i * (w + 16)) / 6;
    poly(ctx, [[sx, 236], [sx + (w + 16) / 6, 236], [sx + (w + 16) / 6 - 6, 272], [sx + 6, 272]],
         i % 2 === 0 ? awningA : awningB);
  }
  rect(ctx, x - 8, 228, w + 16, 9, '#2c2138');
  rect(ctx, x + 4, 268, 7, 150, '#5a4030');                    // posts
  rect(ctx, x + w - 11, 268, 7, 150, '#5a4030');
  rect(ctx, x - 4, 384, w + 8, 14, '#7a5238');                 // counter
  rect(ctx, x - 4, 398, w + 8, 34, '#5d4230');
  goods(ctx, x, w);
}

function jarRow(ctx, x, y, colors, skipIndex = -1) {
  colors.forEach((c, i) => {
    if (i === skipIndex) return;
    const jx = x + i * 34;
    roundRect(ctx, jx, y - 34, 24, 34, 7, c);
    rect(ctx, jx + 4, y - 40, 16, 7, '#8a5f3d');
    ellipse(ctx, jx + 8, y - 22, 4, 9, 'rgba(255,255,255,.35)');
  });
}

function drawMarket(ctx, alt) {
  skyGradient(ctx, [[0, '#141b3d'], [0.55, '#2c2a55'], [1, '#3a2c4a']]);
  const rnd = seeded(97);
  for (let i = 0; i < 70; i++) circle(ctx, rnd() * 560, rnd() * 210, rnd() * 1.6 + 0.6, 'rgba(255,246,214,.85)');
  // moon
  circle(ctx, 492, 66, 30, '#f6ead0');
  circle(ctx, alt.has('moon') ? 478 : 512, 54, 24, '#1a2145');
  circle(ctx, 486, 78, 5, 'rgba(190,170,140,.6)');

  // rooftops
  poly(ctx, [[0, 238], [90, 196], [180, 238], [180, 270], [0, 270]], '#241d3d');
  poly(ctx, [[330, 232], [440, 188], [560, 232], [560, 270], [330, 270]], '#241d3d');
  litWindow(ctx, 66, 226, 14, 18, true);
  litWindow(ctx, 452, 222, 14, 18, true);
  litWindow(ctx, 492, 222, 14, 18, false);

  // strings of lanterns
  const stringRow = (y0, sag, count, specialIndex, specialColor) => {
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(280, y0 + sag * 2, 566, y0);
    ctx.strokeStyle = 'rgba(20,16,34,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const x = -6 + t * 572;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      const colors = ['#ff9d4d', '#ffd166', '#ef6f6c', '#ffd166'];
      hangingLantern(ctx, x, y + 20, 15, i === specialIndex ? specialColor : colors[i % 4], true);
    }
  };
  stringRow(52, 44, 7, alt.has('lantern') ? 3 : -1, '#9d6bff');
  stringRow(128, 34, 9, -1, '#000');

  // stalls
  marketStall(ctx, 26, 150, '#c93b2e', '#f3ead8', (c, x) => {
    jarRow(c, x + 16, 384, ['#d98e4a', '#a8c256', '#c95d63', '#7fb3d5']);
    // hanging sign with a painted mark
    stroke(c, [[x + 114, 272], [x + 114, 288]], '#2c2138', 3);
    roundRect(c, x + 92, 288, 44, 40, 6, '#f0dfba');
    if (alt.has('sign')) star(c, x + 114, 308, 13, '#c93b2e');
    else {
      ellipse(c, x + 110, 308, 13, 7, '#2470c9');
      poly(c, [[x + 121, 308], [x + 132, 300], [x + 132, 316]], '#2470c9');
      circle(c, x + 104, 306, 2.2, '#fff');
    }
    // little bells under the awning
    const bells = alt.has('bells') ? 2 : 3;
    for (let i = 0; i < bells; i++) {
      const bx = x + 24 + i * 24;
      stroke(c, [[bx, 272], [bx, 284]], '#2c2138', 2);
      poly(c, [[bx - 7, 296], [bx + 7, 296], [bx, 283]], '#ffd166');
      circle(c, bx, 299, 3, '#c9862e');
    }
  });
  marketStall(ctx, 205, 160, '#1f7a72', alt.has('awning') ? '#f2a56b' : '#f3ead8', (c, x) => {
    // fruit baskets
    const basket = (bx, fruit) => {
      poly(c, [[bx, 356], [bx + 52, 356], [bx + 44, 384], [bx + 8, 384]], '#a9743f');
      for (let i = 0; i < 5; i++) circle(c, bx + 10 + i * 9, 350 - (i % 2) * 7, 8, fruit);
    };
    basket(x + 12, alt.has('fruit') ? '#8fce4e' : '#d8402e');
    basket(x + 84, '#f2a03d');
    hangingLantern(c, x + 80, 312, 17, '#ffd166', true);
  });
  marketStall(ctx, 394, 142, '#7a4a9e', '#f3ead8', (c, x) => {
    jarRow(c, x + 14, 384, ['#c95d63', '#f2c14e', '#5da271', '#4a7fb5'],
           alt.has('jar') ? 2 : -1);
    hangingLantern(c, x + 24, 312, 15, '#ef6f6c', true);
    hangingLantern(c, x + 118, 312, 15, '#ff9d4d', true);
  });

  // cobbled ground
  rect(ctx, 0, 432, SCENE_W, 88, '#2e2748');
  const rnd2 = seeded(7);
  for (let i = 0; i < 60; i++) {
    ellipse(ctx, rnd2() * 560, 442 + rnd2() * 70, 16 + rnd2() * 14, 5, 'rgba(150,140,190,.22)');
  }
  ellipse(ctx, 280, 452, 250, 16, 'rgba(255,180,90,.13)');

  rect(ctx, 40, 452, 44, 36, '#6e4a30');                       // crate + cat
  stroke(ctx, [[40, 452], [84, 488]], '#54382a', 3);
  catSilhouette(ctx, 66, 438, 1, !alt.has('cat'), '#171126');
  roundRect(ctx, 470, 456, 30, 34, 7, '#7a4a2e');              // barrel
  rect(ctx, 470, 466, 30, 4, '#4a3428'); rect(ctx, 470, 480, 30, 4, '#4a3428');
}

// ---------- scene 3: Observatory Ridge (9 differences) ----------

function drawObservatory(ctx, alt) {
  skyGradient(ctx, [[0, '#0d1738'], [0.6, '#1d2c57'], [1, '#2c3a67']]);
  // aurora ribbons
  const ribbon = (y, color, phase) => {
    ctx.beginPath();
    for (let x = 0; x <= 560; x += 14) {
      const yy = y + Math.sin(x / 90 + phase) * 20;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    for (let x = 560; x >= 0; x -= 14) {
      ctx.lineTo(x, y + 44 + Math.sin(x / 90 + phase) * 20);
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  ribbon(38, 'rgba(80,230,170,.34)', 0);
  ribbon(76, alt.has('aurora') ? 'rgba(255,110,199,.30)' : 'rgba(90,190,255,.26)', 1.6);
  const rnd = seeded(123);
  for (let i = 0; i < 110; i++) circle(ctx, rnd() * 560, rnd() * 280, rnd() * 1.7 + 0.6, 'rgba(255,250,230,.9)');
  // constellation
  const starsPts = [[84, 118], [118, 92], [152, 108], [178, 76]];
  stroke(ctx, starsPts, 'rgba(190,215,255,.55)', 1.6);
  for (const [x, y] of starsPts) star(ctx, x, y, 6, '#fff3c4');
  if (alt.has('star')) star(ctx, 206, 96, 6, '#fff3c4');
  // moon
  circle(ctx, 500, 74, 27, '#f6ead0');
  if (alt.has('moonbite')) circle(ctx, 484, 64, 21, '#16224a');

  // snowy hills
  poly(ctx, [[0, 360], [160, 300], [360, 344], [560, 306], [560, 520], [0, 520]], '#c9d8f2');
  poly(ctx, [[0, 430], [200, 386], [420, 424], [560, 398], [560, 520], [0, 520]], '#e8f0fd');

  // observatory
  rect(ctx, 196, 300, 150, 92, '#8d99b8');
  rect(ctx, 196, 300, 150, 12, '#6e7a99');
  ctx.beginPath(); ctx.arc(271, 302, 78, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#d7deee'; ctx.fill();
  ctx.beginPath(); ctx.arc(271, 302, 78, Math.PI, 0);
  ctx.strokeStyle = '#93a2c4'; ctx.lineWidth = 3; ctx.stroke();
  // dome slit + telescope
  poly(ctx, [[292, 302], [330, 236], [352, 248], [318, 302]], '#2c3a5e');
  const tipY = alt.has('telescope') ? 196 : 222;
  stroke(ctx, [[306, 292], [368, tipY]], '#e8b34b', 15);
  stroke(ctx, [[306, 292], [368, tipY]], '#f6d488', 7);
  circle(ctx, 368, tipY, 10, '#8c5a1e');
  litWindow(ctx, 222, 330, 20, 26, !alt.has('domewin'));
  litWindow(ctx, 296, 330, 20, 26, true);
  rect(ctx, 258, 348, 26, 44, '#4a3a5e');
  circle(ctx, 278, 371, 2.6, '#ffd97a');

  // cabin
  rect(ctx, 428, 356, 104, 66, '#7a5238');
  for (let y = 366; y < 420; y += 12) rect(ctx, 428, y, 104, 2.5, '#64422c');
  poly(ctx, [[418, 358], [542, 358], [480, 316]], '#54382a');
  poly(ctx, [[418, 358], [542, 358], [480, 316]], 'rgba(238,244,255,.0)');
  stroke(ctx, [[424, 356], [480, 318], [536, 356]], '#eef4ff', 7);
  rect(ctx, 500, 322, 14, 26, '#8a6a52');
  smokePuffs(ctx, 508, 314, alt.has('cabinsmoke') ? 4 : 3, 'rgba(240,246,255,.9)');
  litWindow(ctx, 446, 376, 20, 24, true);
  rect(ctx, 488, 380, 24, 42, '#4a3428');

  // pines
  pineTree(ctx, 66, 424, 1.15, !alt.has('pine'));
  pineTree(ctx, 140, 448, 0.9, true);
  pineTree(ctx, 392, 446, 0.95, true);
  pineTree(ctx, 532, 452, 0.8, true);

  // path with lamps
  poly(ctx, [[252, 520], [282, 520], [274, 396], [262, 396]], '#b9c9e8');
  const lamp = (x, y, on) => {
    stroke(ctx, [[x, y], [x, y - 44]], '#33415e', 4.5);
    if (on) circle(ctx, x, y - 52, 20, 'rgba(255,205,110,.3)');
    circle(ctx, x, y - 52, 8, on ? '#ffd97a' : '#5a6a8c');
    poly(ctx, [[x - 11, y - 58], [x + 11, y - 58], [x, y - 70]], '#33415e');
  };
  lamp(228, 452, !alt.has('lamp'));
  lamp(316, 478, true);
  // footprints in the snow
  const prints = alt.has('prints') ? 3 : 5;
  for (let i = 0; i < prints; i++) {
    ellipse(ctx, 262 + (i % 2) * 13, 500 - i * 17, 5, 8, 'rgba(120,145,190,.75)');
  }

  // snowman
  circle(ctx, 118, 486, 24, '#f4f8ff');
  circle(ctx, 118, 448, 16, '#f4f8ff');
  circle(ctx, 112, 444, 2.4, '#223'); circle(ctx, 124, 444, 2.4, '#223');
  poly(ctx, [[118, 448], [136, 452], [118, 454]], '#e07b2e');
  rect(ctx, 104, 458, 28, 7, '#c93b2e');
  stroke(ctx, [[96, 482], [72, 462]], '#6e4a30', 4);
  stroke(ctx, [[140, 482], [162, 464]], '#6e4a30', 4);

  // owl on a branch
  stroke(ctx, [[560, 300], [452, 322]], '#4a3428', 9);
  stroke(ctx, [[500, 314], [478, 288]], '#4a3428', 6);
  ellipse(ctx, 470, 292, 17, 21, '#8a6844');
  ellipse(ctx, 470, 300, 11, 13, '#e8d3ae');
  poly(ctx, [[456, 276], [460, 264], [466, 274]], '#8a6844');
  poly(ctx, [[474, 274], [482, 264], [484, 276]], '#8a6844');
  if (alt.has('owl')) {
    stroke(ctx, [[459, 288], [467, 288]], '#2c1e12', 2.6);
    stroke(ctx, [[473, 288], [481, 288]], '#2c1e12', 2.6);
  } else {
    circle(ctx, 463, 288, 5.5, '#fff'); circle(ctx, 477, 288, 5.5, '#fff');
    circle(ctx, 463, 288, 2.8, '#1c1410'); circle(ctx, 477, 288, 2.8, '#1c1410');
  }
  poly(ctx, [[466, 295], [474, 295], [470, 301]], '#e07b2e');
}

// ---------- level table ----------

export const LEVELS = [
  {
    name: 'Harbor Dawn', time: 180, draw: drawHarbor,
    diffs: [
      { id: 'gull',   x: 330, y: 128, r: 34, label: 'an extra gull in the sky' },
      { id: 'stripe', x: 87,  y: 253, r: 36, label: 'the lighthouse stripe changed colour' },
      { id: 'smoke',  x: 252, y: 228, r: 38, label: 'one chimney smoke puff is missing' },
      { id: 'window', x: 339, y: 326, r: 30, label: 'a harbour window went dark' },
      { id: 'flag',   x: 422, y: 304, r: 30, label: 'the mast flag changed colour' },
      { id: 'sail',   x: 436, y: 382, r: 38, label: 'the sail emblem is a crescent, not a star' },
      { id: 'buoy',   x: 150, y: 451, r: 34, label: 'the buoy turned green' },
    ],
  },
  {
    name: 'Night Market', time: 210, draw: drawMarket,
    diffs: [
      { id: 'moon',    x: 492, y: 66,  r: 42, label: 'the moon crescent faces the other way' },
      { id: 'lantern', x: 280, y: 116, r: 38, label: 'one lantern glows violet' },
      { id: 'awning',  x: 285, y: 254, r: 52, label: 'the middle awning lost its white stripes' },
      { id: 'sign',    x: 140, y: 308, r: 36, label: 'the stall sign shows a star, not a fish' },
      { id: 'bells',   x: 74,  y: 290, r: 40, label: 'a bell under the awning is missing' },
      { id: 'fruit',   x: 243, y: 366, r: 42, label: 'the apples turned green' },
      { id: 'jar',     x: 472, y: 366, r: 36, label: 'a jar vanished from the shelf' },
      { id: 'cat',     x: 52,  y: 424, r: 42, label: "the cat's tail droops instead of curling up" },
    ],
  },
  {
    name: 'Observatory Ridge', time: 240, draw: drawObservatory,
    diffs: [
      { id: 'aurora',     x: 408, y: 108, r: 48, label: 'the lower aurora ribbon turned pink' },
      { id: 'star',       x: 206, y: 96,  r: 34, label: 'the constellation gained a star' },
      { id: 'moonbite',   x: 500, y: 74,  r: 40, label: 'a bite is taken out of the moon' },
      { id: 'telescope',  x: 352, y: 228, r: 52, label: 'the telescope points higher' },
      { id: 'domewin',    x: 232, y: 343, r: 32, label: 'an observatory window went dark' },
      { id: 'owl',        x: 470, y: 290, r: 38, label: 'the owl closed its eyes' },
      { id: 'cabinsmoke', x: 522, y: 288, r: 42, label: 'the cabin smoke has an extra puff' },
      { id: 'pine',       x: 66,  y: 318, r: 44, label: 'the tall pine lost its snow cap' },
      { id: 'lamp',       x: 228, y: 400, r: 38, label: 'a path lamp went out' },
      { id: 'prints',     x: 268, y: 472, r: 42, label: 'two footprints are missing from the path' },
    ],
  },
];
