// Running From Responsibilities
// An endless runner: a mustachioed plumber-style hero flees a growing cloud of chores.

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;
const GROUND_Y = 340;

// ---------- Pixel-art hero ----------
const PAL = {
  H: "#e8321e", // cap
  h: "#a81e10", // cap shade
  S: "#ffc994", // skin
  M: "#4a2a0e", // hair / mustache
  K: "#111",    // eye
  T: "#e8321e", // shirt
  O: "#2856d8", // overalls
  Y: "#ffd800", // buttons
  W: "#ffffff", // gloves
  B: "#5a3418", // boots
};

const FRAMES = {
  run1: [
    "....HHHHH....",
    "...HHHHHHHHH.",
    "...MMMSSKS...",
    "..MSMSSSKSSS.",
    "..MSMMSSSMSSS",
    "..MMSSSSMMMM.",
    "....SSSSSSS..",
    "...TTOTTT....",
    "..TTTOTTOTT..",
    ".TTTTOOOOTTT.",
    ".WWTOYOOYOWW.",
    ".WWWOOOOOOWW.",
    "...OOOOOOO...",
    "..OOO..OOO...",
    ".BBB....BBB..",
    "BBBB....BBBB.",
  ],
  run2: [
    "....HHHHH....",
    "...HHHHHHHHH.",
    "...MMMSSKS...",
    "..MSMSSSKSSS.",
    "..MSMMSSSMSSS",
    "..MMSSSSMMMM.",
    "....SSSSSSS..",
    "....TTOTT....",
    "...TTTOOTT...",
    "...TTOOYOWW..",
    "...TOOOOOWW..",
    "....OOOOO....",
    "....OOOOO....",
    "....OO.OO....",
    "...BBB.BBB...",
    "...BBBBBBBB..",
  ],
  jump: [
    "....HHHHH..WW",
    "...HHHHHHHHWW",
    "...MMMSSKS.TT",
    "..MSMSSSKSSTT",
    "..MSMMSSSMSTT",
    "..MMSSSSMMMT.",
    "....SSSSSSTT.",
    "..TTTOTTTOT..",
    ".TTTTOTTOT...",
    "WWTTOOOOO....",
    "WW.OYOOYO....",
    "...OOOOOOO...",
    "..OOOOOOOOO..",
    ".BBOOO..OOO..",
    ".BBB....BBB..",
    "........BBBB.",
  ],
};

const PIX = 3; // size of a sprite pixel
function drawSprite(frame, x, y, squashY = 1, flash = false) {
  const rows = FRAMES[frame];
  const ph = PIX * squashY;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === ".") continue;
      ctx.fillStyle = flash ? "#fff" : PAL[ch];
      ctx.fillRect(Math.round(x + c * PIX), Math.round(y + r * ph), PIX, Math.ceil(ph));
    }
  }
}

// ---------- Content ----------
const GROUND_OBS = [
  { icon: "🧾", label: "TAXES" },
  { icon: "🧺", label: "LAUNDRY" },
  { icon: "🍽️", label: "DISHES" },
  { icon: "📚", label: "HOMEWORK" },
  { icon: "🦷", label: "DENTIST" },
  { icon: "🏋️", label: "GYM" },
  { icon: "💳", label: "BILLS" },
];
const AIR_OBS = [
  { icon: "📧", label: "EMAIL" },
  { icon: "📞", label: "MOM CALLING" },
  { icon: "⏰", label: "ALARM" },
  { icon: "📅", label: "MEETING" },
  { icon: "📈", label: "Q3 REPORT" },
];
const HIT_QUIPS = [
  "Your boss wants a 'quick sync'!",
  "Rent is due!",
  "You promised to call grandma!",
  "That email was marked URGENT!",
  "The plants are dying!",
  "Did you file that form?",
  "Your car needs an oil change!",
  "Reply-all incoming!",
];
const DODGE_QUIPS = [
  "I'll do it tomorrow!",
  "Not today!",
  "New phone, who dis?",
  "Sounds like a future-me problem.",
  "Per my last email... no.",
  "Out of office!",
  "Seen. Ignored.",
  "Later™",
];
const PICKUPS = [
  { icon: "☕", kind: "coffee", weight: 3 },
  { icon: "🎮", kind: "game", weight: 5 },
  { icon: "📝", kind: "excuse", weight: 1.3 },
];

