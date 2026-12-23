'use strict';


// ── 描画の基本設定 ──
const $ = s => document.querySelector(s),
  cv = $('canvas'),
  c = cv.getContext('2d'),
  pi = Math.PI,
  tau = 2 * pi;
c.scale(2, 2);
const ivory = '#f6ffff',
  gold = '#77f8ff',
  navy = '#031122',
  red = '#ff428d',
  aqua = '#eb9cff',
  rand = Math.random;
function rect(x, y, w, h, r, f, s, l = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = l;
    c.stroke();
  }
}
function dot(x, y, r, f) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = f;
  c.fill();
}
function path(p, f, s, l = 1) {
  c.beginPath();
  p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.lineWidth = l;
    c.strokeStyle = s;
    c.stroke();
  }
}
function grad(y, h, ...colors) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function label(v, x, y, z, f = ivory, stroke, w = 3) {
  c.font = '900 ' + z + 'px Arial,"Yu Gothic","Meiryo",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.strokeText(v, x, y);
  }
  c.fillStyle = f;
  c.fillText(v, x, y);
}
function local(x, y, fn, rot = 0, scale = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);
  fn();
  c.restore();
}
function star(x, y, r, col) {
  path(Array.from({
    length: 8
  }, (_, i) => [x + Math.cos(i * pi / 4) * r * (i % 2 ? .27 : 1), y + Math.sin(i * pi / 4) * r * (i % 2 ? .27 : 1)]), col);
}
const pink = '#ff5bb8',
  ice = '#8affff';
const metal = (y, h) => grad(y, h, '#f5ffff', '#85ffff', '#2967b1', '#eeebff', '#31edff', '#284679', '#e6f9ff');
function halo(col, r, fn) {
  c.save();
  c.shadowBlur = r;
  c.shadowColor = col;
  fn();
  c.restore();
}
function tube(points, col = ice, l = 1.5) {
  halo(col, 11, () => path(points, null, col, l + 1));
  path(points, null, '#edffff', l * .44);
}
function gild(v, x, y, z) {
  halo(pink, 20, () => label(v, x, y, z, ivory, '#950e82', 7));
  label(v, x, y, z, grad(y - z * .5, z, ivory, ice, '#ede4ff'), navy, 2);
}
const photo = new Image();
function rays(x, y, r, n, color, angle = 0) {
  local(x, y, () => {
    for (let i = 0; i < n; i++) {
      let a = i * tau / n;
      path([[0, 0], [r * Math.cos(a), r * Math.sin(a)], [r * Math.cos(a + 2.7 / n), r * Math.sin(a + 2.7 / n)]], color);
    }
  }, angle);
}
function lines(y, w) {
  for (let d of [-1, 1]) tube([[210, y], [210 + d * w, y + 12], [210 + d * 22, y + 32], [210 + d * w * .78, y + 41]], '#56eafb', 1.5);
}


// ── 店内写真と盤面の背景 ──
function background() {
  rect(0, 0, 420, 778, 0, '#030d17');
  if (photo.naturalWidth) {
    c.drawImage(photo, 0, 111, 447, 110, 0, 0, 420, 98);
    rect(0, 0, 420, 98, 0, grad(0, 98, '#031a2a77', '#02121a77', '#030d17'));
    halo(ice, 14, () => c.drawImage(photo, 126, 42, 195, 79, 107, 5, 206, 83));
    c.drawImage(photo, 0, 124, 447, 310, 13, 244, 394, 300);
    c.drawImage(photo, 86, 269, 220, 118, 0, 602, 420, 176);
  }
  rect(0, 602, 420, 176, 0, grad(602, 176, '#031122de', '#03091dad', '#030e18ec'));
  rect(16, 96, 388, 70, 6, '#081b29', '#1b4759');
  for (let x of [118, 302]) rect(x, 108, 1, 40, 0, '#357482');
  ['残り時間', 'S C O R E', '持ち玉'].forEach((v, i) => label(v, [67, 210, 353][i], 111, 12, '#a0dce7'));
  rect(10, 244, 400, 300, 0, grad(244, 300, '#031c2a44', '#020e208c', '#03152c76', '#080e238d'));
  rect(14, 185, 392, 61, 0, grad(185, 61, '#102d40', '#071323'));
  for (let d of [-1, 1]) {
    let x = 210 + d * 196;
    tube([[210 + d * 75, 180], [x - d * 10, 180], [x, 191], [x, 576], [x - d * 13, 590], [210 + d * 58, 590]], ice, 1.6);
    tube([[x - d * 3, 335], [x - d * 3, 486]], d < 0 ? '#747aff' : '#ff72db', 1.3);
  }
  for (let i = 0; i < 90; i++) {
    let x = 21 + i * 4.23,
      h = 2 + Math.sin(i * 3.31) ** 4 * 15;
    rect(x, 543 - h, 1.8, h, 0, ['#64d6ff99', '#e4fcff77', '#ff71c688'][i % 3]);
  }
}
const bg = document.createElement('canvas');
bg.width = cv.width;
bg.height = cv.height;
function cacheArt() {
  background();
  bg.getContext('2d').drawImage(cv, 0, 0);
}
cacheArt();
photo.onload = () => {
  cacheArt();
  document.body.style.setProperty('--club', 'url("' + photo.src + '")');
};
photo.src = 'assets/club.png';


// ── 釘の配置と進行状態 ──
const pegs = [],
  mult = [10, 5, 3, 1, 2, 1, 3, 5, 10];
for (let i = 0; i < 9; i++) for (let j = 0; j < (i % 2 ? 9 : 8); j++) pegs.push({
  x: (i % 2 ? 42 : 63) + 42 * j,
  y: 263 + i * 32,
  hit: 0
});
for (let i = pegs.length - 1; i >= 0; i--) {
  let p = pegs[i];
  if (p.y >= 295 && p.y <= 423 && Math.abs(p.x - 210) < 110) pegs.splice(i, 1);else if (p.y === 359 && Math.abs(p.x - 210) > 150) p.spinner = true;
}
let mode = 'ready',
  paused = false,
  muted = false,
  best = 0,
  score = 0,
  left = 20,
  time = 30,
  t = 0,
  aim = 120,
  target = 294,
  dir = 1,
  balls = [],
  fx = [],
  cool = 0,
  perfect = 0,
  high = 0,
  flash = [],
  audio,
  record = false;
let charge = 0,
  reach = 0,
  show = 0,
  winner = false,
  jacks = 0,
  beat = 0;


// ── 日替わりコースと記録の保存 ──
function dayKey(offset = 0) {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}
let tries = 0,
  day = '',
  historyDays = {},
  course = [],
  speed = 230,
  combo = 0,
  longest = 0,
  bulls = 0,
  log = [],
  feedback = 0,
  previous = 0,
  skill = 0,
  spins = 0,
  saveOK = true,
  historyOpen = false,
  goal = 0,
  goalMet = false;
