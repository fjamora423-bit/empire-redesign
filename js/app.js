/* The page. Scrolling climbs the tower, and every stop sells one thing with the real game as the proof.
   The game itself is climb.js, the drawing is place.js, the facts are facts.js and games.js. Nothing typed here leaves the browser. */
(function () {
  'use strict';
  var E = window.EMPIRE, C = window.EmpireCheck, V = window.PlaceV, G = window.GAMES, root = document.documentElement, KEY = 'empire-demo-3', TAU = 6.2831853;
  var file = window.EmpireFile || function (p) { return p; }, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, at) { var n = document.createElement(tag), i, k; for (k in at || {}) if (at[k] !== null && at[k] !== undefined && at[k] !== false) { if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), at[k]); else n.setAttribute(k, at[k] === true ? '' : at[k]); } for (i = 2; i < arguments.length; i++) if (arguments[i] !== null && arguments[i] !== undefined) n.append(arguments[i]); return n; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function soft(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function turnTo(d) { return d - Math.round(d / TAU) * TAU; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, calm.matches ? 0 : ms); }); }
  function link(t, fn) { return el('button', { type: 'button', 'class': 'link', onclick: fn }, t); }

  /* ---------- what the visitor has done, kept on their own device ---------- */
  var S = { idea: '', plan: 'solo', night: false, rich: false, world: 'candy' };
  try { var k0 = JSON.parse(localStorage.getItem(KEY) || 'null'); if (k0) { if (typeof k0.idea === 'string') S.idea = k0.idea.slice(0, 600); if (E.plans.some(function (p) { return p.id === k0.plan; })) S.plan = k0.plan; } } catch (e) { }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ idea: S.idea, plan: S.plan })); } catch (e) { } }

  /* ---------- the stops on the way up ---------- */
  // from: the stage the climber starts on. follow: how the camera trails them. view: a fixed shot instead.
  var STOPS = [
    { id: 'offer', from: 1, to: 8, spot: [-9.66, 60.1, 52.62], follow: { off: .86, dist: 34, pitch: .13, up: 5, fov: .98 } },
    { id: 'sentence', from: 5, to: 8, view: { at: [0, 262, 0], yaw: .95, pitch: .02, dist: 600, fov: .92 }, wide: 1 },
    { id: 'shop', from: 10, to: 25, low: -.30, stay: 1, follow: { off: .98, dist: 34, pitch: .1, up: 5, fov: 1, tall: 24 } },
    { id: 'systems', from: 13, to: 25, follow: { off: .8, dist: 27, pitch: .24, up: 3.4, fov: .95 } },
    { id: 'change', from: 16, to: 25, follow: { off: .95, dist: 34, pitch: .08, up: 5, fov: 1 } },
    { id: 'yours', from: 19, to: 25, follow: { off: .9, dist: 40, pitch: .2, up: 6, fov: 1 } },
    { id: 'file', from: 23, to: 25, view: { at: [0, 262, 0], yaw: 2.2, pitch: .06, dist: 600, fov: .92 }, wide: 1 },
    { id: 'games', from: 21, to: 25, follow: { off: .9, dist: 60, pitch: .1, up: 5, fov: 1 }, full: 1 },
    { id: 'check', from: 24, to: 25, follow: { off: .9, dist: 30, pitch: .16, up: 4, fov: .95 } },
    { id: 'price', top: 1, night: 1, view: { at: [0, 473, 0], yaw: .5, pitch: .1, dist: 74, fov: 1 } },
    { id: 'questions', top: 1, night: 1, view: { at: [0, 478, 0], yaw: .9, pitch: .2, dist: 110, fov: 1 }, full: 1 }
  ];
  var secs = STOPS.map(function (s) { s.el = document.getElementById(s.id); return s.el; }), at = 0, pos = 0, want = 0, lean = { now: -.5, to: -.5 }, W = 0, H = 0;

  /* ---------- the world ---------- */
  var view = $('#view'), place = null, g = null, pl = null, clock = 0, left = 0, look = { x: 0, y: 0 }, cut = { k: 0, fn: null }, playing = false, slow = 0, hush = false, finish = null, pops = [];
  function phone() { return W <= 760 && H > W; } // a phone held sideways gets the computer's layout, only smaller
  function stacked() { return W <= 1000 && H > W; } // phones, and tablets held upright: the words on top, the game under them
  if (window.innerWidth <= 760) { STOPS[0].from = 8; STOPS[0].spot = null; STOPS[1].from = 9; } // on a narrow screen the gate and the flags lower down hide the climber
  function fit() {
    W = window.innerWidth; H = window.innerHeight; var b = $('#bar'); root.style.setProperty('--bar', b.hidden ? '0px' : b.offsetHeight + 'px'); if (place) place.size(view.clientWidth || W, view.clientHeight || H, place.want); measure();
  }
  function measure() { secs.forEach(function (s, i) { var h = $('.hold', s); if (h) h.style.top = Math.min(0, H - h.offsetHeight) + 'px'; STOPS[i].y = s.offsetTop; STOPS[i].h = s.offsetHeight; }); rooms(); scrolled(); }
  function rooms() { // on a phone the game gets whatever is left between the words and the bar, so it's never behind either
    var bar = $('#bar').offsetHeight || 104; STOPS.forEach(function (s, i) { var h = $('.hold', s.el), w = $('.say', s.el), a, z; s.room = null; if (!stacked() || !h || !w) return; a = Math.min(0, H - h.offsetHeight) + w.offsetTop + w.offsetHeight; z = H - (i ? bar : 0); if (z - a > 110) { s.room = [1 - (a + z) / H, z - a]; s.has = s.has || s.room.slice(); } });
  }
  function scrolled() { // where we are on the climb: 2.5 is halfway between stop 2 and stop 3
    var y = window.scrollY, i = 0, s, n; while (i < STOPS.length - 1 && y >= STOPS[i + 1].y) i++; s = STOPS[i]; n = STOPS[i + 1]; var go = s.y + Math.max(0, s.h - H); want = i + (n ? clamp((y - go) / Math.max(1, n.y - go), 0, 1) : 0); lean.to = n && y > go ? .5 - (want - i) : n ? clamp((y - s.y) / Math.max(1, go - s.y), 0, 1) - .5 : 0;
    if (!place) { pos = want; arrive(); } bar();
  }
  function blank(fn) { if (calm.matches || !place) { fn(); return; } cut.fn = fn; cut.to = 1; }  // a quick dip to dark while something changes

  function copyCam(c) { return { at: c.at.slice(), yaw: c.yaw, pitch: c.pitch, dist: c.dist, fov: c.fov, shift: (c.shift || [0, 0]).slice() }; }
  function mixCam(a, b, k) { // go around the tower, never through it
    if (k <= 0) return a; if (k >= 1) return b; function polar(c) { var r = Math.hypot(c.at[0], c.at[2]); return { r: r, t: r < 4 ? c.yaw : Math.atan2(c.at[0], c.at[2]) }; }
    var p = polar(a), q = polar(b), d = turnTo(q.t - p.t); if (d > 1.7) d -= TAU; var t = p.t + d * k, r = p.r + (q.r - p.r) * k, oa = turnTo(a.yaw - p.t), ob = turnTo(b.yaw - q.t), m = function (u, v) { return u + (v - u) * k; };
    return { at: [Math.sin(t) * r, m(a.at[1], b.at[1]), Math.cos(t) * r], yaw: t + m(oa, ob), pitch: m(a.pitch, b.pitch), dist: Math.exp(m(Math.log(a.dist), Math.log(b.dist))), fov: m(a.fov, b.fov), shift: [m(a.shift[0], b.shift[0]), m(a.shift[1], b.shift[1])] };
  }
  // the words are on the left on a computer and on top on a phone, so the game sits in the other half
  function shift(far) { return stacked() ? [0, far ? -.40 : -.38] : [far ? .46 : .30, far ? 0 : -.08]; }
  function followCam(p, f, sh, room) { var yaw = Math.atan2(p[0], p[2]) + f.off, tall = f.tall || 15; return { at: [p[0], p[1] + (room ? tall * .46 - 3.4 : f.up), p[2]], yaw: yaw, pitch: f.pitch, dist: room ? clamp(tall / (2 * Math.tan(f.fov / 2)) * H / room[1], f.dist, f.dist * 1.75) : f.dist * (stacked() ? 1.12 : 1), fov: f.fov, shift: sh }; }
  function clear(c, dt, m) { // nothing solid may stand between the camera and the climber, so the camera moves in front of it
    var K = window.ClimbKit, cp = Math.cos(c.pitch), d = [Math.sin(c.yaw) * cp, Math.sin(c.pitch), Math.cos(c.yaw) * cp], best = c.dist, t, i, L, r = {}, x, y, z; for (t = 4; t < c.dist; t += 1.2) { x = c.at[0] + d[0] * t; y = c.at[1] + d[1] * t; z = c.at[2] + d[2] * t; L = g.near(x, z); for (i = 0; i < L.length; i++) if (!L[i].off && K.poke(L[i], x, y, z, 1.1, r)) { best = Math.max(7, t - 1.5); t = 1e9; break; } }
    m.d = m.d === undefined || calm.matches ? best : m.d + (best - m.d) * (1 - Math.exp(-dt * (best < m.d ? 14 : 2.2))); c.dist = Math.min(c.dist, m.d); return c;
  }
  function shotCam(c, sh) { return { at: c.at, yaw: c.yaw, pitch: c.pitch, dist: c.dist * (phone() ? 1.5 : stacked() ? 1.25 : 1), fov: c.fov, shift: sh || shift(true) }; }
  function homeOf(s) { if (s.top) return [finish.p[0], finish.top, finish.p[2]]; if (s.spot && !s.stage) return s.spot.slice(); var c = g.checks[s.stage || s.from]; return [c.p[0], c.top, c.p[2]]; }
  function camOf(i) {
    var s = STOPS[i], room = s.room && s.has, sh = room ? [0, clamp(room[0], -.72, -.3)] : null, c = s.view ? shotCam(s.view, s.full ? [0, 0] : s.wide ? null : sh) : followCam(s.at || homeOf(s), s.follow, sh || (s.low && !stacked() ? [.30, s.low] : shift()), room);
    if (s.id === 'sentence' && S.world !== 'candy') { var sh = G[S.world].shots; c = shotCam(sh[G[S.world].home]); } if (s.over && s.ow > 0) c = mixCam(c, typeof s.over === 'function' ? s.over() : s.over, soft(s.ow)); return c;
  }
  function over(s, cam, hold) { s.over = !cam ? s.over : typeof cam === 'function' ? cam : copyCam(cam); s.goal = cam ? 1 : 0; s.until = cam && hold ? clock + hold : 0; if (calm.matches) s.ow = s.goal; }

  // from the game straight up the outside of the tower to the price, with the lamps coming on beside you
  var fly = null; function soar() {
    var a = copyCam(place.cam), b = copyCam(camOf(9)), t0 = clock, y0 = a.at[1], th0 = Math.atan2(a.at[0], a.at[2]), turn = (th0 - b.yaw + .7) % TAU; if (turn < 0) turn += TAU; if (turn < 2.4) turn += TAU; var long = 3.4 + turn * .12;
    function u() { return clamp((clock - t0) / long, 0, 1); } function high() { return y0 + (473 - y0) * soft(u() / .94); } S.show = true; riding = function () { return clamp((high() + 30 - place.lr[0]) / place.lr[1], 0, 1); };
    fly = { u: u, cam: function () { var k = u(), th = th0 - turn * soft(k / .96), near = { at: [Math.sin(th) * 20, high(), Math.cos(th) * 20], yaw: th + .7, pitch: .06, dist: phone() ? 124 : 100, fov: 1, shift: [0, 0] }; return mixCam(mixCam(a, near, soft(k / .3)), b, soft((k - .64) / .36)); } };
  }
  function flying() { // the climber moves to the top while they're out of the picture, and the price comes in as you get there
    var k = fly.u(); if (k > .32 && !fly.moved) { fly.moved = true; window.scrollTo({ top: STOPS[9].y, behavior: 'instant' }); scrolled(); pos = want; arrive(true); }
    if (k > .84 && !fly.shown) { fly.shown = true; root.classList.remove('playing'); root.classList.add('landed'); $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = false; }); var h = $('h2', STOPS[9].el); h.tabIndex = -1; h.focus({ preventScroll: true }); setTimeout(function () { root.classList.remove('landed'); }, 900); } if (k >= 1) { fly = null; S.show = false; }
  }

  /* ---------- the climber ---------- */
  function body(p) { return p; }
  function stand(s) { // put the climber where this stop wants them
    if (!g) return; g.bot = null; g.dead = 0; g.done = false; s.hold = false; if (s.top) { g.stage = g.best = g.checks.length - 1; g.place([Math.sin(.92) * 17, finish.top, Math.cos(.92) * 17], .5); g.done = true; pl.whole(); return; }
    g.stage = g.best = s.stage || s.from; g.back(); if (s.spot && !s.stage) g.place(s.spot, -1.9);
  }
  function heard(kind, d) {
    if (kind === 'land') { pl.land(d.v); if (playing && d.v > 30) tone(150, .05, .05, 'triangle'); } else if (kind === 'die') { pl.burst(g.t); if (playing) tone(190, .22, .10, 'sawtooth', 70); } else if (kind === 'back') pl.whole();
    else if (kind === 'jump') { if (playing) tone(330, .09, .05, 'sine', 520); }
    else if (kind === 'stage') { pop('+' + d.pay + ' Candy', d.p.p, d.p.top + 6); if (playing) { [523, 659, 784].forEach(function (f, i) { setTimeout(function () { tone(f, .13, .07, 'sine'); }, i * 70); }); reached(d.n); } else { STOPS[at].stage = d.n; if (at === 5 && drop.on) unit(d.n, drop.id); } }
    else if (kind === 'finish') { pop('+' + (+d.pay).toLocaleString('en-US') + ' Candy', g.p, g.p[1] + 7); if (playing) won(d.time); else { var s0 = STOPS[at]; setTimeout(function () { if (playing || STOPS[at] !== s0 || !g.done || s0.top) return; blank(function () { s0.stage = 0; stand(s0); s0.at = homeOf(s0); }); }, 5000); } } // back to the start when it gets to the top by itself
  }
  function pop(t, p, y) { if (hush || !g || clock < 1 || !playing && STOPS[at].full) return; var b = el('b', {}, t); $('#pops').append(b); pops.push({ el: b, p: [p[0], y, p[2]], t: 0 }); }
  function drawPops(dt) { pops = pops.filter(function (q) { q.t += dt; if (q.t > 1.5) { q.el.remove(); return false; } var s = place.project([q.p[0], q.p[1] + q.t * 2.4, q.p[2]]); if (!s || s[2] > 220) { q.el.style.opacity = 0; return true; } q.el.style.opacity = Math.min(1, q.t * 9, (1.5 - q.t) * 2.4); q.el.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) translate(-50%,-50%) scale(' + (1 + .5 * Math.max(0, .16 - q.t) * 6).toFixed(3) + ')'; return true; }); }
  function sync() { var i, k, p, o, L = g.play; for (i = 0; i < L.length; i++) { p = L[i]; if (p.g < 0) continue; k = place.worlds.candy.gs; o = p.g * 12; if (p.k === 'move' && p.at) { k[o + 4] = p.at[0]; k[o + 5] = p.at[1]; k[o + 6] = p.at[2]; } else if (p.k === 'spin') k[o + 7] = p.turn || 0; else if (p.k === 'fade') k[o + 3] = p.fade === undefined ? 1 : p.fade; } }

  /* ---------- one frame ---------- */
  function frame(t) {
    requestAnimationFrame(frame); var dt = Math.min(.05, (t - (frame.t || t)) / 1000); frame.t = t; if (!place || document.hidden) return; clock += dt; var i, c, still = calm.matches && !playing;
    // the dip to dark
    if (cut.fn || cut.k > 0) { cut.k = clamp(cut.k + (cut.fn ? 1 : -1) * dt / .16, 0, 1); if (cut.k >= 1 && cut.fn) { var fn = cut.fn; cut.fn = null; fn(); } place.dim = cut.k; }
    if (fly) flying(); else if (!playing) { if (Math.abs(want - pos) > 1.6 && !cut.fn && !calm.matches) blank(function () { pos = want; arrive(true); }); else if (!cut.fn) pos += (want - pos) * (still ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(want - pos) < .0004) pos = want; arrive(); }
    // the game itself, in steps of 1/120 of a second so it plays the same on every screen
    if (g && S.world === 'candy' && !cut.fn) { left = Math.min(.1, left + dt); while (left >= 1 / 120) { left -= 1 / 120; var m = playing ? (window.EmpireDemo.auto ? g.pilot(1 / 120) : hands()) : still || STOPS[at].hold || STOPS[at].top ? [0, 0, false] : STOPS[at].stay ? [0, 0, clock % 2.6 < .05] : g.pilot(1 / 120); if (!playing && STOPS[at].stay) g.face = Math.atan2(g.p[0], g.p[2]) + STOPS[at].follow.off - .5; if (!still) g.step(1 / 120, m[0], m[1], m[2]); if (!playing && STOPS[at].stay) g.v[1] = Math.min(30, g.v[1]); } sync(); }
    // night comes, then the lamps come on from the bottom up
    var dark = S.world === 'candy' && (S.night || fly || !playing && (STOPS[at].night || pos > 8.35)), n0 = place.night; place.night = still ? +dark : clamp(place.night + (dark ? 1 : -1) * dt / 1.2, 0, 1); place.front = still ? +dark : dark && S.show && riding ? Math.max(place.front, Math.min(place.front + dt * .8, riding())) : dark ? clamp(place.front + (place.night > .55 ? dt / (S.show ? 3.6 : playing ? 9 : 1.5) : 0), 0, 1) : clamp(place.front - dt / .5, 0, 1); if (n0 !== place.night) { place.dirty = true; root.classList.toggle('night', place.night > .4); }
    STOPS.forEach(function (s, n) { if (s.room) { s.has[0] += (s.room[0] - s.has[0]) * (still ? 1 : 1 - Math.exp(-dt * 5)); s.has[1] += (s.room[1] - s.has[1]) * (still ? 1 : 1 - Math.exp(-dt * 5)); } if (s.until && clock > s.until) { s.goal = 0; s.until = 0; } s.ow = still ? s.goal || 0 : clamp((s.ow || 0) + ((s.goal || 0) > (s.ow || 0) ? dt / 1.5 : -dt / 1.5), 0, s.goal ? 1 : Math.max(s.ow || 0, 0)); if (g && n === at && !playing && S.world === 'candy') { var h = g.dead ? null : g.p; s.at = s.at || homeOf(s); if (h && !s.stay) { var e = still ? 1 : 1 - Math.exp(-dt * 4.2), f = still ? 1 : 1 - Math.exp(-dt * 3.2); s.at[0] += (h[0] - s.at[0]) * e; s.at[2] += (h[2] - s.at[2]) * e; s.at[1] += (h[1] - s.at[1]) * f; } } });
    if (!drag.on) { look.x *= Math.exp(-dt * 1.6); look.y *= Math.exp(-dt * 1.6); }
    if (playing) c = playCam(dt); else if (fly) { c = fly.cam(); i = 9; k = 1; } else { i = Math.min(STOPS.length - 1, Math.floor(pos)); var k = soft(pos - i); c = i === STOPS.length - 1 ? camOf(i) : mixCam(camOf(i), k > 0 ? camOf(i + 1) : null, k); }
    if (!playing && g && S.world === 'candy' && k < .02 && STOPS[i].follow && !(STOPS[i].ow > 0)) c = clear(c, dt, STOPS[i]);
    pc.k = clamp(pc.k + (!box.hidden && !phone() ? dt : -dt) / (still ? .001 : .9), 0, 1); if (pc.k > 0 && !playing) { if (!box.hidden && area) sheetCam(dt); if (pc.cam) c = S.world !== 'candy' && !box.hidden ? pc.cam : mixCam(c, pc.cam, soft(pc.k)); }
    lean.now += (lean.to - lean.now) * (still ? 1 : 1 - Math.exp(-dt * 8)); c = copyCam(c); if (!playing && !fly && box.hidden) c.yaw -= lean.now * .2; c.yaw += look.x + (still ? 0 : Math.sin(clock * .17) * .03); c.pitch = clamp(c.pitch + look.y + (still ? 0 : Math.sin(clock * .23) * .008), -.5, 1.3);
    // whatever gets right up to the camera fades out
    place.cam = c; place.shift = c.shift; place.near = c.dist < 90 ? Math.min(15, c.dist * .5) : 0; place.time = still ? 3 : clock; if (g && S.world === 'candy') { place.focus = [g.p[0], g.p[1] + 2, g.p[2]]; place.me = [g.p[0], g.p[1] + 4.5, g.p[2], .9 * place.night]; if (shopSign && shopSign.k > 0) hang(); place.body(pl.draw(g, Math.max(dt, .001), still ? 3 : clock).concat(props())); } else { place.focus = null; place.body([]); }
    jobs(dt); place.draw(); drawPops(dt); if (playing) score();
    // slower computers get a softer picture, not a slower one
    slow = slow * .95 + (dt > .024 ? .05 : 0); if (slow > .6 && clock > 3) { if (place.want > 1) { place.want = Math.max(1, place.want - .5); place.size(view.clientWidth, view.clientHeight, place.want); } else if (place.fine) place.fine = false; slow = 0; }
    if (!view.classList.contains('on')) view.classList.add('on');
  }
  var todo = []; function run(ms, fn, end) { if (calm.matches || !place) { fn(1); if (end) end(); return; } todo.push({ t: 0, ms: ms, fn: fn, end: end }); }
  function jobs(dt) { var l = todo; todo = []; l.forEach(function (j) { j.t += dt * 1000; var k = Math.min(1, j.t / j.ms); j.fn(k); if (k < 1) todo.push(j); else if (j.end) j.end(); }); }

  // which stop we're at. The climber moves up to the next one while the camera is halfway there.
  function arrive(jump) {
    var n = clamp(Math.round(pos), 0, STOPS.length - 1), s, first = at !== n || arrive.fresh; if (!first && !jump) { roll(); return; } var old = STOPS[at]; arrive.fresh = false; at = n; s = STOPS[n];
    if (old.id === 'sentence' && n !== 1 && S.world !== 'candy') show('candy', true); if (old.over && old !== s) { old.goal = 0; }
    if (place && old !== s) { if (old.id === 'file') light(null); if (old.id === 'shop' || s.id !== 'shop') sign(false); if (old.id === 'yours') whole(); }
    if (g) { if (jump && !s.top) { s.stage = 0; s.at = null; } stand(s); if (jump) s.at = homeOf(s); } root.classList.toggle('full', !!s.full); root.dataset.stop = s.id; $$('.names button').length && reel(s.id === 'games');
    if (s.id === 'shop') sign(true); if (s.id === 'yours') stages(); if (s.id === 'file' && !phone() && !picked) pickRow(2, true); if (!place) flatFor(s); bar(); roll();
  }
  arrive.fresh = true;

  /* ---------- the bar: the two things you can do from anywhere ---------- */
  function bar() {
    var b = $('#bar'), on = window.scrollY > H * .45; if (b.hidden === on) { b.hidden = !on; root.style.setProperty('--bar', on ? b.offsetHeight + 'px' : '0px'); } b.classList.toggle('rest', want > 8.6 && want < 9.6);
  }

  /* ---------- stop 2: the sentence, and what it turned into ---------- */
  var said = $('#said'), told = $('#told'), pick = $('.pick');
  // Press a part and it shows what happened to it: crossed out if it never made it, with a red word above if something else came out.
  function sentence(line) {
    said.replaceChildren(); said.lang = G[S.world].lang; var ph = null, last = -1; line.forEach(function (t) {
      var box = said; if (t[1] !== undefined) { if (t[1] !== last) { ph = el('span', { 'class': 'ph', role: 'button', tabindex: '0', 'data-p': t[1], 'aria-expanded': 'false' }); said.append(ph); } box = ph; last = t[1]; } else last = -1;
      if (t[2] === undefined) { box.append(t[0]); return; } var d = el('del', {}, t[0]); if (t[2]) d.append(el('ins', {}, t[2])); box.append(d); if (!t[2] && line.filter(function (q) { return q[1] === t[1]; }).length === 1) ph.classList.add('gone');
    });
  }
  var FIRST = { candy: 'Empire built 33 stages and a timer. It used ice and candy instead of colorful floors and coins, and it left out the speed and jump upgrades. Press any part to see it.', paw: G.paw.story, redline: G.redline.story, thornbury: G.thornbury.story };
  function part(i) {
    var s = STOPS[1], t = G[S.world].tell[i], was = $('.ph[data-p="' + i + '"]', said).getAttribute('aria-expanded') === 'true'; $$('.ph', said).forEach(function (p) { p.setAttribute('aria-expanded', !was && +p.dataset.p === i ? 'true' : 'false'); });
    if (was) { told.textContent = FIRST[S.world]; over(s, null); return; } told.textContent = t[0]; if (place) { if (t[1]) over(s, shotCam(G[S.world].shots[t[1]])); else over(s, null); } if (i === 2 && S.world === 'candy' && g) { var c = g.checks[1]; setTimeout(function () { if (at === 1) pop('+5 Candy', c.p, c.top + 6); }, calm.matches ? 0 : 1300); }
  }
  said.addEventListener('click', function (e) { var p = e.target.closest('.ph'); if (p) part(+p.dataset.p); });
  said.addEventListener('keydown', function (e) { var p = e.target.closest('.ph'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); part(+p.dataset.p); } });
  Object.keys(G).forEach(function (n) { pick.append(el('button', { type: 'button', 'data-game': n, onclick: function () { choose(n); } }, G[n].name)); });
  function choose(n) { S.world = n; $$('button', pick).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.game === n ? 'true' : 'false'); }); sentence(G[n].line); told.textContent = FIRST[n]; STOPS[1].ow = STOPS[1].goal = 0; if (!place) flatFor(STOPS[at]); }
  async function show(n, quiet) { // swap the whole world for another real file
    if (n === S.world && (!place || place.now === n)) return; var id = show.id = (show.id || 0) + 1; if (!place) { choose(n); return; }
    if (!place.worlds[n]) { told.textContent = 'Opening ' + G[n].name + '…'; try { var b = await open(n); if (id !== show.id) return; place.add(n, b); } catch (e) { choose('candy'); told.textContent = 'That one didn’t open here.'; return; } }
    function go() { if (id !== show.id) return; choose(n); place.use(n); place.fall = n === 'candy' || n === 'thornbury' ? 1 : 0; pops.forEach(function (p) { p.el.remove(); }); pops = []; if (n !== 'candy') { place.night = place.front = 0; root.classList.remove('night'); } } if (quiet) go(); else blank(go);
  }
  pick.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; e.stopImmediatePropagation(); show(b.dataset.game); }, true);

  /* ---------- stop 3: the shop, hung in the game like a sign ---------- */
  var shopSign = null; function sign(on) {
    if (!place) return; var s = STOPS[2]; if (!on && !shopSign) return; if (!shopSign) { shopSign = { k: 0, to: 0, t: null, at: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0] }; var im = new Image(); im.onload = function () { try { shopSign.t = place.picture(im); place.pics = [shopSign]; s.el.classList.remove('plain'); } catch (e) { s.el.classList.add('plain'); } }; im.onerror = function () { s.el.classList.add('plain'); }; im.src = file('media/file-shop.webp'); }
    if (shopSign.to === +on) return; shopSign.to = +on; (function step() { run(50, function () { }, function () { if (!shopSign) return; shopSign.k = clamp(shopSign.k + (shopSign.to ? .09 : -.2), 0, 1); if (shopSign.k !== shopSign.to) step(); }); })();
  }
  function hang() { // it travels with the climber, over their head
    var s = STOPS[2], o = followCam(s.at || homeOf(s), s.follow, [0, 0]), y = o.yaw - .16, r = [Math.cos(y), 0, -Math.sin(y)], w = stacked() ? 12.4 : 16, f = [Math.sin(y), 0, Math.cos(y)], d = 5, x = stacked() ? 0 : 3.6; shopSign.at = [o.at[0] + f[0] * d + r[0] * x, o.at[1] + (stacked() ? 9.4 : 9) + Math.sin(clock * 1.1) * .12, o.at[2] + f[2] * d + r[2] * x]; shopSign.right = V.mul(r, w); shopSign.up = [0, w * .615, 0];
  }

  /* ---------- stop 4: the parts nobody wants to build, and the real script behind each one ---------- */
  var rolled = 0, rollAt = 0, open4 = ''; $$('#roll li').forEach(function (l) { var n = l.textContent; l.replaceChildren(el('button', { type: 'button', 'aria-pressed': 'false', onclick: function () { read(open4 === n ? '' : n); } }, n)); });
  function roll() { if (at !== 3 || rolled >= 8) return; if (clock - rollAt < .34 && place && !calm.matches) return; rollAt = clock; var l = $$('#roll li'); l[rolled].classList.add('on'); rolled++; if (rolled === 8) { if (W > H && H > 560 && !open4) wait(500).then(function () { if (!open4) read('Anti-cheat'); }); return; } if (!place || calm.matches) roll(); }
  function read(n) { // the colors Studio's own editor uses
    var c = E.code[n], pre = el('pre', {}), at0 = 0, rx = /(--.*)|("(?:[^"\\]|\\.)*")|\b(local|if|then|else|end|return|not|and|or)\b|\b(\d+(?:\.\d+)?|nil|true|false)\b/g, m; open4 = c ? n : ''; $$('#roll button').forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === n ? 'true' : 'false'); }); $('#code').replaceChildren(); if (!c) { measure(); return; }
    if (c.doc) pre.append(el('i', { 'class': 'note' }, c.text.replace(/\n +(?!-|\s)|([^:\n])\n(?=[^\s-])/g, '$1 '))); else { while ((m = rx.exec(c.text))) { pre.append(c.text.slice(at0, m.index), el('i', { 'class': m[1] ? 'note' : m[2] ? 'str' : m[3] ? 'key' : 'num' }, m[0])); at0 = m.index + m[0].length; } pre.append(c.text.slice(at0)); }
    $('#code').append(el('p', {}, el('b', {}, c.file), ' is ' + c.lines.toLocaleString('en-US') + ' lines. ' + (c.doc ? 'Its notes say:' : 'These are ' + c.text.split('\n').length + ' of them.')), pre); measure();
  }

  /* ---------- stop 5: ask for a change. All three were really asked for, and two of them are real files. ---------- */
  var reply = $('#reply'), cmds = $$('.cmd');
  function marks() { cmds.forEach(function (b) { var k = b.dataset.cmd, on = k === 'night' ? S.night : k === 'rich' ? S.rich : S.asked; b.classList.toggle('done', !!on && k !== 'trade'); b.classList.toggle('no', k === 'trade' && !!on); b.classList.toggle('next', k === 'night' && !S.night); if (k !== 'trade') b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  var riding = null; function ride(s) { // up around the tower beside the lamps as they come on, then back until you can see all of it
    var t0 = clock, a = Math.atan2((s.at || homeOf(s))[0], (s.at || homeOf(s))[2]), y0 = (s.at || homeOf(s))[1]; riding = function () { var u = (clock - t0 - 1) / 4; return u > 1.05 ? 1 : clamp((y0 + (470 - y0) * soft(u) + 12 - place.lr[0]) / place.lr[1], 0, 1) * clamp((clock - t0) / 1.3, 0, 1); };
    return function () { var e = soft((clock - t0 - 1) / 4), y = y0 + 14 + (430 - y0) * e, th = a - .2 - 2.7 * e, near = { at: [Math.sin(th) * 22, y, Math.cos(th) * 22], yaw: th + .7, pitch: .04, dist: phone() ? 120 : 96, fov: 1, shift: shift(true) }; return mixCam(near, shotCam({ at: [0, 262, 0], yaw: th + .7, pitch: .03, dist: 590, fov: .92 }), soft((clock - t0 - 4.4) / 1.9)); };
  }
  function ask(k) {
    var s = STOPS[4]; if (k === 'night') {
      if (S.night) { S.night = S.show = false; over(s, null); reply.textContent = 'It’s day again. Empire keeps the version from before every change, so going back doesn’t rebuild anything.'; if (!place) { root.classList.remove('night'); flatFor(s); } }
      else { S.night = S.show = true; reply.textContent = 'Night took 1 minute 46 seconds. It’s the same tower with 36 more lamps, and nothing else moved. Press it again to go back.'; if (place) { place.dusk(); over(s, ride(s), 8.4); } else { root.classList.add('night'); flatFor(s); } setTimeout(function () { S.show = false; }, 8400); }
      $('#g-night').textContent = S.night ? 'Make it day' : 'Make it night';
    } else if (k === 'rich') { S.rich = !S.rich; if (g) { g.pay = S.rich ? 10 : 5; g.last = S.rich ? 1000 : 500; } reply.textContent = S.rich ? 'Every stage now pays 10 Candy instead of 5, and the finish pays 1,000 instead of 500. It took under 30 seconds. Ask with real numbers, because “double the coins” got turned down.' : 'Back to 5 Candy a stage and 500 at the finish.'; if (g && at === 4) pop(S.rich ? '+10 Candy' : '+5 Candy', g.p, g.p[1] + 7); }
    else { S.asked = true; reply.textContent = 'Empire said no when we asked for this on another game. It never builds trading between players, and it tells you before it starts.'; if (place && !calm.matches) { var x0 = look.x; run(560, function (q) { look.x = x0 + Math.sin(q * Math.PI * 5) * .045 * (1 - q); }); } }
    marks();
  }
  cmds.forEach(function (b) { b.addEventListener('click', function () { ask(b.dataset.cmd); }); });

  /* ---------- stop 6: new stages land in a game that's already open ---------- */
  // One new stage is everything between two green pads, and the second pad. In the file that's one stage folder and the pad of the next.
  var NEW = [19, 20, 21, 22], units = {}, drop = { on: false, id: 0, got: {}, box: null, k: 0 }, again = $('#again');
  function built(n, k, h) { units[n].forEach(function (i) { var a = place.worlds.candy.gs; a[i * 12] = k; a[i * 12 + 2] = h || 0; }); place.dirty = true; }
  function boxOf(n) { var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; units[n].forEach(function (i) { var b = place.worlds.candy.bounds[i]; if (b[0][0] > 1e8) return; for (var k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b[0][k]); hi[k] = Math.max(hi[k], b[1][k]); } }); return [lo, hi]; }
  function ready() { var s = STOPS[5]; s.hold = true; s.stage = g.stage = g.best = s.from; g.bot = null; g.back(); drop.got = {}; drop.box = null; }
  function stages(now) {
    var id = ++drop.id; if (!place || S.world !== 'candy') return; ready(); drop.on = !!now || calm.matches; again.textContent = drop.on ? 'Undo' : 'Drop 4 stages in'; if (calm.matches) { NEW.forEach(function (n) { built(n, 1); }); return; }
    if (!now) run(420, function (k) { if (id === drop.id) NEW.forEach(function (n) { built(n, 1 - k, 40); }); }); setTimeout(function () { if (id === drop.id) { drop.on = true; again.textContent = 'Undo'; unit(NEW[0], id); } }, now ? 200 : 3600);
  }
  function unit(n, id) { if (NEW.indexOf(n) < 0 || drop.got[n]) return; drop.got[n] = 1; var s = STOPS[5]; s.hold = true; drop.box = boxOf(n); drop.k = 1; run(760, function (k) { if (id === drop.id) built(n, k, 40); }, function () { if (id !== drop.id) return; s.hold = false; run(1500, function (k) { if (id === drop.id && drop.got[n] && !drop.got[n + 1]) drop.k = 1 - k; }); }); }
  function unstage() { var id = ++drop.id; if (!place) return; ready(); drop.on = false; again.textContent = 'Drop 4 stages in'; run(500, function (k) { if (id === drop.id) NEW.forEach(function (n) { if (place.worlds.candy.gs[units[n][0] * 12] > 1 - k) built(n, 1 - k, 40); }); }); }
  function whole() { drop.id++; drop.on = false; drop.box = null; NEW.forEach(function (n) { built(n, 1); }); again.textContent = 'Undo'; STOPS[5].hold = false; }
  // blocks we add to the picture: Studio's blue box around a new stage, and a frame for the shop
  function props() {
    var L = [], b = drop.box, k = drop.k, i, j, q; if (b && k > .02) { var c = [0, 1, 2].map(function (n) { return (b[0][n] + b[1][n]) / 2; }), s = [0, 1, 2].map(function (n) { return b[1][n] - b[0][n]; }), t = .42 * Math.min(1, k * 1.6); for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) { var p = c.slice(), z = [t, t, t], u = (i + 1) % 3, v = (i + 2) % 3; z[i] = s[i] + t; p[u] += (j & 1 ? .5 : -.5) * s[u]; p[v] += (j & 2 ? .5 : -.5) * s[v]; L.push({ k: 'box', p: p, q: [0, 0, 0, 1], s: z, c: [40, 150, 255], m: 288 }); } }
    if (shopSign && shopSign.k > .5 && shopSign.t) { q = shopSign; var y = Math.atan2(-q.right[2], q.right[0]), Q = [0, Math.sin(y / 2), 0, Math.cos(y / 2)], w = Math.hypot(q.right[0], q.right[2]), h = q.up[1], r = V.mul(q.right, 1 / w), f = [Math.sin(y), 0, Math.cos(y)]; [[0, h / 2 + .3, w + 1.5, .9, [255, 255, 255]], [0, -h / 2 - .3, w + 1.5, .9, [120, 170, 250]], [-w / 2 - .3, 0, .9, h, [120, 170, 250]], [w / 2 + .3, 0, .9, h, [120, 170, 250]], [-w * .36, h / 2 + 8, .34, 16, [255, 202, 58]], [w * .36, h / 2 + 8, .34, 16, [255, 202, 58]]].forEach(function (e) { L.push({ k: 'box', p: [q.at[0] + r[0] * e[0] - f[0] * .35, q.at[1] + e[1], q.at[2] + r[2] * e[0] - f[2] * .35], q: Q, s: [e[2], e[3], .8], c: e[4], m: e[4][0] > 250 && e[4][1] > 250 ? 1328 : 272 }); }); }
    return L;
  }
  again.addEventListener('click', function () { if (again.textContent === 'Undo') unstage(); else stages(true); });

  /* ---------- stop 7: the list Roblox Studio shows when you open the file. Names and nesting are the real ones. ---------- */
  var ICON = {
    world: '<circle cx="10" cy="10" r="7.5" fill="#38b6ff"/><path d="M2.800 10h14.400M10 2.500c-5 4.500-5 10.500 0 15M10 2.500c5 4.500 5 10.500 0 15" fill="none" stroke="#0a3f73" stroke-width="1.400"/>',
    service: '<rect x="2.500" y="3" width="15" height="14" rx="1.500" fill="#8d97c4"/><path d="M2.500 7.500h15" stroke="#fff" stroke-width="1.600"/>',
    folder: '<path d="M1.500 4.500h6l2 2.200h9v10h-17z" fill="#f2b01e"/>',
    module: '<path d="M4 1.500h8.500l4 4v13H4z" fill="#a970ff"/><path d="M7 8.500h6.500M7 11.500h6.500M7 14.500h4" stroke="#fff" stroke-width="1.500"/>',
    script: '<path d="M4 1.500h8.500l4 4v13H4z" fill="#2f86ff"/><path d="M7 8.500h6.500M7 11.500h6.500M7 14.500h4" stroke="#fff" stroke-width="1.500"/>'
  };
  var ROWS = [
    [0, 'world', 'Workspace'],
    [1, 'folder', 'BloxMap', 'The whole place, sorted into folders.', /Course|Decor/, { at: [0, 262, 0], yaw: 2.2, pitch: .06, dist: 600, fov: .92 }],
    [2, 'folder', 'Course', 'The tower, with a folder for each of the 33 stages.', /Course\/(Tower|Lobby|Finish|Stage)/, { at: [0, 262, 0], yaw: 2.2, pitch: .06, dist: 600, fov: .92 }],
    [2, 'folder', 'Decor', 'Trees, cabins and floating islands.', /Decor\/(Near|Mid|Ground)/, { at: [0, 110, 0], yaw: .3, pitch: .3, dist: 420, fov: .95 }],
    [1, 'module', 'Products', 'The 19 things the game sells for Robux.'],
    [0, 'service', 'ServerScriptService'],
    [1, 'folder', 'Services', 'The 25 systems: ' + E.systems.slice(0, 12).join(', ').toLowerCase().replace('vip', 'VIP').replace('robux', 'Robux') + ' and more.'],
    [1, 'module', 'GameData', 'Prices and rewards. “stageAmount = 5” is what every stage pays, so change the 5 and it changes in the game.'],
    [1, 'script', 'READ_ME', 'How to publish it, step by step.'],
    [0, 'service', 'ReplicatedStorage'],
    [1, 'module', 'BloxUI', 'The menus. There are 8 windows, from the shop to settings.']
  ], tree = $('#tree'), picked = false;
  ROWS.forEach(function (r, i) {
    var pic = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); pic.setAttribute('viewBox', '0 0 20 20'); pic.setAttribute('aria-hidden', 'true'); pic.innerHTML = ICON[r[1]];
    var b = el(r[3] ? 'button' : 'div', r[3] ? { type: 'button', 'class': 'row', 'aria-expanded': 'false', onclick: function () { pickRow(i); } } : { 'class': 'row' }, pic, el('span', {}, r[2])), l = el('li', {}, b); l.style.setProperty('--d', r[0]); tree.append(l); r.b = b;
  });
  function pickRow(i, auto) {
    var r = ROWS[i], was = r.b.getAttribute('aria-expanded') === 'true', s = STOPS[6]; picked = true; $$('.peek', tree).forEach(function (p) { p.remove(); }); $$('[aria-expanded=true]', tree).forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); if (was) { light(null); over(s, null); measure(); return; }
    r.b.setAttribute('aria-expanded', 'true'); r.b.parentNode.append(el('div', { 'class': 'peek' }, el('p', {}, r[3]))); light(r[4] || null); if (place && r[5]) over(s, shotCam(r[5])); else over(s, null); measure(); // the list got longer
  }
  var lit = [], litId = 0; function light(rx) { // the same blue Studio uses when you click something in the list
    if (!place) return; var w = place.worlds.candy, id = ++litId; lit.forEach(function (i) { w.gs[i * 12 + 1] = 0; }); lit = []; if (!rx) return; w.head.names.forEach(function (n, i) { if (rx.test(n)) lit.push(i); }); run(2600, function (k) { if (id !== litId) return; var top = lit.length > 150 ? .5 : .85, a = top * (k >= 1 && calm.matches ? .6 : k < .12 ? k / .12 : 1 - soft((k - .3) / .7) * .55); lit.forEach(function (i) { w.gs[i * 12 + 1] = a; }); });
  }

  /* ---------- stop 8: real games ---------- */
  var tube = $('#reel'), game = -1, names = $('#names');
  E.games.forEach(function (q, i) { var b = el('button', { type: 'button', onclick: function () { play8(i); }, onmouseenter: function () { play8(i); }, onfocus: function () { play8(i); } }, q.name); names.append(el('li', {}, b)); });
  function play8(i) { var q = E.games[i]; if (game === i) return; game = i; $$('button', names).forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); tube.poster = file('media/' + q.poster + '.webp'); tube.src = file('media/' + q.clip + '.mp4'); $('#reel-by').replaceChildren(q.what + (q.by ? ' ' + q.by : '') + ' ', el('u', {}, 'Play it on Roblox')); var a = $('#reel-link'); a.href = q.url; a.setAttribute('aria-label', 'Play ' + q.name + ' on Roblox. Opens in a new tab.'); reel(at === 7); }
  function reel(on) { if (on && game < 0) { play8(1); return; } if (game < 0) return; if (on && !calm.matches) { var p = tube.play(); if (p && p.catch) p.catch(function () { }); } else tube.pause(); }
  if (calm.matches) tube.controls = false;

  /* ---------- the price ---------- */
  var ONE = { solo: 'Solo gets you up to 15 every month.', studio: 'Studio has no monthly limit.', team: 'Team has no monthly limit.' }, SAY = { solo: 'You also get 60 maps and 60 menu sets. That’s about $3 a game if you make all 15.', studio: 'Maps and standard menus have no limit either. It builds up to 20 an hour, one at a time.', team: 'Up to 5 people share it, 3 builds run at once, and it comes with Game Manager, a Mac app.' }, plans = $('#plans');
  function plan(id) { S.plan = id; save(); E.plans.forEach(function (p) { var b = $('[data-plan=' + p.id + ']', plans), on = p.id === id; b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on) { $('#cost').textContent = '$' + p.price; $('#plan-say').textContent = SAY[id]; $('#one').textContent = 'This is one game. ' + ONE[id]; $('#buy').textContent = 'Get ' + p.name + ' for $' + p.price; } }); $('#buy-stop').textContent = ''; }
  E.plans.forEach(function (p) { plans.append(el('button', { type: 'button', role: 'radio', 'data-plan': p.id, onclick: function () { plan(p.id); } }, el('b', {}, p.name), '$' + p.price)); });
  plans.addEventListener('keydown', function (e) { var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); var i = E.plans.map(function (p) { return p.id; }).indexOf(S.plan); plan(E.plans[(i + d + 3) % 3].id); $('[aria-checked=true]', plans).focus(); });
  $('#buy').addEventListener('click', function () { $('#buy-stop').textContent = 'This demo stops here. On the real site you’d sign in and pay next.'; });

  /* ---------- questions ---------- */
  (function () {
    var tabs = el('div', { 'class': 'tabs', role: 'group', 'aria-label': 'Where you want to build' }), steps = el('ol', { 'class': 'steps' }), end = el('p', {}); function way(w) { $$('button', tabs).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.way === w.id ? 'true' : 'false'); }); steps.replaceChildren(); w.steps.forEach(function (s) { steps.append(el('li', {}, el('b', {}, s[0]), el('span', {}, s[1]), s[2] ? el('span', { 'class': 'copy' }, el('code', {}, s[2]), link('Copy', function () { copy(s[2]); })) : null)); }); end.textContent = w.note; }
    E.ways.forEach(function (w) { tabs.append(el('button', { type: 'button', 'data-way': w.id, onclick: function () { way(w); } }, w.name)); }); $('#ways').append(el('p', {}, 'Build on Empire’s site, or connect the AI app you already use. Pick one.'), tabs, steps, end); way(E.ways[0]);
    var t = el('table', {}); E.versus.forEach(function (r, i) { t.append(el('tr', {}, el(i ? 'th' : 'td', i ? { scope: 'row' } : {}, r[0]), el(i ? 'td' : 'th', i ? {} : { scope: 'col' }, i ? (Array.isArray(r[1]) ? r[1][1] : r[1]) : 'Roblox’s connector'), el(i ? 'td' : 'th', i ? {} : { scope: 'col' }, i ? (Array.isArray(r[2]) ? r[2][1] : r[2]) : 'Empire'))); }); $('#versus').append(t); $$('details').forEach(function (d) { d.addEventListener('toggle', measure); });
  })();
  var toastTimer; function toast(t) { var b = $('#toast'); b.textContent = t; b.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { b.hidden = true; }, 3200); }
  function copy(t) { function ok() { toast('Copied.'); } function old() { var a = el('textarea', { 'class': 'sr', 'aria-hidden': 'true' }); a.value = t; document.body.append(a); a.select(); var d = false; try { d = document.execCommand('copy'); } catch (e) { } a.remove(); toast(d ? 'Copied.' : 'Your browser blocked copying. Select the words and copy them.'); } if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, old); else old(); }

  /* ---------- the free check: an offer that rewrites itself while you type ---------- */
  var box = $('#panel'), opener = null, pressed = null, area = null, list = null, sum = null, act = null, before = '', timer = 0;
  document.addEventListener('click', function (e) { pressed = e.target.closest ? e.target.closest('button,a,[role=button]') : null; }, true); // Safari doesn't focus a button when you click it
  function seen(kind, words) { var s = E.seen[kind], h = s && s.has.filter(function (x) { return x[0].test(words); })[0]; return h ? { mark: 'built', why: s.name + ' ' + h[1], see: h[2], pic: h[3], of: s.name } : null; }
  function plain(p, kind) {
    var words = p.text.toLowerCase(), no = p.title === 'Leave this out', saw = p.mark === 'ask' && !no ? seen(kind, words) : null; if (saw) return saw; if (no) return { mark: 'ask', why: 'You asked to leave this out, so it isn’t counted as missing.' };
    if (p.mark === 'ask') return { mark: 'ask', why: p.title === 'Choose a game' ? 'That’s more than one kind of game. Empire asks which one you want.' : 'This demo can’t tell. The live check on Empire’s site answers it free, before you pay.' };
    if (p.mark === 'skipped') return { mark: 'skipped', why: 'Empire never builds trading between players. The rest of your idea still counts.' }; if (p.mark === 'adapted') return { mark: 'adapted', to: 'tropical', why: 'It would come out tropical. Empire has no underwater look, so it uses the closest one and tells you.' };
    if (/lists this kind/.test(p.why)) return { mark: 'built', why: 'Empire makes this kind of game.' + (E.seen[kind] ? ' ' + E.seen[kind].name + ' is one it already made.' : ' It calls this one “' + p.title + '”.') }; return { mark: p.mark, why: 'Empire builds this. ' + p.why };
  }
  var MARK = { built: '<circle cx="14" cy="14" r="13" fill="#12b454"/><path d="M8 14.500l4 4 8-8.500" fill="none" stroke="#fff" stroke-width="3"/>', adapted: '<circle cx="14" cy="14" r="13" fill="#f0a400"/><path d="M7.500 11h11l-3-3M20.500 17h-11l3 3" fill="none" stroke="#fff" stroke-width="2.600"/>', skipped: '<circle cx="14" cy="14" r="13" fill="#e0343b"/><path d="M9.500 9.500l9 9m0-9l-9 9" stroke="#fff" stroke-width="3"/>', ask: '<circle cx="14" cy="14" r="13" fill="#7683ad"/><path d="M10.500 11.200c.3-4.300 7.300-4.200 7.300 0 0 2.700-3.600 2.700-3.600 5.300M14.200 19.400v2" fill="none" stroke="#fff" stroke-width="2.600"/>' }, NAME = { built: 'Included. ', adapted: 'Comes out different. ', skipped: 'Left out. ', ask: 'Not sure. ' };
  function icon(m) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 28 28'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = MARK[m]; return s; }
  var NIGHT = /^(?:please |can you )*(?:make|turn|set|change|switch) (?:it|the (?:game|map|sky|time)) (?:to |into )?(?:night|night ?time|dark)$/;
  function check() {
    var t = area.value.replace(/\s+/g, ' ').trim(), r, all, n = { built: 0, adapted: 0, skipped: 0, ask: 0 }, bits = [], key = ''; S.idea = area.value; save(); $('#back0').hidden = !before || before === area.value; act.hidden = true;
    if (!t) { list.replaceChildren(); list.key = ''; sum.textContent = 'Say what kind of game it is and what players do in it.'; return; }
    if (NIGHT.test(t.toLowerCase().replace(/[^a-z ]/g, ''))) { list.replaceChildren(); list.key = ''; sum.replaceChildren('That’s a change to a finished game. ', link('Watch it happen to Candy Climb', function () { close(true); jump('change', function () { if (!S.night) ask('night'); }); })); return; }
    r = C.check(t); beside(r.kind && E.seen[r.kind.id] ? E.seen[r.kind.id].world : 'candy'); all = r.parts.map(function (p) { var v = plain(p, r.kind && r.kind.id); v.text = p.text; key += p.text.toLowerCase() + v.mark + '|'; n[v.mark]++; return v; });
    if (list.key !== key) { var had = (list.key || '').split('|'); list.key = key; list.replaceChildren(); all.forEach(function (v) { list.append(el('li', { 'class': v.mark === 'ask' ? 'unsure' : v.mark, style: had.indexOf(v.text.toLowerCase() + v.mark) >= 0 ? 'animation:none' : null }, icon(v.mark), el('b', {}, el('span', { 'class': 'sr' }, NAME[v.mark]), v.text.charAt(0).toUpperCase() + v.text.slice(1)), el('p', {}, v.why, v.pic || (v.see && place && !phone()) ? link('See it', function (e) { peek(v, e.currentTarget); }) : null))); }); all.filter(function (v) { return v.pic && had.indexOf(v.text.toLowerCase() + v.mark) < 0; }).slice(0, 1).forEach(function (v) { if (!phone() && place) peek(v); }); }
    if (!r.kind || !all.length) { sum.textContent = all.length ? 'Add what kind of game it is, like an obby, a tycoon or a pet simulator.' : 'This demo can’t tell from that. Say what kind of game it is, like an obby, a tycoon or a pet simulator.'; return; }
    if (n.built) bits.push('build ' + (n.built < all.length ? n.built + ' of the ' + all.length + ' parts' : all.length < 2 ? 'this' : all.length < 3 ? 'both parts' : 'all ' + all.length + ' parts')); all.forEach(function (v) { if (v.mark === 'adapted') bits.push('make it ' + v.to + ' instead of ' + v.text.toLowerCase()); }); if (n.skipped) bits.push('leave out the trading');
    sum.textContent = bits.length ? 'Empire would ' + (bits.length > 1 ? bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1] : bits[0]) + '.' : 'This demo can’t judge that one.'; var maybe = all.filter(function (v) { return v.mark === 'ask' && /can’t tell/.test(v.why); }).map(function (v) { return '“' + v.text.toLowerCase() + '”'; }); if (bits.length && maybe.length) sum.textContent += ' This demo can’t tell about ' + (maybe.length > 1 ? maybe.slice(0, -1).join(', ') + ' or ' + maybe[maybe.length - 1] : maybe[0]) + '.'; act.hidden = !n.built;
  }
  // while the check is open, the other half of the screen shows the closest real game Empire already made
  var pc = { k: 0, cam: null, shot: null, now: '' }, ABOUT = { candy: 'This is Candy Climb, an obby Empire already made.', paw: 'This is Paw Rush, a pet game Empire already made.', redline: 'This is Redline Speedway, a racing game Empire already made.' };
  function beside(w) { if (!place || phone()) return; if (pc.want !== w) { pc.want = w; pc.shot = null; $('#where').replaceChildren(el('p', {}, ABOUT[w])); show(w); } $('#where').hidden = false; }
  // “See it” opens the real menu from that game next to your list, or right under the line on a phone
  function peek(v, from) {
    var note = 'This menu is from Empire’s own preview of ' + v.of + '. The numbers in it are samples.', im = v.pic ? el('img', { src: file('media/' + v.pic + '.webp'), alt: 'A menu from ' + v.of + '.', onerror: function () { this.remove(); } }) : null;
    if (phone() || !place) { var li = from.closest('li'), had = $('.shot', li); if (had) { had.remove(); from.textContent = 'See it'; return; } li.append(el('div', { 'class': 'shot' }, im, el('p', {}, note))); from.textContent = 'Hide it'; $('.shot', li).scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); return; }
    if (v.see) pc.shot = v.see; $('#where').replaceChildren(im || '', el('p', {}, v.pic ? note : ABOUT[pc.want]));
  }
  function sheetCam(dt) { var n = pc.shot && G[S.world].shots[pc.shot] ? pc.shot : S.world === 'candy' ? 'whole' : G[S.world].home, t = shotCam(G[S.world].shots[n], [S.world === 'candy' ? -.5 : -.44, 0]); if (!pc.cam || pc.w !== S.world || calm.matches) { pc.cam = copyCam(t); pc.w = S.world; } else pc.cam = mixCam(pc.cam, t, 1 - Math.exp(-dt * 2.8)); return pc.cam; }
  function sheet(t) {
    if (box.hidden) opener = pressed || document.activeElement; if (typeof t === 'string') S.idea = t; before = ''; if (!S.idea.trim()) S.idea = E.starters[0][1];
    area = el('textarea', { rows: '2', id: 'idea', spellcheck: 'true', maxlength: '600', 'aria-label': 'Your game. Change it and the list below changes too.' }); area.value = S.idea; list = el('ul', { 'class': 'parts' }); sum = el('p', { 'class': 'sum', 'aria-live': 'polite' });
    act = el('button', { type: 'button', 'class': 'go big', onclick: function () { close(true); jump('price'); } }, 'Get it built, $47 a month');
    var tries = el('p', { 'class': 'try' }, 'Try '); E.starters.forEach(function (s, i) { tries.append(link(s[0], function () { if (E.starters.every(function (q) { return q[1] !== area.value; })) before = area.value; area.value = s[1]; check(); }), i < E.starters.length - 1 ? ', ' : ''); }); tries.append(el('span', { id: 'back0', hidden: true }, '. ', link('Put mine back', function () { area.value = before; before = ''; check(); area.focus(); })));
    box.replaceChildren(el('button', { type: 'button', 'class': 'shut', 'aria-label': 'Close', onclick: function () { close(); } }, el('span', { 'aria-hidden': 'true' }, '×')), el('div', { 'class': 'roomy' }, el('h2', { id: 'panel-title', tabindex: '-1' }, 'Here’s what you’d get'), el('p', { 'class': 'under' }, 'This is a sample check on your own device. Nothing gets sent or built.'), area, tries, list), el('div', { 'class': 'foot' }, sum, act));
    area.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(check, 220); }); area.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); clearTimeout(timer); check(); } });
    box.hidden = false; root.classList.add('open'); pc.want = ''; pc.cam = null; $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = true; }); check(); $('#panel-title').focus({ preventScroll: true });
  }
  function close(quiet) { if (box.hidden) return; clearTimeout(timer); if (area) { S.idea = area.value; save(); $$('[data-ask] input').forEach(function (i) { i.value = S.idea; }); } box.hidden = true; box.replaceChildren(); $('#where').hidden = true; root.classList.remove('open'); if (S.world !== 'candy') show('candy'); $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = false; }); if (!quiet && opener && opener.isConnected) opener.focus({ preventScroll: true }); opener = null; }
  $$('[data-ask]').forEach(function (f) { var i = $('input', f); i.value = S.idea; i.addEventListener('input', function () { S.idea = i.value; save(); $$('[data-ask] input').forEach(function (o) { if (o !== i) o.value = i.value; }); }); f.addEventListener('submit', function (e) { e.preventDefault(); pressed = $('button', f); sheet(i.value); }); });
  $$('[data-check]').forEach(function (b) { b.addEventListener('click', function () { sheet(); }); });
  E.starters.forEach(function (s, i) { $('#tries').append(link(s[0], function () { sheet(s[1]); }), i < E.starters.length - 2 ? ', ' : i < E.starters.length - 1 ? ' or ' : '.'); });

  /* ---------- getting around ---------- */
  function jump(id, then) { // cut to a stop instead of flying past everything on the way
    var n = document.getElementById(id), i = secs.indexOf(n.closest('section')); if (n.tagName === 'DETAILS') { n.open = true; measure(); } function go() { window.scrollTo({ top: n === secs[i] ? STOPS[i].y : n.getBoundingClientRect().top + window.scrollY - 40, behavior: 'instant' }); scrolled(); pos = want; arrive(true); var h = n.tagName === 'DETAILS' ? $('summary', n) : $('h1,h2', n); if (h) { if (h.tagName !== 'SUMMARY') h.tabIndex = -1; h.focus({ preventScroll: true }); } if (then) setTimeout(then, calm.matches ? 0 : 500); } if (place && !calm.matches) blank(go); else go();
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); jump(a.getAttribute('href').slice(1)); });
  $('#menu').addEventListener('click', function () { opener = pressed; var go = el('div', { 'class': 'links' }); $$('#top nav a').forEach(function (a) { var b = el('a', { href: a.getAttribute('href') }, a.textContent); go.append(b); }); go.addEventListener('click', function () { close(true); }); box.replaceChildren(el('button', { type: 'button', 'class': 'shut', 'aria-label': 'Close', onclick: function () { close(); } }, el('span', { 'aria-hidden': 'true' }, '×')), el('div', { 'class': 'roomy' }, el('h2', { id: 'panel-title', tabindex: '-1' }, 'Empire'), go)); area = null; box.hidden = false; root.classList.add('open'); $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = true; }); $('#panel-title').focus({ preventScroll: true }); });
  $$('[data-buy]').forEach(function (b) { b.addEventListener('click', function () { jump('price'); }); });
  // drag the world to look around it
  var drag = { on: false }; $('#page').addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.button || e.target.closest('.say,.show,.ask-us')) return; drag = { on: true, x: e.clientX, y: e.clientY, id: e.pointerId }; root.classList.add('held'); });
  window.addEventListener('pointermove', function (e) { if (!drag.on || playing && e.pointerId !== drag.id) return; look.x -= (e.clientX - drag.x) * .005; look.y = clamp(look.y + (e.clientY - drag.y) * .004, -.5, .9); drag.x = e.clientX; drag.y = e.clientY; });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { window.addEventListener(n, function (e) { if (n === 'blur' || e.pointerId === drag.id) { drag.on = false; root.classList.remove('held'); } }); });

  /* ---------- playing it ---------- */
  var pad = $('#game'), keys = {}, stick = { id: null, x: 0, y: 0 }, hop = false, hopId = null, eye = null, line = $('#g-say'), lineTimer = 0, sound = null, MAP = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 'b', KeyS: 'b', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j' };
  function tone(f, len, vol, type, to) { if (!sound || !f) return; try { var t = sound.currentTime, o = sound.createOscillator(), a = sound.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a); a.connect(sound.destination); o.start(t); o.stop(t + len + .02); } catch (e) { } }
  function tell(t, ms) { line.textContent = t; clearTimeout(lineTimer); if (ms) lineTimer = setTimeout(function () { line.textContent = ''; }, ms); }
  function start() {
    if (!g) { if (!root.classList.contains('flat')) { start.soon = pressed; $$('[data-play]').forEach(function (b) { b.dataset.was = b.dataset.was || b.textContent; b.textContent = 'Opening it…'; }); } return; } function go() { if (S.world !== 'candy') show('candy', true); whole(); sign(false); light(null); playing = true; start.y = window.scrollY; start.f = pressed; root.classList.add('playing'); root.classList.remove('full'); $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = true; }); pad.hidden = false; g.reset(); g.bot = null; pl.whole(); eye = null; look.x = look.y = 0; keys = {}; pad.tabIndex = -1; pad.focus({ preventScroll: true }); if (window.matchMedia('(pointer:coarse)').matches) root.classList.add('touch'); tell(root.classList.contains('touch') ? 'Drag the circle to run and tap Jump. Get to the top.' : 'Run with the arrow keys or WASD and jump with the space bar. Get to the top.', 9000); $('#g-night').textContent = S.night ? 'Make it day' : 'Make it night'; try { sound = sound || new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); } catch (e) { sound = null; } }
    if (calm.matches) go(); else blank(go);
  }
  function stop(to) { if (!playing) return; if (to === 'price' && place && !calm.matches) { soar(); playing = false; pad.hidden = true; tell(''); g.running = false; look.x = look.y = 0; return; } function go() { playing = false; pad.hidden = true; root.classList.remove('playing'); $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = false; }); tell(''); g.running = false; look.x = look.y = 0; if (to) jump(to); else { window.scrollTo({ top: start.y, behavior: 'instant' }); arrive(true); if (start.f && start.f.isConnected) start.f.focus({ preventScroll: true }); } } if (to || calm.matches) go(); else blank(go); }
  function hands() { // the way you push, turned to match the way the camera looks
    var x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stick.x, y = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) + stick.y, a = place.cam.yaw, s = Math.sin(a), c = Math.cos(a), j = keys.j || hop; return [-s * y + c * x, -c * y - s * x, !!j];
  }
  function playCam(dt) { var p = g.dead && eye ? eye : g.p, k = 1 - Math.exp(-dt * 6), ky = 1 - Math.exp(-dt * 4); eye = eye || g.p.slice(); eye[0] += (p[0] - eye[0]) * k; eye[2] += (p[2] - eye[2]) * k; eye[1] += (p[1] - eye[1]) * ky; var ph = phone(), c = followCam(eye, { off: .86, dist: ph ? 34 : 30, pitch: .27, up: 4, fov: ph ? 1.12 : 1 }, [0, ph ? .08 : -.06]); if (playCam.yaw === undefined || !eye) playCam.yaw = c.yaw; playCam.yaw += turnTo(c.yaw - playCam.yaw) * (1 - Math.exp(-dt * 3.4)); c.yaw = playCam.yaw; return clear(c, dt, playCam); }
  function mmss(t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function score() { var a = 'Stage ' + Math.max(1, g.stage) + ' of 33', b = mmss(g.time), c = g.candy.toLocaleString('en-US') + ' Candy'; if (score.a !== a) $('#g-stage').textContent = score.a = a; if (score.b !== b) $('#g-time').textContent = score.b = b; if (score.c !== c) $('#g-candy').textContent = score.c = c; }
  var FACT = { 1: 'That green pad saved your place. Every stage has one.', 2: 'You just got paid. How much is one number in the file, so you can change it.', 4: 'Everything you’re standing on came from one sentence.', 6: 'The shop, saving and leaderboards are in this file too.', 10: 'Every 10th stage pays 5 times as much.', 16: 'You’re halfway. The best runs go on a leaderboard in the real game.', 25: 'You keep the file, and Empire takes no cut of what the game earns.' };
  function reached(n) { if (FACT[n]) tell(FACT[n], 6500); }
  function won(t) { var m = t <= 275 ? 'That’s a gold time.' : t <= 405 ? 'That’s a silver time. Gold is 4:35.' : t <= 585 ? 'That’s a bronze time. Silver is 6:45.' : 'Bronze is 9:45.'; tell('You made it to the top in ' + mmss(t) + '. ' + m); }
  $$('[data-play]').forEach(function (b) { b.addEventListener('click', start); }); $('#g-out').addEventListener('click', function () { stop(); }); $('#g-buy').addEventListener('click', function () { stop('price'); }); $('#g-night').addEventListener('click', function () { ask('night'); S.show = false; STOPS[4].goal = STOPS[4].until = 0; if (S.night) place.front = clamp((g.p[1] - 30 - place.lr[0]) / place.lr[1], 0, 1); pad.focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!box.hidden) close(); else if (playing) stop(); return; } if (!playing || e.metaKey || e.ctrlKey || e.altKey) return; var k = MAP[e.code]; if (!k || k === 'j' && e.target.closest && e.target.closest('button')) return; e.preventDefault(); keys[k] = true; });
  document.addEventListener('keyup', function (e) { var k = MAP[e.code]; if (k) keys[k] = false; }); window.addEventListener('blur', function () { keys = {}; stick.x = stick.y = 0; hop = false; });
  pad.addEventListener('pointerdown', function (e) { if (e.target.closest('button') && e.target.id !== 'jump') return; if (e.pointerType === 'touch') root.classList.add('touch'); if (e.target.id === 'jump') { hop = true; hopId = e.pointerId; e.preventDefault(); return; } if (e.pointerType === 'touch' && e.clientX < W * .55 && stick.id === null) { stick.id = e.pointerId; push(e); e.preventDefault(); } else { drag = { on: true, x: e.clientX, y: e.clientY, id: e.pointerId }; } });
  function push(e) { var r = $('#stick').getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / 44, y = -(e.clientY - r.top - r.height / 2) / 44, l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .18) x = y = 0; stick.x = x; stick.y = y; $('#stick i').style.transform = 'translate(' + x * 40 + 'px,' + -y * 40 + 'px)'; }
  pad.addEventListener('pointermove', function (e) { if (e.pointerId === stick.id) push(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { pad.addEventListener(n, function (e) { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('#stick i').style.transform = ''; } if (e.pointerId === hopId) { hop = false; hopId = null; } }); }); pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------- without 3D: Empire's own pictures of the same files ---------- */
  function flatFor(s) { var n = s.id === 'sentence' && G[S.world].still ? G[S.world].still : S.night || s.night ? 'candy-night' : 'candy-day', i = $('#still'); root.classList.toggle('night', n === 'candy-night'); if (i.dataset.now === n) return; i.dataset.now = n; i.src = file('media/' + n + '.webp'); }
  function lost() { place = null; g = null; root.classList.add('flat'); view.classList.remove('on'); if (playing || fly) { playing = false; fly = null; pad.hidden = true; root.classList.remove('playing'); $$('.skip,#page,#top,#bar').forEach(function (n) { n.inert = false; }); } flatFor(STOPS[at]); }

  /* ---------- start ---------- */
  function need(name) { return window.WORLDS && window.WORLDS[name] ? null : new Promise(function (ok, no) { var s = el('script', { src: 'js/world-' + name + '.js' }); s.onload = ok; s.onerror = function () { no(new Error('could not load ' + name)); }; document.head.append(s); }); }
  async function open(name) { await need(name); var t = atob(window.WORLDS[name]), n = t.length, u = new Uint8Array(n), i; for (i = 0; i < n; i++) u[i] = t.charCodeAt(i); if (u[0] !== 31) return u; return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  async function begin() {
    choose('candy'); plan(S.plan); marks(); fit(); if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    try {
      if (/[?&]flat/.test(location.search)) throw new Error('asked for pictures only'); var W0 = window.innerWidth, small = Math.min(W0, window.innerHeight) < 600, b = await open('candy'); place = new window.Place(view, b, { tints: window.TINT, ground: window.GROUND, shadow: small ? 2048 : 4096, sky: small ? 2048 : 4096, nearShadow: 2048, keep: /[?&]keep/.test(location.search) }); place.worlds.candy = place.worlds.first; delete place.worlds.first; place.now = 'candy'; place.want = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
      g = new window.Climb(place.head, b, 8 + new DataView(b.buffer, b.byteOffset).getUint32(4, true)); pl = new window.Player(); g.say = heard; finish = g.play.filter(function (p) { return p.k === 'finish'; })[0]; place.head.names.forEach(function (n, i) { var m = /Course\/Stage (\d+)\/(.*)/.exec(n), k = m && +m[1] - (/Checkpoint|Flag|lantern/.test(m[2]) ? 1 : 0); if (m) (units[k] = units[k] || []).push(i); });
      fit(); pos = want; arrive(true); setTimeout(function () { if (place) place.dusk(); }, 2600); view.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost(); }); requestAnimationFrame(frame);
      if (S.world !== 'candy') show(S.world, true); if (start.soon !== undefined) { $$('[data-play]').forEach(function (b) { b.textContent = b.dataset.was; }); pressed = start.soon; start(); }
    } catch (e) { if (window.console && !/pictures only|webgl/.test(e.message)) console.warn(e); lost(); arrive(true); }
    window.EmpireDemo = { S: S, STOPS: STOPS, get place() { return place; }, get g() { return g; }, get pos() { return pos; }, get at() { return at; }, get playing() { return playing; }, keys: function () { return keys; }, ask: ask, jump: jump, start: start, stop: stop, show: show }; root.dataset.ready = '1'; if (location.hash.length > 1 && document.getElementById(location.hash.slice(1))) jump(location.hash.slice(1));
  }
  window.addEventListener('scroll', scrolled, { passive: true }); window.addEventListener('resize', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); if (window.ResizeObserver) { var sizes = new ResizeObserver(rooms); $$('.say').forEach(function (n) { sizes.observe(n); }); } begin();
})();