// ---------- State ----------
let state, best = +(localStorage.getItem("rfr-best") || 0);

function reset() {
  state = {
    mode: "title",      // title | play | paused | over
    t: 0,
    speed: 6,
    dist: 0,
    points: 0,
    player: { x: 300, y: GROUND_Y - 48, vy: 0, jumps: 0, duck: false, anim: 0, hurt: 0, boost: 0, shield: 0 },
    targetX: 300,
    chaserX: 40,        // right edge of the responsibility blob
    obstacles: [],
    pickups: [],
    particles: [],
    popups: [],
    spawnIn: 60,
    pickIn: 120,
    shake: 0,
    papers: Array.from({ length: 14 }, () => ({ a: Math.random() * 6.28, r: 30 + Math.random() * 60, s: 0.02 + Math.random() * 0.04 })),
  };
}
reset();

// ---------- Input ----------
const keys = {};
function jump() {
  if (state.mode === "title" || state.mode === "over") { startGame(); return; }
  if (state.mode !== "play") return;
  const p = state.player;
  if (p.jumps < 2) {
    p.vy = p.jumps === 0 ? -13 : -11;
    p.jumps++;
    burst(p.x + 18, p.y + 48, "#fff", 6);
  }
}
function startGame() {
  reset();
  state.mode = "play";
}
addEventListener("keydown", (e) => {
  if (["Space", "ArrowUp", "ArrowDown", "KeyW", "KeyS"].includes(e.code)) e.preventDefault();
  if (keys[e.code]) return;
  keys[e.code] = true;
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") jump();
  if (e.code === "KeyP" && (state.mode === "play" || state.mode === "paused")) {
    state.mode = state.mode === "play" ? "paused" : "play";
  }
});
addEventListener("keyup", (e) => { keys[e.code] = false; });

let touchDuck = false;
canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const y = (e.clientY - rect.top) / rect.height;
  if (y > 0.55 && state.mode === "play") touchDuck = true;
  else jump();
});
addEventListener("pointerup", () => { touchDuck = false; });
addEventListener("pointercancel", () => { touchDuck = false; });