const historyKey = 'fuku.precision.1';
function prepareDay() {
  day = dayKey();
  try {
    historyDays = JSON.parse(localStorage.getItem(historyKey) || '{}');
  } catch {
    saveOK = false;
  }
  let seed = (window.HPClient && HPClient.courseSeed()) ?? Number(day.replaceAll('-', ''));
  function roll() {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  }
  course = [];
  goal = 10 + Math.floor(roll() * 5);
  for (let i = 0; i < 20; i++) {
    let choices = [83, 116, 149, 182, 215, 248, 281, 314, 347].filter(x => i ? Math.abs(x - course[i - 1].x) >= 90 : x >= 215 && x <= 314);
    course.push({
      x: choices[Math.floor(roll() * choices.length)],
      v: 226 + Math.floor(i / 5) * 26 + Math.floor(roll() * 4) * 10
    });
  }
  best = historyDays[day]?.best || 0;
  goalMet = !!historyDays[day]?.met;
  target = course[0].x;
}
prepareDay();
function beginRound() {
  prepareDay();
  aim = 41;
  dir = 1;
  speed = course[0].v;
  combo = longest = bulls = feedback = skill = spins = 0;
  log = [];
  previous = best;
  tries = historyDays[day]?.count || 0;
}
function finishRound() {
  let old = historyDays[day] || {};
  record = score > previous;
  best = Math.max(score, previous);
  goalMet = goalMet || perfect >= goal;
  historyDays[day] = {
    best,
    met: goalMet,
    goal,
    count: (old.count || 0) + 1,
    hits: Math.max(old.hits || 0, perfect),
    bulls: Math.max(old.bulls || 0, bulls)
  };
  try {
    localStorage.setItem(historyKey, JSON.stringify(historyDays));
  } catch {
    saveOK = false;
  }
}


// ── 目押しの判定と得点 ──
function gradeShot() {
  let dx = (aim - target) * dir,
    ms = Math.round(dx * 1000 / speed),
    hit = Math.abs(dx) <= 26;
  let center = hit && Math.abs(ms) <= 25;
  let pts = hit ? 2 * Math.round(500 - 250 * Math.abs(dx) / 26) : 0;
  if (center) bulls++;
  combo = hit ? combo + 1 : 0;
  longest = Math.max(longest, combo);
  score += pts;
  skill += pts;
  log.push({
    ms,
    pts,
    center,
    hit
  });
  feedback = .79;
  return hit;
}
function reel() {
  return [3, 5, 7, 7, 1, 5, 3, 7, 7, 5, 1, 7, 7, 3][Math.min(13, Math.floor((2.1 - reach) / .15))];
}
function addCharge() {
  charge++;
  tone(1175, .17, .026);
}
function resolveSpin(manual) {
  winner = manual && reel() === 7;
  if (!demo) spins++;
  reach = 0;
  show = winner ? 1.65 : .72;
  cool = .2;
  if (!winner) {
    deck('house');
    tone(294, .21);
    tone(220, .26, .05, .11);
    return;
  }
  jacks++;
  burst(210, 342, gold, 40);
  fanfare();
  for (let i = 0; i < 5; i++) balls.push({
    x: 56 + i * 77,
    y: 233,
    vx: (i - 2) * 15,
    vy: 70 + i * 14,
    age: 0,
    hit: true,
    bonus: true,
    m: 1,
    trail: []
  });
}
function events(dt) {
  if (!['play', 'drain'].includes(mode)) return;
  show = Math.max(0, show - dt);
  if (reach > 0) {
    reach -= dt;
    if (reach <= 0) resolveSpin(false);
  } else if (charge >= 3 && !show && feedback < .28) {
    charge -= 3;
    reach = 2.1;
    spinIntro();
  }
  if (reach) tickSpin(dt);
}
let master,
  mix,
  bank = {},
  notes = 0,
  lastPin = -1,
  volume = .72;
try {
  volume = Number(localStorage.getItem('fukuVol') ?? .72);
  muted = localStorage.fukuMute === '1';
} catch {}


// ── 効果音と音量設定 ──
function unlock() {
  try {
    if (!audio) {
      audio = new AudioContext();
      mix = audio.createDynamicsCompressor();
      master = audio.createGain();
      mix.threshold.value = -14;
      mix.knee.value = 7;
      mix.ratio.value = 6;
      mix.attack.value = .003;
      mix.release.value = .14;
      mix.connect(master);
      master.connect(audio.destination);
      master.gain.value = muted ? 0 : volume;
      const delay = audio.createDelay(),
        echo = audio.createGain(),
        filter = audio.createBiquadFilter();
      delay.delayTime.value = .156;
      echo.gain.value = .15;
      filter.frequency.value = 3100;
      mix.connect(delay).connect(filter).connect(echo).connect(master);
    }
    if (audio.state !== 'running') audio.resume();
  } catch {}
}
function setLevel() {
  if (master) master.gain.setTargetAtTime(muted ? 0 : volume, audio.currentTime, .008);
  try {
    localStorage.fukuVol = volume;
    localStorage.fukuMute = muted ? '1' : '0';
  } catch {}
  $('#sound').setAttribute('aria-label', muted ? '音をオンにする' : '音を消す');
}
// Synthesize one reusable sample for each instrument at its root pitch.
const instruments = {
  drum: [100, .72, (t, p, n) => .82 * Math.sin(p * .79 + 15 * (1 - Math.exp(-84 * t))) * Math.exp(-7 * t) + .36 * Math.sin(p * 1.62) * Math.exp(-11 * t) + .22 * n * Math.exp(-52 * t)],
  bell: [880, 1.35, (t, p) => Math.exp(-4.6 * t) * (.64 * Math.sin(p + 1.4 * Math.exp(-15 * t) * Math.sin(2.01 * p)) + .22 * Math.sin(p * 2.003) + .14 * Math.sin(p * 3.97) * Math.exp(-10 * t))],
  pin: [1100, .16, (t, p, n) => Math.exp(-35 * t) * (.6 * Math.sin(p) + .21 * Math.sin(p * 2.73) + .17 * n)],
  pluck: [440, .65, (t, p, n) => Math.exp(-8 * t) * (.5 * Math.sin(p) + .23 * Math.sin(2 * p) + .16 * Math.sin(3.02 * p) + .19 * n * Math.exp(-80 * t))],
  brass: [440, .8, (t, p) => Math.min(1, t * 55) * Math.exp(-4.4 * t) * (.47 * Math.sin(p) + .26 * Math.sin(2.005 * p) + .19 * Math.sin(3 * p) + .12 * Math.sin(4.01 * p) + .19 * Math.sin(.994 * p))],
  crash: [100, 1.1, (t, p, n) => n * Math.exp(-6 * t) * .66],
  launch: [100, .23, (t, p, n) => Math.exp(-17 * t) * (.6 * Math.sin(p * 2.4 + 32 * (1 - Math.exp(-50 * t))) + .45 * n)],
  sweep: [100, 1, (t, p, n) => Math.sin(pi * t) * (.36 * Math.sin(p * (1.8 + 5 * t * t)) + .18 * Math.sin(p * (2 + 10 * t * t)) + .23 * n * t)]
};
function play(kind, hz, level, delay = 0, pan = 0, span = 0, bus = mix) {
  if (!audio || muted || paused || !level) return;
  let [root, len, fn] = instruments[kind];
  if (!bank[kind]) {
    let sr = audio.sampleRate,
      b = audio.createBuffer(1, Math.ceil(sr * len), sr),
      ch = b.getChannelData(0),
      prev = 0;
    for (let i = 0; i < ch.length; i++) {
      let u = i / sr,
        r = Math.random() * 2 - 1;
      ch[i] = fn(u, tau * u * root, (r - prev) * .68) * Math.min(1, u * 1200, (len - u) * 120);
      prev = r;
    }
    bank[kind] = b;
  }
  let o = audio.createBufferSource(),
    g = audio.createGain(),
    lr = audio.createStereoPanner(),
    s = audio.currentTime + delay;
  o.buffer = bank[kind];
  o.playbackRate.value = hz / root;
  lr.pan.value = pan;
  g.gain.value = level;
  if (span) {
    g.gain.setValueAtTime(level, s);
    g.gain.exponentialRampToValueAtTime(.0001, s + span);
  }
  o.connect(g).connect(lr).connect(bus);
  o.start(s);
  if (span) o.stop(s + span);
}
function tone(f, d = .1, v = .04, delay = 0) {
  play('bell', f, 2 * v, delay, 0, d * 2);
}
function chime(seq, pace, level = .18) {
  seq.forEach((f, i) => play('bell', f, level, i * pace, i % 2 ? .45 : -.45));
}
function startSound() {
  groove = 0;
  deck('house');
  chime([440, 659, 880], .065, .105);
}
function shootSound(x, hit) {
  let p = (x - 210) / 240;
  play('launch', 110, .32, 0, p);
  play('pin', 1680, .19, .025, p);
  if (hit) chime([1047, 1319, 1568], .05, .16);
}
function pocket(i, v) {
  let f = [1047, 880, 784, 523, 659, 523, 784, 880, 1047][i],
    p = (i - 4) / 5;
  play('pluck', f / 2, .24, 0, p);
  play('bell', f, .18, .025, p);
  if (v >= 20) {
    play('drum', 155, .34);
    chime([f, 1.25 * f, 1.5 * f, 2 * f], .06, .125);
  }
}
// Original 128 BPM house arrangement. Schedule ahead against the audio clock.


