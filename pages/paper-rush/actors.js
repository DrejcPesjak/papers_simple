"use strict";
/* Actors: the things that appear in Paper Rush scenes. See SCENES.md for the authoring API. */
(function () {
const { Actor, PAL } = RUSH;
const { clamp, lerp, EASE, hash, gauss, rgba, mixColor, add, sub, mul, norm, mix3, bez, col } = RUSH.util;
const wrap = (text, n) => {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      if (line && (line + " " + word).length > n) { out.push(line); line = word; } else line = line ? line + " " + word : word;
    }
    out.push(line);
  }
  return out;
};

/* ---------- tower: the model as a stack of glass layers with one stream of light per token ---------- */
class Tower extends Actor {
  constructor(s, o) {
    super(s, o);
    this.L = o.layers || 6; this.tok = o.tokens || ["The", "cat", "sat"]; this.n = this.tok.length;
    this.cw = o.cw || 1.05; this.gap = o.gap || .6; this.d = o.depth || .55;
    this.hw = this.n * this.cw / 2 + .22; this.top = .55 + this.L * this.gap;
    this.track("stream", o.stream ?? .4);
  }
  x(c) { return (c - (this.n - 1) / 2) * this.cw; }
  y(l) { return .55 + l * this.gap; }
  /* world position of a cell (column, layer). layer may be fractional; layer L is the top */
  at(c, l, t = this.born) { return this.w([this.x(c), this.y(l + .5), 0], t); }
  cols(c) { return c === "all" || c == null ? this.tok.map((_, i) => i) : [].concat(c); }
  /* light travels up one or more token columns and stays lit */
  flow(o = {}) { for (const c of this.cols(o.col)) this.event("flow", { dur: 1.6, ...o }, { c, from: o.from ?? -.5, to: o.to ?? this.L - .5, color: o.color || "glass" }); return this; }
  /* a glowing unit at (col, layer): a head, a neuron, a feature, a probe site */
  node(o = {}) { this.event("node", { dur: .6, ...o }, { c: o.col ?? this.n - 1, l: o.layer ?? 0, color: o.color || "mint", label: o.label, side: o.side || 1, r: o.r || .13 }); return this; }
  /* information moves between token positions inside a layer */
  attend(o = {}) { this.event("attend", { dur: 1, ...o }, { a: o.from ?? 0, b: o.to ?? this.n - 1, l: o.layer ?? 0, color: o.color || "gold", label: o.label, wt: o.w || 1 }); return this; }
  /* a whole layer (or [from,to] range) lights up */
  light(o = {}) { const r = [].concat(o.layer ?? 0); this.event("light", { dur: .8, ...o }, { a: r[0], b: r[r.length - 1], color: o.color || "violet", label: o.label, side: o.side || -1 }); return this; }
  /* ablate a cell, or a whole layer when col is omitted */
  cut(o = {}) { this.event("cut", { dur: .5, ...o }, { c: o.col, l: o.layer ?? 0, label: o.label }); return this; }
  /* the answer on top of the tower */
  out(text, o = {}) {
    const t = this.s.T(o);
    for (const e of this.ev) if (e.type === "out" && e.end > t && (e.c === (o.col ?? null))) e.end = t - .25;
    this.event("out", { dur: .5, ...o }, { text, color: o.color || "text", c: o.col ?? null, size: o.size || .46 }); return this;
  }
  stream(v, o = {}) { return this.set("stream", v, o); }
  draw(g, t, A) {
    const W = (p) => this.w(p, t), S = this.S, o = this.o;
    const lights = this.events("light", t), cuts = this.events("cut", t);
    for (let i = 0; i < this.L; i++) {
      const y = this.y(i + .5), q = [[-this.hw, y, this.d], [this.hw, y, this.d], [this.hw, y, -this.d], [-this.hw, y, -this.d]].map(W);
      let fill = rgba("glass", .06), stroke = rgba("glass", .34), lit = 0, lc;
      for (const e of lights) if (i >= e.a && i <= e.b) { lit = EASE.out(this.k(e, t)) * this.a(e, t); lc = e.color; }
      for (const e of cuts) if (e.c == null && e.l === i) { lit = this.k(e, t) * this.a(e, t); lc = "red"; }
      g.poly(q, fill, stroke, A, .012);
      if (lit > .01) {
        g.poly(q, rgba(lc, .3 * lit), rgba(lc, .95 * lit), A, .03, true);
        g.dot(W([0, y, 0]), Math.min(this.hw * .75, 1.3), lc, .22 * lit * A);
      }
    }
    for (const e of lights) if (e.label) {
      const y = this.y((e.a + e.b) / 2 + .5), k = this.k(e, t) * this.a(e, t) * A, x = e.side * (this.hw + .2);
      g.line(W([e.side * this.hw, y, 0]), W([x, y, 0]), e.color, .02 * S, k);
      g.text(W([x + e.side * .12, y, 0]), e.label, .2 * S, { color: e.color, align: e.side < 0 ? "right" : "left", alpha: k, font: "mono", weight: 700 });
    }
    const st = this.val("stream", t), flows = this.events("flow", t);
    for (let c = 0; c < this.n; c++) {
      const x = this.x(c);
      g.line(W([x, this.y(0) - .12, 0]), W([x, this.top + .08, 0]), "glass", .012 * S, .22 * A, false);
      g.text(W([x, .22, this.d * .2]), this.tok[c], .23 * S, { font: "mono", weight: 600, color: "text", alpha: A, bg: true });
      /* which stretch of this column is lit, and in what colour */
      let litTo = -9, litFrom = 0, lc = "glass", la = 0;
      for (const e of flows) if (e.c === c) {
        const k = EASE.io(this.k(e, t)), a = this.a(e, t), head = lerp(e.from, e.to, k);
        g.line(W([x, this.y(e.from + .5), 0]), W([x, this.y(head + .5), 0]), e.color, (e.color === "glass" ? .022 : .045) * S, (e.color === "glass" ? .55 : .85) * a * A);
        if (k < 1) g.dot(W([x, this.y(head + .5), 0]), .2 * S, e.color, a * A);
        if (a > .01) { litTo = head; litFrom = e.from; lc = e.color; la = a; }
      }
      for (let i = 0; i < 7; i++) {
        const f = (hash(c * 13 + i) + g.time * (.1 + .05 * hash(i + c))) % 1, l = -.5 + f * this.L;
        const on = l <= litTo && l >= litFrom;
        g.dot(W([x + (hash(i * 7 + c) - .5) * .1, this.y(l + .5), (hash(i + c * 3) - .5) * .2]), (on ? .07 : .045) * S, on ? lc : "glass", (on ? .9 * la : st * .6) * A * Math.sin(f * Math.PI));
      }
    }
    for (const e of this.events("attend", t)) {
      const k = EASE.io(this.k(e, t)), a = this.a(e, t) * A, p0 = W([this.x(e.a), this.y(e.l + .5), 0]), p1 = W([this.x(e.b), this.y(e.l + .5), 0]);
      const lift = .35 + Math.abs(e.b - e.a) * .16, c = add(mix3(p0, p1, .5), mul([0, lift, this.d * 1.7], S));
      g.curve(p0, c, p1, e.color, .026 * S * e.wt, .8 * a, k);
      g.dot(p0, .12 * S, e.color, a);
      if (k >= 1) for (let i = 0; i < 3; i++) g.dot(bez(p0, c, p1, (g.time * .55 + i / 3) % 1), .09 * S, e.color, a);
      if (k > .5) g.dot(p1, .17 * S, e.color, a * (k - .5) * 2);
      if (e.label) g.text(add(c, [0, .1 * S, 0]), e.label, .19 * S, { color: e.color, alpha: a * k, font: "mono", weight: 700, bg: true });
    }
    for (const e of this.events("node", t)) {
      const k = EASE.back(this.k(e, t)), a = this.a(e, t) * A, p = W([this.x(e.c), this.y(e.l + .5), 0]);
      g.ball(p, e.r * S * k, e.color, a);
      g.dot(p, e.r * S * (2.2 + .5 * Math.sin(g.time * 3 + e.l)), e.color, .5 * a);
      if (e.label) {
        const q = W([e.side * (this.hw + .28), this.y(e.l + .5), 0]);
        g.line(add(p, [e.side * e.r * S, 0, 0]), q, e.color, .016 * S, .7 * a * this.k(e, t), false);
        g.text(add(q, [e.side * .1 * S, 0, 0]), e.label, .2 * S, { color: e.color, align: e.side < 0 ? "right" : "left", alpha: a * this.k(e, t), font: "mono", weight: 700 });
      }
    }
    for (const e of cuts) {
      const k = this.k(e, t), a = this.a(e, t) * A, x = e.c == null ? -this.hw - .3 : this.x(e.c), p = [x, this.y(e.l + .5), .02], r = .2;
      g.line(W(add(p, [-r, -r, 0])), W(add(p, [-r + 2 * r * k, -r + 2 * r * k, 0])), "red", .05 * S, a);
      g.line(W(add(p, [-r, r, 0])), W(add(p, [-r + 2 * r * k, r - 2 * r * k, 0])), "red", .05 * S, a);
      if (e.label) g.text(W(add(p, [e.c == null ? -.3 : 0, e.c == null ? 0 : .38, 0])), e.label, .19 * S, { color: "red", alpha: a * k, font: "mono", weight: 700, align: e.c == null ? "right" : "center", bg: e.c != null });
    }
    for (const e of this.events("out", t)) {
      if (!String(e.text ?? "").trim()) continue;
      const k = EASE.back(this.k(e, t)), a = this.a(e, t) * A, x = e.c == null ? 0 : this.x(e.c);
      g.text(W([x, this.top + .5, 0]), e.text, e.size * S * (.6 + .4 * k), { color: e.color, alpha: a * clamp(k), weight: 700, bg: true, glow: true });
      g.dot(W([x, this.top + .5, 0]), .5 * S, e.color, .35 * a);
    }
    if (o.label) g.text(W([-this.hw, this.top + .22, -this.d]), o.label, .17 * S, { font: "mono", color: "muted", align: "left", alpha: A, weight: 700 });
  }
}
RUSH.actor("tower", Tower);