// ---------- Helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
function weighted(list) {
  const total = list.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const i of list) { if ((r -= i.weight) < 0) return i; }
  return list[0];
}
function popup(text, x, y, color = "#fff", size = 18) {
  state.popups.push({ text, x, y, color, size, life: 80 });
}
function burst(x, y, color, n = 12) {
  for (let i = 0; i < n; i++) {
    state.particles.push({ x, y, vx: rand(-3, 3), vy: rand(-4, 1), life: rand(20, 40), color });
  }
}
function playerBox() {
  const p = state.player;
  if (p.duck && p.y >= GROUND_Y - 48) return { x: p.x + 6, y: GROUND_Y - 26, w: 28, h: 26 };
  return { x: p.x + 6, y: p.y + 4, w: 28, h: 44 };
}
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// ---------- Update ----------
function update() {
  state.t++;
  const s = state;
  const p = s.player;

  if (s.mode !== "play") {
    p.anim += 0.15;
    return;
  }

  s.speed = Math.min(15, 6 + s.t / 900);
  const spd = s.speed * (p.boost > 0 ? 1.35 : 1);
  s.dist += spd;

  // Player physics
  p.duck = !!(keys.ArrowDown || keys.KeyS || touchDuck);
  p.vy += p.duck && p.y < GROUND_Y - 48 ? 1.6 : 0.65; // fast-fall when ducking midair
  p.y += p.vy;
  if (p.y >= GROUND_Y - 48) { p.y = GROUND_Y - 48; p.vy = 0; p.jumps = 0; }
  p.anim += spd * 0.03;
  if (p.hurt > 0) p.hurt--;
  if (p.boost > 0) p.boost--;
  if (p.shield > 0) p.shield--;

  // Player drifts toward target x; coffee pushes target right
  s.targetX = Math.min(420, s.targetX + (p.boost > 0 ? 1.2 : 0.08));
  p.x += (s.targetX - p.x) * 0.06;

  // Responsibilities creep forward, faster as time goes on
  s.chaserX += 0.05 + s.t / 60000;
  if (p.boost > 0) s.chaserX -= 0.6;
  s.chaserX = Math.max(30, s.chaserX);

  if (p.x + 8 < s.chaserX) {
    s.mode = "over";
    s.shake = 25;
    const days = Math.floor(s.dist / 400);
    const score = days + s.points;
    if (score > best) { best = score; localStorage.setItem("rfr-best", best); s.newBest = true; }
    return;
  }

  // Spawn obstacles
  if (--s.spawnIn <= 0) {
    const air = s.t > 400 && Math.random() < 0.35;
    if (air) {
      const o = pick(AIR_OBS);
      s.obstacles.push({ ...o, air: true, x: W + 40, y: GROUND_Y - 78, w: 40, h: 36, bob: Math.random() * 6 });
    } else {
      const o = pick(GROUND_OBS);
      const big = Math.random() < 0.25 && s.t > 900;
      s.obstacles.push({ ...o, air: false, x: W + 40, y: GROUND_Y - (big ? 62 : 42), w: big ? 52 : 40, h: big ? 62 : 42, big });
    }
    s.spawnIn = Math.max(38, rand(70, 120) - s.t / 120);
  }
  if (--s.pickIn <= 0) {
    const k = weighted(PICKUPS);
    s.pickups.push({ ...k, x: W + 40, y: rand(GROUND_Y - 170, GROUND_Y - 40), w: 30, h: 30 });
    s.pickIn = rand(90, 200);
  }

  const box = playerBox();
  for (const o of s.obstacles) {
    o.x -= spd;
    if (o.air) o.y = GROUND_Y - 78 + Math.sin(s.t * 0.1 + o.bob) * 4;
    const ob = { x: o.x + 4, y: o.y + 4, w: o.w - 8, h: o.h - 8 };
    if (!o.hit && overlap(box, ob)) {
      o.hit = true;
      if (p.shield > 0) {
        popup("EXCUSED!", o.x, o.y - 10, "#7dff7d");
        burst(o.x + 20, o.y + 20, "#7dff7d", 16);
        o.gone = true;
      } else if (p.hurt <= 0) {
        p.hurt = 60;
        s.targetX -= 70;
        p.x -= 30;
        s.chaserX += 25;
        s.shake = 12;
        popup(pick(HIT_QUIPS), Math.max(20, p.x - 60), p.y - 30, "#ff6b6b", 16);
        burst(p.x + 18, p.y + 24, "#ff6b6b", 14);
      }
    }
    if (!o.hit && !o.passed && o.x + o.w < p.x) {
      o.passed = true;
      s.points += 1;
      if (Math.random() < 0.3) popup(pick(DODGE_QUIPS), p.x, p.y - 30, "#ffe066", 15);
    }
  }
  s.obstacles = s.obstacles.filter((o) => o.x > -80 && !o.gone);

  for (const k of s.pickups) {
    k.x -= spd;
    if (overlap(box, k)) {
      k.gone = true;
      burst(k.x + 15, k.y + 15, "#ffe066", 10);
      if (k.kind === "coffee") { p.boost = 150; popup("CAFFEINE SPRINT!", k.x - 30, k.y - 10, "#ffb347"); }
      if (k.kind === "game") { s.points += 5; popup("+5 procrastination", k.x - 30, k.y - 10, "#9be7ff", 15); }
      if (k.kind === "excuse") { p.shield = 300; popup("DOCTOR'S NOTE!", k.x - 30, k.y - 10, "#7dff7d"); }
    }
  }
  s.pickups = s.pickups.filter((k) => k.x > -50 && !k.gone);

  // Dust while running
  if (p.y >= GROUND_Y - 48 && s.t % 6 === 0) {
    s.particles.push({ x: p.x + 4, y: GROUND_Y - 2, vx: -2, vy: -0.5, life: 18, color: "#c9a877" });
  }
}

