/* The rules of the game and a body that runs and jumps. The platforms, checkpoints, hazards and rewards are read from Empire's file,
   and the pieces that move, spin and fade follow the script inside that file, line for line. No drawing here, so it can be tested without a browser. */
(function (out) {
  'use strict';
  var GRAV = 196.2, WALK = 16, JUMP = Math.sqrt(2 * GRAV * 7.2), STEP = 2.1, TALL = 5, SOLID = 0x4000, CELL = 8;   // Roblox's own numbers: 16 studs a second, a 7.2 stud jump
  function mat(q) { var x = q[0], y = q[1], z = q[2], w = q[3]; return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function Climb(head, bytes, B) {
    var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), self = this, by = {}, Q = 50; this.all = []; this.grid = {}; this.loose = []; this.play = (head.play || []).slice(); this.water = head.water; this.floor = head.floor === null || head.floor === undefined ? -1e9 : head.floor; this.say = function () { };
    this.play.forEach(function (p) { by[p.g] = p; p.id2 = p; });
    Object.keys(head.prim).forEach(function (k) {
      var o = B + head.prim[k][0], n = head.prim[k][1], i, j; for (i = 0; i < n; i++) { var p = o + i * 28, m = dv.getUint16(p + 26, true); if (!(m & SOLID)) continue; var c = [], s = [], q = [], g = dv.getUint16(p + 24, true); for (j = 0; j < 3; j++) { c[j] = dv.getInt16(p + j * 2, true) / Q; s[j] = dv.getInt16(p + 6 + j * 2, true) / Q; } for (j = 0; j < 4; j++) q[j] = dv.getInt16(p + 12 + j * 2, true) / 32767; self.put(k, c, q, s, by[g] || null, g); }
    });
    (head.solid || []).forEach(function (h) { var own = self.play.filter(function (p) { return p.id === h[3]; })[0]; if (own && own.k === 'spawn') own = null; self.put('box', h[0], h[1], h[2], own || null, -1); });
    this.checks = []; this.play.forEach(function (p) { if (p.k === 'check') self.checks[p.Stage] = p; });
    if (head.ter) this.land(head, bytes, B);
    this.t = 0; this.pay = 5; this.last = 500; this.start = head.start || [[0, 40, 0], 0]; this.reset();
  }
  var P = Climb.prototype;
  // one solid piece: a middle, a turn, half sizes
  P.put = function (kind, c, q, s, own, g) {
    var m = mat(q), h = [s[0] / 2, s[1] / 2, s[2] / 2], e = { k: kind, c: c, m: m, h: h, own: own, g: g, c0: c.slice(), m0: m.slice(), kill: !!(own && own.Kill), off: false }, r = [0, 1, 2].map(function (i) { return Math.abs(m[i * 3]) * h[0] + Math.abs(m[i * 3 + 1]) * h[1] + Math.abs(m[i * 3 + 2]) * h[2]; }); e.r = r; e.top = c[1] + r[1]; this.all.push(e);
    if (own) { (own.parts = own.parts || []).push(e); if (own.k === 'move' || own.k === 'spin') { this.loose.push(e); return e; } }
    for (var x = Math.floor((c[0] - r[0] - 1.2) / CELL); x <= Math.floor((c[0] + r[0] + 1.2) / CELL); x++) for (var z = Math.floor((c[2] - r[2] - 1.2) / CELL); z <= Math.floor((c[2] + r[2] + 1.2) / CELL); z++) { var key = x + ',' + z; (this.grid[key] = this.grid[key] || []).push(e); }
    return e;
  };
  P.drop = function (e) { var g = this.grid; Object.keys(g).forEach(function (k) { var i = g[k].indexOf(e); if (i >= 0) g[k].splice(i, 1); }); var i = this.all.indexOf(e); if (i >= 0) this.all.splice(i, 1); };
  P.near = function (x, z) { return this.grid[Math.floor(x / CELL) + ',' + Math.floor(z / CELL)] || []; };
  // the ground of an island, two studs to a cell
  P.land = function (head, bytes, B) {
    var T = head.ter, tv = new Int16Array(bytes.slice(B + T.v, B + T.v + T.nv * 6).buffer), ti = new Uint32Array(bytes.slice(B + T.i, B + T.i + T.ni * 4).buffer), Q = 50, S = 2, lo = [1e9, 1e9], hi = [-1e9, -1e9], i, j; for (i = 0; i < T.nv; i++) for (j = 0; j < 2; j++) { var v = tv[i * 3 + j * 2] / Q; lo[j] = Math.min(lo[j], v); hi[j] = Math.max(hi[j], v); }
    var W = Math.ceil((hi[0] - lo[0]) / S) + 2, D = Math.ceil((hi[1] - lo[1]) / S) + 2, H = new Float32Array(W * D).fill(-1e4);
    for (i = 0; i < T.ni; i += 3) { var a = ti[i] * 3, b = ti[i + 1] * 3, c = ti[i + 2] * 3, ax = tv[a] / Q, ay = tv[a + 1] / Q, az = tv[a + 2] / Q, bx = tv[b] / Q, by = tv[b + 1] / Q, bz = tv[b + 2] / Q, cx = tv[c] / Q, cy = tv[c + 1] / Q, cz = tv[c + 2] / Q, d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) continue;
      var x0 = Math.floor((Math.min(ax, bx, cx) - lo[0]) / S), x1 = Math.ceil((Math.max(ax, bx, cx) - lo[0]) / S), z0 = Math.floor((Math.min(az, bz, cz) - lo[1]) / S), z1 = Math.ceil((Math.max(az, bz, cz) - lo[1]) / S); for (var z = z0; z <= z1; z++) for (var x = x0; x <= x1; x++) { var px = lo[0] + x * S, pz = lo[1] + z * S, u = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / d, w = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / d, q = 1 - u - w; if (u < -.02 || w < -.02 || q < -.02) continue; var y = u * ay + w * by + q * cy; if (y > H[z * W + x]) H[z * W + x] = y; } }
    this.ter = { H: H, W: W, D: D, lo: lo, S: S };
  };
  P.ground = function (x, z) { var T = this.ter; if (!T) return -1e4; var u = (x - T.lo[0]) / T.S, v = (z - T.lo[1]) / T.S, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= T.W - 1 || j >= T.D - 1) return -1e4; var a = T.H[j * T.W + i], b = T.H[j * T.W + i + 1], c = T.H[(j + 1) * T.W + i], d = T.H[(j + 1) * T.W + i + 1]; if (Math.min(a, b, c, d) < -9e3) return Math.max(a, b, c, d); u -= i; v -= j; return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v; };

  /* ---------- touching things ---------- */
  function down(e, x, y0, z) { // a line straight down onto a piece: the height it lands at, or nothing
    var m = e.m, dx = x - e.c[0], dy = y0 - e.c[1], dz = z - e.c[2], o = [m[0] * dx + m[3] * dy + m[6] * dz, m[1] * dx + m[4] * dy + m[7] * dz, m[2] * dx + m[5] * dy + m[8] * dz], d = [-m[3], -m[4], -m[5]], a = -1e9, b = 1e9, i, h = e.h, t, u;
    if (e.k === 'ball') { var r = h[0], bb = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], cc = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - r * r, q = bb * bb - cc; if (q < 0) return -1e9; t = -bb - Math.sqrt(q); return t < 0 ? -1e9 : y0 - t; }
    var ax = e.k === 'cyl' ? 0 : e.k === 'cyly' ? 1 : -1; for (i = 0; i < 3; i++) { if (ax >= 0 && i !== ax) continue; if (Math.abs(d[i]) < 1e-7) { if (Math.abs(o[i]) > h[i]) return -1e9; continue; } t = (-h[i] - o[i]) / d[i]; u = (h[i] - o[i]) / d[i]; if (t > u) { var s = t; t = u; u = s; } a = Math.max(a, t); b = Math.min(b, u); }
    if (ax >= 0) { var p = (ax + 1) % 3, r2 = (ax + 2) % 3, R = h[p], A = d[p] * d[p] + d[r2] * d[r2], Bq = o[p] * d[p] + o[r2] * d[r2], C = o[p] * o[p] + o[r2] * o[r2] - R * R; if (A < 1e-9) { if (C > 0) return -1e9; } else { var D = Bq * Bq - A * C; if (D < 0) return -1e9; D = Math.sqrt(D); a = Math.max(a, (-Bq - D) / A); b = Math.min(b, (-Bq + D) / A); } }
    if (a > b || a < 0) return -1e9; if (e.k === 'wedge') { u = e.c[1] - h[1] + (m[2] * dx + m[5] * 0 + m[8] * dz + h[2]) / (2 * h[2]) * 2 * h[1]; return Math.min(y0 - a, u); } return y0 - a;
  }
  function poke(e, x, y, z, r, res) { // how far a ball is inside a piece, and which way out
    var m = e.m, dx = x - e.c[0], dy = y - e.c[1], dz = z - e.c[2]; if (Math.abs(dx) > e.r[0] + r || Math.abs(dy) > e.r[1] + r || Math.abs(dz) > e.r[2] + r) return false;
    var o = [m[0] * dx + m[3] * dy + m[6] * dz, m[1] * dx + m[4] * dy + m[7] * dz, m[2] * dx + m[5] * dy + m[8] * dz], h = e.h, q = [0, 0, 0], ax = e.k === 'cyl' ? 0 : e.k === 'cyly' ? 1 : -1, i, l;
    if (e.k === 'ball') { l = Math.hypot(o[0], o[1], o[2]) || 1; for (i = 0; i < 3; i++) q[i] = o[i] / l * Math.min(l, h[0]); } else if (ax >= 0) { var p = (ax + 1) % 3, s = (ax + 2) % 3; l = Math.hypot(o[p], o[s]) || 1; q[ax] = clamp(o[ax], -h[ax], h[ax]); q[p] = o[p] / l * Math.min(l, h[p]); q[s] = o[s] / l * Math.min(l, h[p]); } else for (i = 0; i < 3; i++) q[i] = clamp(o[i], -h[i], h[i]);
    var n = [o[0] - q[0], o[1] - q[1], o[2] - q[2]]; l = Math.hypot(n[0], n[1], n[2]); if (l >= r) return false;
    if (l < 1e-6) { var best = 1e9, k = 0; for (i = 0; i < 3; i++) { var g = h[i] - Math.abs(o[i]); if (g < best) { best = g; k = i; } } n = [0, 0, 0]; n[k] = o[k] < 0 ? -1 : 1; l = -best; } else { n[0] /= l; n[1] /= l; n[2] /= l; }
    res.d = r - l; res.n = [m[0] * n[0] + m[1] * n[1] + m[2] * n[2], m[3] * n[0] + m[4] * n[1] + m[5] * n[2], m[6] * n[0] + m[7] * n[1] + m[8] * n[2]]; return true;
  }
  P.under = function (x, z, y0, wide) { // the highest thing under both feet
    var best = -1e9, hit = null, r = wide === undefined ? 1 : wide, self = this, i, k, L = this.near(x, z), pts = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, r * .7], [r * .7, -r * .7], [-r * .7, -r * .7]];
    function look(e) { if (e.off || e.c[1] - e.r[1] > y0 || Math.abs(x - e.c[0]) > e.r[0] + r || Math.abs(z - e.c[2]) > e.r[2] + r || e.top < best) return; for (k = 0; k < 9; k++) { var y = down(e, x + pts[k][0], y0, z + pts[k][1]); if (y > best) { best = y; hit = e; } } } for (i = 0; i < L.length; i++) look(L[i]); for (i = 0; i < this.loose.length; i++) look(this.loose[i]);
    var g = self.ground(x, z); if (g > best && g <= y0) { best = g; hit = null; } return { y: best, e: hit };
  };

  /* ---------- the pieces that move, exactly as the script in the file moves them ---------- */
  function mover(p, t) {
    var mv = [p.MoveX || 0, p.MoveY || 0, p.MoveZ || 0], l = Math.hypot(mv[0], mv[1], mv[2]), travel = 2 * l / Math.max(p.Speed === undefined ? 8 : p.Speed, .5), rest = Math.max(p.Wait === undefined ? .5 : p.Wait, 0), cycle = 2 * (travel + rest), u = (t + (p.Phase || 0) * cycle) % cycle, s = 1, k; if (u >= cycle / 2) { u -= cycle / 2; s = -1; }
    if (u < rest) k = -s; else { u -= rest; k = u >= travel ? s : s * (-1 + 2 * (1 - Math.cos(u / travel * Math.PI)) / 2); } return [mv[0] * k, mv[1] * k, mv[2] * k];
  }
  P.pieces = function (dt) {
    var t = this.t, self = this; this.play.forEach(function (p) {
      if (p.k === 'move') { p.was = p.at || mover(p, t); p.at = mover(p, t); (p.parts || []).forEach(function (e) { for (var i = 0; i < 3; i++) e.c[i] = e.c0[i] + p.at[i]; e.top = e.c[1] + e.r[1]; }); }
      else if (p.k === 'spin') spin(p, t);
      else if (p.k === 'fade' && p.f) { p.f += dt; var a = Math.max(p.FadeTime, .1), gone = p.f >= a; if (p.f >= a + Math.max(p.ResetTime || 3, .5)) { p.f = 0; gone = false; } p.fade = gone ? 0 : p.f ? 1 - .8 * Math.min(1, Math.ceil(p.f / a * 8) / 8) : 1; (p.parts || []).forEach(function (e) { e.off = gone; }); self.say('fade', p); }
    });
  };

  /* ---------- the body ---------- */
  P.reset = function () { this.stage = 0; this.best = 0; this.candy = 0; this.time = 0; this.running = false; this.done = false; this.falls = 0; this.pay0 = {}; this.dead = 0; this.v = [0, 0, 0]; this.on = false; this.air = 0; this.want = 0; this.ride = null; this.climbing = null; this.place(this.start[0], this.start[1]); };
  P.place = function (p, yaw) { this.p = p.slice(); this.v = [0, 0, 0]; this.face = yaw; this.on = false; this.ride = null; this.air = 0; this.safe = .25; };
  P.back = function () { var c = this.checks[this.stage]; this.dead = 0; if (this.home && !this.stage) this.place(this.home[0], this.home[1]); else if (c) this.place([c.p[0], c.top + .5, c.p[2]], c.yaw + Math.PI); else this.place([this.start[0][0], this.start[0][1] + .5, this.start[0][2]], this.start[1]); this.say('back'); };
  P.die = function (why) { if (this.dead || this.safe > 0) return; this.dead = .0001; this.falls++; this.say('die', why); };
  P.step = function (dt, x, z, jump) {
    var p = this.p, v = this.v, i, k, e, res = {}, self = this; this.t += dt; this.pieces(dt); if (this.safe > 0) this.safe -= dt; if (this.running && !this.done) this.time += dt; if (this.dead) { this.dead += dt; if (this.dead > .9) this.back(); return; }
    var l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; l = 1; } if (this.ride && this.ride.own && this.ride.own.k === 'move') { var o = this.ride.own; p[0] += o.at[0] - o.was[0]; p[1] += o.at[1] - o.was[1]; p[2] += o.at[2] - o.was[2]; }
    var quick = this.on ? 14 : 9, a = 1 - Math.exp(-dt * quick); v[0] += (x * WALK - v[0]) * a; v[2] += (z * WALK - v[2]) * a; if (l > .05) { var to = Math.atan2(x, z), d = to - this.face; d -= Math.round(d / 6.2831853) * 6.2831853; this.face += d * (1 - Math.exp(-dt * 14)); }
    // a ladder: push into it and you go up
    this.climbing = null; if (l > .2) for (i = 0; i < this.play.length; i++) { k = this.play[i]; if (k.k !== 'truss' || !k.parts) continue; if (k.base === undefined) k.base = Math.min.apply(null, k.parts.map(function (q) { return q.c[1] - q.r[1]; })); var tx = k.p[0] - p[0], tz = k.p[2] - p[2], tl = Math.hypot(tx, tz); if (tl < 2.75 && p[1] > k.base - 3 && p[1] < k.top - .05 && (tx * x + tz * z) / (tl || 1) / l > .25) { this.climbing = k; break; } }
    this.want = jump ? .13 : Math.max(0, this.want - dt); this.air = this.on ? 0 : this.air + dt;
    if (this.want > 0 && (this.on || this.climbing || this.air < .1 && v[1] <= 0)) { v[1] = JUMP; this.on = false; this.want = 0; this.air = 1; this.ride = null; this.say('jump'); } else if (this.climbing && v[1] < 12) { v[1] = 12; this.on = false; this.ride = null; } else v[1] -= GRAV * dt;
    var top0 = p[1]; p[0] += v[0] * dt; p[2] += v[2] * dt;
    // walls: two balls, one at the knees and one at the head
    for (var pass = 0; pass < 2; pass++) for (var b = 0; b < 2; b++) { var by = p[1] + (b ? 4 : 3.1), L = this.near(p[0], p[2]); var bump = function (e) { if (e.off || e.kill || e.k === 'wedge' || !poke(e, p[0], by, p[2], 1, res)) return; var n = res.n, f = Math.hypot(n[0], n[2]); if (n[1] < -.6) { if (v[1] > 0) v[1] = 0; if (b) p[1] -= Math.min(res.d, .3); return; } if (f < .25) return; p[0] += n[0] / f * res.d; p[2] += n[2] / f * res.d; var w = (v[0] * n[0] + v[2] * n[2]) / f; if (w < 0) { v[0] -= n[0] / f * w; v[2] -= n[2] / f * w; } }; for (i = 0; i < L.length; i++) bump(L[i]); for (i = 0; i < this.loose.length; i++) bump(this.loose[i]); }
    // feet: a line down, the way a Roblox character stands
    var was = this.on, y1 = p[1] + v[1] * dt, f; if (v[1] <= 0) { f = this.under(p[0], p[2], p[1] + STEP); if (f.y > -1e8 && f.y >= y1 - (was ? .7 : .02)) { if (!was && v[1] < -8) this.say('land', { v: -v[1], e: f.e }); p[1] = was && f.y > top0 ? Math.min(f.y, top0 + Math.max(dt * 26, (f.y - top0) * .35)) : f.y; v[1] = 0; this.on = true; this.ride = f.e; } else { p[1] = y1; this.on = false; this.ride = null; } } else { p[1] = y1; this.on = false; this.ride = null; }
    if (this.ride && this.ride.own) this.touch(this.ride.own);
    // anything red
    var K = this.near(p[0], p[2]); var burn = function (e) { if (!e.kill || e.off) return; for (var q = 0; q < 4; q++) if (poke(e, p[0], p[1] + .55 + q * 1.2, p[2], .78, res)) { self.die('red'); return; } }; for (i = 0; i < K.length; i++) burn(K[i]); for (i = 0; i < this.loose.length; i++) burn(this.loose[i]);
    var c = this.checks[this.stage], low = this.low !== undefined ? this.low : Math.max(this.floor, c && c.FallY ? c.FallY + 12 : -1e9); if (p[1] < low || this.water !== null && this.water !== undefined && p[1] < this.water - 2.5) this.die('fall');
  };
  P.touch = function (o) {
    if (o.k === 'check') { if (o.Stage > this.stage) { this.stage = o.Stage; var pay = 0; if (o.Stage > this.best) { this.best = o.Stage; pay = this.pay * (o.Stage % 10 ? 1 : 5); this.candy += pay; } if (o.Stage === 1 && !this.running) { this.running = true; this.time = 0; } this.say('stage', { n: o.Stage, pay: pay, p: o }); } }
    else if (o.k === 'fade') { if (!o.f) o.f = 1e-4; }
    else if (o.k === 'finish') { if (!this.done && this.stage >= this.checks.length - 1) { this.done = true; this.candy += this.last; this.say('finish', { time: this.time, pay: this.last }); } }
  };

  /* ---------- the one that climbs by itself while nobody is playing. Same body, same rules, no cheating. ---------- */
  function rim(e) { // the flat top of a piece, as a middle, two directions and how far it goes each way
    var m = e.m, u = [0, 1, 2].map(function (i) { return Math.abs(m[3 + i]); }), k = u.indexOf(Math.max.apply(null, u)); if (u[k] < .97) return null; var a = (k + 1) % 3, b = (k + 2) % 3, A = [m[a], m[6 + a]], B = [m[b], m[6 + b]]; return { x: e.c[0], z: e.c[2], y: e.top, A: A, B: B, a: e.h[a], b: e.h[b], round: (e.k === 'cyl' && k === 0) || (e.k === 'cyly' && k === 1), e: e };
  }
  function inside(r, x, z, pad) { // the nearest spot on that top
    var dx = x - r.x, dz = z - r.z, u = dx * r.A[0] + dz * r.A[1], v = dx * r.B[0] + dz * r.B[1], a = Math.max(.05, r.a - pad), b = Math.max(.05, r.b - pad); if (r.round) { var l = Math.hypot(u, v); if (l > a) { u *= a / l; v *= a / l; } } else { u = clamp(u, -a, a); v = clamp(v, -b, b); } return [r.x + u * r.A[0] + v * r.B[0], r.z + u * r.A[1] + v * r.B[1]];
  }
  P.plan = function (from, to, cap) { // which platforms to use, from one checkpoint to the next
    var self = this, N = [], lo = Math.min(from.top, to.top) - 12, hi = Math.max(from.top, to.top) + 9; if (!this.tops) { this.tops = this.all.filter(function (e) { return !e.kill && Math.max(e.h[0], e.h[1], e.h[2]) < 45; }).map(rim).filter(function (r) { return r && Math.min(r.a, r.b) >= .55; }); var T = this.tops; this.tops = T.filter(function (r) { return !T.some(function (q) { return q !== r && q.y > r.y + .01 && q.y < r.y + 1.8 && Math.hypot(q.x - r.x, q.z - r.z) < .7 && q.a >= r.a * .8 && q.b >= r.b * .8; }); }); this.play.forEach(function (p) { if (p.k === 'truss' && p.parts) { var y = Math.max.apply(null, p.parts.map(function (e) { return e.top; })), b = Math.min.apply(null, p.parts.map(function (e) { return e.c[1] - e.r[1]; })); self.tops.push({ x: p.p[0], z: p.p[2], y: y, base: b, A: [1, 0], B: [0, 1], a: .2, b: .2, ladder: p, e: p.parts[0] }); } }); }
    N = this.tops.filter(function (r) { return r.y > lo && r.y < hi; }); var S = N.filter(function (r) { return r.e.own === from; })[0], E = N.filter(function (r) { return r.e.own === to; })[0]; if (!S || !E) return null;
    var D = new Map(), F = new Map(), open = [S]; D.set(S, 0); function reach(a, b) { var q = inside(b, a.x, a.z, .1), w = inside(a, q[0], q[1], .1), g = Math.hypot(q[0] - w[0], q[1] - w[1]), y = a.ladder ? 0 : b.ladder ? Math.max(0, b.base - a.y) : b.y - a.y, sl = 0; [a, b].forEach(function (r) { if (r.e.own && r.e.own.k === 'move') sl += Math.hypot(r.e.own.MoveX, r.e.own.MoveZ) * .9; }); if (y > 6.3) return -1; if (b.ladder && a.y > b.base + 4) return -1; if (a.ladder && (b.y > a.y + 3 || b.y < a.y - 6)) return -1; var t = (JUMP + Math.sqrt(Math.max(0, JUMP * JUMP - 2 * GRAV * y))) / GRAV; var k = (g - sl - 1.9) / (WALK * t); return k <= .98 ? g + 1 + (g > .7 || y > 1.9 ? 3 : 0) + Math.max(0, -y) * .4 + (k > .7 ? (k - .7) * 120 : 0) : -1; }
    while (open.length) { open.sort(function (a, b) { return D.get(a) - D.get(b); }); var n = open.shift(); if (n === E) break; for (var i = 0; i < N.length; i++) { var m = N[i], mid; if (m === n || Math.abs(m.x - n.x) > 45 || Math.abs(m.z - n.z) > 45) continue; var c = reach(n, m); if (c < 0) continue; mid = Math.hypot(m.x - n.x, m.z - n.z) * .25; c += mid; if (!D.has(m) || D.get(n) + c < D.get(m)) { if (!D.has(m)) open.push(m); D.set(m, D.get(n) + c); F.set(m, n); } } }
    if (!F.has(E)) return null; var path = [E]; while (path[0] !== S) path.unshift(F.get(path[0]));
    // step on the flat pieces in between as well, so a red strip can be hopped one tile at a time
    for (var s = 0; s < path.length - 1 && path.length < 90; s++) { var u = path[s], w = path[s + 1], ux = w.x - u.x, uz = w.z - u.z, len = Math.hypot(ux, uz); if (u.ladder || w.ladder || Math.abs(u.y - w.y) > .3 || len < 3) continue; var c1 = N.filter(function (r) { if (r === u || r === w || r.ladder || Math.abs(r.y - u.y) > .3 || path.indexOf(r) >= 0) return false; var k = ((r.x - u.x) * ux + (r.z - u.z) * uz) / len / len; return k > .12 && k < .88 && Math.abs((r.x - u.x) * uz - (r.z - u.z) * ux) / len < 1; }).sort(function (q, r) { return Math.hypot(q.x - u.x, q.z - u.z) - Math.hypot(r.x - u.x, r.z - u.z); })[0]; if (c1) path.splice(s + 1, 0, c1); }
    return path;
  };
  P.blocked = function (p, to, y) { var l = Math.hypot(to[0] - p[0], to[1] - p[2]), n = Math.ceil(l / .8), i, j, r = {}, L, x, z; for (i = 1; i < n; i++) { x = p[0] + (to[0] - p[0]) * i / n; z = p[2] + (to[1] - p[2]) * i / n; L = this.near(x, z); for (j = 0; j < L.length; j++) if (!L[j].kill && !L[j].off && L[j].top > y + 5 && poke(L[j], x, y + 3.1, z, .85, r)) return L[j]; } return null; };
  P.later = function (t) { // put the moving pieces where they will be at that time
    var self = this; this.play.forEach(function (p) { if (!p.parts) return; if (p.k === 'move') { var o = mover(p, t); p.parts.forEach(function (e) { for (var i = 0; i < 3; i++) e.c[i] = e.c0[i] + o[i]; e.top = e.c[1] + e.r[1]; }); } else if (p.k === 'spin') spin(p, t); });
  };
  function spin(p, t) { p.turn = (t * p.SpinSpeed * 2 * Math.PI) % (2 * Math.PI); var c = Math.cos(p.turn), s = Math.sin(p.turn); (p.parts || []).forEach(function (e) { var m = e.m0, i; for (i = 0; i < 3; i++) { e.m[i] = c * m[i] + s * m[6 + i]; e.m[3 + i] = m[3 + i]; e.m[6 + i] = -s * m[i] + c * m[6 + i]; } for (i = 0; i < 3; i++) e.r[i] = Math.abs(e.m[i * 3]) * e.h[0] + Math.abs(e.m[i * 3 + 1]) * e.h[1] + Math.abs(e.m[i * 3 + 2]) * e.h[2]; }); }
  function steer(route, x, z, speed) { // head for the first spot on the list, slow down at the last one
    while (route.length > 1 && Math.hypot(route[0][0] - x, route[0][1] - z) < 1.1) route.shift(); var dx = route[0][0] - x, dz = route[0][1] - z, l = Math.hypot(dx, dz); if (l < .05) return [0, 0]; var s = route.length > 1 ? speed : Math.min(speed, l / 1.9); return [dx / l * s, dz / l * s];
  }
  P.tryJump = function (route, speed) { // play the jump out ahead of time with the real rules: does it land somewhere safe?
    var p = this.p, x = p[0], y = p[1], z = p[2], vx = this.v[0], vz = this.v[2], vy = JUMP, dt = 1 / 60, i, j, q, res = {}, a = 1 - Math.exp(-dt * 9), way = route.map(function (r) { return r.slice(); }), out = null, self = this;
    for (i = 1; i < 60 && !out; i++) {
      this.later(this.t + i * dt); var d = steer(way, x, z, speed); vx += (d[0] * WALK - vx) * a; vz += (d[1] * WALK - vz) * a; vy -= GRAV * dt; x += vx * dt; z += vz * dt; var L = this.near(x, z).concat(this.loose);
      for (j = 0; j < L.length; j++) { var e = L[j]; if (e.off) continue; if (e.kill) { for (q = 0; q < 4; q++) if (poke(e, x, y + .55 + q * 1.2, z, .95, res)) { out = { bad: 1 }; break; } if (out) break; } else for (q = 0; q < 2; q++) if (poke(e, x, y + (q ? 4 : 3.1), z, 1, res)) { var f = Math.hypot(res.n[0], res.n[2]); if (res.n[1] < -.6) { vy = Math.min(vy, 0); continue; } if (f > .25) { x += res.n[0] / f * res.d; z += res.n[2] / f * res.d; } } } if (out) break;
      var y1 = y + vy * dt; if (vy <= 0) { var g = this.under(x, z, y + STEP); if (g.y > -1e8 && g.y >= y1 - .02) { var mid = this.under(x, z, y + STEP, .35); out = { e: g.e, x: x, y: g.y, z: z, firm: mid.y > g.y - .3, bad: g.e && g.e.kill ? 1 : 0, t: i * dt }; break; } } y = y1; if (y < p[1] - 16) out = { bad: 1 };
    } this.later(this.t); return out && !out.bad ? out : null;
  };
  P.pilot = function (dt) { // returns [x, z, jump]
    var p = this.p, b = this.bot = this.bot || { i: 0, at: -1, path: null, stuck: 0, n: 0 }, self = this, next = this.checks[this.stage + 1], here = this.checks[this.stage], i, d; b.n = (b.n || 0) + 1; if (this.dead) { b.path = null; b.at = -1; b.fly = null; return [0, 0, false]; }
    if (!here) { var c1 = this.checks[1]; if (!c1) return [0, 0, false]; var d1 = [c1.p[0] - p[0], c1.p[2] - p[2]], l1 = Math.hypot(d1[0], d1[1]) || 1; return [d1[0] / l1, d1[1] / l1, false]; }
    if (!next) next = this.play.filter(function (q) { return q.k === 'finish'; })[0]; if (!next || this.done) return [0, 0, false];
    if (b.at !== this.stage || !b.path) { b.path = this.plan(here, next); b.at = this.stage; b.i = 0; b.stuck = 0; b.fly = null; if (!b.path) { b.lost = this.stage; return [0, 0, false]; } }
    if (b.fly) { if (!this.on || b.fly.t < .1) { b.fly.t += dt; d = steer(b.fly.route, p[0], p[2], b.fly.speed); return [d[0], d[1], false]; } b.fly = null; }
    function now(q) { return q.ladder ? q : Object.assign({}, q, { x: q.e.c[0], z: q.e.c[2], y: q.e.top }); }
    if (this.on) for (i = b.path.length - 1; i > b.i; i--) { var q = now(b.path[i]), s = inside(q, p[0], p[2], 0); if (b.path[i].e === this.ride || q.ladder && p[1] > q.y - .3 && Math.hypot(q.x - p[0], q.z - p[2]) < 1.9 || this.ride && this.ride.own && b.path[i].e.own === this.ride.own || Math.abs(q.y - p[1]) < .3 && Math.hypot(s[0] - p[0], s[1] - p[2]) < .4) { b.i = i; b.stuck = 0; break; } }
    b.stuck += dt; if (b.stuck > 8) { b.path = null; b.stuck = 0; this.die('stuck'); return [0, 0, false]; }
    var A = now(b.path[b.i]), n = b.path[Math.min(b.path.length - 1, b.i + 1)], T = now(n), land = inside(T, p[0], p[2], Math.min(1.6, Math.min(T.a, T.b) * .8)), rim0 = inside(T, p[0], p[2], 0), up = T.y - p[1], dx, dz, l;
    function toward(x, z, k) { dx = x - p[0]; dz = z - p[2]; l = Math.hypot(dx, dz); return l < .08 ? [0, 0, false] : [dx / l * Math.min(1, l * (k || 1.4)), dz / l * Math.min(1, l * (k || 1.4)), false]; }
    if (n.ladder) { var o = toward(n.x, n.z, 9), f0 = this.under(p[0] + o[0] * .5, p[2] + o[1] * .5, p[1] + STEP, .95); o[2] = this.on && l > 2.8 && (f0.y < p[1] - 1.5 || n.base > p[1] + 3); return o; }
    if (A.ladder && p[1] < T.y - .1) { if (p[1] < A.y - .3) return toward(A.x, A.z, 9); o = toward(land[0], land[1], 9); o[2] = true; return o; }
    if (!this.on) return toward(land[0], land[1], .6);
    if (Math.min(T.a, T.b) > 8 && this.blocked(p, land, Math.max(p[1], T.y))) land = inside(T, p[0], p[2], 8); // something stands right at the edge of a big floor, so aim past it
    var wall = this.blocked(p, land, Math.max(p[1], T.y)), ways = [[land]], first = land; if (wall) { var post = Math.max(wall.h[0], wall.h[2]) < 1.5 * Math.min(wall.h[0], wall.h[2]), gx = land[0] - p[0], gz = land[1] - p[2], w = post ? (Math.abs(wall.m[0] * gx + wall.m[6] * gz) < Math.abs(wall.m[2] * gx + wall.m[8] * gz) ? 0 : 2) : wall.h[0] > wall.h[2] ? 0 : 2, hw = wall.h[w] + 1.35; ways = [1, -1].map(function (q) { return [wall.c[0] + wall.m[w] * hw * q, wall.c[2] + wall.m[6 + w] * hw * q]; }).sort(function (q, r) { return Math.hypot(q[0] - p[0], q[1] - p[2]) + Math.hypot(q[0] - land[0], q[1] - land[1]) - Math.hypot(r[0] - p[0], r[1] - p[2]) - Math.hypot(r[0] - land[0], r[1] - land[1]); }).map(function (q) { return [q, land]; }); first = ways[0][0]; }
    if (!A.ladder && !A.round && Math.min(A.a, A.b) < 1.3 && Math.max(A.a, A.b) > 3) { var edge = inside(A, land[0], land[1], .4); if (Math.hypot(edge[0] - p[0], edge[1] - p[2]) > .9 && Math.hypot(edge[0] - land[0], edge[1] - land[1]) < Math.hypot(p[0] - land[0], p[2] - land[1]) - .6) first = edge; } // on a thin beam, walk to its end before heading for the next piece
    var fl = Math.hypot(first[0] - p[0], first[1] - p[2]) || 1, ux = (first[0] - p[0]) / fl, uz = (first[1] - p[2]) / fl, res = {}, need = false, ahead = this.under(p[0] + ux * .5, p[2] + uz * .5, p[1] + STEP, .95);
    if (ahead.y < p[1] - 1.5 || ahead.e && ahead.e.kill || up > 1.9 && Math.hypot(rim0[0] - p[0], rim0[1] - p[2]) < 6.5) need = true;
    for (i = 0; i < 3 && !need; i++) { this.later(this.t + i * .07); var hx = p[0] + ux * (.3 + i * .9), hz = p[2] + uz * (.3 + i * .9); this.near(hx, hz).concat(this.loose).forEach(function (e) { if (e.kill && !e.off && (poke(e, hx, p[1] + .8, hz, 1.05, res) || poke(e, hx, p[1] + 2.4, hz, 1.05, res))) need = true; }); this.later(this.t); }
    if (need && b.n % 3 === 0) { // try a few jumps in the head first, then take the best one
      var best = null, far = b.path[Math.min(b.path.length - 1, b.i + 2)], F = now(far), more = inside(F, p[0], p[2], Math.min(1.4, Math.min(F.a, F.b) * .8)), rows = ways.map(function (w) { return w; }); if (!wall) { rows.push([[T.x, T.z]]); rows.push([more]); rows.push([[p[0] + ux * 3.2, p[2] + uz * 3.2]], [[p[0] + ux * 4.6, p[2] + uz * 4.6]], [[p[0] + ux * 6.6, p[2] + uz * 6.6]]); }
      rows.forEach(function (route, k) { [1, .8, .6].forEach(function (sp) { if (best && best.score > 9) return; var r = self.tryJump(route, sp); if (!r) return; var at = -1; for (var j = b.path.length - 1; j >= b.i; j--) if (b.path[j].e === r.e || r.e && r.e.own && b.path[j].e.own === r.e.own || Math.abs(now(b.path[j]).y - r.y) < .3 && Math.hypot(inside(now(b.path[j]), r.x, r.z, 0)[0] - r.x, inside(now(b.path[j]), r.x, r.z, 0)[1] - r.z) < .5) { at = j; break; } if (at < b.i) return; var gone = Math.hypot(r.x - p[0], r.z - p[2]), sc = (at > b.i ? 10 : gone > 2.2 ? 4 : 0) + (r.firm ? 2 : 0) - k * .3; if (sc > (best ? best.score : 3.5)) best = { score: sc, route: route.map(function (q) { return q.slice(); }), speed: sp }; }); });
      if (best) { b.fly = { route: best.route, speed: best.speed, t: 0 }; d = steer(b.fly.route, p[0], p[2], best.speed); return [d[0], d[1], true]; }
    }
    if (need) { var e2 = inside(A, first[0], first[1], ahead.e && ahead.e.kill ? .5 : -.65), sx = 0; if (!(ahead.y < p[1] - 1.5 || up > 1.9 || wall) || ahead.e && ahead.e.kill) return [0, 0, false]; return toward(e2[0], e2[1], .9); }
    return toward(first[0], first[1], 3);
  };
  out.Climb = Climb; out.ClimbKit = { down: down, poke: poke, mover: mover, WALK: WALK, JUMP: JUMP, GRAV: GRAV };
})(typeof window === 'undefined' ? module.exports : window);
