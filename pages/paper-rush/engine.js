"use strict";
/* Paper Rush cinema engine.
   A scene is a pure function of time: actors hold keyframed tracks and timed events,
   the renderer projects 3D primitives onto a 2D canvas with glow, fog, bloom and grain.
   Authoring API is documented in SCENES.md. */
(function () {
const RUSH = window.RUSH = window.RUSH || {};
RUSH.scenes = {};
RUSH.builders = {};

const PAL = RUSH.PAL = {
  text: "#fff8fa", muted: "#a59ba9", dim: "#5b5466", glass: "#cfd6ff",
  pink: "#ff5a82", mint: "#58f2cd", violet: "#af98ff", gold: "#ffd282", blue: "#6fb7ff", red: "#ff4d5e"
};
const col = (c) => PAL[c] || c || PAL.text;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const EASE = {
  io: (k) => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  out: (k) => 1 - Math.pow(1 - k, 3),
  in: (k) => k * k * k,
  lin: (k) => k,
  back: (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2)
};
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const gauss = (n) => (hash(n) + hash(n + 9.1) + hash(n + 17.7) + hash(n + 31.3) - 2) * .9;
const rgb = (hex) => {
  hex = col(hex);
  if (hex.length === 4) hex = "#" + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
};
const rgba = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${clamp(a)})`; };
const mixColor = (a, b, k) => {
  const x = rgb(a), y = rgb(b);
  return "#" + [0, 1, 2].map((i) => Math.round(lerp(x[i], y[i], k)).toString(16).padStart(2, "0")).join("");
};
function mix(a, b, k) {
  if (typeof b === "number") return lerp(a, b, k);
  if (Array.isArray(b)) return b.map((v, i) => lerp(a[i] ?? v, v, k));
  if (typeof b === "string" && typeof a === "string" && (b[0] === "#" || PAL[b]) && (a[0] === "#" || PAL[a])) return mixColor(a, b, k);
  return k > 0 ? b : a;
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bez = (a, c, b, k) => mix3(mix3(a, c, k), mix3(c, b, k), k);
RUSH.util = { clamp, lerp, EASE, hash, gauss, rgba, mixColor, add, sub, mul, dot, cross, norm, mix3, bez, col };

/* ---------- time ---------- */
class Track {
  constructor(v) { this.v0 = v; this.k = []; }
  to(v, at, dur = .8, e = "io") { this.k.push({ v, at, dur, e }); this.k.sort((a, b) => a.at - b.at); return this; }
  at(t) {
    let v = this.v0;
    for (const k of this.k) {
      if (t <= k.at) break;
      v = mix(v, k.v, k.dur > 0 ? EASE[k.e](clamp((t - k.at) / k.dur)) : 1);
    }
    return v;
  }
}

class Actor {
  constructor(scene, o = {}) {
    this.s = scene; this.o = o; this.tr = {}; this.ev = [];
    this.born = scene.T(o);
    /* actors that exist before the first beat are on stage in the very first frame */
    if (this.born <= 0) this.track("show", 1); else this.track("show", 0).to(1, this.born, o.fade ?? .7);
    this.track("pos", o.pos || [0, 0, 0]);
    this.track("scale", o.scale ?? 1);
  }
  track(name, v) { return this.tr[name] || (this.tr[name] = new Track(v)); }
  set(name, v, o = {}) { this.tr[name].to(v, this.s.T(o), o.dur ?? .8, o.ease || "io"); return this; }
  val(name, t) { return this.tr[name].at(t); }
  event(type, o = {}, extra = {}) {
    const t0 = this.s.T(o), dur = o.dur ?? 1;
    const e = Object.assign({ type, t0, dur, end: o.hold != null ? t0 + dur + o.hold : Infinity }, extra);
    this.ev.push(e); return e;
  }
  /* progress of an event: k = 0..1 entering, a = fade envelope */
  k(e, t) { return clamp((t - e.t0) / e.dur); }
  a(e, t) { return t < e.t0 ? 0 : clamp(1 - (t - e.end) / .6); }
  events(type, t) { return this.ev.filter((e) => e.type === type && t >= e.t0 && t < e.end + .6); }
  /* end every running event (optionally of one type) */
  clear(o = {}) { const t = this.s.T(o); for (const e of this.ev) if (e.end > t && e.t0 < t && (!o.type || e.type === o.type)) e.end = t; return this; }
  hide(o = {}) { return this.set("show", 0, { dur: .6, ...o }); }
  reveal(o = {}) { return this.set("show", 1, { dur: .6, ...o }); }
  fadeTo(v, o = {}) { return this.set("show", v, o); }
  move(pos, o = {}) { return this.set("pos", pos, { dur: 1.2, ...o }); }
  resize(v, o = {}) { return this.set("scale", v, { dur: 1.2, ...o }); }
  /* local -> world */
  w(p, t) { const s = this.val("scale", t), q = this.val("pos", t); return [q[0] + p[0] * s, q[1] + p[1] * s, q[2] + p[2] * s]; }
  frame(g, t) {
    const a = this.val("show", t);
    if (a <= .003) return;
    this.A = a; this.S = this.val("scale", t);
    this.draw(g, t, a);
  }
}
RUSH.Actor = Actor;

class Scene {
  constructor(paper) {
    this.paper = paper; this.actors = []; this.beats = []; this.now = 0; this.tryText = ""; this.where = "";
    this.cam = { pos: new Track([0, 2.9, 11.7]), look: new Track([0, 2.1, 0]), fov: new Track(36) };
  }
  get end() { const b = this.beats[this.beats.length - 1]; return b ? b.t0 + b.dur : 0; }
  T(o) { return this.now + ((o && o.at) || 0); }
  /* kind: case | experiment | result | limit */
  beat(kind, say, dur = 5.5) { const b = { kind, say, t0: this.end, dur }; this.beats.push(b); this.now = b.t0; return this; }
  camera(o = {}) {
    const at = this.T(o), dur = o.dur ?? 3, e = o.ease || "io";
    if (o.pos) this.cam.pos.to(o.pos, at, dur, e);
    if (o.look) this.cam.look.to(o.look, at, dur, e);
    if (o.fov) this.cam.fov.to(o.fov, at, dur, e);
    return this;
  }
  /* frame a world rectangle: centre [x,y,z] and the width that must stay visible. yaw/pitch in degrees orbit around the centre */
  shot(center, width, o = {}) {
    const d = width / 1.02, yaw = (o.yaw || 0) * Math.PI / 180, pitch = (o.pitch ?? 4) * Math.PI / 180;
    const pos = [center[0] + Math.sin(yaw) * Math.cos(pitch) * d, center[1] + Math.sin(pitch) * d, center[2] + Math.cos(yaw) * Math.cos(pitch) * d];
    return this.camera({ pos, look: center, at: o.at, dur: o.dur ?? 2.5, ease: o.ease });
  }
  /* one experiment the reader could run this week, and a rough cost */
  try(text, cost = "") { this.tryText = text; this.tryCost = cost; return this; }
  /* where in the model the paper looks: input | embed | attention | mlp | residual | unembed | output | training | data | brain | explain */
  at(where) { this.where = where; return this; }
  add(a) { this.actors.push(a); return a; }
}
RUSH.Scene = Scene;
RUSH.actor = (name, cls) => { Scene.prototype[name] = function (o, o2) { return this.add(new cls(this, o || {}, o2)); }; };
RUSH.scene = (id, build) => { RUSH.builders[String(id)] = build; };
RUSH.build = (paper) => {
  const id = String(paper.id);
  if (RUSH.scenes[id]) return RUSH.scenes[id];
  const s = new Scene(paper);
  try {
    (RUSH.builders[id] || RUSH.fallback)(s, paper);
    if (!s.beats.length) throw new Error("no beats");
  } catch (err) {
    console.error("scene " + id, err);
    const f = new Scene(paper); f.error = String(err && err.stack || err); RUSH.fallback(f, paper); return RUSH.scenes[id] = f;
  }
  return RUSH.scenes[id] = s;
};

/* ---------- renderer ---------- */
const sprites = new Map();
function sprite(color) {
  let c = sprites.get(color);
  if (c) return c;
  c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32), [r, gg, b] = rgb(color);
  g.addColorStop(0, `rgba(255,255,255,1)`); g.addColorStop(.12, `rgba(${r},${gg},${b},.95)`);
  g.addColorStop(.35, `rgba(${r},${gg},${b},.32)`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); sprites.set(color, c); return c;
}
let grainTile;
function grain() {
  if (grainTile) return grainTile;
  grainTile = document.createElement("canvas"); grainTile.width = grainTile.height = 160;
  const x = grainTile.getContext("2d"), d = x.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { const v = 255 * hash(i * .37); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return grainTile;
}
const FONT = { display: '"Space Grotesk",system-ui,sans-serif', body: '"DM Sans",system-ui,sans-serif', mono: 'ui-monospace,"SF Mono",Menlo,Consolas,monospace' };

class G {
  constructor(ctx, W, H, cam, time, inset = 0) {
    this.ctx = ctx; this.W = W; this.H = H; this.items = []; this.time = time;
    const f = norm(sub(cam.look, cam.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    this.c = cam.pos; this.f = f; this.r = r; this.u = u;
    const tan = Math.tan(cam.fov * Math.PI / 360);
    /* scenes are composed for 16:10. Wider frames fit by height; narrower ones fit by width, with a little extra margin */
    /* inset: pixels at the bottom covered by the page's own controls; the scene is composed above them */
    this.focal = Math.min((H - inset) / 2 / tan, W / 2 / (tan * 1.6) * .93);
    this.cy = (H - inset) * .5;
    /* fog starts behind the subject, wherever the camera stands, so wide shots stay as bright as close ones */
    this.d0 = Math.hypot(...sub(cam.look, cam.pos));
  }
  /* world point -> {x, y, s (px per world unit), z} */
  P(p) {
    const d = sub(p, this.c), z = dot(d, this.f);
    if (z < .3) return null;
    const s = this.focal / z;
    return { x: this.W / 2 + dot(d, this.r) * s, y: this.cy - dot(d, this.u) * s, s, z };
  }
  fog(z) { return clamp(1.2 - (z - this.d0) / 11, .12, 1); }
  push(z, fn) { this.items.push({ z, fn }); }
  /* glowing point. r in world units */
  dot(p, r, color, a = 1, core = true) {
    const q = this.P(p); if (!q || a <= .004) return;
    const c = col(color);
    this.push(q.z, (x) => {
      const R = Math.max(1.2, r * q.s * 3.2);
      x.globalCompositeOperation = "lighter"; x.globalAlpha = clamp(a * this.fog(q.z));
      x.drawImage(sprite(c), q.x - R, q.y - R, R * 2, R * 2);
      if (!core) return;
      x.globalCompositeOperation = "source-over";
    });
  }
  /* solid lit sphere, for things that should read as objects */
  ball(p, r, color, a = 1) {
    const q = this.P(p); if (!q || a <= .004) return;
    const c = col(color);
    this.push(q.z, (x) => {
      const R = Math.max(1, r * q.s), g = x.createRadialGradient(q.x - R * .35, q.y - R * .4, R * .05, q.x, q.y, R);
      g.addColorStop(0, mixColor(c, "#ffffff", .75)); g.addColorStop(.45, c); g.addColorStop(1, mixColor(c, "#07060b", .72));
      x.globalAlpha = clamp(a * this.fog(q.z)); x.fillStyle = g; x.beginPath(); x.arc(q.x, q.y, R, 0, 7); x.fill();
    });
    this.dot(p, r * 1.5, c, a * .55);
  }
  /* w in world units */
  line(a, b, color, w = .03, alpha = 1, glow = true, dash) {
    const p = this.P(a), q = this.P(b); if (!p || !q || alpha <= .004) return;
    const c = col(color), z = (p.z + q.z) / 2;
    this.push(z, (x) => {
      const lw = Math.max(.7, w * (p.s + q.s) / 2), A = alpha * this.fog(z);
      x.lineCap = "round"; x.setLineDash(dash ? dash.map((d) => d * p.s) : []);
      x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y);
      if (glow) {
        x.globalCompositeOperation = "lighter"; x.strokeStyle = c;
        x.globalAlpha = clamp(A * .16); x.lineWidth = lw * 5; x.stroke();
        x.globalAlpha = clamp(A * .9); x.lineWidth = lw; x.stroke();
        x.globalCompositeOperation = "source-over";
      } else { x.globalAlpha = clamp(A); x.strokeStyle = c; x.lineWidth = lw; x.stroke(); }
      x.setLineDash([]);
    });
  }
  /* polyline through world points, drawn up to fraction k */
  path(pts, color, w = .03, alpha = 1, k = 1, glow = true) {
    const n = (pts.length - 1) * clamp(k);
    for (let i = 0; i < n; i++) {
      const b = i + 1 <= n ? pts[i + 1] : mix3(pts[i], pts[i + 1], n - i);
      this.line(pts[i], b, color, w, alpha, glow);
    }
  }
  curve(a, c, b, color, w = .03, alpha = 1, k = 1, n = 22) {
    const pts = []; for (let i = 0; i <= n; i++) pts.push(bez(a, c, b, i / n));
    this.path(pts, color, w, alpha, k);
  }
  arrow(a, b, color, w = .05, alpha = 1, k = 1) {
    if (k <= .01) return;
    const e = mix3(a, b, k), p = this.P(a), q = this.P(e); if (!p || !q) return;
    this.line(a, e, color, w, alpha);
    const c = col(color);
    this.push(q.z - .01, (x) => {
      const an = Math.atan2(q.y - p.y, q.x - p.x), L = Math.max(7, w * q.s * 4.5);
      x.globalAlpha = clamp(alpha * this.fog(q.z)); x.fillStyle = c; x.beginPath();
      x.moveTo(q.x + Math.cos(an) * L * .6, q.y + Math.sin(an) * L * .6);
      x.lineTo(q.x + Math.cos(an + 2.5) * L, q.y + Math.sin(an + 2.5) * L);
      x.lineTo(q.x + Math.cos(an - 2.5) * L, q.y + Math.sin(an - 2.5) * L); x.fill();
    });
  }
  poly(pts, fill, stroke, alpha = 1, lw = .012, lighter = false) {
    const q = pts.map((p) => this.P(p)); if (q.some((p) => !p) || alpha <= .004) return;
    const z = q.reduce((s, p) => s + p.z, 0) / q.length;
    this.push(z, (x) => {
      x.globalAlpha = clamp(alpha * this.fog(z)); x.beginPath();
      q.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.closePath();
      if (lighter) x.globalCompositeOperation = "lighter";
      if (fill) { x.fillStyle = fill; x.fill(); }
      if (stroke) { x.strokeStyle = stroke; x.lineWidth = Math.max(.6, lw * q[0].s); x.stroke(); }
      x.globalCompositeOperation = "source-over";
    });
  }
  /* box standing on its base centre, lit from top-left */
  box(base, w, h, d, color, alpha = 1) {
    if (h <= .001) return;
    const c = col(color), [x, y, z] = base, a = w / 2, b = d / 2;
    const v = (dx, dy, dz) => [x + dx, y + dy, z + dz];
    this.poly([v(-a, 0, b), v(a, 0, b), v(a, h, b), v(-a, h, b)], rgba(mixColor(c, "#07060b", .35), .92), rgba(c, .9), alpha);
    this.poly([v(a, 0, b), v(a, 0, -b), v(a, h, -b), v(a, h, b)], rgba(mixColor(c, "#07060b", .62), .92), null, alpha);
    this.poly([v(-a, h, b), v(a, h, b), v(a, h, -b), v(-a, h, -b)], rgba(mixColor(c, "#ffffff", .3), .95), null, alpha);
    this.dot(v(0, h, 0), Math.min(Math.max(w, .25), .7) * .9, c, alpha * .5);
  }
  /* size in world units. o: color, align, font, weight, alpha, bg (plate), dz (depth bias), min (px) */
  text(p, str, size = .3, o = {}) {
    const q = this.P(p); if (!q || str == null || str === "" || (o.alpha ?? 1) <= .01) return;
    const c = col(o.color);
    this.push(q.z - (o.dz ?? .05), (x) => {
      const px = Math.max(o.min ?? 9, size * q.s);
      x.font = `${o.weight || 600} ${px}px ${FONT[o.font || "display"]}`;
      x.textAlign = o.align || "center"; x.textBaseline = "middle";
      const A = clamp((o.alpha ?? 1) * Math.max(this.fog(q.z), .55));
      const lines = String(str).split("\n");
      lines.forEach((line, i) => {
        const yy = q.y + (i - (lines.length - 1) / 2) * px * 1.18;
        if (o.bg) {
          const m = x.measureText(line), pad = px * .42, w = m.width + pad * 2;
          const x0 = x.textAlign === "center" ? q.x - w / 2 : x.textAlign === "right" ? q.x - w + pad : q.x - pad;
          x.globalAlpha = A * .86; x.fillStyle = typeof o.bg === "string" ? o.bg : "rgba(10,9,16,.82)";
          x.beginPath(); x.roundRect(x0, yy - px * .78, w, px * 1.56, px * .4); x.fill();
          x.globalAlpha = A * .5; x.strokeStyle = c; x.lineWidth = 1; x.stroke();
        }
        x.globalAlpha = A; x.fillStyle = c;
        if (o.glow) { x.shadowColor = c; x.shadowBlur = px * .6; }
        x.fillText(line, q.x, yy); x.shadowBlur = 0;
      });
    });
  }
  flush() {
    const x = this.ctx;
    this.items.sort((a, b) => b.z - a.z);
    for (const it of this.items) { x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; it.fn(x); }
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  }
}

function backdrop(x, W, H, g, tint) {
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#050409"); bg.addColorStop(.55, "#0c0a14"); bg.addColorStop(1, "#06050a");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const hz = g.P(add(g.c, add(mul(norm([g.f[0], 0, g.f[2]]), 60), [0, -g.c[1], 0])));
  const hy = hz ? hz.y : H * .6;
  const haze = x.createRadialGradient(W / 2, hy, 0, W / 2, hy, W * .75);
  haze.addColorStop(0, rgba(tint, .2)); haze.addColorStop(.4, rgba(tint, .06)); haze.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = haze; x.fillRect(0, 0, W, H);
  /* floor grid receding into fog */
  for (let i = -14; i <= 14; i++) {
    const a = .11 * (1 - Math.abs(i) / 15);
    g.line([i * 1.5, 0, -24], [i * 1.5, 0, 9], "#8f86b8", .012, a, false);
    if (i > -10 && i < 7) g.line([-21, 0, i * 1.5 * 1.6], [21, 0, i * 1.5 * 1.6], "#8f86b8", .012, .08, false);
  }
  /* slow dust in the air */
  for (let i = 0; i < 70; i++) {
    const t = g.time * .03 + hash(i) * 10;
    g.dot([(hash(i + 1) - .5) * 18 + Math.sin(t + i) * .4, hash(i + 2) * 6 + (t % 1) * .5, (hash(i + 3) - .6) * 14], .02 + hash(i + 4) * .03, "#cfc4ff", .1 + hash(i + 5) * .22);
  }
}

class Player {
  constructor(canvas, o = {}) {
    this.cv = canvas; this.ctx = canvas.getContext("2d"); this.o = o;
    this.bloom = document.createElement("canvas"); this.bx = this.bloom.getContext("2d");
    this.t = 0; this.wall = 0; this.playing = false; this.scene = null; this.beatIndex = -1;
    this.tick = this.tick.bind(this);
    this.ro = new ResizeObserver(() => { this.size(); this.render(); }); this.ro.observe(canvas);
    document.fonts && document.fonts.ready.then(() => this.render());
  }
  size() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const W = Math.max(2, Math.round(r.width * d)), H = Math.max(2, Math.round(r.height * d));
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; this.bloom.width = W >> 2; this.bloom.height = H >> 2; }
  }
  load(paper, o = {}) {
    this.scene = RUSH.build(paper); this.t = o.t || 0; this.held = 0; this.beatIndex = -1; this.size();
    this.notify(); this.render();
    if (o.play !== false) this.play(); else this.pause();
  }
  play() { if (this.playing) return; this.playing = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); this.o.onState && this.o.onState(this); }
  pause() { this.playing = false; cancelAnimationFrame(this.raf); this.last = performance.now(); this.idle(); this.o.onState && this.o.onState(this); }
  /* paused scenes keep breathing: ambient motion runs on wall time */
  idle() { cancelAnimationFrame(this.raf); if (this.still || this.playing) return; this.raf = requestAnimationFrame(this.tick); }
  toggle() { if (this.playing) this.pause(); else { if (this.t >= this.scene.end - .01) this.t = 0; this.play(); } }
  holdOf(i) { return this.o.hold ? Math.max(0, this.o.hold(i, this.scene.beats[i], this.scene) || 0) : 0; }
  seekBeat(i, k = 0) {
    const b = this.scene.beats[clamp(i, 0, this.scene.beats.length - 1)];
    this.t = b.t0 + b.dur * k; this.held = 0; this.notify(); this.render();
  }
  step(d) {
    const n = this.scene.beats.length, i = this.beatIndex + d;
    if (i < 0) return this.seekBeat(0); if (i >= n) return false;
    this.seekBeat(i); if (!this.playing) this.play(); return true;
  }
  notify() {
    const bs = this.scene.beats; let i = bs.findIndex((b) => this.t < b.t0 + b.dur); if (i < 0) i = bs.length - 1;
    const b = bs[i];
    if (i !== this.beatIndex) { this.beatIndex = i; this.held = 0; this.o.onBeat && this.o.onBeat(i, b, this.scene); }
    const k = clamp((this.t - b.t0 + (this.held || 0)) / (b.dur + this.holdOf(i)));
    this.o.onProgress && this.o.onProgress(i, k, this);
  }
  tick(now) {
    const dt = Math.min(.1, (now - this.last) / 1000); this.last = now; this.wall += dt;
    if (this.playing) {
      /* each beat holds its last frame while the reader finishes the explanation beside it */
      const hb = this.scene.beats[this.beatIndex], hold = hb ? this.holdOf(this.beatIndex) : 0;
      if (hb && this.t + dt >= hb.t0 + hb.dur && this.held < hold) { this.t = hb.t0 + hb.dur - .002; this.held += dt; }
      else this.t += dt;
      if (this.t >= this.scene.end) { this.t = this.scene.end; this.playing = false; this.o.onState && this.o.onState(this); this.o.onEnd && this.o.onEnd(this); }
      this.notify();
    }
    this.render();
    if (!document.hidden || this.playing) this.raf = requestAnimationFrame(this.tick);
  }
  render() {
    const s = this.scene; if (!s || this.cv.width < 4) return;
    const x = this.ctx, W = this.cv.width, H = this.cv.height, t = this.t, wall = this.still ? t : this.wall;
    const sway = [Math.sin(wall * .21) * .22, Math.sin(wall * .17 + 1) * .1, Math.cos(wall * .19) * .18];
    const cam = { pos: add(s.cam.pos.at(t), sway), look: s.cam.look.at(t), fov: s.cam.fov.at(t) };
    const g = new G(x, W, H, cam, wall, (this.o.inset || 0) * W / (this.cv.clientWidth || W));
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    backdrop(x, W, H, g, s.tint || PAL.violet);
    for (const a of s.actors) a.frame(g, t);
    g.flush();
    /* bloom */
    if ("filter" in x) {
      const b = this.bx; b.globalCompositeOperation = "copy"; b.filter = `blur(${Math.max(2, W / 260)}px) brightness(1.15)`;
      b.drawImage(this.cv, 0, 0, this.bloom.width, this.bloom.height); b.filter = "none";
      x.globalCompositeOperation = "lighter"; x.globalAlpha = .36; x.drawImage(this.bloom, 0, 0, W, H);
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
    }
    const v = x.createRadialGradient(W / 2, H * .48, H * .3, W / 2, H * .5, Math.hypot(W, H) * .62);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.78)");
    x.fillStyle = v; x.fillRect(0, 0, W, H);
    x.globalAlpha = .055; x.globalCompositeOperation = "overlay";
    const ox = Math.floor(hash(Math.floor(wall * 24)) * 160), oy = Math.floor(hash(Math.floor(wall * 24) + 5) * 160);
    for (let yy = -oy; yy < H; yy += 160) for (let xx = -ox; xx < W; xx += 160) x.drawImage(grain(), xx, yy);
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  }
  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); }
}
RUSH.Player = Player;
})();