function updateFx() {
  const s = state;
  for (const q of s.particles) { q.x += q.vx; q.y += q.vy; q.vy += 0.2; q.life--; }
  s.particles = s.particles.filter((q) => q.life > 0);
  for (const q of s.popups) { q.y -= 0.6; q.life--; }
  s.popups = s.popups.filter((q) => q.life > 0);
  if (s.shake > 0) s.shake--;
  for (const pp of s.papers) pp.a += pp.s;
}

// ---------- Drawing ----------
function drawBackground() {
  const s = state;
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, "#5c94fc");
  g.addColorStop(1, "#a8d8ff");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GROUND_Y);

  // Sun that looks a bit too cheerful
  ctx.fillStyle = "#fff3a0";
  ctx.beginPath(); ctx.arc(820, 70, 34, 0, Math.PI * 2); ctx.fill();

  // Clouds
  const cOff = (s.dist * 0.1) % (W + 200);
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 4; i++) {
    const x = ((i * 300 - cOff) % (W + 200) + W + 200) % (W + 200) - 100;
    const y = 50 + (i % 2) * 40;
    cloud(x, y);
  }

  // Distant office buildings (the enemy's home)
  const bOff = (s.dist * 0.25) % 160;
  for (let i = -1; i < 8; i++) {
    const x = i * 160 - bOff;
    const h = 90 + ((i * 53 + Math.floor(s.dist * 0.25 / 160) * 37) % 70 + 70) % 70;
    ctx.fillStyle = "#7f9cc4";
    ctx.fillRect(x, GROUND_Y - h, 90, h);
    ctx.fillStyle = "#c7dbf5";
    for (let wy = GROUND_Y - h + 10; wy < GROUND_Y - 14; wy += 18)
      for (let wx = x + 10; wx < x + 80; wx += 22) ctx.fillRect(wx, wy, 10, 9);
  }

  // Green hills
  const hOff = (s.dist * 0.5) % 400;
  ctx.fillStyle = "#3fae49";
  for (let i = -1; i < 4; i++) {
    const x = i * 400 - hOff;
    ctx.beginPath();
    ctx.ellipse(x + 150, GROUND_Y, 140, 60, 0, Math.PI, 0);
    ctx.fill();
  }

  // Ground: brick tiles
  ctx.fillStyle = "#c8662b";
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = "#6fcf3a";
  ctx.fillRect(0, GROUND_Y, W, 8);
  const tOff = s.dist % 40;
  ctx.strokeStyle = "#7a3510";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = GROUND_Y + 8 + row * 20;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    for (let x = -tOff + (row % 2) * 20; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 20); ctx.stroke();
    }
  }
}

function cloud(x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.arc(x + 24, y - 10, 26, 0, Math.PI * 2);
  ctx.arc(x + 52, y, 20, 0, Math.PI * 2);
  ctx.fill();
}