/* ---------- prompt: the real input and output, typed on a glass card ---------- */
class Prompt extends Actor {
  constructor(s, o) {
    super(s, o); this.wd = o.w || 4.4; this.size = o.size || .2;
    if (o.text) this.type(o.text, { at: (o.at || 0) + .2 });
    if (o.answer) this.answer(o.answer, { at: (o.at || 0) + .5 + String(o.text || "").length * .028, color: o.color });
  }
  type(text, o = {}) { this.event("type", { dur: clamp(String(text).length * .028, .4, 2.2), ...o }, { text, who: o.who || "›" }); return this; }
  answer(text, o = {}) { this.event("answer", { dur: clamp(String(text).length * .03, .3, 1.6), ...o }, { text, color: o.color || "mint" }); return this; }
  draw(g, t, A) {
    const S = this.S, sz = this.size, n = Math.floor(this.wd / (sz * .62)) - 3;
    const ty = this.ev.filter((e) => e.type === "type" && t >= e.t0).pop(); if (!ty && !this.o.title) return;
    const an = ty ? this.ev.filter((e) => e.type === "answer" && t >= e.t0 && e.t0 >= ty.t0).pop() : null;
    const L1 = ty ? wrap(ty.text, n) : [], L2 = an ? wrap(an.text, n) : [];
    const rows = L1.length + (an ? L2.length + .5 : 0), h = rows * sz * 1.5 + .62, w = this.wd, W = (p) => this.w(p, t);
    g.poly([W([-w / 2, 0, 0]), W([w / 2, 0, 0]), W([w / 2, -h, 0]), W([-w / 2, -h, 0])], "rgba(13,11,22,.86)", rgba("glass", .38), A, .014);
    ["pink", "gold", "mint"].forEach((c, i) => g.dot(W([-w / 2 + .2 + i * .17, -.19, .01]), .035 * S, c, .8 * A));
    if (this.o.title) g.text(W([w / 2 - .18, -.19, .01]), this.o.title, .14 * S, { font: "mono", color: "muted", align: "right", alpha: A, weight: 700, dz: 1.5 });
    let y = -.5 - sz * .4, left = -w / 2 + .22;
    const put = (lines, e, color, who) => {
      let shown = Math.floor(this.k(e, t) * lines.join(" ").length + .5);
      lines.forEach((line, i) => {
        const part = line.slice(0, Math.max(0, shown)); shown -= line.length + 1;
        if (i === 0) g.text(W([left, y, .01]), who, sz * S, { font: "mono", color, align: "left", alpha: A * .7, weight: 700, dz: 1.5 });
        g.text(W([left + sz * 1.1, y, .01]), part, sz * S, { font: "mono", color, align: "left", alpha: A, weight: 600, dz: 1.5 });
        y -= sz * 1.5;
      });
    };
    if (ty) put(L1, ty, "text", ty.who);
    if (an) { y -= sz * .5; put(L2, an, an.color, "»"); g.dot(W([left, y + sz * 2, 0]), .25 * S, an.color, .25 * A); }
  }
}
RUSH.actor("prompt", Prompt);

/* ---------- stat: the exact number, big ---------- */
class Stat extends Actor {
  constructor(s, o) { super(s, o); this.event("say", { at: o.at, dur: .6 }, { text: o.text, sub: o.sub, color: o.color || "mint" }); }
  change(text, o = {}) { this.event("say", { dur: .5, ...o }, { text, sub: o.sub ?? this.o.sub, color: o.color || this.o.color || "mint" }); return this; }
  draw(g, t, A) {
    const e = this.ev.filter((v) => t >= v.t0).pop(); if (!e) return;
    const k = EASE.back(this.k(e, t)), sz = (this.o.size || .8) * this.S, p = this.w([0, 0, 0], t), al = this.o.align || "center";
    g.text(p, e.text, sz * (.7 + .3 * k), { color: e.color, weight: 700, alpha: A * clamp(k * 1.5), glow: true, align: al });
    if (e.sub) g.text(add(p, [0, -sz * .5 - (this.o.subSize || .2) * this.S * (String(e.sub).split("\n").length * .6 + .3), 0]), e.sub, (this.o.subSize || .2) * this.S, { color: "muted", font: "mono", weight: 700, alpha: A * clamp(k), align: al });
  }
}
RUSH.actor("stat", Stat);