// ── クラブBGMと大当たりのドロップ ──
const sixteenth = 60 / 128 / 4;
let busMusic = null,
  section = 'off',
  nextStep = 0,
  stepNo = 0,
  groove = 0;
Object.assign(instruments, {
  kick: [100, .47, (t, p, n) => .91 * Math.sin(p * .49 + 18 * (1 - Math.exp(-48 * t)) + 4 * (1 - Math.exp(-340 * t))) * Math.exp(-6 * t) + .28 * n * Math.exp(-270 * t)],
  hat: [100, .22, (t, p, n) => n * (.64 + .26 * Math.cos(48 * p)) * Math.exp(-23 * t)],
  clap: [100, .27, (t, p, n) => n * (.58 * Math.exp(-14 * t) + .39 * (t < .033 ? Math.cos(267 * t) ** 4 : 0)) + .12 * Math.sin(2 * p) * Math.exp(-25 * t)],
  low: [55, .32, (t, p) => Math.tanh(1.42 * Math.sin(p) + .56 * Math.sin(2 * p) + .24 * Math.sin(3 * p)) * Math.min(1, 110 * t) * Math.exp(-4.3 * t)],
  key: [330, .8, (t, p) => Math.min(1, 80 * t) * Math.exp(-6 * t) * (.56 * Math.sin(p) + .27 * Math.sin(p * 2.003) + .16 * Math.sin(p * 3.01) + .1 * Math.sin(4 * p) + .1 * Math.sin(p * .993))],
  club: [440, .87, (t, p) => Math.min(1, 130 * t) * Math.exp(-3.9 * t) * (.33 * Math.sin(p) + .23 * Math.sin(1.009 * p) + .24 * Math.sin(.991 * p) + .22 * Math.sin(2 * p) + .16 * Math.sin(3.02 * p) + .1 * Math.sin(4 * p) + .08 * Math.sin(5 * p) + .07 * Math.sin(7 * p))],
  rise: [100, 2.1, (t, p, n) => Math.min(1, t * 2) * (.43 * n + .22 * Math.sin((2 + 2.7 * t) * p) + .18 * Math.sin((4 + 5.45 * t) * p))]
});
function deck(name) {
  section = name;
  stepNo = 0;
  if (!audio) return;
  let now = audio.currentTime;
  if (busMusic) {
    let old = busMusic;
    old.gain.setTargetAtTime(0, now, .009);
    setTimeout(() => old.disconnect(), 180);
    busMusic = null;
  }
  if (name === 'off') return;
  busMusic = audio.createGain();
  busMusic.connect(mix);
  nextStep = now + (name === 'drop' ? .04 : .009);
  scheduleMusic();
}
function scheduleMusic() {
  if (!audio || !busMusic || paused || audio.state !== 'running') return;
  let now = audio.currentTime;
  if (nextStep < now - .15) nextStep = now + .008;
  while (nextStep < now + .105) {
    let n = stepNo++,
      d = Math.max(.001, nextStep - now);
    nextStep += sixteenth;
    if (muted) continue;
    let hit = (k, h, v, p = 0, delay = 0, span = 0) => play(k, h, v, d + delay, p, span, busMusic);
    if (section === 'build') {
      if (n === 0) {
        hit('rise', 100, .22);
        hit('crash', 158, .16);
      }
      if (n % 2 === 0 || n >= 6) hit('clap', 90 + n * 3, .115 + n * .012, .35 * Math.sin(n));
      if (n >= 8) hit('clap', 110 + n * 3, .12, -.35, sixteenth / 2);
      hit('key', [440, 523.25, 659.25, 880][n % 4], .09 + n * .005, n % 2 ? .62 : -.62);
      continue;
    }
    let drop = section === 'drop' && n < 32;
    let j = drop ? n : groove++,
      i = j % 16,
      bar = Math.floor(j / 16) % 4;
    let root = [33, 29, 36, 31][bar],
      chords = [[60, 64, 67, 71], [57, 60, 64, 67], [60, 64, 67, 74], [59, 62, 67, 69]][bar];
    const hz = m => 440 * 2 ** ((m - 69) / 12);
    if (i % 4 === 0) hit('kick', 100, drop ? .94 : .72);
    if (i % 8 === 4) {
      hit('clap', 100, drop ? .38 : .26);
      hit('clap', 114, .12, -.4, .014);
    }
    if (i % 4 === 2) hit('hat', 91, drop ? .22 : .152, .32);
    if (i % 2 === 1) hit('hat', 172, drop ? .117 : .064, -.47, .011, .066);
    if ([2, 6, 10, 14].includes(i) || i === 9 || i === 15) {
      let f = hz(root + ([9, 15].includes(i) ? 12 : 0));
      hit('low', f, drop ? .52 : .365, 0, 0, i === 14 ? .21 : .39);
    }
    if ([2, 7, 10, 14].includes(i)) {
      chords.forEach((m, k) => hit(drop ? 'club' : 'key', hz(m), drop ? .119 : .102, k % 2 ? .54 : -.54, 0, .49));
    }
    if (!drop && [0, 3, 6, 11, 13].includes(i)) {
      let f = hz(chords[[0, 2, 1, 3, 2][[0, 3, 6, 11, 13].indexOf(i)]] + 12);
      hit('key', f, .076, .44);
      hit('key', f, .025, -.44, .176);
    }
    if (drop) {
      if (n === 0 || n === 16) hit('crash', 92, .34);
      let m = [76, 0, 76, 79, 0, 81, 0, 84, 0, 83, 0, 79, 81, 0, 76, 0, 72, 0, 76, 79, 0, 81, 0, 84, 0, 81, 79, 0, 76, 0, 72, 0][n];
      if (m) {
        hit('club', hz(m), .235, -.25);
        hit('club', hz(m - 12) * 1.005, .17, .35);
        hit('bell', hz(m), .069, .5, .177);
      }
    }
  }
}
function spinIntro() {
  groove = Math.ceil(groove / 16) * 16;
  deck('build');
  beat = 0;
}
function tickSpin(dt) {
  beat -= dt;
  if (beat <= 0) {
    beat = .05 + .07 * reach / 2.1;
    play('pin', 880 + 360 * (2.1 - reach), .065, 0, .45 * Math.sin(reach * 19));
  }
}
function fanfare() {
  groove = 32;
  deck('drop');
  chime([880, 1046.5, 1318.5, 1760], .055, .135);
}
function burst(x, y, col, n) {
  for (let i = 0; i < n; i++) fx.push({
    x,
    y,
    vx: rand() * 200 - 100,
    vy: -rand() * 130,
    life: .5,
    col
  });
}
function popup(x, y, msg, col) {
  fx.push({
    x: Math.max(59, Math.min(361, x)),
    y,
    msg,
    col,
    life: .85,
    vx: 0,
    vy: -57
  });
}
let demo = 0;
function endDemo() {
  deck('off');
  demo = 0;
  mode = 'ready';
  charge = reach = show = jacks = beat = score = perfect = high = cool = 0;
  time = 30;
  left = 20;
  winner = paused = false;
  balls = [];
  fx = [];
  flash = [];
  pegs.forEach(p => p.hit = 0);
}
$('#demo').onclick = () => {
  if (mode !== 'ready' || paused) return;
  unlock();
  mode = 'demo';
  log = [];
  feedback = 0;
  demo = 9.15;
  reach = 0;
  startSound();
};


