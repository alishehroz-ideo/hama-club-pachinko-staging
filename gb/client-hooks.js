// GameBull hooks into the client's page (HAMA CLUB｜30秒パチンコ勝負: a 30-second pachinko timing game drawn on one canvas).
// A classic script the build puts right AFTER their game.js, so their files stay as delivered. Their game functions
// (action, help, loop, draw, label, rect, play, gradeShot, settle, events, finishRound, background) are global function
// declarations: this file wraps them on window, and their own calls (by name) go through the wrappers. Their top-level
// lets and consts (mode, paused, muted, volume, score, skill, left, time, perfect, bulls, longest, jacks, spins, balls,
// reach, charge, show, course, goal, last, historyOpen, audio, photo, c, cv, ...) are shared with every classic script:
// read here, and written only where noted (each write says why). Names local to this file never reuse theirs. The
// GameBull shell (main.tsx, a module) talks only to window.HPClient below.
//
// A GameBull run (tournament / Score Challenge / solo / room), the client's design kept:
//  - their own reset (endDemo(): their ready state) and their own start (action() in mode 'ready'): score 0, their 20
//    balls, their 30 s game clock, their course for the run (prepareDay()), their club music and start chime;
//  - their course: built by their own prepareDay() from a seed. On their page the seed is the device's local date (their
//    daily course); in a GameBull run with a GameBull seed (tournament session, challenge play) it is that seed instead,
//    through one build-time seam on their seed line (vite.gamebull.config.ts), so everyone in one tournament or challenge
//    gets the same 20 targets, speeds and goal. Every run logs the course's fingerprint;
//  - their marker, ×2 band, 目押し points, pins, pockets, 保留, reach (their clock stops), 7 jackpot (5 bonus balls), their
//    last-5-second tones and red frame, their drain (every ball lands; a reach can still happen after 0) and all their
//    effects and music are kept; nothing random decides a score (their Math.random only draws particles and audio noise);
//  - their round end is their own: mode 'end' (every ball landed, no reach pending) -> their finishRound() -> the
//    GameBull board. A challenge target ends the run 0.9 s after their score reaches it; nothing scores from then on;
//  - their result (drawn on their canvas), their ready screen, 大当りデモ and ７日間の記録 never show: the GameBull lobby,
//    board and end panel replace them. Their canvas is not drawn while no run is up, and keeps the run's last frame
//    under the board (their result panel is never drawn);
//  - their pause (? / Escape, and their own pause when the tab is hidden) stays: their clock and marker stop with it, its
//    panel covers their aim bar, board and reel, a tap from it only resumes, and it holds their volume slider;
//  - their ♫ IS the GameBull mute (their muted, saved by them as fukuMute); sound ON by default (theirs).
(function () {
  "use strict";
  var hooks = { onZero: null, onLock: null, onEnd: null };   // set by the shell
  var RUN = 30;            // their 30 s (action(): time = 30; checked at build time)
  var BALLS = 20;          // their 20 balls (action(): left = 20; checked at build time)
  var R = null;            // the current GameBull run, null under the lobby
  var facts = null;        // the last run's facts
  var isReady = false, readyWaiters = [];
  var say = function (m) { console.log("[HP-GB] " + m); };
  var noted = {};
  var noteOnce = function (k, m) { if (!noted[k]) { noted[k] = true; say(m); } };

  var orig = {
    action: window.action, help: window.help, loop: window.loop, draw: window.draw, label: window.label, rect: window.rect,
    play: window.play, gradeShot: window.gradeShot, settle: window.settle, events: window.events,
    finishRound: window.finishRound, background: window.background,
  };

  // ---- their game loads: their venue photo (club.png) decoded and their loop running ----
  // Their loop is parked (nothing stepped or drawn) while no GameBull run is up: the lobby, the end panel and the
  // challenge tutorial cover their whole page. Their loop measures time from its last frame (their `last`): every parked
  // or frozen frame sets it to now, so a run never starts with a jump.
  var loopSeen = false;
  window.loop = function (now) {
    if (!loopSeen) { loopSeen = true; checkReady(); }
    if (!R || R.ended) { last = now; requestAnimationFrame(window.loop); return; }
    if (!R.open) last = now;     // their run is set but frozen (the GameBull 5..1 GO): drawn, not stepped
    var out = orig.loop.apply(this, arguments);
    afterFrame();
    return out;
  };
  function checkReady() {
    if (isReady) return;
    var done = function () {
      if (isReady) return;
      isReady = true;
      say("Their game is loaded (their venue photo " + (photo.naturalWidth ? photo.naturalWidth + "x" + photo.naturalHeight + " decoded" : "NOT loaded") +
        ", their loop running); parked under the GameBull lobby (mode '" + mode + "', no run).");
      readyWaiters.splice(0).forEach(function (f) { f(); });
    };
    if (photo.complete) done();
    else { photo.addEventListener("load", done); photo.addEventListener("error", done); }
  }
  // Their draw() runs after their step() in the same frame: the frame in which their round ends would draw their result
  // panel (and their 再挑戦). Once the GameBull run has ended their canvas keeps the run's last frame instead.
  window.draw = function () {
    if (R && R.ended) return;
    return orig.draw.apply(this, arguments);
  };

  // ---- input: their start, shots, reach taps and pause only while the run takes input (trap 2) ----
  // Their #fire (本日の勝負 / 玉を落とす / PUSH / 再挑戦), their canvas and Space all call their action(), which in mode
  // 'ready' or 'end' starts a NEW run; Escape and their ? call their help() (pause). Under the lobby, the GameBull 5..1 GO,
  // after the run's end (board, end panel) or after a challenge target, neither does anything.
  function takesInput() { return !!R && R.open && !R.locked && !R.ended; }
  window.action = function () {
    if (!takesInput()) { noteOnce("action", "A tap / Space on their page outside a GameBull run's play is ignored (their action() would start a free run)."); return; }
    return orig.action.apply(this, arguments);
  };
  window.help = function () {
    if (!takesInput()) { noteOnce("help", "Their pause (? / Escape) outside a GameBull run's play is ignored."); return; }
    return orig.help.apply(this, arguments);
  };
  $("#help").onclick = window.help;   // their onclick holds their original help() itself
  // Keys typed on a GameBull button (Space / Enter on the board's or lobby's buttons) are GameBull's: their window
  // onkeydown (Space = shot, with preventDefault; Escape = pause) does not see them.
  window.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('[class*="gb-"]')) e.stopImmediatePropagation();
  }, true);
  // Their 大当りデモ and ７日間の記録 buttons are replaced by the GameBull lobby (gamebull.css hides them too).
  window.addEventListener("click", function (e) {
    var t = e.target;
    if (t && (t.id === "demo" || t.id === "stats")) { e.stopImmediatePropagation(); e.preventDefault(); noteOnce("demo", "Their 大当りデモ / ７日間の記録 are not used in GameBull."); }
  }, true);

  // ---- scoring: their gradeShot() (目押し) and settle() (入賞), counted here too for the score check ----
  window.gradeShot = function () {
    var before = score, out = orig.gradeShot.apply(this, arguments);
    if (R && R.open && !R.ended) { R.shotPts += score - before; R.shots++; checkTarget(); }
    return out;
  };
  // After a challenge target nothing more scores (playbook trap 36): a ball still falling goes into its pocket unscored
  // (their settle() is skipped: no points, no +N, no pocket sound).
  window.settle = function (b) {
    if (R && R.scoreLocked) { R.unscored++; return; }
    var before = score, out = orig.settle.apply(this, arguments);
    if (R && R.open && !R.ended) {
      var got = score - before;
      R.pocketPts += got; R.landed++;
      if (b && b.bonus) { R.bonusPts += got; R.bonusBalls++; }
      checkTarget();
    }
    return out;
  };
  // Their events() starts and resolves the reach (3 保留). After a challenge target no reach starts or resolves.
  window.events = function () {
    if (R && R.scoreLocked) return;
    return orig.events.apply(this, arguments);
  };
  // Challenge target: checked on their score as soon as it changes (their HUD shows it at that moment); no input and
  // nothing more scores from then on, and the run ends 0.9 s later (their table keeps moving for that beat).
  function checkTarget() {
    if (!R || !R.open || R.locked || R.ended || !(R.target > 0) || score < R.target) return;
    R.locked = true; R.scoreLocked = true; R.why = "target"; R.timeAtLock = time;
    say("Challenge target " + R.target + " reached: their score " + score + "; no input, nothing more scores, ending in 0.9 s.");
    hooks.onLock && hooks.onLock("target");
    setTimeout(function () { if (R && !R.ended) roundOver("target"); }, 900);
  }

  // ---- their round end: mode 'end' -> their finishRound() ----
  // Their finishRound() still writes their day record (fuku.precision.1); GameBull never shows it.
  window.finishRound = function () {
    var out = orig.finishRound.apply(this, arguments);
    if (R && R.open && !R.ended) roundOver(R.why || (time <= 0 ? "time" : "balls"));
    return out;
  };
  // Their clock at 0 (their mode becomes 'drain'; their last balls still land and a reach can still happen): GameBull
  // shows "0" on their clock from now until the board.
  function afterFrame() {
    if (!R || !R.open || R.ended || R.locked || R.zero || time > 0) return;
    R.zero = true;
    say("Their clock is at 0 (" + (BALLS - left) + " of " + BALLS + " balls shot" + (balls.length ? ", " + balls.length + " still falling: they still count" : "") +
      (reach || charge >= 3 ? ", a reach is on or due: it still plays" : "") + ").");
    hooks.onZero && hooks.onZero();
  }
  function fnv(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ("0000000" + h.toString(16)).slice(-8); }
  function courseText() { return "goal " + goal + " | " + course.map(function (p) { return p.x + "@" + p.v; }).join(" "); }
  function roundOver(why) {
    R.ended = true; R.locked = true;
    if (why === "time" && !R.zero) { R.zero = true; hooks.onZero && hooks.onZero(); }
    var clockAtEnd = why === "target" ? R.timeAtLock : time;
    var used = Math.max(0, Math.min(R.seconds, R.seconds - clockAtEnd));
    var mine = R.shotPts + R.pocketPts;
    var ok = skill === R.shotPts && score - skill === R.pocketPts && score === mine;
    facts = {
      reason: why, total: score, skill: skill, pockets: score - skill,
      hits: perfect, bulls: bulls, longest: longest, shots: BALLS - left, maxBalls: BALLS,
      landed: R.landed, bonusBalls: R.bonusBalls, bonusPts: R.bonusPts, jacks: jacks, spins: spins,
      playMs: Math.round(used * 1000), seconds: R.seconds, fingerprint: R.fingerprint, seed: R.seed,
    };
    say("Round over (" + why + "): " + facts.shots + " of " + BALLS + " balls shot, ×2 " + perfect + "/20, 精密 " + bulls + ", 最長連続 " + longest +
      ", ７揃い " + jacks + " / " + spins + ", " + R.landed + " balls landed (" + R.bonusBalls + " bonus)" + (R.unscored ? ", " + R.unscored + " after the target (not scored)" : "") +
      "; their breakdown: 目押し " + skill + " + 入賞 " + (score - skill) + " = their score " + score + "; " +
      (ok ? "score check ok (目押し = their shots " + R.shotPts + ", 入賞 = their pockets " + R.pocketPts + ")." : "SCORE CHECK FAILED: shots " + R.shotPts + ", pockets " + R.pocketPts + ".") +
      " Game clock used " + used.toFixed(2) + " s of " + R.seconds + " s; course " + R.fingerprint + ".");
    if (why !== "target") hooks.onLock && hooks.onLock(why);
    hooks.onEnd && hooks.onEnd(facts);
  }

  // ---- their clock digits, hidden while the GameBull 10..1 is drawn over them ----
  // Their draw() writes the seconds with label(Math.ceil(time) + '秒', 67, 137, 25, ...) in their 残り時間 cell (checked at
  // build time); only that one call is skipped while GameBull's number shows. Their 残り時間 caption and time bar stay.
  var hideDigits = false;
  window.label = function (v, x, y) {
    if (hideDigits && x === 67 && y === 137) return;
    return orig.label.apply(this, arguments);
  };
  // Their time bar is 360 * time / 30 wide. A challenge longer than their 30 s would draw it past their HUD panel: it is
  // held full until 30 s are left (their bar then drains as on their page). Shorter: their bar starts part-full.
  window.rect = function (x, y, w, h) {
    if (R && R.seconds > RUN && x === 30 && y === 157 && h === 5 && w > 360) arguments[2] = 360;
    return orig.rect.apply(this, arguments);
  };

  // ---- tenant background: their venue photo replaced behind their board, their HAMA CLUB sign kept ----
  // Their background() draws four crops of their photo (club.png): the top strip, their HAMA CLUB sign (with its glow),
  // the board's backdrop and the bottom; their gradients, HUD panel, neon tubes and light bars go on top; it is cached
  // once (cacheArt()). With a tenant background every crop except the sign shows the tenant picture instead: one
  // cover-fit of it over their whole 420 x 778 screen (cropped, never stretched), seen through each crop's place. Their
  // blurred page backdrop (body:before, their --club) shows the tenant picture too.
  var tenantImg = null;
  window.background = function () {
    if (!tenantImg) return orig.background.apply(this, arguments);
    var img = tenantImg, own = c.drawImage;
    var s = Math.max(420 / img.width, 778 / img.height), ox = (420 - img.width * s) / 2, oy = (778 - img.height * s) / 2;
    c.drawImage = function (src, sx, sy, sw, sh, dx, dy, dw, dh) {
      if (src === photo && arguments.length === 9 && !(sx === 126 && sy === 42 && sw === 195 && sh === 79))
        return own.call(c, img, (dx - ox) / s, (dy - oy) / s, dw / s, dh / s, dx, dy, dw, dh);
      return own.apply(c, arguments);
    };
    try { return orig.background.apply(this, arguments); }
    finally { delete c.drawImage; }
  };
  function tenantBackdrop() {
    if (tenantImg) document.body.style.setProperty("--club", 'url("' + String(tenantImg.src).replace(/"/g, "%22") + '")');
  }

  // ---- sound ----
  // GameBull mute = their ♫ (#sound: their `muted`, saved by their setLevel() as fukuMute; their volume slider sits in
  // their pause screen, saved as fukuVol). Their default is sound ON: kept. Their sounds all go through their play():
  // they play only while a GameBull run is open, never under the lobby, the GO, the board or the end panel; their club
  // music restarts at every run's start (their startSound(): the Shibuya Yokocho build 2 lesson, nothing of GameBull's
  // stays switched off).
  say("Sound " + (muted ? "OFF (the player's choice, their fukuMute)" : "ON (their default)") + ", their volume " + Math.round(volume * 100) + " %.");
  function gateOpen() { return !!R && R.open && !R.silent; }
  window.play = function () { if (!gateOpen()) return; return orig.play.apply(this, arguments); };
  function stopTheirSound() { try { deck("off"); } catch (e) { /* not started */ } }
  // iPhone / Safari: their AudioContext is made by their unlock() inside their action(), which in GameBull runs after the
  // lobby's Join (an API call later, outside the tap). Every tap (touchend / pointerup / click / keydown: the lobby's
  // Join, the challenge's Start, Play Again, their own shots) also runs their own unlock() inside the gesture when sound
  // is on, so their context exists and runs before their code plays (traps W1, W2). Their own touchend unlock stays.
  // Audio session "playback" (iOS 16.4+): the silent switch does not mute.
  try { if (navigator.audioSession) { navigator.audioSession.type = "playback"; say("Audio session set to playback."); } } catch (e) { /* n/a */ }
  var unlocked = false;
  function unlockTap() {
    try {
      if (muted || document.hidden) return;
      unlock();                                  // their own: creates their AudioContext once, resumes it
      var ctx = audio;
      var ok = function () { if (!unlocked && ctx && ctx.state === "running") { unlocked = true; say("Game sound unlocked by a tap (their Web Audio running)."); } };
      if (ctx && ctx.state === "running") ok(); else if (ctx) ctx.resume().then(ok).catch(function () {});
    } catch (e) { /* no Web Audio */ }
  }
  ["touchend", "pointerup", "click", "keydown"].forEach(function (t) { document.addEventListener(t, unlockTap, { capture: true, passive: true }); });

  // ---- their page in page pixels: their <main> box (420 x 778 units, their canvas fills it) ----
  function box() { var r = cv.getBoundingClientRect(); return r.width ? r : null; }
  function unitsRect(r, x0, y0, x1, y1) {
    var k = r.width / 420, o = { left: r.left + x0 * k, top: r.top + y0 * k, right: r.left + x1 * k, bottom: r.top + y1 * k };
    o.width = o.right - o.left; o.height = o.bottom - o.top; return o;
  }
  function plain(r) { return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null; }
  function union(a, b) { var o = { left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }; o.width = o.right - o.left; o.height = o.bottom - o.top; return o; }
  function fingerprintNow() { return fnv(courseText()); }

  window.HPClient = {
    hooks: hooks,
    // Resolves when their game has loaded (their venue photo, their loop).
    whenReady: function () { return new Promise(function (res) { if (isReady) res(); else readyWaiters.push(res); }); },
    isReady: function () { return isReady; },
    // Under the lobby: no run, their sounds stopped and blocked, their canvas not drawn.
    park: function () {
      if (R && !R.ended) R.silent = true;
      R = null;
      stopTheirSound();
    },
    // Their seed line (build seam in their prepareDay()): the GameBull seed while a GameBull run is being set, else null
    // (their own seed: the device's local date).
    courseSeed: function () { return R && R.seed != null && !R.open ? (R.seed >>> 0) : null; },
    // A run, set and frozen (not stepped, silent): their own reset (endDemo(): their ready state, nothing left of the last
    // run) and their own start (action() in mode 'ready'), the run's seconds on their clock.
    // opt.seconds = run length (their 30 s, a challenge limit or ?devSeconds); opt.target = challenge target (0 = none);
    // opt.seed = the GameBull seed (null = their daily course).
    prepare: function (opt) {
      opt = opt || {};
      var secs = opt.seconds > 0 ? opt.seconds : RUN;
      stopTheirSound();
      R = { seconds: secs, target: opt.target || 0, seed: typeof opt.seed === "number" ? opt.seed : null, open: false, locked: false,
        scoreLocked: false, ended: false, zero: false, silent: false, why: null, timeAtLock: 0, shotPts: 0, pocketPts: 0, shots: 0,
        landed: 0, bonusBalls: 0, bonusPts: 0, unscored: 0, fingerprint: "" };
      facts = null; hideDigits = false;
      endDemo();                 // their own return to their ready state (mode 'ready', score 0, 20 balls, 30 s, no ball, no reach, not paused)
      historyOpen = false;       // their ７日間の記録 view closed (never opened in GameBull)
      orig.action();             // their own start (mode 'ready' -> 'play'); their start sound is held until the run opens
      if (secs !== RUN) time = secs;   // a challenge time limit: their game clock starts at the run's length
      R.fingerprint = fingerprintNow();
      say("Their run is set: " + secs + " s on their game clock, " + BALLS + " balls" + (R.target ? ", challenge target " + R.target : "") +
        "; course " + (R.seed != null ? "from the GameBull seed " + R.seed + " (" + (R.seed >>> 0) + " on their seed line)" : "their daily course (no GameBull seed: their date " + day + ")") +
        ": " + courseText() + "; course fingerprint " + R.fingerprint + ". Frozen until the run opens.");
    },
    // The run opens: their marker and clock run, input is taken, their start sound and club music play.
    go: function () {
      if (!R || R.open) return;
      R.open = true;
      startSound();              // their own run-start sound (their club music from its first bar, their chime)
      say("Run open: their marker and game clock run; their taps, Space and pause are taken. Sound " + (muted ? "off" : "on") + ".");
    },
    start: function (opt) { window.HPClient.prepare(opt); window.HPClient.go(); },
    // Under the results board: their sounds stopped, nothing new from their page until the next run.
    silence: function () {
      if (R) R.silent = true;
      stopTheirSound();
      say("Game audio stopped under the results board (their music stopped, their sounds blocked).");
    },
    totalScore: function () { return R && !R.ended ? score : facts ? facts.total : 0; },   // their HUD score
    ballsLeft: function () { return left; },
    // Their game clock (their `time`, game seconds), while the run is open.
    remaining: function () { return R && R.open && !R.ended ? Math.max(0, time) : 0; },
    // Their clock counts (mode 'play': running, or stopped by a reach or their pause); after their 20th ball (mode
    // 'drain' with time left) it stands still for good.
    inPlay: function () { return !!R && R.open && !R.ended && mode === "play"; },
    isLive: function () { return !!R && R.open && !R.ended; },
    takesInput: takesInput,
    // Their clock cell (their HUD panel's left third: 残り時間 over the seconds at 67, 137, 25 units), in page px.
    clock: function () {
      var r = box(); if (!r) return null;
      var cell = unitsRect(r, 18, 98, 116, 164), k = r.width / 420;
      return { left: cell.left, top: cell.top, width: cell.width, height: cell.height, cx: r.left + 67 * k, cy: r.top + 137 * k, fontPx: 25 * k, k: k };
    },
    hideClock: function (hide) { hideDigits = !!hide; },
    // Spots on their page (page px): the window, their box (their canvas), its unit, their HUD panel, their sign, their ?
    // and ♫ (the larger of their disc and their button), their bottom strip (below their big button: units 722-778, where
    // nothing of theirs is drawn during a run), and the bands of page ground around their box.
    spots: function () {
      var r = box(); if (!r) return null;
      var k = r.width / 420, hb = plain(document.getElementById("help").getBoundingClientRect()), sb = plain(document.getElementById("sound").getBoundingClientRect());
      var hud = unitsRect(r, 16, 96, 404, 166);
      return {
        view: { left: 0, top: 0, right: innerWidth, bottom: innerHeight, width: innerWidth, height: innerHeight },
        box: plain(r), k: k, hud: hud, header: hud, sign: unitsRect(r, 107, 5, 313, 88),
        help: union(unitsRect(r, 9, 13, 47, 51), hb), sound: union(unitsRect(r, 373, 13, 411, 51), sb),
        strip: unitsRect(r, 0, 722, 420, 778),
        bands: { top: r.top, bottom: innerHeight - r.bottom, left: r.left, right: innerWidth - r.right },
      };
    },
    // Tenant background (an <img> already loaded): their art is re-cached with it at once (their cacheArt()).
    setBackground: function (img) {
      if (!img || !img.width) return false;
      tenantImg = img;
      cacheArt();
      tenantBackdrop();
      if (!photo.complete) photo.addEventListener("load", tenantBackdrop);   // their photo's onload sets their --club
      say("Tenant background in place of their venue photo behind their board (their HAMA CLUB sign, HUD, pins, pockets, tubes and lights kept): " + img.width + "x" + img.height + ".");
      return true;
    },
    muted: function () { return muted; },
    // The GameBull mute (lobby): their own switch, as their ♫ sets it (their muted, their setLevel(): their master gain,
    // their keys fukuMute / fukuVol, their button's label; a volume of 0 comes back at their 65 %), without their
    // confirmation tone (the lobby is silent).
    setMuted: function (v) {
      v = !!v;
      if (v === muted) return;
      if (!v && volume === 0) { volume = 0.65; $("#vol").value = 65; }
      muted = v;
      setLevel();
    },
    fingerprint: function () { return R ? R.fingerprint : facts ? facts.fingerprint : ""; },
    // Test / localhost probes (read only).
    state: function () {
      return { mode: mode, paused: paused, muted: muted, volume: volume, score: score, skill: skill, left: left, time: +time.toFixed(3), perfect: perfect,
        bulls: bulls, longest: longest, jacks: jacks, spins: spins, charge: charge, reach: +reach.toFixed(3), show: +show.toFixed(3), balls: balls.length,
        aim: +aim.toFixed(2), target: target, dir: dir, speed: speed, cool: +cool.toFixed(3), reel: reach ? reel() : null, goal: goal, day: day,
        audio: audio ? audio.state : null, historyOpen: historyOpen, demo: demo, run: R ? { open: R.open, locked: R.locked, ended: R.ended, zero: R.zero, seconds: R.seconds, target: R.target, seed: R.seed, fingerprint: R.fingerprint } : null };
    },
    course: function () { return { goal: goal, course: course.map(function (p) { return { x: p.x, v: p.v }; }), fingerprint: fingerprintNow() }; },
    // Localhost autoplay only (gamebull/ui/DevAuto.tsx, every frame): taps through their own canvas pointer handler
    // (cv.onpointerdown -> their action()): 75 % of shots when their marker is within 8 units of the band's centre, the
    // rest far from it; in a reach, when their centre reel shows 7. Their code decides every shot.
    autoStep: function () {
      if (!takesInput() || paused || performance.now() < autoNext) return;
      var fire = function (why) {
        autoNext = performance.now() + 120;
        var r = cv.getBoundingClientRect(), k = r.width / 420;
        cv.dispatchEvent(new PointerEvent("pointerdown", { clientX: r.left + 210 * k, clientY: r.top + 400 * k, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, buttons: 1, bubbles: true, cancelable: true }));
        say("[DEV] autoplay tap: " + why + ".");
      };
      if (reach) { if (reach < 1.85 && reel() === 7) fire("reach, their centre reel on 7"); return; }
      if (mode !== "play" || cool > 0) return;
      if (autoMiss == null) autoMiss = Math.random() < 0.25;
      var off = Math.abs(aim - target);
      if (autoMiss ? off > 70 : off < 8) { var why = autoMiss ? "a miss" : "their marker " + off.toFixed(1) + " units from the band's centre"; autoMiss = null; fire(why); }
    },
  };
  var autoNext = 0, autoMiss = null;
  window.dispatchEvent(new Event("hpclient-ready"));
})();