/* ---------- bars: pillars of light that grow to their value ---------- */
class Bars extends Actor {
  constructor(s, o) {
    super(s, o); this.items = o.items || []; this.max = o.max || Math.max(...this.items.map((i) => i.v), 1e-9);
    this.bw = o.w || .6; this.sp = o.gap || 1.15; this.h = o.h || 2.4;
    this.items.forEach((it, i) => this.track("v" + i, 0).to(it.v, this.born + .3 + i * (o.stagger ?? .25), 1.1, "out"));
  }
  setv(i, v, o = {}) { this.set("v" + i, v, { dur: 1, ...o }); if (o.text != null || o.color) this.event("relabel", { dur: .01, ...o }, { i, text: o.text, color: o.color }); return this; }
  x(i) { return (i - (this.items.length - 1) / 2) * this.sp; }
  top(i, t = Infinity) { return this.w([this.x(i), this.val("v" + i, t) / this.max * this.h, 0], t); }
  draw(g, t, A) {
    const S = this.S, o = this.o;
    this.items.forEach((it, i) => {
      if (it.spacer) return;
      const v = this.val("v" + i, t), re = this.ev.filter((e) => e.type === "relabel" && e.i === i && t >= e.t0).pop() || {};
      const c = re.color || it.color || ["violet", "mint", "pink", "gold", "blue"][i % 5], h = Math.max(.02, v / this.max * this.h * S);
      const base = this.w([this.x(i), 0, 0], t);
      g.box(base, this.bw * S, h, this.bw * S, c, A * (it.dim ? .45 : 1));
      const dec = o.decimals ?? (this.max <= 1.5 ? 2 : this.max < 20 ? 1 : 0);
      const txt = re.text ?? (it.text != null ? (Math.abs(v - it.v) < Math.abs(it.v) * .05 + 1e-9 ? it.text : "") : (o.prefix || "") + v.toFixed(dec) + (o.unit || ""));
      if (String(txt).trim()) g.text(add(base, [0, h + .26 * S, 0]), txt, .27 * S, { color: c, weight: 700, alpha: A });
      g.text(add(base, [0, -.24 * S, this.bw * S * .6]), it.label, .17 * S, { color: "text", font: "mono", weight: 700, alpha: A * .9 });
    });
    if (o.title) g.text(this.w([0, this.h + .85, 0], t), o.title, .19 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
  }
}
RUSH.actor("bars", Bars);

/* ---------- small pieces ---------- */
class Label extends Actor {
  constructor(s, o) { super(s, o); this.event("say", { at: o.at, dur: .4 }, { text: o.text, color: o.color || "text" }); }
  say(text, o = {}) { this.event("say", { dur: .4, ...o }, { text, color: o.color || this.o.color || "text" }); return this; }
  draw(g, t, A) {
    const e = this.ev.filter((v) => t >= v.t0).pop(); if (!e) return; const o = this.o;
    g.text(this.w([0, 0, 0], t), e.text, (o.size || .22) * this.S, { color: e.color, font: o.font || "mono", weight: o.weight || 700, align: o.align, alpha: A * clamp(this.k(e, t) * 2), bg: o.bg, glow: o.glow });
  }
}
RUSH.actor("label", Label);

class ArrowA extends Actor {
  constructor(s, o) {
    super(s, o); this.track("from", o.from || [0, 0, 0]); this.track("to", o.to || [1, 0, 0]);
    this.track("grow", 0).to(1, this.born, o.dur ?? .9, "out"); this.track("color", col(o.color || "mint"));
  }
  point(to, o = {}) { return this.set("to", to, { dur: 1.4, ...o }); }
  base(from, o = {}) { return this.set("from", from, { dur: 1.4, ...o }); }
  color(c, o = {}) { return this.set("color", col(c), o); }
  draw(g, t, A) {
    const a = this.w(this.val("from", t), t), b = this.w(this.val("to", t), t), c = this.val("color", t), o = this.o, k = this.val("grow", t);
    g.arrow(a, b, c, (o.w || .05) * this.S, A, k);
    if (o.dashed) return;
    if (o.label) g.text(add(mix3(a, b, o.labelAt ?? 1.12), o.labelOff || [0, 0, 0]), o.label, (o.size || .2) * this.S, { color: c, font: "mono", weight: 700, alpha: A * k, bg: o.bg });
  }
}
RUSH.actor("arrow", ArrowA);

/* a glowing thing that flies from A to B: a patched activation, an edited weight, a message */
class Orb extends Actor {
  constructor(s, o) { super(s, o); this.r = o.r || .14; if (o.to) this.fly(o.from || o.pos || [0, 0, 0], o.to, { at: o.at, dur: o.dur, arc: o.arc }); }
  fly(from, to, o = {}) { this.event("fly", { dur: 1.4, ...o }, { from, to, arc: o.arc ?? 1 }); return this; }
  where(t) {
    const e = this.ev.filter((v) => t >= v.t0).pop(); if (!e) return this.w([0, 0, 0], t);
    const k = EASE.io(this.k(e, t)), c = add(mix3(e.from, e.to, .5), [0, e.arc, e.arc * .6]);
    return bez(e.from, c, e.to, k);
  }
  draw(g, t, A) {
    const o = this.o, c = o.color || "gold", p = this.where(t);
    for (let i = 1; i < 9; i++) g.dot(this.where(t - i * .035), this.r * (1 - i / 10) * this.S, c, A * (1 - i / 9) * .5);
    g.ball(p, this.r * this.S, c, A);
    if (o.label) g.text(add(p, [0, this.r + .22, 0]), o.label, .18 * this.S, { color: c, font: "mono", weight: 700, alpha: A, bg: true });
  }
}
RUSH.actor("orb", Orb);

/* the limit: a dashed frame around what was tested, and what lies outside it */
class Fence extends Actor {
  draw(g, t, A) {
    const o = this.o, w = o.w || 6, h = o.h || 3.6, k = EASE.out(clamp((t - this.born) / 1.2)), W = (p) => this.w(p, t);
    const c = [[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]];
    c.forEach((p, i) => {
      const q = c[(i + 1) % 4], n = 14;
      for (let j = 0; j < n * k; j++) g.line(W(mix3(p, q, j / n)), W(mix3(p, q, (j + .55) / n)), "mint", .022, .8 * A, false);
    });
    const fs = Math.max(.18, w * .0145) * this.S;
    g.text(W([-w / 2 + .1, h + fs * 1.3, 0]), "TESTED  " + (o.inside || ""), fs, { font: "mono", color: "mint", weight: 700, align: "left", alpha: A * k });
    const outs = [].concat(o.outside || []);
    outs.forEach((txt, i) => g.text(W([w / 2 - .1, -fs * 1.6 - i * fs * 1.85, 0]), (o.tag ?? "UNTESTED") + "  ? " + txt, fs, { font: "mono", color: "red", weight: 700, align: "right", alpha: A * clamp((t - this.born - .8 - i * .35) * 2) }));
  }
}
RUSH.actor("fence", Fence);

/* bespoke drawing: fn(g, lt, A, actor) with lt = seconds since the actor appeared */
class Custom extends Actor {
  constructor(s, o, o2) { if (typeof o === "function") o = { ...(o2 || {}), draw: o }; super(s, o); }
  draw(g, t, A) { this.o.draw(g, t - this.born, A, this, t); }
}
RUSH.actor("custom", Custom);

RUSH.wrap = wrap;
})();

/* ================= part 2: spaces, dictionaries, plots, bottlenecks, heat, signals, graphs ================= */
(function () {
const { Actor } = RUSH;
const { clamp, lerp, EASE, hash, gauss, rgba, mixColor, add, sub, mul, dot, norm, mix3, bez, col } = RUSH.util;
const SHAPES = {
  ring: (i, n, r = 1.3) => { const a = i / n * 6.283; return [Math.cos(a) * r, Math.sin(a) * r * .8, Math.sin(a) * r * .6]; },
  line: (i, n, r = 1.6) => [lerp(-r, r, i / (n - 1 || 1)), 0, 0],
  helix: (i, n, r = 1) => { const a = i / n * 12.566; return [Math.cos(a) * r, lerp(-1.3, 1.3, i / n), Math.sin(a) * r]; },
  sphere: (i, n, r = 1.3) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * q * r, y * r, Math.sin(a) * q * r]; },
  blob: (i, n, r = 1.1) => [gauss(i * 3.1) * r, gauss(i * 5.3 + 1) * r, gauss(i * 7.7 + 2) * r],
  grid: (i, n, r = 1.4) => { const m = Math.ceil(Math.sqrt(n)); return [lerp(-r, r, (i % m) / (m - 1 || 1)), lerp(-r, r, Math.floor(i / m) / (m - 1 || 1)), 0]; },
  point: () => [0, 0, 0]
};