// ── プレイヤー入力と発射処理 ──
function action() {
  if (demo) {
    endDemo();
    return;
  }
  unlock();
  if (paused) {
    paused = false;
    setLevel();
    return;
  }
  if (historyOpen) {
    historyOpen = false;
    return;
  }
  if (mode === 'ready' || mode === 'end') {
    charge = reach = show = jacks = beat = 0;
    mode = 'play';
    score = perfect = high = 0;
    left = 20;
    time = 30;
    cool = 0;
    record = false;
    fx = [];
    flash = [];
    beginRound();
    startSound();
    return;
  }
  if (reach) {
    if (reach < 1.89) resolveSpin(true);
    return;
  }
  if (mode !== 'play' || cool > 0) return;
  let hit = gradeShot();
  balls.push({
    x: aim,
    y: 225,
    vx: 0,
    vy: 110,
    age: 0,
    hit,
    m: hit ? 2 : 1,
    trail: []
  });
  left--;
  cool = .32;
  shootSound(aim, hit);
  if (hit) {
    perfect++;
    addCharge();
    burst(aim, 223, gold, 20);
    if (log.at(-1).center) tone(1760, .25, .075);
  }
  if (left) {
    let next = course[20 - left];
    target = next.x;
    speed = next.v;
  }
  if (!left) mode = 'drain';
}
function settle(b) {
  let i = Math.max(0, Math.min(8, Math.floor((b.x - 21) / 42))),
    points = 2 * b.m * mult[i];
  if (!demo) score += points;
  high = Math.max(high, points);
  flash[i] = .45;
  burst(b.x, 541, points >= 20 ? gold : aqua, 16);
  popup(b.x, 516, '+' + points, points >= 20 ? gold : ivory);
  pocket(i, points);
}


// ── 物理演算とゲーム進行 ──
function step(dt) {
  t += dt;
  if (demo) {
    if (demo > 5.4 && demo - dt <= 5.4) {
      reach = 2.1;
      spinIntro();
    }
    demo -= dt;
    if (demo <= 0) {
      endDemo();
      return;
    }
    if (reach > 0) {
      tickSpin(dt);
      reach -= dt;
      if (reach <= .88) {
        reach = .88;
        resolveSpin(true);
      }
    } else show = Math.max(0, show - dt);
  }
  feedback = Math.max(0, feedback - dt);
  events(dt);
  cool = Math.max(0, cool - dt);
  if ((mode === 'ready' || mode === 'play') && !reach) {
    aim += dir * dt * (mode === 'ready' ? 150 : speed);
    if (aim > 379 || aim < 41) {
      dir *= -1;
      aim = Math.max(41, Math.min(379, aim));
    }
  }
  if (mode === 'play' && !reach) {
    let prev = Math.ceil(time);
    time = Math.max(0, time - dt);
    if (prev !== Math.ceil(time) && time <= 5) tone(880, .15);
    if (!time) mode = 'drain';
  }
  for (let p of pegs) p.hit = Math.max(0, p.hit - dt);
  for (let i = balls.length - 1; i >= 0; i--) {
    let b = balls[i];
    b.age += dt;
    b.vy += 1100 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < 30 || b.x > 390) {
      b.x = Math.min(390, Math.max(30, b.x));
      b.vx *= -.7;
    }
    let side = b.x < 210 ? -1 : 1,
      dist = Math.abs(b.x - 210);
    if (dist < 93 && b.y < 430 && b.y > 301 + dist * .28) {
      if (b.y < 333) {
        b.y = 301 + dist * .28;
        b.vy = -Math.abs(b.vy) * .29;
        b.vx = side * Math.max(155, Math.abs(b.vx) * .9);
      } else {
        b.x = 210 + side * 93;
        b.vx = side * 70;
      }
    }
    for (let p of pegs) {
      let dx = b.x - p.x,
        dy = b.y - p.y,
        d = Math.hypot(dx, dy);
      if (d >= 12 || !d) continue;
      dx /= d;
      dy /= d;
      let v = b.vx * dx + b.vy * dy;
      b.x = p.x + dx * 12;
      b.y = p.y + dy * 12;
      if (v < 0) {
        b.vx = (b.vx - 1.54 * v * dx) * .85 + Math.sin(p.x * 3 + p.y * 7 + b.x) * 9;
        b.vy -= 1.54 * v * dy;
        if (Math.abs(b.vx) < 24) b.vx = b.x < 210 ? -36 : 36;
        if (p.spinner && !b.charged && !b.hit && !b.bonus) {
          b.charged = true;
          addCharge();
          burst(p.x, p.y, gold, 12);
          popup(p.x, p.y, '保留＋1', gold);
        }
        if (v < -65) {
          if (t - lastPin > .029) {
            lastPin = t;
            play('pin', 820 + p.y * .92, .066, 0, (p.x - 210) / 225);
          }
          p.hit = .16;
        }
      }
    }
    if (b.age > 4) b.vy = Math.max(180, b.vy);
    if (b.age > 6) b.y = 544;
    if (b.y >= 543) {
      settle(b);
      balls.splice(i, 1);
    }
  }
  if (mode === 'drain' && !balls.length && !reach && !show && charge < 3) {
    mode = 'end';
    deck('off');
    finishRound();
    [523, 659, 784, 1046].forEach((v, i) => tone(v, .48, .07, i * .12));
  }
  for (let a of fx) {
    a.life -= dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (!a.msg) a.vy += 310 * dt;
  }
  fx = fx.filter(a => a.life > 0);
  flash.forEach((v, i) => flash[i] = Math.max(0, v - dt));
}
function marble(x, y, hot) {
  let g = c.createRadialGradient(x - 3, y - 4, 1, x, y, 9);
  ['white', hot ? '#ffbce8' : '#e9fffe', hot ? '#fa48a4' : '#71adcf', hot ? '#961261' : '#33427c', ivory].forEach((v, i) => g.addColorStop([0, .28, .62, .85, 1][i], v));
  dot(x, y, 9, g);
}