function drawChaser() {
  const s = state;
  const edge = s.chaserX;
  const cy = GROUND_Y - 110;
  const wob = Math.sin(s.t * 0.08) * 6;

  // Dark storm mass
  ctx.fillStyle = "#2b2140";
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  for (let y = 0; y <= GROUND_Y; y += 20) {
    const bulge = Math.sin(y * 0.05 + s.t * 0.1) * 12 + (y > 80 && y < GROUND_Y - 20 ? 30 : 0);
    ctx.lineTo(edge + bulge + wob - 30, y);
  }
  ctx.lineTo(-10, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Swirling paperwork
  for (const pp of s.papers) {
    const x = edge - 40 + Math.cos(pp.a) * pp.r * 0.6;
    const y = cy + Math.sin(pp.a) * pp.r;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(pp.a);
    ctx.fillStyle = "#f4f4f4";
    ctx.fillRect(-7, -9, 14, 18);
    ctx.fillStyle = "#999";
    ctx.fillRect(-5, -5, 10, 1.5);
    ctx.fillRect(-5, -1, 10, 1.5);
    ctx.fillRect(-5, 3, 7, 1.5);
    ctx.restore();
  }

  // Angry eyes
  const ex = edge - 20 + wob;
  ctx.fillStyle = "#ff3b3b";
  ctx.beginPath(); ctx.ellipse(ex - 26, cy - 20, 10, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ex, cy - 20, 10, 7, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#000";
  ctx.fillRect(ex - 28, cy - 22, 5, 5);
  ctx.fillRect(ex - 2, cy - 22, 5, 5);
  // Mouth
  ctx.strokeStyle = "#ff3b3b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) ctx.lineTo(ex - 34 + i * 9, cy + 10 + (i % 2 ? 8 : 0));
  ctx.stroke();

  // Label
  ctx.save();
  ctx.translate(Math.max(28, edge - 70), GROUND_Y - 30);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#ff6b6b";
  ctx.font = "bold 16px Courier New";
  ctx.fillText("RESPONSIBILITIES", 0, 0);
  ctx.restore();
}

function drawPlayer() {
  const p = state.player;
  if (p.hurt > 0 && Math.floor(p.hurt / 4) % 2 === 0) return; // blink
  const onGround = p.y >= GROUND_Y - 48;
  let frame = !onGround ? "jump" : Math.floor(p.anim) % 2 ? "run1" : "run2";
  if (state.mode === "title") frame = Math.floor(p.anim) % 2 ? "run1" : "run2";

  if (p.boost > 0) {
    for (let i = 1; i <= 3; i++) {
      ctx.globalAlpha = 0.15 * (4 - i);
      drawSprite(frame, p.x - i * 12, p.y);
    }
    ctx.globalAlpha = 1;
  }
  if (p.duck && onGround) drawSprite("run2", p.x, GROUND_Y - 30, 30 / 48);
  else drawSprite(frame, p.x, p.y);

  if (p.shield > 0) {
    ctx.strokeStyle = `rgba(125,255,125,${p.shield < 60 && state.t % 10 < 5 ? 0.2 : 0.8})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x + 20, (p.duck && onGround ? GROUND_Y - 15 : p.y + 24), 34, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawObstacles() {
  ctx.textAlign = "center";
  for (const o of state.obstacles) {
    ctx.font = `${o.big ? 50 : 36}px serif`;
    ctx.textBaseline = "middle";
    ctx.fillText(o.icon, o.x + o.w / 2, o.y + o.h / 2 + 2);
    ctx.font = "bold 11px Courier New";
    ctx.textBaseline = "alphabetic";
    const label = o.label;
    const lw = ctx.measureText(label).width + 8;
    ctx.fillStyle = o.air ? "#2b2140" : "#000";
    ctx.fillRect(o.x + o.w / 2 - lw / 2, o.y - 16, lw, 14);
    ctx.fillStyle = "#fff";
    ctx.fillText(label, o.x + o.w / 2, o.y - 5);
  }
  for (const k of state.pickups) {
    ctx.font = "28px serif";
    ctx.textBaseline = "middle";
    const bob = Math.sin(state.t * 0.12 + k.x * 0.05) * 4;
    ctx.fillText(k.icon, k.x + 15, k.y + 15 + bob);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawFx() {
  for (const q of state.particles) {
    ctx.fillStyle = q.color;
    ctx.globalAlpha = Math.min(1, q.life / 20);
    ctx.fillRect(q.x, q.y, 4, 4);
  }
  ctx.globalAlpha = 1;
  for (const q of state.popups) {
    ctx.globalAlpha = Math.min(1, q.life / 30);
    ctx.font = `bold ${q.size}px Courier New`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000";
    ctx.strokeText(q.text, q.x, q.y);
    ctx.fillStyle = q.color;
    ctx.fillText(q.text, q.x, q.y);
  }
  ctx.globalAlpha = 1;
}

function text(str, x, y, size = 20, color = "#fff", align = "left") {
  ctx.font = `bold ${size}px Courier New`;
  ctx.textAlign = align;
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#000";
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.textAlign = "left";
}

function drawHUD() {
  const s = state;
  const days = Math.floor(s.dist / 400);
  text(`DAYS AVOIDED: ${days}`, W - 20, 32, 18, "#fff", "right");
  text(`PROCRASTINATION: ${s.points}`, W - 20, 56, 18, "#9be7ff", "right");
  text(`BEST: ${best}`, W - 20, 80, 14, "#ffe066", "right");

  // Danger meter: gap between you and your responsibilities
  const gap = Math.max(0, s.player.x - s.chaserX);
  const pct = Math.min(1, gap / 300);
  ctx.fillStyle = "#000";
  ctx.fillRect(W / 2 - 102, 14, 204, 18);
  ctx.fillStyle = pct > 0.5 ? "#5fd35f" : pct > 0.25 ? "#ffcc33" : "#ff4040";
  ctx.fillRect(W / 2 - 100, 16, 200 * pct, 14);
  text("FREEDOM", W / 2, 48, 12, "#fff", "center");

  if (s.player.boost > 0) text("☕ SPRINT", W / 2 - 100, 70, 13, "#ffb347");
  if (s.player.shield > 0) text(`📝 EXCUSED ${Math.ceil(s.player.shield / 60)}s`, W / 2 + 10, 70, 13, "#7dff7d");
}

function drawOverlay() {
  const s = state;
  if (s.mode === "title") {
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, W, H);
    text("RUNNING FROM", W / 2, 120, 40, "#fff", "center");
    text("RESPONSIBILITIES", W / 2, 168, 48, "#ff8c1a", "center");
    text("Jump over chores. Duck under emails. Never look back.", W / 2, 215, 16, "#fff", "center");
    if (Math.floor(s.t / 30) % 2) text("PRESS SPACE OR TAP TO START", W / 2, 270, 22, "#ffe066", "center");
    if (best) text(`BEST: ${best}`, W / 2, 305, 16, "#9be7ff", "center");
  } else if (s.mode === "paused") {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, W, H);
    text("PAUSED", W / 2, 180, 44, "#fff", "center");
    text("(Even your break is procrastinating.)", W / 2, 220, 16, "#ccc", "center");
  } else if (s.mode === "over") {
    const days = Math.floor(s.dist / 400);
    ctx.fillStyle = "rgba(20,10,30,0.75)";
    ctx.fillRect(0, 0, W, H);
    text("CAUGHT!", W / 2, 105, 54, "#ff4040", "center");
    text(`You avoided adulthood for ${days} days`, W / 2, 150, 20, "#fff", "center");
    text(`and earned ${s.points} procrastination points.`, W / 2, 176, 20, "#fff", "center");
    text(`SCORE: ${days + s.points}`, W / 2, 220, 28, "#ffe066", "center");
    if (s.newBest) text("NEW PERSONAL BEST AT AVOIDING THINGS!", W / 2, 252, 16, "#7dff7d", "center");
    text(`Now go do your ${s.fate || (s.fate = pick(["taxes", "laundry", "dishes", "emails", "homework"]))}.`, W / 2, 290, 18, "#ccc", "center");
    if (Math.floor(s.t / 30) % 2) text("PRESS SPACE TO RUN AWAY AGAIN", W / 2, 340, 20, "#ffe066", "center");
  }
}

function render() {
  const s = state;
  ctx.save();
  if (s.shake > 0) ctx.translate(rand(-s.shake, s.shake) * 0.5, rand(-s.shake, s.shake) * 0.5);
  drawBackground();
  drawObstacles();
  drawPlayer();
  drawChaser();
  drawFx();
  ctx.restore();
  if (s.mode !== "title") drawHUD();
  drawOverlay();
}

// ---------- Loop (fixed 60 updates/sec) ----------
let last = performance.now(), acc = 0;
function loop(now) {
  acc += Math.min(100, now - last);
  last = now;
  while (acc >= 1000 / 60) {
    if (state.mode !== "paused") { update(); updateFx(); } else state.t++;
    acc -= 1000 / 60;
  }
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