/* ---------- cloud: activations as points in representation space ---------- */
class Cloud extends Actor {
  constructor(s, o) {
    super(s, o);
    this.groups = (o.groups || [{ n: 120 }]).map((g, i) => ({ n: 50, at: [0, 0, 0], spread: .45, color: ["violet", "mint", "gold", "pink", "blue"][i % 5], ...g }));
    this.pts = []; this.groups.forEach((g, gi) => { for (let i = 0; i < g.n; i++) this.pts.push({ gi, i }); });
    this.layouts = [{ t0: -1, dur: 0, p: this.place(this.groups) }];
    this.spinRate = o.spin ?? .12;
  }
  place(groups) { return this.pts.map((q, j) => { const g = groups[q.gi] || {}; const a = g.at || [0, 0, 0], sp = g.spread ?? .45; return [a[0] + gauss(j * 1.7) * sp, a[1] + gauss(j * 2.9 + 4) * sp, a[2] + gauss(j * 4.3 + 8) * sp]; }); }
  last() { return this.layouts[this.layouts.length - 1].p; }
  push(p, o) { this.layouts.push({ t0: this.s.T(o), dur: o.dur ?? 1.6, p }); return this; }
  /* move the groups to new centres/spreads: [{at, spread}, ...] */
  arrange(groups, o = {}) { return this.push(this.place(groups.map((g, i) => ({ ...this.groups[i], ...g }))), o); }
  /* every point (or one group) onto a named shape: ring | line | helix | sphere | blob | grid | point */
  shape(name, o = {}) {
    const cur = this.last(), idx = this.pts.map((q, j) => j).filter((j) => o.group == null || this.pts[j].gi === o.group), c = o.center || [0, 0, 0], jit = o.jitter ?? .06;
    const p = cur.slice(); idx.forEach((j, i) => { const q = SHAPES[name](i, idx.length, o.r); p[j] = [c[0] + q[0] + gauss(j) * jit, c[1] + q[1] + gauss(j + 5) * jit, c[2] + q[2] + gauss(j + 9) * jit]; });
    return this.push(p, o);
  }
  /* collapse every point onto a direction through the centre: what a linear probe sees */
  project(dir, o = {}) { const d = norm(dir), k = o.amount ?? 1; return this.push(this.last().map((p) => mix3(p, mul(d, dot(p, d)), k)), o); }
  paint(group, color, o = {}) { this.event("paint", { dur: .8, ...o }, { group, color }); return this; }
  axis(o = {}) { this.event("axis", { dur: 1, ...o }, { dir: norm(o.dir || [1, 0, 0]), len: o.len || 2, color: o.color || "mint", label: o.label, from: o.from || [0, 0, 0], both: o.both }); return this; }
  plane(o = {}) { this.event("plane", { dur: 1, ...o }, { n: norm(o.normal || [1, 0, 0]), size: o.size || 1.7, color: o.color || "gold", label: o.label, off: o.offset || 0 }); return this; }
  /* a path through the space, e.g. a trajectory over layers or training steps */
  trail(pts, o = {}) { this.event("trail", { dur: 1.8, ...o }, { pts, color: o.color || "gold", label: o.label }); return this; }
  spin(rate, o = {}) { this.event("spin", { dur: .01, ...o }, { rate }); return this; }
  pos3(j, t) {
    let p = this.layouts[0].p[j];
    for (let i = 1; i < this.layouts.length; i++) { const L = this.layouts[i]; if (t <= L.t0) break; p = mix3(p, L.p[j], EASE.io(clamp((t - L.t0) / Math.max(L.dur, 1e-6) + (hash(j) - .5) * .25))); }
    return p;
  }
  draw(g, t, A) {
    const S = this.S, an = g.time * this.spinRate + (this.o.yaw || 0), ca = Math.cos(an), sa = Math.sin(an);
    const R = (p) => this.w([p[0] * ca + p[2] * sa, p[1], -p[0] * sa + p[2] * ca], t);
    const paints = this.events("paint", t), cen = this.groups.map(() => [0, 0, 0, 0]);
    this.pts.forEach((q, j) => {
      const p = this.pos3(j, t), G = this.groups[q.gi]; let c = col(G.color);
      for (const e of paints) if (e.group === q.gi || e.group === "all") c = mixColor(c, col(e.color), this.k(e, t) * this.a(e, t));
      const tw = .75 + .25 * Math.sin(g.time * 2 + j);
      g.dot(R(p), (this.o.r || .042) * S, c, A * tw * (G.alpha ?? .62));
      const m = cen[q.gi]; m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; m[3]++; if (p[1] > (m[4] ?? -9)) m[4] = p[1];
    });
    this.groups.forEach((G, i) => { const m = cen[i]; if (G.label && m[3]) g.text(R([m[0] / m[3], m[4] + .3, m[2] / m[3]]), G.label, .19 * S, { color: G.color, font: "mono", weight: 700, alpha: A, bg: true }); });
    for (const e of this.events("axis", t)) {
      const k = EASE.out(this.k(e, t)), a = this.a(e, t) * A, f = e.both ? add(e.from, mul(e.dir, -e.len)) : e.from, b = add(e.from, mul(e.dir, e.len));
      g.arrow(R(f), R(b), e.color, .045 * S, a, k);
      if (e.label) g.text(add(R(add(e.from, mul(e.dir, e.len + .1))), [0, .25 * S, 0]), e.label, .19 * S, { color: e.color, font: "mono", weight: 700, alpha: a * k, bg: true });
    }
    for (const e of this.events("plane", t)) {
      const k = EASE.out(this.k(e, t)), a = this.a(e, t) * A, n = e.n, u = norm(Math.abs(n[1]) > .9 ? [1, 0, 0] : [n[2], 0, -n[0]]), v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], z = e.size * k, c0 = mul(n, e.off);
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => R(add(c0, add(mul(u, i * z), mul(v, j * z)))));
      g.poly(q, rgba(e.color, .13), rgba(e.color, .8), a, .02, true);
      if (e.label) g.text(add(R(add(c0, mul(v, e.size + .2))), [0, .1, 0]), e.label, .19 * S, { color: e.color, font: "mono", weight: 700, alpha: a * k, bg: true });
    }
    for (const e of this.events("trail", t)) {
      const k = EASE.io(this.k(e, t)), a = this.a(e, t) * A, pts = e.pts.map(R);
      g.path(pts, e.color, .04 * S, a, k);
      const n = (pts.length - 1) * k, i = Math.min(Math.floor(n), pts.length - 2), head = mix3(pts[i], pts[i + 1], n - i);
      g.ball(head, .09 * S, e.color, a);
      if (e.label) g.text(add(head, [0, .3 * S, 0]), e.label, .19 * S, { color: e.color, font: "mono", weight: 700, alpha: a, bg: true });
    }
    if (this.o.label) g.text(this.w([0, -(this.o.labelY ?? 1.9), 0], t), this.o.label, .18 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
  }
}
RUSH.actor("cloud", Cloud);