// ── リールとネオン演出 ──
function cabinet() {
  let hot = show && winner;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 18; i++) {
    let y = 541,
      x = 35 + i * 20,
      h = 5 + (6 + 6 * Math.cos(i * 8)) * Math.pow(Math.sin(i * 2.7 + (reduced ? 0 : t) * 2.5 + j), 2);
    rect(x + j * 5, y - h, 2, h, 0, j ? '#ffacf4ad' : '#61fffaaa');
  }
  for (let d of [-1, 1]) {
    tube([[210, 309], [210 + d * 90, 332], [210 + d * 82, 340], [210 + d * 82, 411], [210 + d * 65, 422], [210, 422]], d < 0 ? ice : '#9aaaff', 1.1);
  }
  rect(127, 332, 166, 88, 8, '#040a18', '#46c9e3', 1.4);
  rect(151, 319, 118, 19, 3, '#071526', '#5cced7');
  label(hot ? '大当り' : 'H A M A   C L U B', 210, 329, 11, ice);
  let nums = reach ? [7, reel(), 7] : hot || mode === 'ready' ? [7, 7, 7] : show ? [7, 6, 7] : [3, Math.floor(t * 2) % 9 + 1, 5];
  for (let i = 0; i < 3; i++) {
    let x = 159 + i * 51,
      n = nums[i],
      col = [ice, pink, ice][i];
    rect(x - 23, 344, 46, 52, 4, grad(344, 52, '#142b42', '#070f21', '#152139'), col, 1);
    if (n === 7) bigSeven(x, 370, .365);else halo(col, 9, () => label(n, x, 372, 46, ivory, col, 1.5));
  }
  label('保留', 176, 408, 12);
  for (let i = 0; i < 3; i++) {
    let x = 205 + i * 20;
    dot(x, 408, 5.2, '#355365');
    dot(x, 408, 4, '#081729');
    if (i < charge) halo(ice, 10, () => dot(x, 408, 4, ice));
  }
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = x => Math.max(0, Math.min(1, x));
const spectrum = (h, l = 64) => 'hsl(' + h + ',100%,' + l + '%)';
const sparks = [];
for (let color of ['#61caff', '#ff2395', '#52ecff', '#f48bff', '#c2ffff']) {
  let el = document.createElement('canvas');
  el.width = el.height = 128;
  let a = el.getContext('2d'),
    g = a.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(.08, color + 'ee');
  g.addColorStop(.27, color + '83');
  g.addColorStop(.58, color + '34');
  g.addColorStop(1, color + '00');
  a.fillStyle = g;
  a.fillRect(0, 0, 128, 128);
  sparks.push(el);
}
function glow(x, y, r, id = 0) {
  c.drawImage(sparks[id], x - r, y - r, r * 2, r * 2);
}
function shine(x, y, r, id = 0) {
  if (r < .45) return;
  glow(x, y, r * 2.4, id);
  path([[x, y - r * 1.4], [x + r * .13, y - r * .13], [x + r, y], [x + r * .13, y + r * .13], [x, y + r * 1.4], [x - r * .13, y + r * .13], [x - r, y], [x - r * .13, y - r * .13]], '#fffef1');
}
function ring(x, y, r, col, w = 2) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function rainbow(x, y, w, offset) {
  let g = c.createLinearGradient(x, y, x + w, y + w * .22);
  for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, spectrum(i * 42 + offset));
  return g;
}
function glitter(x, y, w, h, n, clock, size = 1) {
  for (let i = 0; i < n; i++) {
    let u = i * .61803 % 1,
      v = (i * .37163 + Math.sin(i * 3) * .2 + 1) % 1,
      z = .5 + .5 * Math.sin(clock * (2 + i % 4) + i * 74);
    shine(x + u * w, y + v * h, (i % 5 + 2) * size * z * z, i % 4 === 0 ? 2 : 4);
  }
}
function festival(fever) {
  let hot = show && winner,
    clock = reduced ? 1 : t;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let side of [14, 406]) for (let i = 0; i < 4; i++) {
    let y = 190 + (i * 100 + clock * 96) % 390;
    shine(side, y, hot ? 14 : 7, hot ? i : 2);
  }
  if (fever || hot || reach) {
    for (let i = 0; i < 3; i++) rect(4 + i * 3, 175 + i * 3, 412 - i * 6, 424 - i * 6, 24, null, hot ? rainbow(0, 0, 420, clock * 155 + i * 34) : i === 1 ? gold : '#ff2c0e', 2);
  }
  c.restore();
  c.save();
  rect(20, 243, 380, 298, 8, null);
  c.clip();
  c.globalCompositeOperation = 'lighter';
  glitter(23, 244, 375, 290, 22, clock, .68);
  for (let p of pegs) {
    let v = Math.max(0, 1 - Math.abs((p.y - t * 172 + p.x * .32 + 200000) % 590 - 275) / 65);
    if (!reduced && v) shine(p.x, p.y, 8 * v, 2);
    if (p.hit > 0) {
      let a = p.hit / .16;
      glow(p.x, p.y, 24 * a, 0);
      c.globalAlpha = a;
      ring(p.x, p.y, 6 + 18 * (1 - a), gold, 1.6);
      c.globalAlpha = 1;
    }
  }
  for (let i = 0; i < 9; i++) if (flash[i] > 0) {
    let x = 42 + 42 * i,
      v = flash[i] / .45,
      h = 110 * (1 - v * v),
      col = i === 0 || i === 8 ? 0 : 2;
    c.globalAlpha = v;
    let beam = grad(544 - h, h || 1, '#fff29500', col ? '#7ffaff88' : '#ffbd4388', '#ffffdf');
    path([[x - 15, 544], [x - 25, 544 - h], [x + 25, 544 - h], [x + 15, 544]], beam);
    for (let j = 0; j < 12; j++) shine(x + 18 * Math.sin(j * 71), 542 - h * (j + 1) / 12, 3 + j % 6, col);
    c.globalAlpha = 1;
  }
  c.restore();
}
function shower(x, y, age, r, hue) {
  if (age <= 0 || age > 1.24) return;
  let a = age / 1.24,
    size = r * (1 - (1 - a) ** 3);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - a * a;
  for (let j = 0; j < 52; j++) {
    let theta = j * tau / 52,
      dx = Math.cos(theta),
      dy = Math.sin(theta),
      d = size * (.58 + j * 31 % 41 / 94);
    let px = x + dx * d,
      py = y + dy * d + a * a * 44;
    path([[x + dx * d * .58, y + dy * d * .58 + a * a * 24], [px, py]], spectrum(hue), spectrum(hue + j % 8 * 6, 52), 1.35);
    shine(px, py, 2.4 + j % 4, j % 3 === 0 ? 2 : 0);
  }
  glow(x, y, 52 * (1 - a), 1);
  c.restore();
}
function wings(age) {
  let open = reduced ? 1 : 1 - (1 - clamp(age * 4)) ** 3;
  for (let side of [-1, 1]) local(210, 382, () => {
    c.scale(side, 1);
    for (let i = 0; i < 9; i++) local(47, 2, () => {
      let w = 162 - i * 6;
      path([[0, -14], [w * .46, -22], [w, -36], [w - 14, -12], [w * .65, 3], [w * .28, 10], [0, 6]], metal(-36, 46), '#112563', 2);
      path([[5, 0], [w * .78, -17], [w - 3, -33], [w * .73, -9]], '#fffbd5');
      path([[w * .52, -9], [w * .65, -13], [w * .8, -16], [w * .66, -9]], spectrum(i * 32 + t * 90));
      shine(w - 4, -32, 5 + i % 5, 0);
    }, (i - 4) * .147 * open + .22 - .15 * open);
  }, 0, .64 + .36 * open);
}
function bigSeven(x, y, size, angle = 0) {
  local(x, y, () => {
    c.transform(1, 0, -.13, 1, 0, 0);
    let face = [[-42, -58], [41, -58], [41, -33], [24, -8], [14, 15], [10, 35], [9, 55], [-27, 55], [-23, 29], [-13, 4], [1, -15], [19, -35], [-19, -35], [-24, -20], [-42, -20], [-42, -58]];
    c.lineJoin = 'round';
    local(0, 6, () => path(face, '#155075', '#070c23', 14));
    path(face, '#ccffff', metal(-62, 125), 13);
    path(face, grad(-58, 113, '#fff5ff', '#ff85dc', '#fd1689', '#840c85', '#e42fbe', '#ffc6ee'), '#471241', 4);
    path(face, null, '#e5ffff', 1.7);
    path([[-37, -51], [35, -51], [30, -45], [-34, -45]], '#ffffffdb');
    path([[26, -31], [8, -4], [-4, 30], [-6, 46], [-15, 46], [-8, 19], [4, -6]], '#ffaaff');
    shine(-36, -53, 10, 4);
    shine(7, 49, 8, 0);
  }, angle, size);
}
function special() {
  if (!(reach || show && winner) || paused) return;
  let clock = reduced ? 0 : t,
    age = reach ? 2.1 - reach : 1.65 - show;
  c.save();
  rect(18, reach ? 190 : 245, 384, reach ? 350 : 295, 13, null);
  c.clip();
  if (reach) {
    let n = reel(),
      hit = n === 7;
    rect(18, 190, 384, 350, 0, grad(190, 350, '#001827f5', '#143874f5', '#070f28f5'));
    rays(210, 365, 310, 38, '#53eeff41', clock * .23);
    for (let i = 0; i < 34; i++) {
      let a = i * 2.4,
        r = 130 + (i * 41 + clock * 68) % 113;
      path([[210 + Math.cos(a) * r, 364 + Math.sin(a) * r], [210 + Math.cos(a) * 290, 364 + Math.sin(a) * 290]], null, '#68eaff99', i % 3 + 1);
    }
    for (let x of [46, 374]) for (let i = 0; i < 18; i++) glow(x + 12 * Math.cos(i), 530 - (i * 73 + clock * 160) % 329, 14 + i % 11, 1);
    for (let d of [-1, 1]) for (let i = 0; i < 7; i++) {
      let x = 210 + d * (27 + i * 20);
      shine(x, 251, 5 + 4 * Math.sin(clock * 5 + i), 0);
    }
    star(210, 251, 14, gold);
    shine(210, 251, 10, 4);
    rect(39, 296, 342, 144, 21, metal(296, 144), '#08203d', 4);
    for (let i = 0; i < 3; i++) {
      let x = 103 + i * 107;
      rect(x - 51, 305, 102, 125, 12, grad(305, 125, '#1c4a5d', '#172c4b', '#092036', '#10233f', '#313763'), '#101635', 3);
      if (i === 1 && !hit) label(n, x, 373, 111, '#113853', ivory, 5);else bigSeven(x, 365, .9);
    }
    if (hit) rect(157, 302, 106, 131, 12, null, '#89fdff', 4);
    rect(55, 459, 310, 12, 6, '#00091d', gold);
    rect(56, 460, 308 * reach / 2.1, 10, 5, metal(460, 10));
    shine(56 + 308 * reach / 2.1, 465, 12, 4);
    if (!demo) label('中央が７でタップ', 210, 504, 19, ivory, '#002735', 4);
    glitter(22, 196, 374, 110, 34, clock, 1.5);
  } else {
    let a = reduced ? .65 : age;
    c.globalAlpha = clamp(show / .35);
    rect(18, 240, 384, 310, 0, grad(245, 295, '#001937a0', '#093454ff', '#0f072bd9'));
    rays(210, 380, 290, 49, '#57ebff4f', clock * .32);
    for (let j = 0; j < 6; j++) ring(210, 380, 107 + 6 * j, spectrum(clock * 100 + 50 * j), 5.6);
    shower(75, 312, a, 105, 22);
    shower(335, 300, a - .13, 97, 180);
    shower(65, 453, a - .39, 105, 300);
    shower(355, 430, a - .54, 100, 33);
    wings(a);
    let pulse = 1 + .27 * Math.sin(Math.min(1, a * 4) * pi);
    for (let i of [0, 2, 1]) bigSeven(210 + (i - 1) * 92, 378 + (i === 1 ? 0 : 7), (i === 1 ? 1.14 : .99) * pulse, (i - 1) * .09);
    local(210, 284, () => gild('大当り', 0, 0, 53), -.065, 1 + .1 * Math.sin(clamp(a * 2) * pi));
    local(210, 483, () => {
      rect(-129, -23, 258, 46, 23, '#110d38', metal(-23, 46), 4);
      label('ボーナス ＋５発', 0, 1, 23, ivory, '#422571', 4);
    }, 0, .84 + .16 * clamp(a * 4));
    glitter(27, 245, 366, 277, 80, clock, 1.8);
    for (let i = 0; i < 70; i++) local(20 + i * 157 % 380, 242 + (i * 81 + clock * (92 + i % 8 * 14)) % 310, () => rect(-2, -5, 4, 10, 0, i % 3 ? spectrum(i * 39) : gold), clock * 3 + i);
    if (!reduced) {
      let k = clamp((a - .15) * 1.1);
      c.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 10; j++) shine(10 + k * 426 - j * 3, 317 + j * 12, 8, 4);
    }
  }
  c.restore();
}
function comet(b) {
  if (reduced) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  let col = b.bonus ? 3 : b.hit ? 0 : 2;
  glow(b.x, b.y, b.hit ? 29 : 17, col);
  for (let i = 1; i < b.trail.length; i++) {
    let [x, y] = b.trail[i];
    c.globalAlpha = i / b.trail.length;
    glow(x, y, 9 + i * .55, col);
    if (i % 3 === 0) shine(x + 8 * Math.sin(i * 8 + t * 11), y, 3, col);
  }
  c.restore();
}


