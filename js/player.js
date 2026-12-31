/* The little climber: about twenty blocks, moved like a Roblox character. It's ours, not part of the file. */
(function () {
  'use strict';
  function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  function qv(q, v) { var x = q[0], y = q[1], z = q[2], w = q[3], a = y * v[2] - z * v[1] + w * v[0], b = z * v[0] - x * v[2] + w * v[1], c = x * v[1] - y * v[0] + w * v[2]; return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)]; }
  function qa(x, y, z, t) { var s = Math.sin(t / 2); return [x * s, y * s, z * s, Math.cos(t / 2)]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function ease(a, b, k) { return a + (b - a) * k; }
  var COAT = [255, 84, 54], TRIM = [255, 202, 58], SKIN = [214, 156, 112], PANTS = [38, 48, 104], BOOT = [250, 246, 238], INK = [28, 24, 44], GLOVE = [255, 236, 200];

  function Player() { this.step = 0; this.squat = 0; this.pose = { l: 0, r: 0, L: 0, R: 0, lean: 0, lift: 0 }; this.tail = null; this.bits = null; this.idle = 0; this.cheer = 0; }
  var P = Player.prototype;
  P.land = function (v) { this.squat = Math.min(.34, v / 190); };
  P.burst = function (seed) { this.bits = { t: 0, v: [] }; for (var i = 0; i < 40; i++) this.bits.v.push([Math.sin(i * 12.9 + seed) * 11, 10 + (i * 7.3 % 1) * 16 + Math.cos(i * 3.1) * 5, Math.cos(i * 78.2 + seed) * 11, Math.sin(i * 5.7) * 9]); };
  P.whole = function () { this.bits = null; this.tail = null; };
  P.draw = function (g, dt, t) {
    var v = g.v, sp = Math.hypot(v[0], v[2]) / 16, o = this.pose, k = 1 - Math.exp(-dt * 16), want = {}, self = this, list = [];
    if (this.bits) { this.bits.t += dt; if (!this.old) return []; this.old.forEach(function (b, i) { var q = self.bits.v[i % 40], T = self.bits.t; list.push({ k: b.k, p: [b.p[0] + q[0] * T, b.p[1] + q[1] * T - 45 * T * T, b.p[2] + q[2] * T], q: qm(qa(.6, .5, .62, q[3] * T), b.q), s: b.s.map(function (z) { return z * Math.max(0, 1 - Math.max(0, T - .5) * 2.4); }), c: b.c, m: b.m }); }); return list; }
    this.idle = sp < .06 && g.on ? this.idle + dt : 0; this.step += dt * (6 + sp * 11.5) * (sp > .06 ? 1 : 0); this.squat *= Math.exp(-dt * 11); var s = Math.sin(this.step), wave = this.idle > 2.4 && this.idle % 9 < 4.6;
    if (g.climbing) { var c = Math.sin(t * 11); want = { l: -.55 + c * .55, r: -.55 - c * .55, L: -2.5 + c * .5, R: -2.5 - c * .5, lean: 0, lift: 0 }; }
    else if (!g.on && g.air > .06) want = v[1] > 4 ? { l: -.95, r: .45, L: -2.7, R: -2.5, lean: .10, lift: 0 } : { l: -.35, r: .5, L: -2.2 + Math.sin(t * 19) * .25, R: -2.2 - Math.sin(t * 19) * .25, lean: -.04, lift: 0 };
    else if (g.done) want = { l: 0, r: 0, L: -2.7 + Math.sin(t * 9) * .3, R: -2.7 - Math.sin(t * 9) * .3, lean: 0, lift: Math.abs(Math.sin(t * 6)) * 1.3 };
    else want = { l: s * 1.02 * sp, r: -s * 1.02 * sp, L: -s * .95 * sp + .04, R: wave ? -2.75 + Math.sin(this.idle * 8) * .38 : s * .95 * sp + .04, lean: .13 * sp, lift: Math.abs(Math.cos(this.step)) * .2 * sp + (sp < .06 ? Math.sin(t * 2.4) * .025 : 0) };
    Object.keys(want).forEach(function (n) { o[n] = ease(o[n], want[n], n === 'lift' ? 1 : k); });
    var root = [g.p[0], g.p[1] + o.lift, g.p[2]], face = qa(0, 1, 0, g.face), body = qm(face, qa(1, 0, 0, o.lean)), sy = 1 - this.squat, sx = 1 + this.squat * .45;
    function put(kind, at, size, color, turn, m) { var q = turn ? qm(body, turn) : body; list.push({ k: kind, p: add(root, qv(body, [at[0] * sx, at[1] * sy, at[2] * sx])), q: q, s: [size[0] * sx, size[1] * sy, size[2] * sx], c: color, m: m || 272 }); }
    function limb(px, py, a, len, w, d, color, tip, tipSize, tz) { var q = qa(1, 0, 0, a), h = qv(q, [0, -len / 2, 0]), e = qv(q, [0, -len - tipSize[1] / 2 + .08, tz || 0]); put('box', [px + h[0], py + h[1], h[2]], [w, len, d], color, q); put('box', [px + e[0], py + e[1], e[2]], tipSize, tip, q); }
    limb(.5, 2.02, o.l, 1.55, .94, .98, PANTS, BOOT, [1.0, .52, 1.2], .1); limb(-.5, 2.02, o.r, 1.55, .94, .98, PANTS, BOOT, [1.0, .52, 1.2], .1);
    put('box', [0, 2.96, 0], [2.02, 1.98, 1.08], COAT); put('box', [0, 2.96, .545], [.14, 1.9, .05], BOOT); put('box', [0, 2.2, 0], [2.08, .3, 1.14], TRIM);
    limb(1.44, 3.8, o.L, 1.5, .84, .9, COAT, GLOVE, [.8, .5, .86]); limb(-1.44, 3.8, o.R, 1.5, .84, .9, COAT, GLOVE, [.8, .5, .86]);
    var look = qa(0, 1, 0, this.idle > .4 ? Math.sin(t * .9) * .35 : 0), hd = function (at) { var r = qv(look, at); return [r[0], 4.62 + r[1], r[2]]; };
    put('box', hd([0, 0, 0]), [1.3, 1.26, 1.24], SKIN, look); var blink = t % 3.7 > 3.58 ? .15 : 1; put('box', hd([.27, .06, .63]), [.17, .3 * blink, .06], INK, look); put('box', hd([-.27, .06, .63]), [.17, .3 * blink, .06], INK, look); put('box', hd([0, -.3, .63]), [.42, .09, .05], INK, look);
    put('box', hd([0, .62, 0]), [1.42, .5, 1.36], COAT, look); put('box', hd([0, .42, 0]), [1.5, .28, 1.44], TRIM, look); put('ball', hd([0, 1.06, 0]), [.62, .62, .62], BOOT, look);
    // a scarf that trails behind
    put('box', [0, 3.98, 0], [1.62, .4, 1.4], TRIM); var knot = add(root, qv(body, [-.55, 3.95, -.72])), n, T = this.tail; if (!T || Math.hypot(T[0][0] - knot[0], T[0][1] - knot[1], T[0][2] - knot[2]) > 6) { T = this.tail = []; for (n = 0; n < 6; n++) T.push(add(knot, [0, -.45 * n, 0])); }
    T[0] = knot; var back = qv(face, [0, 0, -1]); for (n = 1; n < 6; n++) { var a = T[n - 1], b = T[n], f = Math.min(1, dt * 9); b[0] += back[0] * dt * (1.5 + 4 * sp) + Math.sin(t * 9 + n) * dt * 1.2 * (.3 + sp); b[2] += back[2] * dt * (1.5 + 4 * sp) + Math.cos(t * 8 + n) * dt * 1.2 * (.3 + sp); b[1] -= dt * 5.5; var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1; T[n] = [a[0] + d[0] / l * .46, a[1] + d[1] / l * .46, a[2] + d[2] / l * .46]; d = [T[n][0] - a[0], T[n][1] - a[1], T[n][2] - a[2]]; var yw = Math.atan2(d[0], d[2]), pt = -Math.asin(Math.max(-1, Math.min(1, d[1] / .46))); list.push({ k: 'box', p: [(a[0] + T[n][0]) / 2, (a[1] + T[n][1]) / 2, (a[2] + T[n][2]) / 2], q: qm(qa(0, 1, 0, yw), qa(1, 0, 0, pt)), s: [.62, .13, .52], c: n % 2 ? TRIM : COAT, m: 272 }); }
    this.old = list; return list;
  };
  window.Player = Player;
})();