/* ---------- prism: a dictionary (SAE, transcoder, crosscoder) splitting one activation into features ---------- */
class Prism extends Actor {
  constructor(s, o) { super(s, o); this.F = o.features || 12; this.labels = { ...(o.labels || {}) }; this.track("beam", 0).to(1, this.born + .2, 1); }
  lamp(i) { const f = this.F > 1 ? i / (this.F - 1) : .5; return [2.7 + Math.sin(f * Math.PI) * .5, lerp(-1.75, 1.75, f), 0]; }
  lampAt(i, t = this.born) { return this.w(this.lamp(i), t); }
  /* features that fire. labels: {index: "name"} */
  fire(idx, o = {}) { this.event("fire", { dur: .8, ...o }, { idx: [].concat(idx), color: o.color || "mint", labels: o.labels || {} }); return this; }
  /* features that never fire */
  dead(idx, o = {}) { this.event("dead", { dur: .6, ...o }, { idx: [].concat(idx) }); return this; }
  /* ablate or clamp a feature */
  kill(idx, o = {}) { this.event("kill", { dur: .5, ...o }, { idx: [].concat(idx), label: o.label }); return this; }
  quiet(o = {}) { return this.clear({ ...o, type: "fire" }); }
  draw(g, t, A) {
    const S = this.S, W = (p) => this.w(p, t), o = this.o, beam = this.val("beam", t), inC = o.color || "glass";
    const a0 = [-3.3, 0, 0], apex = [0, 0, 0];
    g.line(W(a0), W(mix3(a0, [-.42, 0, 0], beam)), inC, .09 * S, A);
    for (let i = 0; i < 4; i++) g.dot(W(mix3(a0, [-.42, 0, 0], (g.time * .5 + i / 4) % 1 * beam)), .1 * S, inC, A * .8);
    if (o.input) g.text(W([-2.4, .38, 0]), o.input, .19 * S, { font: "mono", color: "text", weight: 700, alpha: A, bg: true });
    /* the glass prism */
    const h = .95, d = .45, tri = (z) => [[-.6, -h, z], [.6, 0, z], [-.6, h, z]].map(W), f = tri(d), b = tri(-d);
    g.poly(b, rgba("glass", .05), rgba("glass", .3), A);
    for (let i = 0; i < 3; i++) g.poly([f[i], f[(i + 1) % 3], b[(i + 1) % 3], b[i]], rgba("glass", .05), rgba("glass", .28), A);
    g.poly(f, rgba("glass", .1), rgba("glass", .7), A, .02);
    g.dot(W([-.1, 0, 0]), .7 * S, "violet", .35 * A * beam);
    if (o.name) g.text(W([-.1, -h - .32, 0]), o.name, .19 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
    const state = Array.from({ length: this.F }, () => ({ v: 0, c: "glass", dead: 0, kill: 0 }));
    for (const e of this.events("fire", t)) for (const i of e.idx) if (state[i]) { const v = EASE.out(this.k(e, t)) * this.a(e, t); if (v >= state[i].v) { state[i].v = v; state[i].c = e.color; } if (e.labels[i] != null) state[i].label = e.labels[i]; }
    for (const e of this.events("dead", t)) for (const i of e.idx) if (state[i]) state[i].dead = this.k(e, t) * this.a(e, t);
    for (const e of this.events("kill", t)) for (const i of e.idx) if (state[i]) { state[i].kill = this.k(e, t) * this.a(e, t); state[i].klabel = e.label; }
    state.forEach((st, i) => {
      const L = this.lamp(i), p = W(L), src = W([.42, L[1] * .12, 0]), on = st.v * (1 - st.kill), c = st.kill > .5 ? "red" : st.c;
      g.line(src, mix3(src, p, beam), on > .05 ? c : "glass", (.012 + .04 * on) * S, A * (.16 * (1 - st.dead) + .8 * on) * beam, on > .05);
      if (on > .05) g.dot(mix3(src, p, (g.time * .8 + i * .37) % 1), .08 * S, c, A * on);
      g.ball(p, (.07 + .06 * on) * S, st.dead > .5 ? "dim" : on > .05 || st.kill > .5 ? c : "#7d7896", A * (1 - .6 * st.dead));
      if (st.kill > .05) { const r = .16 * st.kill; g.line(add(p, [-r, -r, 0]), add(p, [r, r, 0]), "red", .04 * S, A); g.line(add(p, [-r, r, 0]), add(p, [r, -r, 0]), "red", .04 * S, A); }
      const lab = st.kill > .5 && st.klabel ? st.klabel : st.label ?? this.labels[i];
      if (lab && (on > .05 || st.kill > .05 || o.showLabels)) g.text(add(p, [.3 * S, 0, 0]), lab, (o.labelSize || .19) * S, { color: c === "glass" ? "muted" : c, font: "mono", weight: 700, align: "left", alpha: A * Math.max(on, st.kill, o.showLabels ? .7 : 0) });
    });
  }
}
RUSH.actor("prism", Prism);

/* ---------- plot: a chart drawn on a pane of glass. pos is the bottom-left corner ---------- */
class Plot extends Actor {
  constructor(s, o) {
    super(s, o); this.wd = o.w || 4.2; this.ht = o.h || 2.6; this.xr = o.xr || [0, 1]; this.yr = o.yr || [0, 1]; this.series = o.series || [];
    this.series.forEach((sr, i) => { if (sr.fn) { sr.pts = []; for (let j = 0; j <= 60; j++) { const x = lerp(this.xr[0], this.xr[1], j / 60); sr.pts.push([x, sr.fn(x)]); } } if (!o.manual) this.event("draw", { at: (o.at || 0) + .5 + i * .5, dur: 1.5 }, { i }); });
  }
  XY(x, y) { return [(x - this.xr[0]) / (this.xr[1] - this.xr[0]) * this.wd, (y - this.yr[0]) / (this.yr[1] - this.yr[0]) * this.ht, .02]; }
  /* stroke series i */
  line(i, o = {}) { this.event("draw", { dur: 1.5, ...o }, { i }); return this; }
  /* vertical marker at x */
  mark(o = {}) { this.event("mark", { dur: .6, ...o }, { x: o.x, label: o.label, color: o.color || "gold" }); return this; }
  /* a labelled point */
  point(o = {}) { this.event("point", { dur: .5, ...o }, { x: o.x, y: o.y, label: o.label, color: o.color || "mint", side: o.side || 1 }); return this; }
  draw(g, t, A) {
    const S = this.S, W = (p) => this.w(p, t), o = this.o, w = this.wd, h = this.ht;
    g.poly([[-.25, -.25, 0], [w + .25, -.25, 0], [w + .25, h + .25, 0], [-.25, h + .25, 0]].map(W), "rgba(13,11,22,.55)", rgba("glass", .22), A);
    g.line(W([0, 0, .01]), W([w, 0, .01]), "muted", .018 * S, A, false); g.line(W([0, 0, .01]), W([0, h, .01]), "muted", .018 * S, A, false);
    for (let i = 1; i <= 3; i++) g.line(W([0, h * i / 3, .01]), W([w, h * i / 3, .01]), "glass", .008 * S, .12 * A, false);
    const tx = { font: "mono", color: "muted", weight: 700, alpha: A, dz: 1.2 };
    if (o.x) g.text(W([w / 2, -.5, .01]), o.x, .17 * S, tx);
    if (o.y) g.text(W([0, h + .48, .01]), o.y, .17 * S, { ...tx, align: "left" });
    const fmt = (v) => o.fmt ? o.fmt(v) : String(+v.toFixed(2));
    if (!o.noTicks) {
      g.text(W([0, -.2, .01]), fmt(this.xr[0]), .14 * S, tx); g.text(W([w, -.2, .01]), fmt(this.xr[1]), .14 * S, tx);
      g.text(W([-.12, 0, .01]), fmt(this.yr[0]), .14 * S, { ...tx, align: "right" }); g.text(W([-.12, h, .01]), fmt(this.yr[1]), .14 * S, { ...tx, align: "right" });
    }
    for (const e of this.events("draw", t)) {
      const sr = this.series[e.i]; if (!sr) continue; const k = EASE.io(this.k(e, t)), a = this.a(e, t) * A, pts = sr.pts.map((p) => W(this.XY(p[0], p[1])));
      g.path(pts, sr.color || "mint", (sr.w || .04) * S, a * (sr.alpha ?? 1), k);
      const n = (pts.length - 1) * k, i = Math.min(Math.floor(n), pts.length - 2), head = mix3(pts[i], pts[i + 1], n - i);
      g.dot(head, .1 * S, sr.color || "mint", a);
      if (sr.label && k > .3) g.text(add(head, [.18 * S, (sr.labelDy ?? 0) * S, 0]), sr.label, .17 * S, { color: sr.color || "mint", font: "mono", weight: 700, align: "left", alpha: a * (k < 1 || sr.keepLabel !== false ? 1 : 0) });
    }
    for (const e of this.events("mark", t)) {
      const k = this.k(e, t), a = this.a(e, t) * A, p = this.XY(e.x, this.yr[0]);
      g.line(W(p), W([p[0], h * k, .02]), e.color, .02 * S, a, true, [.08, .08]);
      if (e.label) g.text(W([p[0], h + .16, .02]), e.label, .16 * S, { color: e.color, font: "mono", weight: 700, alpha: a * k, bg: true });
    }
    for (const e of this.events("point", t)) {
      const k = EASE.back(this.k(e, t)), a = this.a(e, t) * A, p = W(this.XY(e.x, e.y));
      g.ball(p, .08 * S * k, e.color, a);
      if (e.label) g.text(add(p, [e.side * .2 * S, .22 * S, 0]), e.label, .18 * S, { color: e.color, font: "mono", weight: 700, align: e.side > 0 ? "left" : "right", alpha: a * clamp(k), bg: true });
    }
    if (o.title) g.text(W([w, h + .48, .01]), o.title, .17 * S, { ...tx, align: "right" });
  }
}
RUSH.actor("plot", Plot);

/* ---------- gate: input -> a few named concepts -> output. Concept bottlenecks, and any "decision through named parts" ---------- */
class Gate extends Actor {
  constructor(s, o) {
    super(s, o); this.names = o.concepts || ["a", "b", "c"]; this.n = this.names.length;
    this.names.forEach((_, i) => this.track("c" + i, 0).to((o.values || [])[i] ?? 0, this.born + .8 + i * .15, .8));
    if (o.output) this.out(o.output, { at: (o.at || 0) + 1.6, color: o.outColor });
  }
  cy(i) { return (this.n - 1) / 2 * .62 - i * .62; }
  setc(i, v, o = {}) { return this.set("c" + i, v, o); }
  /* a human (or an edit) overrides concept i */
  intervene(i, v, o = {}) { this.set("c" + i, v, { dur: .6, ...o }); this.event("hand", { dur: .5, ...o }, { i, label: o.label }); return this; }
  out(text, o = {}) { this.event("out", { dur: .5, ...o }, { text, color: o.color || "text" }); return this; }
  /* information that goes around the bottleneck */
  leak(o = {}) { this.event("leak", { dur: 1.2, ...o }, { label: o.label ?? "leak", color: o.color || "red" }); return this; }
  draw(g, t, A) {
    const S = this.S, W = (p) => this.w(p, t), o = this.o, xi = -3.5, xo = 3.6, bw = 1.5;
    const inP = [xi, 0, 0], outP = [xo, 0, 0];
    g.poly([[xi - .85, -.6, 0], [xi + .85, -.6, 0], [xi + .85, .6, 0], [xi - .85, .6, 0]].map(W), "rgba(13,11,22,.8)", rgba("glass", .5), A);
    g.text(W(inP), o.input || "input", .2 * S, { font: "mono", weight: 700, alpha: A, dz: 1.2 });
    if (o.inputLabel) g.text(W([xi, .85, 0]), o.inputLabel, .15 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
    const hands = this.events("hand", t);
    this.names.forEach((nm, i) => {
      const v = this.val("c" + i, t), y = this.cy(i), hd = hands.filter((e) => e.i === i).pop(), c = hd ? "gold" : (o.colors || [])[i] || "mint";
      g.curve(W([xi + .85, 0, 0]), W([-1.9, y * .5, .4]), W([-bw / 2 - 1.25, y, 0]), c, (.012 + .03 * v) * S, A * (.2 + .7 * v));
      g.curve(W([bw / 2 + .12, y, 0]), W([2, y * .5, .4]), W([xo - .75, 0, 0]), c, (.012 + .03 * v) * S, A * (.2 + .7 * v));
      if (v > .05) { g.dot(bez(W([xi + .85, 0, 0]), W([-1.9, y * .5, .4]), W([-bw / 2 - 1.25, y, 0]), (g.time * .6 + i * .3) % 1), .07 * S, c, A * v); g.dot(bez(W([bw / 2 + .12, y, 0]), W([2, y * .5, .4]), W([xo - .75, 0, 0]), (g.time * .6 + i * .3 + .5) % 1), .07 * S, c, A * v); }
      g.text(W([-bw / 2 - .15, y, 0]), nm, .18 * S, { font: "mono", weight: 700, align: "right", color: v > .5 ? c : "muted", alpha: A });
      g.poly([[-bw / 2, y - .13, 0], [bw / 2, y - .13, 0], [bw / 2, y + .13, 0], [-bw / 2, y + .13, 0]].map(W), rgba("glass", .07), rgba("glass", .4), A);
      if (v > .01) g.poly([[-bw / 2, y - .13, .01], [-bw / 2 + bw * v, y - .13, .01], [-bw / 2 + bw * v, y + .13, .01], [-bw / 2, y + .13, .01]].map(W), rgba(c, .75), null, A, .01, true);
      g.dot(W([-bw / 2 + bw * v, y, .02]), .1 * S, c, A * (.3 + .7 * v));
      if (hd) { const k = this.k(hd, t) * this.a(hd, t); g.dot(W([-bw / 2 + bw * v, y, .03]), .17 * S, "gold", A * k); if (hd.label) g.text(W([bw / 2 + .2, y + .3, .05]), hd.label, .16 * S, { font: "mono", color: "gold", weight: 700, align: "left", alpha: A * k, bg: true }); }
    });
    if (o.name) g.text(W([0, this.cy(0) + .55, 0]), o.name, .16 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
    for (const e of this.events("leak", t)) {
      const k = EASE.io(this.k(e, t)), a = this.a(e, t) * A, top = this.cy(0) + 1.5, c = W([0, top * 1.6, 0]);
      g.curve(W([xi, .6, 0]), c, W([xo, .45, 0]), e.color, .05 * S, a, k);
      if (k >= 1) g.dot(bez(W([xi, .6, 0]), c, W([xo, .45, 0]), (g.time * .5) % 1), .1 * S, e.color, a);
      g.text(W([0, top * .8 + .28, 0]), e.label, .17 * S, { font: "mono", color: e.color, weight: 700, alpha: a * k, bg: true });
    }
    const e = this.ev.filter((v) => v.type === "out" && t >= v.t0).pop();
    if (e) { const k = EASE.back(this.k(e, t)); g.text(W(outP), e.text, .3 * S * (.7 + .3 * k), { color: e.color, weight: 700, alpha: A * clamp(k), bg: true, glow: true }); g.dot(W(outP), .5 * S, e.color, .3 * A); }
    if (o.outputLabel) g.text(W([xo, .7, 0]), o.outputLabel, .15 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
  }
}
RUSH.actor("gate", Gate);

/* ---------- heat: an input (picture grid or token row) and the parts an explanation blames ---------- */
const PATTERNS = {
  blob: (r, c, R, C, o = {}) => Math.exp(-(((c / (C - 1) - (o.cx ?? .5)) ** 2 + (r / (R - 1 || 1) - (o.cy ?? .5)) ** 2) / (2 * (o.s ?? .18) ** 2))),
  edge: (r, c, R, C) => clamp(1 - Math.abs(Math.hypot(c / (C - 1) - .5, r / (R - 1 || 1) - .5) - .32) * 7),
  scatter: (r, c) => hash(r * 31 + c * 17) > .8 ? .5 + hash(r + c * 3) * .5 : hash(r * 7 + c) * .12,
  corner: (r, c, R, C) => Math.exp(-((c / (C - 1) - .88) ** 2 + (r / (R - 1 || 1) - .12) ** 2) / .02),
  flat: () => .12, none: () => 0
};
class Heat extends Actor {
  constructor(s, o) {
    super(s, o); this.tok = o.tokens; this.R = this.tok ? 1 : o.rows || 9; this.C = this.tok ? this.tok.length : o.cols || 9;
    this.cell = o.cell || (this.tok ? 1.05 : .34); this.maps = [{ t0: -1, dur: 0, v: this.vals("none") }]; this.removed = new Map();
    if (o.map) this.map(o.map, { at: (o.at || 0) + .6, color: o.color });
  }
  vals(m, opt) { const out = []; for (let r = 0; r < this.R; r++) for (let c = 0; c < this.C; c++) out.push(Array.isArray(m) ? (m[r * this.C + c] ?? 0) : typeof m === "function" ? m(r, c, this.R, this.C) : PATTERNS[m](r, c, this.R, this.C, opt)); return out; }
  /* set the heat: a pattern name (blob | edge | scatter | corner | flat | none), an array, or fn(row, col) */
  map(m, o = {}) { this.maps.push({ t0: this.s.T(o), dur: o.dur ?? 1.2, v: this.vals(m, o), color: o.color || "pink", label: o.label }); return this; }
  /* delete the k hottest cells of the current map (the deletion test) */
  remove(k, o = {}) { const v = this.maps[this.maps.length - 1].v, t0 = this.s.T(o); v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, k).forEach(([, i], j) => this.removed.set(i, t0 + j * (o.stagger ?? .05))); return this; }
  xy(r, c) { return [(c - (this.C - 1) / 2) * this.cell, ((this.R - 1) / 2 - r) * this.cell, 0]; }
  draw(g, t, A) {
    const S = this.S, W = (p) => this.w(p, t), o = this.o, h = this.cell * .46;
    let v = this.maps[0].v, color = "pink", label;
    for (const m of this.maps) { if (t <= m.t0) break; const k = EASE.io(clamp((t - m.t0) / Math.max(m.dur, 1e-6))); v = v.map((x, i) => lerp(x, m.v[i], k)); color = m.color || color; label = m.label; }
    const pic = o.picture ? (typeof o.picture === "function" ? o.picture : PATTERNS[o.picture]) : null;
    for (let r = 0; r < this.R; r++) for (let c = 0; c < this.C; c++) {
      const i = r * this.C + c, p = this.xy(r, c), rm = this.removed.has(i) ? clamp((t - this.removed.get(i)) / .4) : 0, x = v[i] * (1 - rm);
      const base = pic ? .12 + .5 * pic(r, c, this.R, this.C, o.pictureOpt) : .14;
      const q = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => W([p[0] + a, p[1] + b, 0]));
      g.poly(q, rm > .5 ? "rgba(40,8,14,.9)" : rgba(mixColor("#2a2540", "#e6e0ff", base), .9), rm > .5 ? rgba("red", .7) : rgba("glass", .16), A);
      if (x > .04) { g.poly(q.map((_, j) => W([p[0] + [-h, h, h, -h][j], p[1] + [-h, -h, h, h][j], x * .5])), rgba(color, .2 + .6 * x), null, A, .01, true); g.dot(W([p[0], p[1], x * .5]), Math.min(this.cell, .4) * .7 * S * x, color, A * x * .6); }
      if (this.tok) g.text(W([p[0], p[1], x * .5 + .03]), this.tok[c], .2 * S, { font: "mono", weight: 700, color: rm > .5 ? "red" : "text", alpha: A * (rm > .5 ? .5 : 1), dz: 1.2 });
    }
    const top = this.R / 2 * this.cell;
    if (o.label || label) g.text(W([0, top + .3, 0]), label || o.label, .18 * S, { font: "mono", color: label ? color : "muted", weight: 700, alpha: A });
    if (o.caption) g.text(W([0, -top - .3, 0]), o.caption, .16 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
  }
}
RUSH.actor("heat", Heat);

/* ---------- signal: recorded traces over time (EEG, neurons, any multichannel recording) ---------- */
class Signal extends Actor {
  constructor(s, o) { super(s, o); this.ch = o.channels || 6; this.wd = o.w || 5; this.names = o.names || []; }
  cy(i) { return ((this.ch - 1) / 2 - i) * (this.o.gap || .52); }
  /* highlight a time window [from,to] (0..1) on some channels */
  burst(o = {}) { this.event("burst", { dur: .8, ...o }, { ch: o.ch == null ? null : [].concat(o.ch), from: o.from ?? .4, to: o.to ?? .6, color: o.color || "gold", label: o.label }); return this; }
  /* recolour whole channels, e.g. the ones a model relies on */
  pick(ch, o = {}) { this.event("pick", { dur: .8, ...o }, { ch: [].concat(ch), color: o.color || "mint", label: o.label }); return this; }
  draw(g, t, A) {
    const S = this.S, W = (p) => this.w(p, t), o = this.o, w = this.wd, n = 70, bursts = this.events("burst", t), picks = this.events("pick", t);
    if (o.head !== false) {
      const hx = -w / 2 - 1.25;
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, b = (i + 1) / 40 * 6.283; g.line(W([hx + Math.cos(a) * .8, Math.sin(a) * .95, 0]), W([hx + Math.cos(b) * .8, Math.sin(b) * .95, 0]), "glass", .02 * S, .6 * A); }
      g.line(W([hx - .12, .93, 0]), W([hx, 1.12, 0]), "glass", .02 * S, .6 * A); g.line(W([hx + .12, .93, 0]), W([hx, 1.12, 0]), "glass", .02 * S, .6 * A);
      for (let i = 0; i < this.ch; i++) { const a = i / this.ch * 6.283 + .4, p = W([hx + Math.cos(a) * .5, Math.sin(a) * .6, .1]); let c = "violet"; for (const e of picks) if (e.ch.includes(i)) c = e.color; g.ball(p, .07 * S, c, A); g.line(p, W([-w / 2, this.cy(i), 0]), c, .01 * S, .25 * A, false); }
    }
    for (let i = 0; i < this.ch; i++) {
      let c = col((o.colors || [])[i] || "violet"), pk = 0; for (const e of picks) if (e.ch.includes(i)) { pk = this.k(e, t) * this.a(e, t); c = mixColor(c, col(e.color), pk); }
      const f = 1.3 + hash(i) * 2.5, pts = [];
      for (let j = 0; j <= n; j++) {
        const u = j / n, ph = u * 9 * f - g.time * (1.2 + hash(i + 3));
        let y = Math.sin(ph) * .1 + Math.sin(ph * 2.7 + i) * .06 + (hash(Math.floor(ph * 3) + i * 9) - .5) * .05, hot = 0, hc;
        for (const e of bursts) if ((!e.ch || e.ch.includes(i)) && u > e.from && u < e.to) { hot = this.k(e, t) * this.a(e, t); hc = e.color; y += Math.sin((u - e.from) / (e.to - e.from) * Math.PI) * Math.sin(ph * 4) * .2 * hot; }
        pts.push({ p: W([-w / 2 + u * w, this.cy(i) + y, 0]), hot, hc });
      }
      for (let j = 0; j < n; j++) { g.line(pts[j].p, pts[j + 1].p, pts[j].hot > .3 ? pts[j].hc : c, (.02 + .02 * pts[j].hot + .012 * pk) * S, A * (.55 + .45 * Math.max(pts[j].hot, pk))); }
      if (this.names[i]) g.text(W([w / 2 + .15, this.cy(i), 0]), this.names[i], .16 * S, { font: "mono", color: c, weight: 700, align: "left", alpha: A });
    }
    for (const e of bursts) {
      const k = this.k(e, t) * this.a(e, t) * A, top = this.cy(0) + .45, bot = this.cy(this.ch - 1) - .45, x0 = -w / 2 + e.from * w, x1 = -w / 2 + e.to * w;
      g.poly([[x0, bot, -.02], [x1, bot, -.02], [x1, top, -.02], [x0, top, -.02]].map(W), rgba(e.color, .1), rgba(e.color, .6), k, .015, true);
      if (e.label) g.text(W([(x0 + x1) / 2, top + .22, 0]), e.label, .17 * S, { font: "mono", color: e.color, weight: 700, alpha: k, bg: true });
    }
    for (const e of picks) if (e.label) g.text(W([w / 2 + .15, this.cy(e.ch[0]) + .28, 0]), e.label, .16 * S, { font: "mono", color: e.color, weight: 700, align: "left", alpha: this.k(e, t) * this.a(e, t) * A, bg: true });
    if (o.label) g.text(W([0, this.cy(this.ch - 1) - .6, 0]), o.label, .17 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
  }
}
RUSH.actor("signal", Signal);

/* ---------- graph: nodes and edges (GNN inputs, circuits, causal graphs, molecules) ---------- */
class Graph extends Actor {
  constructor(s, o) {
    super(s, o);
    const n = typeof o.nodes === "number" ? o.nodes : (o.nodes || []).length || 10, seed = o.seed || 1, R = o.r || 1.9;
    this.nodes = Array.from({ length: n }, (_, i) => {
      const d = typeof o.nodes === "object" ? o.nodes[i] : {}, a = i * 2.39996 + seed, r = R * Math.sqrt((i + .6) / n);
      return { label: typeof d === "string" ? d : d.label, pos: d.pos || [Math.cos(a) * r, Math.sin(a) * r * .8, (hash(i + seed) - .5) * (o.flat ? 0 : 1.2)], color: d.color };
    });
    this.edges = o.edges || this.auto(n, seed);
  }
  auto(n, seed) { const e = []; for (let i = 1; i < n; i++) { e.push([i, Math.floor(hash(i * 3 + seed) * i)]); if (hash(i * 5 + seed) > .6) e.push([i, Math.floor(hash(i * 11 + seed) * i)]); } return e.filter(([a, b]) => a !== b); }
  nodeAt(i, t = this.born) { return this.w(this.nodes[i].pos, t); }
  /* highlight a set of nodes and the edges among them: the explanation subgraph, the circuit */
  select(idx, o = {}) { this.event("select", { dur: .8, ...o }, { idx: [].concat(idx), color: o.color || "mint", label: o.label, fadeRest: o.fadeRest ?? .25 }); return this; }
  /* light runs along a path of nodes */
  pulse(path, o = {}) { this.event("pulse", { dur: 1.6, ...o }, { path, color: o.color || "gold", loop: o.loop }); return this; }
  /* remove nodes (ablation, pruning) */
  drop(idx, o = {}) { this.event("drop", { dur: .6, ...o }, { idx: [].concat(idx) }); return this; }
  draw(g, t, A) {
    const S = this.S, o = this.o, P = (i) => this.w(this.nodes[i].pos, t), sel = this.events("select", t), drops = this.events("drop", t);
    const st = this.nodes.map(() => ({ on: 0, c: null, drop: 0 })); let rest = 1;
    for (const e of sel) { const k = this.k(e, t) * this.a(e, t); rest = Math.min(rest, lerp(1, e.fadeRest, k)); for (const i of e.idx) if (st[i]) { st[i].on = k; st[i].c = e.color; } }
    for (const e of drops) for (const i of e.idx) if (st[i]) st[i].drop = this.k(e, t) * this.a(e, t);
    for (const [a, b] of this.edges) {
      const on = Math.min(st[a].on, st[b].on), dr = Math.max(st[a].drop, st[b].drop);
      g.line(P(a), P(b), on > .05 ? st[a].c : "glass", (.016 + .03 * on) * S, A * (on > .05 ? .9 * on : .38 * rest) * (1 - dr), on > .05);
    }
    this.nodes.forEach((nd, i) => {
      const s2 = st[i], c = s2.on > .05 ? s2.c : nd.color || "violet", a = A * (s2.on > .05 ? 1 : rest) * (1 - .85 * s2.drop);
      g.ball(P(i), ((o.nodeR || .11) + .05 * s2.on) * S, s2.drop > .5 ? "dim" : c, a);
      if (nd.label) g.text(add(P(i), [0, .3 * S, 0]), nd.label, .17 * S, { font: "mono", weight: 700, color: c, alpha: a, bg: true });
      if (s2.drop > .05) { const r = .15 * s2.drop, p = P(i); g.line(add(p, [-r, -r, 0]), add(p, [r, r, 0]), "red", .035 * S, A); g.line(add(p, [-r, r, 0]), add(p, [r, -r, 0]), "red", .035 * S, A); }
    });
    for (const e of sel) if (e.label) { const p = e.idx.map(P).reduce((m, q) => add(m, q), [0, 0, 0]); let top = -9; e.idx.forEach((i) => top = Math.max(top, P(i)[1])); g.text([p[0] / e.idx.length, top + .55 * S, p[2] / e.idx.length], e.label, .18 * S, { font: "mono", color: e.color, weight: 700, alpha: this.k(e, t) * this.a(e, t) * A, bg: true }); }
    for (const e of this.events("pulse", t)) {
      const segs = e.path.length - 1; let k = this.k(e, t); if (e.loop && k >= 1) k = ((t - e.t0) / e.dur) % 1;
      const a = this.a(e, t) * A, f = EASE.lin(k) * segs, i = Math.min(Math.floor(f), segs - 1);
      for (let j = 0; j < Math.min(f, segs); j++) g.line(P(e.path[j]), j + 1 <= f ? P(e.path[j + 1]) : mix3(P(e.path[j]), P(e.path[j + 1]), f - j), e.color, .04 * S, a);
      g.ball(mix3(P(e.path[i]), P(e.path[i + 1]), clamp(f - i)), .1 * S, e.color, a);
    }
    if (o.label) g.text(this.w([0, -(o.labelY ?? 2.1), 0], t), o.label, .18 * S, { font: "mono", color: "muted", weight: 700, alpha: A });
  }
}
RUSH.actor("graph", Graph);
})();