// ── 成績と履歴 ──
function infoPanel() {
  rect(16, 181, 388, 408, 19, '#071523fa', '#af925f', 1.5);
  let mutedText = '#aac0ce';
  if (historyOpen) {
    label('７日間の記録', 210, 219, 23, ivory);
    ['日付', '最高点', '×2 成功', '精密', '目標'].forEach((v, i) => label(v, [64, 142, 225, 295, 356][i], 265, 13, mutedText));
    for (let i = 0; i < 7; i++) {
      let k = dayKey(-i),
        a = historyDays[k],
        y = 298 + i * 36;
      if (!i) rect(30, y - 16, 360, 32, 7, '#1c3547');
      [k.slice(5).replace('-', '/'), a ? a.best.toLocaleString() : '—', a ? a.hits + '/20' : '—', a ? a.bulls : '—', a?.met ? '達成' : a ? a.goal + '発' : '—'].forEach((v, j) => label(v, [64, 142, 225, 295, 356][j], y, 14, j === 4 && a?.met ? aqua : ivory));
    }
    label('各項目はその日の最高記録', 210, 544, 13, mutedText);
    label(saveOK ? 'このブラウザーに保存' : '保存できないため今回のみ表示', 210, 565, 12, mutedText);
    return;
  }
  if (paused) {
    label('遊び方', 210, 219, 23, ivory);
    ['30秒で20発。ピンクの帯の中央を狙います。', 'タップかスペースキーで玉を落とします。', '帯の中は２倍で500〜1,000点。', '中心とのずれが25 ms以内なら「精密」。', '着地の加点は銀玉で最大20点、光る玉で40点。', '帯かピンクの風車で保留が１つたまります。', '３つでリーチ。中央が７で押すと５発追加。', 'リーチ中は時計が止まります。', '日付が変わると配置と速度が変わります。'].forEach((v, i) => label(v, 210, 266 + i * 34, 14, i === 2 || i === 3 ? gold : ivory));
    return;
  }
  label(record ? '本日の自己ベスト' : '今回の記録', 210, 216, 18, gold);
  label(score.toLocaleString() + ' 点', 210, 258, 40, ivory);
  label('目押し ' + skill.toLocaleString() + '　＋　入賞 ' + (score - skill).toLocaleString(), 210, 297, 14, mutedText);
  for (let i = 0; i < 20; i++) {
    let a = log[i];
    rect(42 + i * 17, 321, 13, 24, 3, !a ? '#263541' : a.center ? aqua : a.hit ? gold : '#a74f47');
  }
  for (let i = 0; i < 3; i++) {
    let x = 99 + i * 111;
    label(['×2 成功', '精密', '最長連続'][i], x, 375, 14, mutedText);
    label([perfect + '/20', bulls + ' 発', longest + ' 発'][i], x, 406, 23, [gold, aqua, ivory][i]);
  }
  let avg = log.length ? Math.round(log.reduce((v, a) => v + Math.abs(a.ms), 0) / log.length) : null;
  label('平均のずれ ' + (avg === null ? '—' : avg + ' ms') + '　｜　７揃い ' + jacks + ' / ' + spins, 210, 449, 15, ivory);
  let valid = log.filter(a => Math.abs(a.ms) <= 240),
    mean = valid.reduce((v, a) => v + a.ms, 0) / (valid.length || 1);
  let tip = left > 2 ? '次は残りの玉も時間内に落とそう' : valid.length >= 4 && Math.abs(mean) > 14 ? '次は約' + Math.abs(Math.round(mean)) + ' ms ' + (mean > 0 ? '早め' : '遅め') + 'にタップ' : bulls === 20 ? '全20発が精密判定' : '中心の白い線と玉が重なる瞬間を狙おう';
  label(tip, 210, 488, 15, aqua);
  rect(40, 514, 340, 52, 10, '#122838');
  label('本日最高 ' + best.toLocaleString() + ' 点' + (tries ? '　' + (score >= previous ? '+' : '') + (score - previous).toLocaleString() : '　初回'), 210, 541, 16, ivory);
}


// ── メイン画面 ──
function draw() {
  c.drawImage(bg, 0, 0, 420, 778);
  let fever = time <= 5 && mode === 'play';
  cabinet();
  for (let x of [28, 392]) {
    dot(x, 32, 19, '#68c5d8');
    dot(x, 32, 18, '#051522');
    label(x === 28 ? mode === 'play' || mode === 'drain' ? 'Ⅱ' : '?' : '♫', x, 33, 21);
    if (x === 392 && muted) path([[381, 21], [403, 43]], null, red, 3);
  }
  label(Math.ceil(time) + '秒', 67, 137, 25, time <= 5 ? '#ff8b72' : ivory);
  label(score.toLocaleString(), 210, 137, 32, gold);
  marble(331, 136, false);
  label(left, 367, 137, 26);
  rect(30, 157, 360, 5, 3, '#293757');
  if (time) rect(30, 157, 360 * time / 30, 5, 3, fever ? red : aqua);
  rect(31, 199, 358, 34, 17, '#020e23', '#426184', 2);
  rect(target - 26, 197, 52, 38, 8, grad(197, 38, '#ff97dc', '#fc399d', '#b90a77'), ivory, 1.6);
  rect(target - 2, 190, 4, 53, 2, '#fff7fe');
  label('×2', target, 217, 20, '#ffffff', '#980655', 2);
  path([[target - 6, 188], [target + 6, 188], [target, 197]], ivory);
  for (let x = 46; x < 380; x += 12) if (Math.abs(x - target) > 30) dot(x, 216, 1.6, '#547797');
  if (!demo && mode !== 'drain' && mode !== 'end' && !reach) {
    dot(aim, 216, 11, '#0c1826');
    marble(aim, 216, Math.abs(aim - target) <= 26);
    path([[aim - 7, 234], [aim + 7, 234], [aim, 243]], gold);
  }
  for (let p of pegs) {
    let {
      x,
      y,
      hit
    } = p;
    if (hit) dot(x, y, 6 + hit * 35, '#ffe59f99');
    dot(x, y + 1, 6, '#01112ccd');
    dot(x, y, 4.5, hit ? gold : '#7595c2');
    dot(x, y - 1, 3.6, ivory);
    dot(x - 1, y - 2, 1.7, 'white');
    if (p.spinner) local(x, y, () => {
      for (let i = 0; i < 5; i++) local(0, 0, () => path([[0, 0], [6, -14], [-5, -10], [0, 0]], '#f739a1', gold, 1.3), i * tau / 5);
      dot(0, 0, 5, gold);
      dot(0, 0, 3, red);
    }, t * 2 + hit * 13);
  }
  for (let i = 0; i < 9; i++) {
    let x = 22 + i * 42,
      h = mult[i],
      col = h === 10 ? '#ff79c8' : h === 5 ? '#baa0ff' : h === 3 ? '#55e8ff' : h === 2 ? '#ffe5a8' : '#7cc4ff';
    rect(x, 544, 40, 38, 4, grad(544, 38, '#152e48', '#050916'), col, 1.3);
    rect(x + 4, 545, 32, 2, 0, col);
    if (flash[i] > 0) rect(x, 544, 40, 37, 4, ivory);
    label('+' + 2 * h, x + 20, 564, 16, flash[i] > 0 ? navy : col);
  }
  festival(fever);
  if (!reach) special();
  if (!paused && !reach && mode === 'play') shine(target - 24 + 48 * (t * .88 % 1), 198, 8, 4);
  for (let b of balls) {
    if (!paused) b.trail.push([b.x, b.y]);
    if (b.trail.length > 11) b.trail.shift();
    b.trail.forEach(([x, y], i) => dot(x, y, i * .72 + 1, b.hit ? '#ff61cf77' : '#81fffe50'));
    comet(b);
    marble(b.x, b.y, b.hit);
    if (b.hit) shine(b.x - 4, b.y - 4, 5, 4);
  }
  for (let a of fx) {
    c.globalAlpha = Math.min(1, a.life * 4);
    if (a.msg) label(a.msg, a.x, a.y, 20, a.col, navy, 4);else star(a.x, a.y, 4, a.col);
  }
  c.globalAlpha = 1;
  
  if (reach) special();
  if (fever) rect(15, 180, 390, 411, 21, null, '#ff694a', 4);
  let hint = historyOpen ? '本日の挑戦　' + (historyDays[day]?.count || 0) + ' 回' : demo ? demo > 5.4 ? 'H A M A   C L U B    /    128 BPM' : reach ? '演出デモ　◆　リーチ' : '演出デモ　◆　大当り' : paused ? '遊び方' : mode === 'end' ? '本日の目標　×2 を ' + goal + ' 発　' + (goalMet ? '達成' : 'あと ' + (goal - historyDays[day].hits) + ' 発') : reach ? '中央が７でタップ' : mode === 'drain' ? '集計中' : mode === 'ready' ? goalMet ? '本日の目標達成' : 'ピンクの ×2 を ' + goal + ' 発狙おう　中央ほど高得点' : '';
  if (hint) {
    rect(12, 605, 396, 37, 5, '#031221bb');
    label(hint, 210, 624, 15, ivory);
  }
  if (historyOpen || paused || mode === 'end') infoPanel();
  let title = demo ? 'デモを終了' : historyOpen ? '戻る' : paused ? '戻る' : mode === 'ready' ? '本日の勝負' : mode === 'end' ? '再挑戦' : reach ? 'PUSH' : mode === 'drain' ? '集計中' : '玉を落とす';
  let lit = reach && !paused ? pink : ice;
  halo(lit, 18, () => rect(31, 650, 358, 70, 9, '#041626', lit, 2));
  rect(36, 655, 348, 60, 6, grad(655, 60, '#144052', '#061b2a', '#092536'), '#33a4c9', 1);
  for (let d of [-1, 1]) for (let i = 0; i < 3; i++) {
    let x = 210 + d * (119 + i * 10);
    tube([[x + d * 6, 676], [x - d * 3, 685], [x + d * 6, 694]], lit, 1);
  }
  halo(lit, 12, () => label(title, 210, 685, reach && !paused ? 34 : 25, ivory));
  if (cool > 0 && mode === 'play') rect(86, 710, 248 * (1 - cool / .32), 4, 2, gold);
  let offer = (mode === 'ready' || mode === 'end') && !paused && !historyOpen;
  if ($('#demo').hidden === (offer && mode === 'ready')) $('#demo').hidden = !offer || mode !== 'ready';
  if ($('#stats').hidden === offer) $('#stats').hidden = !offer;
  if (offer) {
    if (mode === 'ready') label('▷  大当りデモ', 109, 752, 15, '#c6d4de');else label('本日 ' + historyDays[day].count + ' 回目', 109, 752, 15, gold);
    rect(209, 740, 1, 23, 0, '#354759');
    label('７日間の記録  ›', 309, 752, 15, ivory);
  }
  if ($('#fire').textContent !== title) $('#fire').textContent = title;
}


// ── レイアウトと操作イベント ──
function layout() {
  $('#level').classList.toggle('open',paused && !historyOpen);
  let v = muted ? '消音' : Math.round(volume * 100) + '%';
  if ($('#value').textContent !== v) $('#value').textContent = v;
}
$('#vol').value = Math.round(volume * 100);
$('#vol').oninput = () => {
  unlock();
  volume = Number($('#vol').value) / 100;
  muted = volume === 0;
  setLevel();
};
$('#vol').onchange = () => tone(784, .18, .075);
$('#stats').onclick = () => {
  historyOpen = true;
};
function help() {
  if (historyOpen) {
    historyOpen = false;
    return;
  }
  if (demo) endDemo();else paused = !paused;
  if (!paused && audio) audio.resume();
  if (master) master.gain.setTargetAtTime(paused || muted ? 0 : volume, audio.currentTime, .012);
}
$('#help').onclick = help;
$('#sound').onclick = () => {
  unlock();
  muted = !muted;
  if (volume === 0) {
    volume = .65;
    muted = false;
    $('#vol').value = 65;
  }
  setLevel();
  tone(880);
};
// iOS may require audio activation on touch release. Never fire a second shot here.
window.addEventListener('touchend', () => {
  if (audio && audio.state !== 'running' && !paused && !document.hidden) unlock();
}, {passive:true});
$('#fire').onpointerdown = e => {
  if (e.isPrimary && e.button === 0) action();
};
$('#fire').onclick = e => {
  if (!e.detail && !e.pointerType) action();
};
cv.onpointerdown = e => {
  if (e.isPrimary && e.button === 0 && (mode === 'play' || reach) && !paused) action();
};
window.onkeydown = e => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) action();
  }
  if (e.key === 'Escape') help();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (mode === 'play' || mode === 'drain') paused = true;
    if (demo) endDemo();
    if (audio) audio.suspend();
  }
});
let last = performance.now(),
  acc = 0;
function loop(now) {
  let delta = Math.min(1, Math.max(0, (now - last) / 1000));
  last = now;
  if (mode === 'ready' && dayKey() !== day) prepareDay();
  if (!paused) {
    acc += delta;
    while (acc >= 1 / 240) {
      step(1 / 240);
      acc -= 1 / 240;
    }
  }
  scheduleMusic();
  draw();
  layout();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
