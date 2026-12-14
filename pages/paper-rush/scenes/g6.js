"use strict";
/* Group 6: representational geometry, attribution methods, concept bottlenecks. */
(function () {
const U = RUSH.util, { clamp, lerp, EASE, hash, gauss, rgba, mix3, bez, add } = U;
const MONO = { font: "mono", weight: 700 };

/* a horizontal level bar without a number: for results the abstract gives no number for. pos = left end */
function meter(s, o) {
  const a = s.custom({ pos: o.pos, at: o.at, draw: (g, lt, A, self, t) => {
    const v = self.val("v", t), w = o.w || 2, h = o.h || .13, W = (p) => self.w(p, t), c = self.val("c", t);
    g.poly([[0, -h, 0], [w, -h, 0], [w, h, 0], [0, h, 0]].map(W), rgba("glass", .07), rgba("glass", .45), A);
    if (v > .01) g.poly([[0, -h, .01], [w * v, -h, .01], [w * v, h, .01], [0, h, .01]].map(W), rgba(c, .75), null, A, .01, true);
    g.dot(W([w * v, 0, .02]), .09, c, A * .8);
    if (o.label) g.text(W([0, h + .24, 0]), o.label, o.size || .17, { ...MONO, color: o.labelColor || "muted", align: "left", alpha: A });
    if (o.lo) g.text(W([0, -h - .2, 0]), o.lo, .13, { ...MONO, color: "dim", align: "left", alpha: A });
    if (o.hi) g.text(W([w, -h - .2, 0]), o.hi, .13, { ...MONO, color: "dim", align: "right", alpha: A });
  } });
  a.track("v", 0); a.track("c", U.col(o.color || "mint"));
  a.level = (v, q = {}) => a.set("v", v, { dur: 1, ...q });
  a.tint = (c, q = {}) => a.set("c", U.col(c), q);
  if (o.v != null) a.level(o.v, { at: (o.at || 0) + .3 });
  return a;
}
/* a dashed or solid rectangle outline in the xy plane. pos = centre */
function frame(s, o) {
  return s.custom({ pos: o.pos, at: o.at, draw: (g, lt, A, self, t) => {
    const w = o.w / 2, h = o.h / 2, W = (p) => self.w(p, t), k = EASE.out(clamp(lt / .8)), c = o.color || "gold";
    const q = [[-w, -h, .05], [w, -h, .05], [w, h, .05], [-w, h, .05]].map(W);
    for (let i = 0; i < 4; i++) g.line(q[i], mix3(q[i], q[(i + 1) % 4], k), c, .03, A);
    if (o.label) g.text(W([0, (o.below ? -h - .25 : h + .25), .05]), o.label, .17, { ...MONO, color: c, alpha: A * k, bg: true });
  } });
}

/* a closed curve from fn(angle) -> local point */
function loop(s, o) {
  return s.custom({ pos: o.pos, at: o.at, draw: (g, lt, A, self, t) => {
    const k = EASE.io(clamp(lt / (o.dur || 1))), n = 48, pts = [];
    for (let i = 0; i <= n; i++) pts.push(self.w(o.fn(i / n * 6.2832), t));
    g.path(pts, o.color || "mint", o.w || .04, A, k);
    if (o.label) g.text(self.w(o.labelAt || [0, 0, 0], t), o.label, .18, { ...MONO, color: o.color || "mint", alpha: A * k, bg: true });
  } });
}

/* heat pattern: a soft spot with a chosen peak */
const spot = (cx, cy, sg, amp = .65) => (r, c, R, C) => amp * Math.exp(-(((c / (C - 1) - cx) ** 2 + (r / (R - 1 || 1) - cy) ** 2) / (2 * sg * sg)));
/* a prompt card (own version: its text always draws in front of the card) */
function card(s, o) {
  const ans = [];
  const a = s.custom({ pos: o.pos, at: o.at, draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), w = o.w || 4.4, sz = o.size || .2, n = Math.floor(w / (sz * .62)) - 3;
    const an = ans.filter((e) => t >= e.t0).pop(), L1 = RUSH.wrap(o.text, n), L2 = an ? RUSH.wrap(an.text, n) : [];
    const h = (L1.length + (an ? L2.length + .5 : 0)) * sz * 1.5 + .62, T = { font: "mono", weight: 600, align: "left", dz: 1.5 };
    g.poly([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, -h, 0], [-w / 2, -h, 0]].map(W), "rgba(13,11,22,.86)", rgba("glass", .38), A, .014);
    if (o.title) g.text(W([w / 2 - .18, -.19, 0]), o.title, .14, { ...MONO, color: "muted", align: "right", alpha: A, dz: 1.5 });
    let y = -.5 - sz * .4; const left = -w / 2 + .22;
    const put = (lines, k, color, who) => { let shown = Math.floor(k * lines.join(" ").length + .5); lines.forEach((line, i) => {
      const part = line.slice(0, Math.max(0, shown)); shown -= line.length + 1;
      if (i === 0) g.text(W([left, y, 0]), who, sz, { ...T, color, alpha: A * .7 });
      g.text(W([left + sz * 1.1, y, 0]), part, sz, { ...T, color, alpha: A }); y -= sz * 1.5; }); };
    put(L1, clamp((lt - .2) / 1), "text", "›");
    if (an) { y -= sz * .5; put(L2, clamp((t - an.t0) / .6), an.color, "»"); }
  } });
  a.answer = (text, q = {}) => { ans.push({ text, color: q.color || "mint", t0: s.T(q) }); ans.sort((x, y) => x.t0 - y.t0); return a; };
  return a;
}
/* a curved arrow between two world points */
function arc(s, o) {
  return s.custom({ at: o.at, draw: (g, lt, A) => {
    const k = EASE.io(clamp(lt / (o.dur || 1))), a = o.from, b = o.to, L = o.lift ?? 1, c = add(mix3(a, b, .5), [0, L, o.dz ?? .3]), col = o.color || "mint", w = o.w || .04;
    g.curve(a, c, b, col, w, A * .9, k);
    if (k >= 1) { g.dot(bez(a, c, b, (g.time * .5) % 1), .09, col, A); g.arrow(bez(a, c, b, .9), b, col, Math.max(w, .05), A, 1); }
    if (o.label) g.text(add(bez(a, c, b, .5), [0, L > 0 ? .28 : -.28, 0]), o.label, .17, { ...MONO, color: col, alpha: A * k, bg: true });
  } });
}

/* Parameter symmetries determine representational geometry in overparameterized nonlinear networks */
RUSH.scene("150568", (s) => {
  s.at("training");
  const grp = () => [{ n: 70, spread: .5, color: "violet" }, { n: 40, spread: .5, color: "violet" }, { n: 40, spread: .5, color: "violet" }];
  const a = s.cloud({ pos: [-4, 2.6, 0], scale: 1.5, groups: grp(), label: "NETWORK A · HIDDEN LAYER", spin: 0, labelY: 1.55 });
  const b = s.cloud({ pos: [2.4, 2.6, 0], scale: 1.5, groups: grp(), label: "NETWORK B · HIDDEN LAYER", spin: 0, labelY: 1.55 });
  const sf = s.label({ text: "SAME FUNCTION", pos: [-.9, 2.6, 0], color: "mint", size: .24, bg: true });
  s.shot([-.6, 2.6, 0], 12.5, { dur: 0 });

  s.beat("case", "Two networks compute exactly the same function. One weight symmetry later, B looks different inside.");
  s.orb({ from: [-.9, 3.2, 0], to: [2.4, 3, 0], color: "gold", label: "parameter symmetry", at: .8, dur: 1.4 }).hide({ at: 2.4 });
  b.arrange([{ spread: .85 }, { spread: .85 }, { spread: .85 }], { at: 2.2, dur: 1.6 });

  s.beat("experiment", "Every known parameter symmetry acts on features in three ways: scale, duplicate, add.", 6);
  s.shot([3.9, 2.5, 0], 9.4);
  sf.hide({ at: 0 });
  const g0 = { spread: .45, at: [-.5, 0, 0] }, L = [];
  b.arrange([g0, { spread: .85 }, { spread: .85 }], { at: .3, dur: 1.2 });
  L.push(s.label({ text: "SCALING", pos: [1.6, 4.5, .3], color: "gold", at: .6, bg: true }));
  b.arrange([g0, { spread: .3, at: [1.3, .8, 0] }, { spread: .85 }], { at: 1.9, dur: 1.2 });
  L.push(s.label({ text: "DUPLICATION", pos: [6.3, 3.8, .3], color: "gold", at: 2.2, bg: true }));
  b.arrange([g0, { spread: .3, at: [1.3, .8, 0] }, { spread: .3, at: [1.3, -.9, 0] }], { at: 3.5, dur: 1.2 });
  L.push(s.label({ text: "ADDITION", pos: [6.1, 1.25, .3], color: "gold", at: 3.8, bg: true }));

  s.beat("result", "Geometry = task-linked features plus symmetry noise. Similarity of A and B can fall without limit.", 6.5);
  s.shot([-.6, 2.7, 0], 12.5);
  s.label({ text: "SAME FUNCTION", pos: [-.9, 2.6, 0], color: "mint", size: .24, bg: true, at: .6 });
  L.forEach((l) => l.hide());
  b.paint(0, "mint", { at: .4 }); a.paint("all", "mint", { at: .4 }); b.paint(1, "pink", { at: .8 }); b.paint(2, "pink", { at: .8 });
  const m = meter(s, { pos: [-2.2, 5.2, 0], w: 2.6, label: "SIMILARITY A ↔ B", lo: "0", hi: "1", color: "mint", at: .3 });
  m.level(.95, { at: .5, dur: .5 }); m.level(.1, { at: 1.6, dur: 1.6 }); m.tint("pink", { at: 1.6, dur: 1.6 });
  b.arrange([g0, { spread: .42, at: [1.3, .8, 0] }, { spread: .42, at: [1.3, -.9, 0] }], { at: 1.6, dur: 1.6 });
  s.label({ text: "PRIVILEGED GEOMETRY: WEIGHT FEATURES BY IMPORTANCE", pos: [-.6, -.45, 0], color: "mint", at: 3.8, bg: true, size: .19 });
  b.arrange([{ spread: .5, at: [0, 0, 0] }, { spread: .2, at: [1.3, .8, 0] }, { spread: .2, at: [1.3, -.9, 0] }], { at: 4, dur: 1.4 });
  b.paint(1, "#1c1828", { at: 4.2 }); b.paint(2, "#1c1828", { at: 4.2 });
  m.level(.92, { at: 4.2, dur: 1.2 }); m.tint("mint", { at: 4.2, dur: 1.2 });

  s.beat("limit", "This is theory for known parameter symmetries. The abstract reports no tests on trained models.");
  s.shot([-.6, 2.3, 0], 14.5);
  s.fence({ pos: [-.6, -.9, -.5], w: 12.6, h: 6.7, inside: "known parameter symmetries · analytic bounds", outside: ["unknown symmetries", "trained large models"], at: .4 });
  s.try("Rescale and duplicate hidden units of a small MLP so its function is unchanged, then compare CKA before and after.", "laptop · 1 hour");
});

/* DD-CAM: Minimal Sufficient Explanations for Vision Models Using Delta Debugging */
RUSH.scene("151520", (s) => {
  s.at("explain");
  const wide = (r, c, R, C) => clamp(.12 + .42 * Math.exp(-(((c / (C - 1) - .5) ** 2 + (r / (R - 1) - .5) ** 2) / .28)) - hash(r * 5 + c) * .1);
  const img = s.heat({ pos: [-3.6, 2.7, 0], picture: "blob", pictureOpt: { cx: .4, cy: .55, s: .2 }, label: "INPUT IMAGE", cell: .38 });
  const keep = [3, 8, 16, 21], unitMap = (r, c, R, C) => keep.includes(r * C + c) ? .25 : .32 + hash(r * 9 + c) * .2;
  const un = s.heat({ pos: [2.6, 2.7, 0], rows: 4, cols: 6, cell: .62, label: "INTERNAL UNITS · TOY EXAMPLE" });
  const pred = s.label({ text: "prediction: class A", pos: [2.6, 4.75, 0], color: "text", size: .24, bg: true });
  s.shot([-.5, 2.7, 0], 12.5, { dur: 0 });

  s.beat("case", "A CAM heatmap adds up every internal unit, also the incidental ones. The map is diffuse.");
  un.map(unitMap, { color: "violet", at: .5 });
  for (let i = 0; i < 5; i++) s.orb({ from: [2.6 - 1.5, 1.6 + i * .5, 0], to: [-3.6 + 1.6, 1.9 + i * .4, 0], color: "violet", r: .08, at: 1.2 + i * .2, dur: 1.2, arc: .6 }).hide({ at: 2.6 + i * .2 });
  img.map(wide, { color: "pink", label: "CAM · ALL UNITS", at: 2.2 });

  s.beat("experiment", "DD-CAM deletes units while the prediction holds. It stops when no single unit can go.", 6.5);
  s.shot([2.9, 2.9, 0], 7.4, { yaw: 4 });
  un.remove(20, { at: .7, stagger: .16 });
  pred.say("prediction: class A  ✓ unchanged", { at: 1.2, color: "mint" });
  un.map((r, c, R, C) => keep.includes(r * C + c) ? .8 : 0, { color: "mint", label: "1-MINIMAL SUFFICIENT SET", at: 4.3 });

  s.beat("result", "Strongest method on most faithfulness cells. On chest X-ray boxes, IoU rises about 45%.", 6);
  s.shot([.5, 2.7, 0], 13.4);
  un.move([1.4, 2.7, 0], { dur: 1.4 }); pred.hide();
  img.map("blob", { cx: .4, cy: .55, s: .13, color: "mint", label: "DD-CAM · ONE REGION", at: .5 });
  s.stat({ text: "13 / 18", sub: "FAITHFULNESS CELLS WON\nVS 13 BASELINES", pos: [5.2, 4.1, 0], size: .7, at: 1.6 });
  s.stat({ text: "+45% IoU", sub: "+22% F1 · NIH CHESTX-RAY14\nVS STRONGEST BASELINE", pos: [5.2, 1.9, 0], size: .5, at: 2.8 });

  s.beat("limit", "1-minimal means no single unit can go. The abstract does not claim the smallest possible set.");
  s.shot([.6, 2.6, 0], 16);
  s.fence({ pos: [.6, .1, -.5], w: 13.8, h: 5.3, inside: "2,000 ImageNet images · 8 CNN and ViT models · 1 X-ray set", outside: ["globally smallest subset", "non-vision models"], at: .4 });
  s.try("On a small ResNet, zero feature maps of the last conv layer one at a time and keep only those whose removal flips the class.", "1 GPU · an afternoon");
});

/* Backdoor Attacks Rerouted: BatchNorm as a Sink for Adversarial Signals */
RUSH.scene("155957", (s) => {
  s.at("training");
  const m = s.tower({ layers: 6, tokens: ["px", "px", "px", "trig"], pos: [-1.6, 0, 0], label: "CNN CLASSIFIER · SCHEMATIC" });
  s.shot([-1.6, 2.6, 0], 9.6, { dur: 0 });

  s.beat("case", "A small trigger in the image sends the CNN to the attacker's class. Clean inputs stay correct.");
  m.flow({ col: [0, 1, 2], at: .5 });
  m.flow({ col: 3, color: "pink", at: .9, dur: 2 });
  m.out("attacker's class", { at: 3, color: "red", size: .32, col: 3 });

  s.beat("experiment", "Theory traces the trigger into BatchNorm: its affine parameters and its running statistics.", 6);
  s.shot([-2.2, 2.6, 0], 10, { yaw: 7 });
  [1, 4].forEach((l, i) => { m.light({ layer: l, color: "pink", label: "BATCHNORM", side: -1, at: .5 + i * .7 }); m.node({ col: 3, layer: l, color: "pink", at: .8 + i * .7, label: i === 1 ? "trigger signal" : "" }); });

  s.beat("result", "Re-estimate the batch statistics at inference. Attack success falls from 100% to about 1%.", 6.5);
  s.shot([.9, 2.6, 0], 14);
  s.orb({ from: [-6.2, 4.6, 0], to: [-4.2, 2.6, 0], color: "gold", label: "re-estimate BN statistics", at: .3, dur: 1.2 }).hide({ at: 2.2 });
  m.clear({ at: 1.5, type: "light" }); m.clear({ at: 1.5, type: "node" });
  [1, 4].forEach((l, i) => m.light({ layer: l, color: "mint", label: "BN · NEW STATS", side: -1, at: 1.7 + i * .2 }));
  m.flow({ col: 3, color: "glass", at: 2, dur: 1.2 });
  m.out("true class", { at: 3.1, color: "mint", size: .32, col: 3 });
  s.bars({ pos: [5.2, .6, 0], gap: 2, w: .7, h: 2.8, max: 100, unit: "%", decimals: 0, title: "ATTACK SUCCESS RATE", at: 2.6, items: [
    { label: "BACKDOORED", v: 100, color: "pink" }, { label: "BN RE-ESTIMATED", v: 1, color: "mint" }] });
  s.label({ text: "NO RETRAINING", pos: [5.2, 4.85, 0], color: "muted", at: 4, size: .18 });

  s.beat("limit", "Tested on CNN classifiers with BatchNorm against eleven attacks. Other normalisations are not covered.");
  s.shot([.9, 2.5, 0], 16.5);
  s.fence({ pos: [.9, -.2, -.5], w: 14.6, h: 5.7, inside: "CNNs with BatchNorm · 8 black-box + 3 explanation-aware attacks", outside: ["LayerNorm models", "attacks that adapt to the defense"], at: .4 });
  s.try("Backdoor a small ResNet with a patch trigger, then recompute BN statistics on the incoming batch and re-measure attack success.", "1 GPU · an afternoon");
});

/* OceanCBM: A Concept Bottleneck Model for Mechanistic Interpretability in Ocean Forecasting */
RUSH.scene("150573", (s) => {
  s.at("training");
  const g = s.gate({ pos: [0, 4.1, 0], input: "ocean state", inputLabel: "INPUT FIELDS", concepts: ["physics 1", "physics 2", "physics 3", "free"], values: [.7, .35, .55, 0],
    colors: ["mint", "mint", "mint", "violet"], name: "CONCEPT LAYER", outputLabel: "MIXED LAYER HEAT CONTENT" });
  s.shot([0, 4, 0], 10.8, { dur: 0 });
  /* five ensemble members as profiles over the four concepts */
  const runs = (x0, color, spreadName, title) => s.custom({ pos: [x0, .3, 0], at: .4, draw: (gg, lt, A, self, t) => {
    const W = (p) => self.w(p, t), sp = self.val("sp", t), w = 3, h = 1.5, base = [.7, .35, .55, .45];
    gg.poly([[-.25, -.2, 0], [w + .25, -.2, 0], [w + .25, h + .2, 0], [-.25, h + .2, 0]].map(W), "rgba(13,11,22,.55)", rgba("glass", .22), A);
    for (let c = 0; c < 4; c++) { gg.line(W([c, 0, .01]), W([c, h, .01]), "glass", .012, .3 * A, false); gg.text(W([c, -.38, .01]), ["P1", "P2", "P3", "FREE"][c], .14, { ...MONO, color: "muted", alpha: A }); }
    for (let r = 0; r < 5; r++) { const pts = base.map((v, c) => W([c, clamp(v + (hash(r * 7 + c * 3 + x0) - .5) * 1.3 * sp, .04, .96) * h, .02])); gg.path(pts, color, .03, A * .85, clamp(lt - .3 - r * .15)); pts.forEach((p) => gg.dot(p, .06, color, A * clamp(lt - .5))); }
    gg.text(W([w / 2, h + .45, 0]), title, .16, { ...MONO, color, alpha: A });
  } });

  s.beat("case", "A network forecasts mixed layer heat content, a precursor of marine heatwaves. Which physics drove it?");
  g.out("forecast", { at: 2, color: "text" });

  s.beat("experiment", "Prescribed physics concepts are supervised. One free concept is left open for the remaining processes.", 6);
  s.shot([0, 4.1, 0], 10.4, { yaw: -6 });
  const l1 = s.label({ text: "PRESCRIBED · FROM FLUID DYNAMICS", pos: [-.3, 5.95, 0], color: "mint", at: .5, size: .17, bg: true });
  g.setc(3, .45, { at: 1.8, dur: 1.2 });
  const l2 = s.label({ text: "FREE · UNSUPERVISED", pos: [-.3, 2.75, 0], color: "violet", at: 2, size: .17, bg: true });
  g.out("forecast ✓", { at: 3.4, color: "mint" });

  s.beat("result", "Across ensemble seeds, the mixed model learns the same concepts. Baselines of similar skill do not.", 6.5);
  s.shot([0, 2.7, 0], 12.2);
  l1.hide(); l2.hide();
  s.label({ text: "5 SEEDS · CONCEPT VALUES · SCHEMATIC", pos: [0, 2.75, 0], color: "muted", size: .17, at: .3 });
  const r1 = runs(-4.4, U.col("pink"), "sp", "PREDICTION-ONLY / PRESCRIPTION-ONLY"); r1.track("sp", 1);
  const r2 = runs(1.4, U.col("mint"), "sp", "MIXED SUPERVISION (OCEANCBM)"); r2.track("sp", 1); r2.set("sp", .06, { at: 2.2, dur: 1.6 });

  s.beat("limit", "One target: mixed layer heat content. Skill is comparable to the benchmarks, not higher.");
  s.shot([0, 2.5, 0], 14);
  s.fence({ pos: [0, -.5, -.5], w: 11.4, h: 6.3, inside: "one ocean target · ensemble of initialisations", outside: ["other ocean variables", "what the free concept means"], at: .4 });
  s.try("Train a small CBM with one unsupervised concept on a toy PDE, over 5 seeds. Compare concept agreement with and without it.", "1 GPU · 1 day");
});

/* Data-Free Metrics Are Not Invariant Under Functionality-Preserving Reparametrisations */
RUSH.scene("152919", (s) => {
  s.at("training");
  const m = s.tower({ layers: 6, tokens: ["x", "x", "x"], pos: [-2.6, 0, 0] });
  const robust = [1, 4];
  /* one data-free score per layer, drawn beside the layer it scores */
  const sc = s.custom({ pos: [0, 0, 0], at: .3, draw: (g, lt, A, self, t) => {
    const x0 = 0, w = 3.4, rnd = self.val("rnd", t);
    g.poly([[x0 + w * .38, .7, -.02], [x0 + w * .62, .7, -.02], [x0 + w * .62, 4.3, -.02], [x0 + w * .38, 4.3, -.02]], rgba("mint", .08), rgba("mint", .5), A);
    g.text([x0 + w * .5, 4.55, 0], "'GOOD' RANGE", .16, { ...MONO, color: "mint", alpha: A });
    g.text([x0 + w * .5, .3, 0], "DATA-FREE SCORE PER LAYER", .16, { ...MONO, color: "muted", alpha: A });
    for (let l = 0; l < 6; l++) {
      const y = .55 + (l + .5) * .6, rb = robust.includes(l);
      let v = .44 + hash(l * 3.3) * .12; if (rb) v = clamp(v + rnd * (.42 * Math.sin(g.time * 2.3 + l * 2.1) + .12 * Math.sin(g.time * 5.1 + l)), .04, .98);
      const c = rb && rnd > .05 ? (v > .38 && v < .62 ? "gold" : "pink") : "violet", k = clamp(lt * 2 - l * .2);
      g.line([x0, y, 0], [x0 + w, y, 0], "glass", .012, .25 * A, false);
      g.line([x0, y, 0], [x0 + w * v * k, y, 0], c, .07, A * .9);
      g.ball([x0 + w * v * k, y, 0], .09, c, A);
    }
  } });
  sc.track("rnd", 0);
  s.shot([.3, 2.6, 0], 10.6, { dur: 0 });

  s.beat("case", "Random matrix theory scores each layer from its weights alone. A 'good' range should mean a good model.");
  m.flow({ col: "all", at: .5 });
  m.out("output", { at: 2.2, color: "text", size: .34 });

  s.beat("experiment", "Some layers can be re-randomised without changing what the model does. Re-randomise exactly those.", 6);
  s.shot([-.3, 2.6, 0], 10.6, { yaw: 6 });
  robust.forEach((l, i) => m.light({ layer: l, color: "gold", label: i === 1 ? "ROBUST LAYERS" : "", side: -1, at: .5 + i * .35 }));
  s.orb({ from: [-6, 4.9, 0], to: [-4.6, 3.4, 0], color: "gold", label: "re-randomise", at: .4, dur: 1 }).hide({ at: 2 });
  m.flow({ col: "all", color: "mint", at: 2.4, dur: 1.4 });
  m.out("same output ✓", { at: 3.8, color: "mint", size: .34 });

  s.beat("result", "The function is unchanged, but the scores of those layers move to arbitrary values.", 6);
  s.shot([-.1, 2.7, 0], 11.4, { yaw: -5 });
  sc.set("rnd", 1, { at: .4, dur: 1.2 });
  s.label({ text: "SAME FUNCTION · ARBITRARY SCORE", pos: [1.7, 5.15, 0], color: "pink", at: 2.2, bg: true, size: .2 });

  s.beat("limit", "Shown for RMT-based data-free metrics. Metrics that use data are outside this result.");
  s.shot([.3, 2.5, 0], 13);
  s.fence({ pos: [.3, -.1, -.5], w: 10.8, h: 5.6, inside: "RMT metrics · several architectures and scales", outside: ["data-dependent metrics", "critical layers"], at: .4 });
  s.try("Re-initialise one robust layer of a small pretrained model, confirm accuracy is unchanged, then recompute a spectral score of its weights.", "1 GPU · an afternoon");
});

/* Deep Minds and Shallow Probes */
RUSH.scene("152977", (s) => {
  s.at("unembed");
  const K = 1.3, shear = (p) => [p[0] + .7 * p[1], p[1] * .75, p[2]];
  const grp = () => [{ n: 34, spread: .3, color: "blue" }, { n: 90, color: "violet" }];
  const a = s.cloud({ pos: [-3.3, 2.7, 0], scale: K, groups: grp(), label: "MODEL A · FINAL-LAYER STATES · TOY EXAMPLE", spin: 0, labelY: 1.85 });
  a.shape("ring", { group: 1, r: 1.3, jitter: .09, dur: 0 });
  s.shot([-3.3, 2.5, 0], 9.4, { dur: 0 });

  s.beat("case", "One class sits inside the other. A linear probe on these final-layer states cannot separate them.");
  a.plane({ normal: [1, 0, .12], size: 1.1, color: "pink", at: 1.2 });
  const lp = s.label({ text: "linear probe ✗", pos: [-3.3, 4.75, 0], color: "pink", bg: true, at: 1.6 });

  s.beat("experiment", "Equivalent models differ by an affine change of hidden coordinates. A valid probe must survive it.", 6);
  s.shot([0, 2.7, 0], 12.6);
  const b = s.cloud({ pos: [3.3, 2.7, 0], scale: K, groups: grp(), label: "MODEL B · SAME READOUT, NEW COORDINATES", spin: 0, labelY: 1.85, at: .9 });
  b.shape("ring", { group: 1, r: 1.3, jitter: .09, dur: 0 });
  s.orb({ from: [-1.5, 3.2, 0], to: [1.6, 3.2, 0], color: "gold", label: "affine map", at: 1.2, dur: 1.4 }).hide({ at: 3.4 });
  b.push(b.last().map(shear), { at: 2.4, dur: 1.6 });

  s.beat("result", "Linear probes are degree 1 of a unique stable hierarchy. Degree 2 finds the class in both models.", 6.5);
  a.clear({ type: "plane" }); lp.hide();
  const circ = (q) => [Math.cos(q) * .78 * K, Math.sin(q) * .66 * K, .1];
  loop(s, { pos: [-3.3, 2.7, 0], fn: circ, color: "mint", label: "degree-2 probe ✓", labelAt: [0, 1.25 * K, 0], at: .5 });
  loop(s, { pos: [3.3, 2.7, 0], fn: (q) => { const p = circ(q); return [p[0] + .7 * p[1], p[1] * .75, .1]; }, color: "mint", label: "same probe family ✓", labelAt: [.6, 1.05 * K, 0], at: 1.6 });
  s.arrow({ from: [-1.7, 4.9, 0], to: [1.7, 4.9, 0], color: "mint", label: "monitor transfers via the probe-visible quotient", labelAt: .5, labelOff: [0, .32, 0], at: 3.2, size: .18 });

  s.beat("limit", "The exact theory covers the final readout layer only. Earlier layers are an open direction.");
  s.shot([0, 2.6, 0], 14.5);
  s.fence({ pos: [0, -.3, -.5], w: 12.8, h: 6, inside: "final readout layer · synthetic and real tasks", outside: ["earlier layers", "probes of degree > 2"], at: .4 });
  s.try("Train linear and quadratic probes on last-layer states of two small models, then test transfer after an affine alignment.", "1 GPU · an afternoon");
});

/* Rare Events, Real Signals: Functional Ensembles as Units of Computation in Deep Spiking Networks */
RUSH.scene("153510", (s) => {
  s.at("residual");
  const N = 8, W0 = 6.4, ev = [.3, .76];
  /* spike raster: rows are neurons of one ensemble, ticks are spikes */
  const ras = s.custom({ pos: [-4.6, 2.2, 0], draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), sweep = clamp(lt / 2.4), dn = self.val("down", t);
    for (let r = 0; r < N; r++) {
      const y = r * .34;
      g.line(W([0, y, 0]), W([W0, y, 0]), "glass", .01, .2 * A, false);
      for (let j = 0; j < 9; j++) { const u = hash(r * 17 + j * 5.3); if (u < sweep) g.line(W([u * W0, y - .1, 0]), W([u * W0, y + .1, 0]), "violet", .03, .8 * A); }
      ev.forEach((u, e) => { if (hash(r * 3 + e * 7) > .14 && u < sweep) { const x = (u + (hash(r + e) - .5) * .012) * W0; g.line(W([x, y - .12, 0]), W([x, y + .12, 0]), "gold", .045, A); } });
    }
    g.text(W([0, N * .34 + .62, 0]), "8 NEURONS OF ONE 1FC ENSEMBLE · LAYER L−1", .16, { ...MONO, color: "muted", align: "left", alpha: A });
    g.text(W([W0, -.3, 0]), "time →", .15, { ...MONO, color: "dim", align: "right", alpha: A });
    if (dn > .01) {
      const y = -1.0;
      g.line(W([0, y, 0]), W([W0, y, 0]), "glass", .012, .3 * A * dn, false);
      g.text(W([0, y + .3, 0]), "DOWNSTREAM NEURON · LAYER L", .16, { ...MONO, color: "mint", align: "left", alpha: A * dn });
      ev.forEach((u, e) => { const x = (u + .025) * W0, k = clamp(dn * 2 - e * .6); g.line(W([x, y - .16, 0]), W([x, y + .16, 0]), "mint", .06, A * k); g.arrow(W([u * W0, -.25, 0]), W([x, y + .25, 0]), "mint", .03, A * k * .8, k); });
    }
  } });
  ras.track("down", 0);
  s.shot([-1.4, 3.5, 0], 9.2, { dur: 0 });

  s.beat("case", "In a spiking ResNet most spikes are scattered. Rarely, almost a whole group of neurons fires together.");
  ev.forEach((u, e) => frame(s, { pos: [-4.6 + u * W0, 2.2 + 1.19, 0], w: .42, h: 3, color: "gold", label: e ? "" : "rare co-firing", at: 2.6 + e * .5 }));

  s.beat("experiment", "The group is a neuron's 1FC ensemble: previous-layer neurons whose spikes correlate with it.", 6);
  s.shot([-1.4, 3, 0], 9.8, { yaw: 5 });
  ras.set("down", 1, { at: .6, dur: 2 });

  s.beat("result", "Co-firing drives the next neuron through a ReLU-like curve. The class is readable only in the rare events.", 6.5);
  s.shot([1.7, 2.9, 0], 13.4);
  const p = s.plot({ pos: [3.4, 1.2, 0], w: 3.6, h: 2.6, x: "ENSEMBLE CO-FIRING", y: "DOWNSTREAM RESPONSE", title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => Math.max(0, x - .45) * .9, color: "violet", label: "small" }, { fn: (x) => Math.max(0, x - .45) * 1.7, color: "mint", label: "large ensemble" }] });
  p.mark({ x: .8, label: "class encoded here", color: "gold", at: 3 });

  s.beat("limit", "Shown for spiking ResNets. Ensembles use pairwise correlations with the previous layer only.");
  s.shot([1.7, 3, 0], 15.5);
  s.fence({ pos: [1.7, .3, -.5], w: 14, h: 5.9, inside: "trained spiking ResNets · 1FC groups", outside: ["other SNN architectures", "higher-order groups"], at: .4 });
  s.try("In a small trained SNN, group previous-layer neurons by spike correlation with one unit and plot its rate against their co-firing.", "1 GPU · an afternoon");
});

/* Most ReLU Networks Admit Identifiable Parameters */
RUSH.scene("153608", (s) => {
  s.at("mlp");
  const nodes = [{ label: "x₁", pos: [-1.6, .6, 0] }, { label: "x₂", pos: [-1.6, -.6, 0] }], edges = [];
  for (let i = 0; i < 3; i++) nodes.push({ pos: [-.55, 1.1 - i * 1.1, 0] });
  for (let i = 0; i < 3; i++) nodes.push({ pos: [.55, 1.1 - i * 1.1, 0] });
  nodes.push({ label: "f(x)", pos: [1.6, 0, 0] });
  for (let i = 0; i < 2; i++) for (let j = 2; j < 5; j++) edges.push([i, j]);
  for (let i = 2; i < 5; i++) for (let j = 5; j < 8; j++) edges.push([i, j]);
  for (let j = 5; j < 8; j++) edges.push([j, 8]);
  const net = s.graph({ pos: [-3.9, 2.7, 0], scale: 1.15, flat: true, nodes, edges, label: "RELU NETWORK · WHICH WEIGHTS?", labelY: 1.9 });
  const folds = [[[-1.8, -.6], [1.8, .9]], [[-.9, -1.8], [.3, 1.8]], [[-1.8, 1.2], [1.8, -1.3]], [[-1.8, -1.5], [-.2, -1.0], [1.8, -1.7]], [[.9, -1.8], [1.15, -.2], [.7, 1.8]], [[-1.8, 1.75], [-.7, .95], [-1.4, -1.8]]];
  const pl = s.custom({ pos: [2.5, 2.7, 0], draw: (g, lt, A, self, t) => {
    const W = (p) => self.w([p[0], p[1], 0], t), h = 1.8;
    g.poly([[-h, -h], [h, -h], [h, h], [-h, h]].map(W), "rgba(13,11,22,.6)", rgba("glass", .4), A);
    folds.forEach((f, i) => { const on = self.val("f" + i, t); g.path(f.map(W), on > .5 ? "mint" : "violet", .025 + .03 * on, A * (.55 + .45 * on), clamp(lt * 1.2 - i * .25)); });
    g.text(W([0, -h - .32]), "INPUT SPACE · FOLDS OF THE FUNCTION", .16, { ...MONO, color: "muted", alpha: A });
  } });
  folds.forEach((_, i) => pl.track("f" + i, 0));
  s.shot([-.6, 2.7, 0], 12.4, { dur: 0 });

  s.beat("case", "A ReLU network is a piecewise linear function. Many weight settings can produce the same one.");
  net.pulse([0, 2, 6, 8], { color: "gold", at: 1.2, dur: 1.8, hold: 1 });
  s.arrow({ from: [-1.5, 2.7, 0], to: [.3, 2.7, 0], color: "glass", at: 2.2, label: "realises", labelAt: .5, labelOff: [0, .3, 0] });

  s.beat("experiment", "Each neuron leaves a fold in input space. Folds with weights attached form a polyhedral complex.", 6.5);
  s.shot([-.6, 2.7, 0], 11.6, { yaw: -5 });
  folds.forEach((_, i) => { net.select([2 + i], { color: "mint", at: .6 + i * .7, fadeRest: .6 }); pl.set("f" + i, 1, { at: .6 + i * .7, dur: .5 }); });

  s.beat("result", "For any widths of at least two, an open set of weights is fixed by the function, up to scale and order.", 6);
  s.shot([-.6, 3.1, 0], 12.6);
  s.arrow({ from: [.3, 3.3, 0], to: [-1.5, 3.3, 0], color: "mint", at: .5, label: "read back", labelAt: .5, labelOff: [0, .3, 0] });
  s.stat({ text: "#params − #hidden neurons", sub: "= FUNCTIONAL DIMENSION, EXACTLY", pos: [-.6, 5.75, 0], size: .42, at: 1.4 });

  s.beat("limit", "An open set, not every weight setting. Minimal networks can still hide redundancies.");
  s.shot([-.6, 2.9, 0], 14.5);
  s.fence({ pos: [-.6, .2, -.5], w: 12.2, h: 6.2, inside: "proof · input and hidden widths ≥ 2", outside: ["all weight settings", "width-1 layers"], at: .4 });
  s.try("Train two small ReLU MLPs to the same teacher function from different seeds, match neurons by their fold lines, compare weights.", "laptop · 1 hour");
});

/* Isotropic Activation Functions Enable Deindividuated Neurons and Adaptive Topologies */
RUSH.scene("154076", (s) => {
  s.at("mlp");
  const n = 6;
  const lay = s.custom({ pos: [-2, 2.8, 0], scale: 1.15, draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), dg = self.val("diag", t), pr = self.val("prune", t), y = (i) => (2.5 - i) * .62, xl = -1.7, xr = 1.7;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i !== j) { g.line(W([xl, y(i), 0]), W([xr, y(j), 0]), "violet", .014, A * .5 * (1 - dg) * (.5 + hash(i * 7 + j)), false); continue; }
      const sv = 1 - i / n * .9, cut = i >= n - 2 ? pr : 0;
      g.line(W([xl, y(i), 0]), W([xr, y(i), 0]), cut > .3 ? "red" : dg > .5 ? "mint" : "violet", .014 + .07 * sv * dg, A * (.4 + .6 * dg) * (1 - .8 * cut), dg > .5);
      if (cut > .05) { const r = .16 * cut; g.line(W([-r, y(i) - r, .05]), W([r, y(i) + r, .05]), "red", .05, A); g.line(W([-r, y(i) + r, .05]), W([r, y(i) - r, .05]), "red", .05, A); }
    }
    for (let i = 0; i < n; i++) for (const x of [xl, xr]) g.ball(W([x, y(i), 0]), .12, i >= n - 2 && pr > .5 ? "dim" : dg > .5 ? "mint" : "violet", A);
    g.text(W([0, y(0) + .5, 0]), dg > .5 ? "DIAGONALISED · ORDERED BY IMPACT" : "DENSE LAYER · 6 × 6 WEIGHTS", .17, { ...MONO, color: dg > .5 ? "mint" : "muted", alpha: A });
    if (pr > .3) g.text(W([xr + .35, y(4.5), 0]), "low impact:\nremoved", .16, { ...MONO, color: "red", align: "left", alpha: A * pr });
  } });
  lay.track("diag", 0); lay.track("prune", 0);
  s.shot([-2, 3, 0], 8.8, { dur: 0 });

  s.beat("case", "In a dense layer every neuron connects to every neuron. No single connection can be judged alone.");
  s.orb({ from: [-3.95, 4.58, 0], to: [-.05, 1.02, 0], color: "violet", r: .1, at: 1, dur: 1.6, arc: .2 }).hide({ at: 2.8 });
  s.orb({ from: [-3.95, 2.44, 0], to: [-.05, 4.58, 0], color: "violet", r: .1, at: 1.8, dur: 1.6, arc: .2 }).hide({ at: 3.6 });

  s.beat("experiment", "With an isotropic activation the basis is free. An SVD rotates the layer into one-to-one links.", 6);
  s.shot([-1.6, 2.8, 0], 9, { yaw: 7 });
  s.orb({ from: [-5.4, 5, 0], to: [-2, 4.9, 0], color: "gold", label: "rotate basis (SVD)", at: .4, dur: 1.2 }).hide({ at: 3 });
  lay.set("diag", 1, { at: 1.4, dur: 2 });

  s.beat("result", "Diagonal layers allow up to 50% fewer parameters with the same function. Weak links can then go.", 6.5);
  s.shot([.6, 2.8, 0], 12);
  s.stat({ text: "50%", sub: "PARAMETERS REMOVED · ASYMPTOTIC\nFUNCTION IDENTICALLY PRESERVED", pos: [4, 3.4, 0], size: .9, at: .8 });
  lay.set("prune", 1, { at: 3, dur: 1 });

  s.beat("limit", "It needs isotropic activations. Elementwise activations such as ReLU tie the function to one basis.");
  s.shot([.6, 2.7, 0], 14);
  s.fence({ pos: [.6, .3, -.5], w: 11.6, h: 5.2, inside: "dense networks · isotropic activations", outside: ["elementwise activations", "accuracy at scale"], at: .4 });
  s.try("Build a small MLP with a norm-based isotropic activation, SVD each layer, and check outputs match before and after.", "laptop · an afternoon");
});

/* Compressible Representations: Functional Spines in Deep Neural Networks */
RUSH.scene("154300", (s) => {
  s.at("residual");
  const c = s.cloud({ pos: [-2.2, 2.7, 0], scale: 1.25, groups: [{ n: 190, spread: .62, color: "violet" }], label: "ONE LAYER OF A VISION MODEL", spin: 0, labelY: 1.6 });
  c.push(c.last().map((p) => [p[0] * 2, p[1] * .9, p[2]]), { dur: 0 });
  const dir = [.28, 1, 0];
  s.shot([-2.2, 2.7, 0], 9, { dur: 0 });

  s.beat("case", "A layer spreads activations over many dimensions. The widest direction is the usual summary.");
  c.axis({ dir: [1, 0, 0], len: 2.2, both: true, color: "violet", label: "most variance", at: 1.2 });

  s.beat("experiment", "A Fisher-like matrix on the hidden state ranks directions by their effect on the output. Keep the top.", 6);
  s.shot([-2.2, 2.9, 0], 9.2, { yaw: -8 });
  c.axis({ dir, len: 1.3, both: true, color: "mint", label: "task-relevant", at: .6 });
  c.project(dir, { at: 2.4, dur: 1.8, amount: .86 }); c.paint(0, "mint", { at: 2.6 });

  s.beat("result", "A small task-relevant subspace keeps most performance. Shape and texture use nearly separate directions.", 7);
  s.shot([.9, 2.7, 0], 12.6);
  s.label({ text: "SCHEMATIC · NO NUMBERS IN ABSTRACT", pos: [3.1, 5.35, 0], color: "dim", size: .15, at: .4, align: "left" });
  meter(s, { pos: [3.1, 4.75, 0], w: 3, label: "DIMENSIONS KEPT", color: "mint", v: .1, at: .5 });
  meter(s, { pos: [3.1, 3.85, 0], w: 3, label: "PERFORMANCE KEPT", color: "mint", v: .88, at: 1.1 });
  const o = [3.6, .9, 0];
  s.arrow({ from: o, to: [3.6, 2.7, 0], color: "mint", label: "shape", labelAt: 1.12, at: 2.6 });
  const tx = s.arrow({ from: o, to: [5.7, .9, 0], color: "blue", label: "texture", labelAt: 1.32, at: 3 });
  tx.color("red", { at: 4.4 });
  s.label({ text: "ablate texture: shape task intact", pos: [4.9, .35, 0], color: "red", size: .17, at: 4.6 });

  s.beat("limit", "Pretrained vision models only. The abstract gives no number for how small the subspace is.");
  s.shot([.9, 2.6, 0], 14.5);
  s.fence({ pos: [.9, -.2, -.5], w: 12.4, h: 6, inside: "pretrained vision models · 3 geometric baselines", outside: ["language models", "exact dimension counts"], at: .4 });
  s.try("At one layer of a small ResNet, eigen-decompose the covariance of output gradients and plot accuracy against directions kept.", "1 GPU · an afternoon");
});

/* Attributions All the Way Down? The Metagame of Interpretability */
RUSH.scene("148384", (s) => {
  s.at("explain");
  const tok = ["not", "very", "good", "movie"], X = (c) => (c - 1.5) * 1.5 - 1.2;
  const h = s.heat({ pos: [-1.2, 1.5, 0], tokens: tok, cell: 1.5, caption: "TOY EXAMPLE · FIRST-ORDER ATTRIBUTION φ" });
  s.shot([-1.2, 2.3, 0], 9.6, { dur: 0 });

  s.beat("case", "An attribution map says 'good' matters most. It cannot say which other tokens made it matter.");
  h.map([.14, .1, .36, .16], { color: "violet", at: .8 });
  s.label({ text: "why this score?", pos: [X(2), 2.75, 0], color: "text", size: .2, bg: true, at: 2.6 }).hide({ at: 5.2 });

  s.beat("experiment", "Treat the attribution of one token as a new game. Its Shapley values are meta-attributions j → i.", 6.5);
  s.shot([-1.2, 2.6, 0], 9.6, { yaw: 5 });
  frame(s, { pos: [X(2), 1.5, 0], w: 1.5, h: 1.5, color: "gold", at: .4 });
  arc(s, { from: [X(0), 2.35, 0], to: [X(2) - .2, 2.35, 0], lift: 2.3, w: .09, color: "mint", label: "φ not→good · strong", at: 1.4 });
  arc(s, { from: [X(1), 2.35, 0], to: [X(2), 2.35, 0], lift: 1, w: .05, color: "mint", at: 2.6 });
  arc(s, { from: [X(3), 2.35, 0], to: [X(2) + .2, 2.35, 0], lift: 1, w: .025, color: "mint", at: 3.4 });

  s.beat("result", "Proved: each attribution splits exactly into its meta-attributions. Interactions get a direction.", 6.5);
  s.shot([.6, 2.7, 0], 12.4);
  const parts = [["good itself", .34], ["from not", .4], ["from very", .18], ["from movie", .08]];
  s.custom({ pos: [4.6, .9, 0], at: .6, draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), H = 3.2; let y = 0;
    parts.forEach(([nm, v], i) => { const k = EASE.out(clamp(lt * 1.2 - i * .5)), hh = v * H * k;
      g.box(W([0, y, 0]), .8, hh, .5, i ? "mint" : "violet", A * (i ? 1 - i * .18 : 1));
      g.text(W([.65, y + hh / 2, 0]), nm, .17, { ...MONO, color: i ? "mint" : "violet", align: "left", alpha: A * k }); y += hh + .04; });
    g.text(W([.3, H + .55, 0]), "φ(good) = Σ meta-attributions", .19, { ...MONO, color: "text", alpha: A });
    g.text(W([.3, -.35, 0]), "SCHEMATIC SIZES", .14, { ...MONO, color: "dim", alpha: A });
  } });

  s.beat("limit", "Shown on three model types as demonstrations. The abstract gives no faithfulness numbers.");
  s.shot([.6, 2.6, 0], 14.4);
  s.fence({ pos: [.6, .2, -.5], w: 12.6, h: 5.6, inside: "instruction-tuned LMs · vision-language encoders · diffusion transformers", outside: ["cost of the second game", "quantitative benchmarks"], at: .4 });
  s.try("Compute Shapley values for one token of a short prompt on a small LM, then repeat with each other token masked.", "1 GPU · an afternoon");
});

/* FRInGe: Distribution-Space Integrated Gradients with Fisher–Rao Geometry */
RUSH.scene("149612", (s) => {
  s.at("explain");
  const img = s.heat({ pos: [-3.9, 2.7, 0], picture: "blob", pictureOpt: { cx: .55, cy: .45, s: .2 }, label: "INPUT IMAGE", cell: .36 });
  const V = [[0, 1.9, 0], [-2.1, -1.5, 0], [2.1, -1.5, 0]], top = [0, 1.5, 0];
  const igp = [[1.35, -1.05, 0], [1.5, -.2, 0], [.4, -.7, 0], [.8, .3, 0], [-.3, .35, 0], [.25, 1.0, 0], top];
  const frp = []; for (let i = 0; i <= 20; i++) frp.push(bez([0, -.37, 0], [.55, .5, 0], top, i / 20));
  const sx = s.custom({ pos: [2.2, 2.5, 0], draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), ig = self.val("ig", t), fr = self.val("fr", t);
    g.poly(V.map(W), rgba("glass", .05), rgba("glass", .6), A, .02);
    ["predicted class", "class 2", "class 3"].forEach((nm, i) => g.text(W(add(V[i], [0, i ? -.3 : .3, 0])), nm, .17, { ...MONO, color: i ? "muted" : "text", alpha: A }));
    g.text(W([0, -2.25, 0]), "SPACE OF PREDICTIONS · SCHEMATIC PATHS", .16, { ...MONO, color: "muted", alpha: A });
    g.ball(W(top), .1, "text", A);
    if (ig > .01) { g.path(igp.map(W), "pink", .04, A * .9, ig); g.ball(W(igp[0]), .09, "pink", A); g.text(W([2.05, -.75, 0]), "heuristic\nbaseline", .16, { ...MONO, color: "pink", alpha: A * clamp(ig * 3) }); }
    if (fr > .01) { g.path(frp.map(W), "mint", .06, A, fr); g.ball(W(frp[0]), .1, "mint", A); g.text(W([-1.0, -.37, 0]), "max entropy", .16, { ...MONO, color: "mint", alpha: A * clamp(fr * 3) }); if (fr > .9) g.text(W([1.15, .75, 0]), "Fisher–Rao\ngeodesic", .16, { ...MONO, color: "mint", alpha: A }); }
  } });
  sx.track("ig", 0); sx.track("fr", 0);
  s.shot([-.6, 2.6, 0], 12.6, { dur: 0 });

  s.beat("case", "Integrated Gradients walks a straight pixel line from a heuristic baseline. Its predictions wander.");
  sx.set("ig", 1, { at: .8, dur: 2.2 });
  img.map("scatter", { color: "pink", label: "IG · BLACK BASELINE", at: 2.6 });

  s.beat("experiment", "FRInGe starts where the prediction has maximum entropy and follows the Fisher–Rao geodesic.", 6.5);
  s.shot([-.6, 2.6, 0], 12, { yaw: -5 });
  sx.set("fr", 1, { at: .6, dur: 2.2 });
  for (let i = 0; i < 4; i++) s.orb({ from: [2.4 + i * .08, 2.4 + i * .4, 0], to: [-2.6, 2.2 + i * .3, 0], color: "mint", r: .08, at: 3 + i * .3, dur: 1.2, arc: .6 }).hide({ at: 4.3 + i * .3 });
  img.map(spot(.55, .45, .15), { color: "mint", label: "FRINGE", at: 4 });

  s.beat("result", "On six ImageNet models, calibration-style attribution scores improve most, MAS above all.");
  s.shot([-.6, 2.9, 0], 13);
  sx.set("ig", 0, { at: .2, dur: .8 });
  s.stat({ text: "6 models", sub: "IMAGENET ARCHITECTURES\nCLEAREST GAIN: MAS SCORES", pos: [-1.2, 5.6, 0], size: .5, at: .8 });
  s.label({ text: "PERTURBATION AUC · INFIDELITY: COMPETITIVE", pos: [3.3, 5.6, 0], color: "violet", size: .17, at: 2.4 });

  s.beat("limit", "On perturbation AUC and infidelity it is competitive, not better. Image classifiers only.");
  s.shot([-.6, 2.8, 0], 14.6);
  s.fence({ pos: [-.6, -.1, -.5], w: 12.6, h: 6.4, inside: "6 ImageNet architectures", outside: ["language models", "gains on infidelity"], at: .4 });
  s.try("Run IG on a small ImageNet model with black, blur and uniform-prediction baselines and compare the entropy along each path.", "1 GPU · an afternoon");
});

/* Explaining Cross-Modal Model Behavior with Gradient-Estimation-Based Feature Interaction */
RUSH.scene("150190", (s) => {
  s.at("explain");
  const pic = (r, c, R, C) => Math.max(Math.exp(-(((c / (C - 1) - .38) ** 2 + (r / (R - 1) - .42) ** 2) / .03)), r > R - 4 ? .35 : 0);
  const img = s.heat({ pos: [-3.3, 3, 0], rows: 12, cols: 12, cell: .28, picture: pic, label: "IMAGE" });
  const txt = s.heat({ pos: [2.9, 1.3, 0], tokens: ["a", "dog", "on", "grass"], cell: 1.15, caption: "CAPTION · TOY EXAMPLE" });
  const TX = (c) => 2.9 + (c - 1.5) * 1.15;
  s.shot([0, 2.8, 0], 12, { dur: 0 });

  s.beat("case", "A CLIP-like model matches an image and a caption. First-order maps score each side alone.");
  s.label({ text: "match ✓", pos: [0, 4.9, 0], color: "text", size: .26, bg: true, at: .6 });
  img.map((r, c, R, C) => .12 + .3 * pic(r, c, R, C), { color: "violet", label: "IMAGE ATTRIBUTION", at: 1.4 });
  txt.map([.06, .34, .06, .26], { color: "violet", label: "TEXT ATTRIBUTION", at: 2 });

  s.beat("experiment", "GEFI estimates interactions from proxy gradients: which pixels matter together with which word.", 7);
  s.shot([0, 2.8, 0], 11.4, { yaw: 5 });
  txt.map([0, .36, 0, 0], { color: "mint", label: "WORD", at: .4 });
  img.map(spot(.38, .42, .12), { color: "mint", label: "PIXELS × 'dog'", at: .8 });
  const a1 = arc(s, { from: [TX(1), 1.9, 0], to: [-1.55, 3.6, 0], lift: 1.6, color: "mint", at: .8 }); a1.hide({ at: 3.2 });
  txt.map([0, 0, 0, .36], { color: "mint", label: "WORD", at: 3.4 });
  img.map((r, c, R, C) => r > R - 4 ? .4 : 0, { color: "mint", label: "PIXELS × 'grass'", at: 3.6 });
  arc(s, { from: [TX(3), 1.9, 0], to: [-1.55, 1.8, 0], lift: 1.8, color: "mint", at: 3.8 });

  s.beat("result", "Interactions are pixel-level instead of fixed patches, and equal the Shapley Interaction Index in theory.", 6);
  s.shot([.4, 2.9, 0], 12.6);
  s.heat({ pos: [3, 4, 0], rows: 4, cols: 4, cell: .5, label: "FIXED PATCHES · EARLIER METHODS", map: (r, c) => r === 3 ? .45 : 0, color: "violet", at: .6 });
  frame(s, { pos: [-3.3, 3, 0], w: 3.6, h: 3.6, color: "mint", label: "GEFI · PIXEL LEVEL", below: true, at: 1.6 });

  s.beat("limit", "The efficient form is built for dual encoders such as CLIP. The abstract gives no numbers.");
  s.shot([.2, 2.8, 0], 14);
  s.fence({ pos: [.2, .1, -.5], w: 11.6, h: 5.9, inside: "CLIP-like dual encoders", outside: ["fusion-based VLMs", "measured speed and faithfulness"], at: .4 });
  s.try("On an open CLIP model, mask one caption word and one image region, alone and together, and measure the non-additive part.", "1 GPU · an afternoon");
});

/* Rethinking Visual Attribution for Chest X-ray Reasoning in Large Vision Language Models */
RUSH.scene("151683", (s) => {
  s.at("explain");
  const lung = (r, c, R, C) => { const x = c / (C - 1), y = r / (R - 1), e = (cx) => Math.exp(-(((x - cx) / .15) ** 2 + ((y - .5) / .32) ** 2)); return clamp(.05 + 1.1 * Math.max(e(.3), e(.7))); };
  const img = s.heat({ pos: [-3.2, 2.8, 0], rows: 11, cols: 11, cell: .34, picture: lung, label: "CHEST X-RAY · SCHEMATIC" });
  const q = card(s, { text: "Is there an opacity in the left lung?", pos: [2.6, 4.3, 0], w: 4.6, title: "TOY EXAMPLE", at: .3 });
  frame(s, { pos: [-2.52, 3.14, 0], w: 1.15, h: 1.15, color: "gold", label: "expert region", at: 1 });
  s.shot([-.2, 2.8, 0], 11.6, { dur: 0 });

  s.beat("case", "A vision-language model answers an X-ray question. Its attribution map points away from the expert region.");
  q.answer("Yes", { at: 1.6, color: "text" });
  img.map(spot(.2, .82, .1), { color: "pink", label: "ATTRIBUTION MAP", at: 2.6 });

  s.beat("experiment", "Keep only samples where editing the expert region flips the answer. There the true evidence is known.", 6.5);
  s.shot([-.6, 2.8, 0], 11, { yaw: 6 });
  s.orb({ from: [1, 1.6, 0], to: [-2.52, 3.14, 0], color: "gold", label: "counterfactual edit", at: .6, dur: 1.4 }).hide({ at: 3 });
  q.answer("No   ← answer flips: the region is causal", { at: 2.4, color: "gold" });

  s.beat("result", "Across 11 attribution methods and six models, maps often miss this evidence. MedFocus does much better.", 6.5);
  s.shot([-.2, 2.8, 0], 12);
  q.hide({ at: .2 });
  s.stat({ text: "11 methods × 6 models", sub: "EXISTING MAPS OFTEN MISS\nTHE VERIFIED REGION", pos: [2.9, 4, 0], size: .4, color: "pink", at: .7 });
  img.map(spot(.7, .4, .09, .7), { color: "mint", label: "MEDFOCUS", at: 2.6 });
  s.label({ text: "MedFocus: anatomical concepts\n+ targeted interventions", pos: [2.9, 1.9, 0], color: "mint", size: .2, at: 3 });

  s.beat("limit", "Chest X-ray question answering with open-source models only. The abstract gives no scores.");
  s.shot([-.2, 2.7, 0], 13.6);
  s.fence({ pos: [-.2, .3, -.5], w: 11.6, h: 5.2, inside: "CXR-VQA · 6 open LVLMs · 2 output modes", outside: ["other imaging types", "closed models"], at: .4 });
  s.try("Mask the annotated region of a few chest X-rays for an open medical VLM and keep the cases where its answer flips.", "1 GPU · 1 day");
});

/* Spectral-Spatial Interpretation */
RUSH.scene("151939", (s) => {
  s.at("explain");
  const sp = { cx: .62, cy: .4, s: .13 };
  const img = s.heat({ pos: [-4.3, 3, 0], rows: 7, cols: 7, cell: .38, picture: "blob", pictureOpt: sp, label: "MULTI-SPECTRAL IMAGE" });
  const CX = [-.9, 1.15, 3.2, 5.25];
  const ch = CX.map((x, i) => s.heat({ pos: [x, 3.3, 0], rows: 7, cols: 7, cell: .26, label: "CHANNEL " + (i + 1), picture: "blob", pictureOpt: sp, at: .4 + i * .15 }));
  s.label({ text: "4 SPECTRAL CHANNELS · TOY EXAMPLE", pos: [2.2, 4.85, 0], color: "muted", size: .16, at: .6 });
  s.shot([.5, 3, 0], 13.2, { dur: 0 });

  s.beat("case", "A heatmap shows where a model looks. On multi-spectral images it hides which wavelength mattered there.");
  img.map(spot(.62, .4, .13), { color: "violet", label: "SPATIAL HEATMAP: WHERE", at: 1 });
  s.label({ text: "which channel?", pos: [2.2, 1.9, 0], color: "text", size: .22, bg: true, at: 2.8 }).hide({ at: 5.3 });

  s.beat("experiment", "SSI fixes the surrounding context and plays a Shapley game over the channels at one position.", 6.5);
  s.shot([2.5, 3.1, 0], 9.4, { yaw: -4 });
  const cell = (x) => [x + (4 - 3) * .26, 3.3 + (3 - 3) * .26 + .26, 0];
  CX.forEach((x, i) => frame(s, { pos: cell(x), w: .34, h: .34, color: "gold", label: i === 0 ? "one position" : "", at: .5 + i * .2 }));
  s.label({ text: "Shapley over channels · context fixed", pos: [2.2, 1.9, 0], color: "gold", size: .19, bg: true, at: 1.6 }).hide({ at: 6.3 });
  ch[2].map(spot(.62, .4, .13), { color: "mint", at: 3 });
  ch[0].map(spot(.62, .4, .06, .4), { color: "mint", at: 3.3 });

  s.beat("result", "On HLS Burn Scar it beats a hierarchical Owen estimator with about 6% of its evaluation budget.", 6);
  s.shot([.5, 2.6, 0], 13.2);
  s.stat({ text: "≈6%", sub: "OF MC-OWEN'S EVALUATION BUDGET\nBETTER ON RETAINED METRICS", pos: [2.2, 1, 0], size: .8, at: .8 });
  frame(s, { pos: [CX[2], 3.3, 0], w: 2.05, h: 2.05, color: "mint", label: "the channel that mattered", below: true, at: 2.2 });

  s.beat("limit", "Tested on CUB-200, EuroSAT and HLS Burn Scar. The context is fixed, not averaged over.");
  s.shot([.5, 2.4, 0], 14.6);
  s.fence({ pos: [.5, -.5, -.5], w: 13.2, h: 6, inside: "3 datasets · mean and zero baselines", outside: ["context-averaged semantics", "non-image data"], at: .4 });
  s.try("On EuroSAT with a small CNN, replace one channel of one patch by the mean and map the logit change per patch and channel.", "1 GPU · an afternoon");
});

/* Explanation of Dynamic Physical Field Predictions using WassersteinGrad */
RUSH.scene("151943", (s) => {
  s.at("explain");
  const B = (cx, sg) => (r, c, R, C) => .68 * Math.exp(-(((c / (C - 1) - cx) ** 2 + (r / (R - 1) - .5) ** 2) / (2 * sg * sg)));
  const cxs = [.26, .5, .74], X3 = [-4.6, -2.4, -.2];
  const small = cxs.map((cx, i) => s.heat({ pos: [X3[i], 4.1, 0], cell: .2, label: "NOISE DRAW " + (i + 1), at: .3 + i * .2 }));
  s.label({ text: "ATTRIBUTION MAPS OF ONE WEATHER FORECAST · SCHEMATIC", pos: [-2.4, 5.55, 0], color: "muted", size: .16 });
  s.shot([-2.4, 3.6, 0], 8.6, { dur: 0 });

  s.beat("case", "SmoothGrad averages maps from noised inputs. On a weather field, each noise draw moves the hot spot.");
  small.forEach((h, i) => h.map(B(cxs[i], .11), { color: "violet", at: .8 + i * .7 }));

  s.beat("experiment", "Averaging pixel by pixel blurs the displaced spots into a smear.", 5.5);
  s.shot([-1.6, 2.8, 0], 11.4);
  const mean = s.heat({ pos: [-4, 1.3, 0], cell: .27, label: "POINTWISE MEAN", at: .4 });
  small.forEach((h, i) => s.orb({ from: [X3[i], 3.1, 0], to: [-4, 2.4, 0], color: "pink", r: .08, at: .8 + i * .25, dur: 1, arc: .3 }).hide({ at: 2 + i * .25 }));
  mean.map((r, c, R, C) => (B(.26, .11)(r, c, R, C) + B(.5, .11)(r, c, R, C) + B(.74, .11)(r, c, R, C)) * .5, { color: "pink", label: "POINTWISE MEAN · BLURRED", at: 2 });

  s.beat("result", "A Wasserstein barycenter averages positions, not pixels. One sharp region remains.", 6.5);
  s.shot([-1, 2.8, 0], 12.4);
  const bary = s.heat({ pos: [.2, 1.3, 0], cell: .27, label: "WASSERSTEIN BARYCENTER", at: .3 });
  small.forEach((h, i) => s.orb({ from: [X3[i], 3.1, 0], to: [.2, 2.4, 0], color: "mint", r: .08, at: .8 + i * .25, dur: 1, arc: .3 }).hide({ at: 2 + i * .25 }));
  bary.map(B(.5, .11), { color: "mint", label: "WASSERSTEINGRAD · SHARP", at: 2 });
  s.label({ text: "improves on gradient baselines\nsingle-step and autoregressive", pos: [3.6, 3.9, 0], color: "mint", size: .19, at: 3.4 });

  s.beat("limit", "One regional weather dataset and one forecasting model. The abstract calls the results promising, no numbers.");
  s.shot([-.6, 2.7, 0], 14.4);
  s.fence({ pos: [-.6, -.3, -.5], w: 12.6, h: 6.2, inside: "regional weather data · 1 meteorologist-validated model", outside: ["global models", "other physical fields"], at: .4 });
  s.try("Run SmoothGrad on a small video or flow model and compare the pixel mean of the maps with their optimal-transport barycenter.", "1 GPU · an afternoon");
});

/* Attribution-Guided Exit Policy for Reliable Early-Exit Inference */
RUSH.scene("152941", (s) => {
  s.at("explain");
  const m = s.tower({ layers: 7, tokens: ["img", "img", "img"], pos: [-3.4, 0, 0] });
  s.label({ text: "EARLY-EXIT CNN · SCHEMATIC", pos: [-3.4, -.35, 0], color: "muted", size: .17 });
  const ex = [0, 2, 4], EY = (l) => .55 + (l + .5) * .6;
  ex.forEach((l, i) => m.node({ col: 2, layer: l, color: "violet", label: "EXIT " + (i + 1), side: 1, at: .2 + i * .15 }));
  s.shot([-2.2, 2.3, 0], 10, { dur: 0 });

  s.beat("case", "An early-exit network stops as soon as confidence is high. A confident early exit can still be wrong.");
  m.flow({ col: "all", to: 0, at: .6, dur: 1.2 });
  const bad = s.label({ text: "confident → stop  ✗", pos: [1.1, EY(0), 0], color: "red", size: .2, bg: true, at: 2.2 });

  s.beat("experiment", "Track the attribution map from exit to exit. Stop only when it is strong and no longer changes.", 6.5);
  s.shot([-.6, 2.6, 0], 11.4, { yaw: 5 });
  bad.hide({ at: .2 });
  m.flow({ col: "all", from: 0, to: 4, at: .4, dur: 1.8 });
  const maps = ["scatter", spot(.5, .5, .2, .6), spot(.5, .5, .2, .6)], HX = 1.3;
  ex.forEach((l, i) => s.heat({ pos: [HX, EY(l), 0], rows: 5, cols: 5, cell: .21, map: maps[i], color: i ? "mint" : "pink", at: .6 + i * .8 }));
  s.label({ text: "map changed → continue", pos: [3.3, (EY(0) + EY(2)) / 2, 0], color: "pink", size: .17, at: 2.4 });
  s.label({ text: "map stable → exit", pos: [3.05, (EY(2) + EY(4)) / 2, 0], color: "mint", size: .17, at: 3.4 });
  s.label({ text: "LAYERS SKIPPED", pos: [-1.2, EY(5.5), 0], color: "muted", size: .17, align: "left", at: 4.2 });

  s.beat("result", "Against full-depth inference: up to 2.5% more accuracy and up to 24% less time.", 6);
  s.shot([1, 2.6, 0], 13.8);
  s.stat({ text: "+2.5%", sub: "ACCURACY · UP TO", pos: [6.3, 4, 0], size: .7, at: .7 });
  s.stat({ text: "−24%", sub: "INFERENCE TIME · UP TO\nVS FULL DEPTH", pos: [6.3, 2.1, 0], size: .7, at: 1.6 });
  s.label({ text: "A LIGHT PROXY PREDICTS THE SCORE: NO ATTRIBUTION AT INFERENCE", pos: [3.4, -.35, 0], color: "muted", size: .16, at: 3 });

  s.beat("limit", "Main tests use ResNet, MobileNet and MSDNet. One ViT and one BERT model show similar trends.");
  s.shot([1, 2.4, 0], 15.4);
  s.fence({ pos: [1, -.7, -.5], w: 14, h: 6.2, inside: "3 CNN families · 1 ViT · 1 BERT-based model", outside: ["generative LLMs", "proxy errors under shift"], at: .4 });
  s.try("Add two exit heads to a small ResNet, compute Grad-CAM at each exit, and exit when consecutive maps correlate above a threshold.", "1 GPU · 1 day");
});

/* Transferring Visual Explainability from Self-Explaining to Prediction-Only Vision Transformers via Task Arithmetic */
RUSH.scene("153562", (s) => {
  s.at("training");
  const P0 = [-5, 1.1, 0], P1 = [-3.4, 3.7, 0], T0 = [-1, 1.1, 0], T1 = [.6, 3.7, 0];
  const pt = (p, name, color, at, side = 1) => s.custom({ at, draw: (g, lt, A) => { g.ball(p, .14, color, A); g.text(add(p, [0, side * .42, 0]), name, .17, { ...MONO, color, alpha: A, bg: true }); } });
  s.label({ text: "WEIGHT SPACE", pos: [-2.2, .2, 0], color: "muted", size: .17 });
  pt(T0, "target ViT · prediction only", U.col("violet"), 0, -1);
  const out = s.heat({ pos: [4.3, 2.6, 0], rows: 7, cols: 7, cell: .36, picture: "blob", pictureOpt: { cx: .45, cy: .5, s: .2 }, label: "TARGET IMAGE · NO EXPLANATION" });
  s.shot([1.6, 2.6, 0], 9.6, { dur: 0 });

  s.beat("case", "A prediction-only ViT classifies but explains nothing. Training a self-explaining one needs patch labels.");
  s.label({ text: "class ✓   explanation ?", pos: [4.3, 4.85, 0], color: "text", size: .2, bg: true, at: 1.4 }).hide({ at: 5.3 });
  s.orb({ from: T0, to: [3, 2.6, 0], color: "violet", at: .6, dur: 1.4 }).hide({ at: 2.2 });

  s.beat("experiment", "Take a self-explaining ViT trained on ImageNet-1k. Its weights minus the base weights give a vector.", 6.5);
  s.shot([-2.6, 2.5, 0], 9.6, { yaw: 5 });
  pt(P0, "base ViT", U.col("violet"), .4, -1);
  pt(P1, "self-explaining ViT · ImageNet-1k", U.col("mint"), 1.2);
  s.arrow({ from: P0, to: P1, color: "gold", label: "explainability vector", labelAt: .5, labelOff: [-1.55, 0, 0], at: 2.2, w: .06 });

  s.beat("result", "Add the vector to the target weights. Explanations improve on ten datasets, accuracy largely kept.", 6.5);
  s.shot([-.4, 2.5, 0], 13);
  s.arrow({ from: T0, to: T1, color: "gold", at: .5, w: .06 });
  pt(T1, "target + vector", U.col("mint"), 1.4);
  s.orb({ from: T1, to: [3, 2.8, 0], color: "mint", at: 2, dur: 1.2 }).hide({ at: 3.4 });
  out.map("blob", { cx: .45, cy: .5, s: .15, color: "mint", label: "EXPLANATION, NO TARGET LABELS", at: 3 });
  s.stat({ text: "10 datasets", sub: "ONE VECTOR TRANSFERS", pos: [4.3, .2, 0], size: .45, at: 3.8 });

  s.beat("limit", "The vector comes from one source, ImageNet-1k. Accuracy is largely, not fully, preserved.");
  s.shot([-.4, 2, 0], 14.6);
  s.fence({ pos: [-.4, -1, -.5], w: 12.8, h: 6.1, inside: "VLM-based ViTs · 10 target datasets", outside: ["other architectures", "other source datasets"], at: .4 });
  s.try("Fine-tune a small ViT with and without a saliency loss, take the weight difference, add it to a third fine-tune, inspect its maps.", "1 GPU · 1 day");
});

/* Causal Attribution via Activation Patching */
RUSH.scene("155095", (s) => {
  s.at("residual");
  const src = s.tower({ layers: 5, tokens: ["p1", "p2", "p3", "p4"], cw: .85, pos: [-4.2, 0, 0] });
  const tgt = s.tower({ layers: 5, tokens: ["·", "·", "·", "·"], cw: .85, pos: [.4, 0, 0] });
  s.label({ text: "IMAGE RUN", pos: [-4.2, -.35, 0], color: "muted", size: .18 }); s.label({ text: "NEUTRAL CONTEXT RUN", pos: [.4, -.35, 0], color: "muted", size: .18 });
  s.shot([-1.9, 2.2, 0], 10.4, { dur: 0 });

  s.beat("case", "A ViT classifies an image from its patches. Which patch representations carry the class evidence?");
  src.flow({ col: "all", at: .5 });
  src.out("class A", { at: 2.2, color: "text", size: .34 });
  tgt.flow({ col: "all", at: 1 });
  tgt.out("—", { at: 2.6, color: "muted", size: .34 });

  s.beat("experiment", "Copy one patch's activations from the image run into a neutral run, over the middle layers only.", 6.5);
  s.shot([-2.1, 2.2, 0], 10.6, { yaw: 5 });
  [1, 2, 3].forEach((l, i) => { src.node({ col: 1, layer: l, color: "gold", at: .8 + i * .2, side: -1, label: i === 1 ? "MIDDLE LAYERS" : "" }); s.orb({ from: src.at(1, l), to: tgt.at(1, l), color: "gold", r: .1, at: 1.4 + i * .3, dur: 1.2, arc: .5 }).hide({ at: 2.8 + i * .3 }); tgt.node({ col: 1, layer: l, color: "gold", at: 2.5 + i * .3 }); });
  tgt.flow({ col: 1, from: 3, color: "mint", at: 3.6, dur: 1 });
  tgt.out("class A score ↑", { at: 4.6, color: "mint", size: .3 });

  s.beat("result", "The class score after each patch is the map. It beats existing methods on several ViT backbones.", 6.5);
  s.shot([-.1, 2.3, 0], 14.4);
  const hm = s.heat({ pos: [5.4, 2.4, 0], rows: 4, cols: 4, cell: .55, label: "CAAP MAP · ONE CELL PER PATCH", at: .4 });
  s.orb({ from: [.4, 4.1, 0], to: [5.1, 2.7, 0], color: "mint", at: .8, dur: 1.2 }).hide({ at: 2.2 });
  hm.map((r, c) => [5, 6, 9].includes(r * 4 + c) ? .55 : r * 4 + c === 10 ? .3 : .03, { color: "mint", label: "CAAP MAP · ONE CELL PER PATCH", at: 1.8, dur: 2 });
  s.label({ text: "more faithful and localized\nthan the baselines tested", pos: [5.4, .55, 0], color: "mint", size: .18, at: 3.6 });

  s.beat("limit", "Vision Transformers only. The abstract gives no numbers and no cost per image.");
  s.shot([.2, 2, 0], 16.2);
  s.fence({ pos: [.2, -.8, -.5], w: 15, h: 5.8, inside: "several ViT backbones · standard metrics", outside: ["CNNs", "language models"], at: .4 });
  s.try("On a small ViT, patch one image token's layer 4–8 activations into a blank-image run and record the class logit, per patch.", "1 GPU · an afternoon");
});

/* Position-aware eXplanation: A Model-Agnostic Framework for Positional Attributions */
RUSH.scene("155520", (s) => {
  s.at("explain");
  const tok = ["great", "plot", "but", "too", "long"], X0 = -2.6, TX = (c) => X0 + (c - 2) * 1.05;
  const one = s.heat({ pos: [X0, 4.7, 0], tokens: tok, label: "TOY EXAMPLE" });
  s.shot([X0, 4.2, 0], 8.6, { dur: 0 });

  s.beat("case", "Standard attribution gives one score per token. First and last tokens score high. Is it the word or the seat?");
  one.map([.4, .12, .16, .12, .36], { color: "violet", label: "STANDARD ATTRIBUTION · ONE SCORE PER TOKEN", at: .8 });

  s.beat("experiment", "PaX splits every score into a feature part and a position part, for any base attribution method.", 6.5);
  s.shot([X0, 2.9, 0], 10.4, { yaw: -5 });
  const fe = s.heat({ pos: [X0, 3.05, 0], tokens: tok, at: .5 }), po = s.heat({ pos: [X0, 1.4, 0], tokens: ["slot 1", "slot 2", "slot 3", "slot 4", "slot 5"], at: 1 });
  fe.map([.16, .12, .16, .14, .36], { color: "mint", label: "FEATURE ATTRIBUTION · THE WORD", at: 1 });
  po.map([.4, .03, .03, .03, .24], { color: "blue", label: "POSITION ATTRIBUTION · THE SEAT", at: 1.6 });
  arc(s, { from: [TX(4), .78, 0], to: [TX(0), .78, 0], lift: -.8, color: "gold", label: "what if 'long' moves to slot 1?", at: 3.4 });

  s.beat("result", "With the split, deletion faithfulness rises about 55% for features and about 43% for positions.", 6.5);
  s.shot([.6, 2.7, 0], 13.6);
  s.bars({ pos: [4.6, .6, 0], gap: .95, w: .55, h: 2.8, max: 60, unit: "%", decimals: 1, title: "FAITHFULNESS GAIN · INSERTION / DELETION", at: .6, items: [
    { label: "INS", v: 17.5, color: "mint" }, { label: "DEL", v: 55, color: "mint", text: "55%" }, { spacer: true, v: 0 }, { label: "INS", v: 16.8, color: "blue" }, { label: "DEL", v: 43, color: "blue", text: "43%" }] });
  s.label({ text: "FEATURE", pos: [3.2, -.15, 0], color: "mint", size: .17, at: 1 }); s.label({ text: "POSITION", pos: [6.05, -.15, 0], color: "blue", size: .17, at: 1 });

  s.beat("limit", "Gains are measured on the paper's benchmarks. The clinical finding is one sepsis case study.");
  s.shot([.6, 2.5, 0], 15.2);
  s.fence({ pos: [.7, -.9, -.5], w: 13.9, h: 7, inside: "vision · language · clinical time series", outside: ["models without positional embeddings", "other clinical tasks"], at: .4 });
  s.try("Shuffle the position ids of a small transformer's input while keeping tokens fixed, and compare attributions before and after.", "1 GPU · an afternoon");
});

/* A multi-scale information geometry reveals the structure of mutual information in neural populations */
RUSH.scene("154781", (s) => {
  s.at("brain");
  const sig = s.signal({ pos: [-2.5, 2.9, 0], channels: 5, w: 3.4, label: "NEURAL POPULATION RESPONSES" });
  const th = .5, c0 = Math.cos(th), s0 = Math.sin(th), GP = [3.5, 2.8, 0];
  const grid = s.custom({ pos: GP, draw: (g, lt, A, self, t) => {
    const wp = self.val("warp", t), cs = self.val("coarse", t), n = 8, h = 1.25;
    const F = (x, y) => { const u = (x * c0 + y * s0) * (1 + .55 * wp), v = (-x * s0 + y * c0) * (1 - .55 * wp); return self.w([u * c0 - v * s0, u * s0 + v * c0, 0], t); };
    for (let i = 0; i <= n; i++) {
      const a = -h + 2 * h * i / n, fine = i % 2 ? 1 - cs * .9 : 1, p1 = [], p2 = [];
      for (let j = 0; j <= n; j++) { const b = -h + 2 * h * j / n; p1.push(F(a, b)); p2.push(F(b, a)); }
      g.path(p1, "violet", .022, A * .75 * fine, clamp(lt * 1.5 - i * .1), false); g.path(p2, "violet", .022, A * .75 * fine, clamp(lt * 1.5 - i * .1), false);
    }
    g.text(self.w([0, -2.55, 0], t), "STIMULUS SPACE · EACH POINT IS AN IMAGE", .16, { ...MONO, color: "muted", alpha: A });
  } });
  grid.track("warp", 0); grid.track("coarse", 0);
  s.shot([0, 2.7, 0], 13.4, { dur: 0 });

  s.beat("case", "How well can a neural population tell two images apart? Different distance definitions disagree.");
  sig.burst({ from: .35, to: .6, color: "gold", label: "response to one image", at: 1 });
  s.arrow({ from: [-.4, 2.9, 0], to: [1.3, 2.9, 0], color: "glass", label: "distance = ?", labelAt: .5, labelOff: [0, .32, 0], at: 2.2 });

  s.beat("experiment", "Demand that distances shrink consistently when stimulus detail is coarse-grained. One geometry is left.", 6.5);
  s.shot([1.6, 2.8, 0], 10.6, { yaw: -5 });
  grid.set("coarse", 1, { at: .6, dur: 1.4 });
  s.label({ text: "coarse-grain: lose fine detail", pos: [3.5, 5.1, 0], color: "gold", size: .18, bg: true, at: .8 }).hide({ at: 3 });
  grid.set("warp", 1, { at: 3, dur: 2 });
  s.label({ text: "multi-scale Fisher metric", pos: [3.5, 5.3, 0], color: "mint", size: .2, bg: true, at: 3.4 });

  s.beat("result", "Directions that carry more mutual information are stretched. Poorly encoded ones are contracted.", 6);
  s.shot([.3, 2.8, 0], 13.2);
  s.arrow({ from: GP, to: add(GP, [2.55 * c0, 2.55 * s0, .1]), color: "mint", label: "well encoded", labelAt: 1.0, labelOff: [.1, .38, 0], at: .5, w: .07 });
  s.arrow({ from: GP, to: add(GP, [-.9 * s0, .9 * c0, .1]), color: "pink", label: "poorly encoded", labelAt: 1.0, labelOff: [-1.1, .3, 0], at: 1.4, w: .07 });
  sig.pick([1, 3], { color: "mint", label: "", at: 2.4 });

  s.beat("limit", "Applied to visual cortex responses to natural images. The metric is estimated with diffusion models.");
  s.shot([0, 2.6, 0], 14.6);
  s.fence({ pos: [0, -.3, -.5], w: 13.4, h: 6.3, inside: "visual cortex · natural images", outside: ["other brain areas", "estimation error of the diffusion model"], at: .4 });
  s.try("Simulate tuned neurons with Poisson noise, compute the Fisher metric over stimuli, then blur the stimuli and watch it contract.", "laptop · an afternoon");
});

/* Neural networks are more modular than single neurons suggest */
RUSH.scene("155584", (s) => {
  s.at("residual");
  const n = 6, UP = (i) => [-4.9 + (i % 3) * .85, 3.3 - Math.floor(i / 3) * .95, 0];
  const SA = (i) => [-.3 + (i % 3) * .6, 3.9 - Math.floor(i / 3) * .5, 0], SB = (i) => [-.3 + (i % 3) * .6, 1.9 - Math.floor(i / 3) * .5, 0];
  const cross = (g, p, r, A) => { g.line(add(p, [-r, -r, .1]), add(p, [r, r, .1]), "red", .06, A); g.line(add(p, [-r, r, .1]), add(p, [r, -r, .1]), "red", .06, A); };
  const st = s.custom({ draw: (g, lt, A, self, t) => {
    const rot = EASE.io(self.val("rot", t)), ab = self.val("ab", t), tb = self.val("tab", t);
    for (let i = 0; i < n; i++) {
      const u = UP(i);
      g.ball(u, .27, "#2c2840", A * .8);
      g.ball(mix3(add(u, [-.12, 0, .05]), SA(i), rot), .11, "blue", A * lerp(.5, 1, rot) * (1 - .75 * ab));
      g.ball(mix3(add(u, [.12, 0, .05]), SB(i), rot), .11, "violet", A * lerp(.5, 1, rot));
    }
    g.text([-4.05, 4.2, 0], "UNIT LEVEL · EVERY NEURON IS MIXED", .16, { ...MONO, color: "muted", alpha: A });
    if (rot > .6) { const k = (rot - .6) / .4;
      g.text([.3, 4.45, 0], "content subspace", .18, { ...MONO, color: ab > .5 ? "red" : "blue", alpha: A * k }); g.text([.3, 2.45, 0], "style subspace", .18, { ...MONO, color: "violet", alpha: A * k });
      if (ab > .05) cross(g, [.3, 3.65, 0], .42 * ab, A); }
    if (tb > .01) {
      const X = [4.9, 6.5], Y = [3.3, 2.5], W = ["content task", "style task"], R = ["ablate content", "ablate style"], V = [["✗", "✓"], ["✓", "✗"]];
      W.forEach((w, j) => g.text([X[j], 4.05, 0], w, .17, { ...MONO, color: "muted", alpha: A * tb }));
      R.forEach((r, i) => { const k = clamp(tb * 2 - i); g.text([4.15, Y[i], 0], r, .17, { ...MONO, color: "muted", align: "right", alpha: A * k });
        V[i].forEach((v, j) => g.text([X[j], Y[i], 0], v, .38, { color: v === "✓" ? "mint" : "red", weight: 700, alpha: A * k, glow: true })); });
      g.text([4.9, 1.6, 0], "DOUBLE DISSOCIATION", .17, { ...MONO, color: "mint", alpha: A * clamp(tb * 2 - 1.4) });
    }
  } });
  st.track("rot", 0); st.track("ab", 0); st.track("tab", 0);
  s.shot([-4.05, 2.8, 0], 8.6, { dur: 0 });

  s.beat("case", "Each neuron of a vision model responds to a mix of content and style. No neuron belongs to one of them.");
  s.label({ text: "content", pos: [-5.6, 1.5, 0], color: "blue", size: .18, at: .8 }); s.label({ text: "+ style", pos: [-4.5, 1.5, 0], color: "violet", size: .18, at: 1.2 });
  s.label({ text: "TOY EXAMPLE · 6 NEURONS", pos: [-4.05, .95, 0], color: "dim", size: .15, at: .4 });

  s.beat("experiment", "Learn a rotation of the same activations and ask if it gives independent subspaces. Test by ablation.", 6.5);
  s.shot([-2.2, 2.9, 0], 10, { yaw: 5 });
  s.orb({ from: [-3.4, 4.8, 0], to: [-1, 4.4, 0], color: "gold", label: "rotate basis", at: .4, dur: 1.2 }).hide({ at: 2.6 });
  st.set("rot", 1, { at: 1.2, dur: 2.2 });

  s.beat("result", "Ablating one subspace breaks only its own task. Content and style separate, and so do RNN tasks.", 6.5);
  s.shot([.8, 2.9, 0], 13.6);
  st.set("ab", 1, { at: .6, dur: .8 }); st.set("tab", 1, { at: 1.4, dur: 2.4 });

  s.beat("limit", "Three levels are tested: units, rotations, bounded linear maps. Nonlinear mixing is not examined.");
  s.shot([.6, 2.7, 0], 15);
  s.fence({ pos: [.6, .4, -.5], w: 13.4, h: 4.9, inside: "vision models · language models · multitask RNNs", outside: ["nonlinear decompositions", "how often no module exists"], at: .4 });
  s.try("In a small multitask RNN, learn an orthogonal map that splits the hidden state in two, zero one half, and score each task.", "1 GPU · an afternoon");
});

/* Characterizing Universal Object Representations Across Vision Models */
RUSH.scene("156019", (s) => {
  s.at("residual");
  const R = 8, C = 12, cw = .42, uni = [2, 5, 9], GP = [-2.2, 3.1, 0];
  const lit = (r, c) => uni.includes(c) ? hash(r * 3 + c) > .08 : hash(r * 13.7 + c * 5.1) > .8;
  const gr = s.custom({ pos: GP, draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), u = self.val("u", t), cnt = self.val("cnt", t), h = cw * .44;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x = (c - (C - 1) / 2) * cw, y = ((R - 1) / 2 - r) * cw, on = lit(r, c) ? clamp(lt * 2 - r * .25) : 0, isU = uni.includes(c);
      const q = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => W([x + a, y + b, 0]));
      g.poly(q, on ? rgba(isU && u > .5 ? "mint" : "violet", .25 + .5 * on) : rgba("glass", .05), rgba("glass", .2), A * (isU || u < .5 ? 1 : .55));
      if (on && isU && u > .5) g.dot(W([x, y, .02]), .12, "mint", A * .5 * u);
    }
    for (let c = 0; c < C; c++) { let k = 0; for (let r = 0; r < R; r++) if (lit(r, c)) k++;
      const x = (c - (C - 1) / 2) * cw, y0 = -R / 2 * cw - .2, isU = uni.includes(c);
      if (cnt > .01) g.line(W([x, y0, 0]), W([x, y0 - k / R * .9 * cnt, 0]), isU ? "mint" : "violet", .09, A * (isU ? 1 : .6)); }
    g.text(W([0, R / 2 * cw + .3, 0]), "162 VISION MODELS (8 ROWS SHOWN) × DIMENSIONS · SCHEMATIC", .16, { ...MONO, color: "muted", alpha: A });
    if (cnt > .5) g.text(W([0, -R / 2 * cw - 1.4, 0]), "HOW OFTEN EACH DIMENSION REAPPEARS", .16, { ...MONO, color: "muted", alpha: A * (cnt - .5) * 2 });
  } });
  gr.track("u", 0); gr.track("cnt", 0);
  s.shot([-2.2, 2.9, 0], 8.6, { dur: 0 });

  s.beat("case", "162 vision models, trained in different ways, judge object similarity alike. What exactly do they share?");

  s.beat("experiment", "Split each model's object similarity into non-negative dimensions. Count how often each one reappears.", 6);
  s.shot([-2.2, 2.9, 0], 10.6, { yaw: 5 });
  gr.set("cnt", 1, { at: .8, dur: 1.6 });
  gr.set("u", 1, { at: 3, dur: 1 });
  s.label({ text: "universal", pos: [GP[0] + (uni[1] - 5.5) * cw, 5.35, 0], color: "mint", size: .19, bg: true, at: 3.2 });

  s.beat("result", "Universal dimensions are more interpretable and conceptual. Models with more of them predict brains better.", 6.5);
  s.shot([.8, 2.6, 0], 13.4);
  s.stat({ text: "162 models", sub: "UNIVERSAL VS MODEL-SPECIFIC DIMENSIONS", pos: [4.7, 4.9, 0], size: .5, at: .6 });
  s.arrow({ from: [1, 3.3, 0], to: [3, 3.3, 0], color: "mint", at: 1.6 }); s.label({ text: "macaque IT activity", pos: [4.9, 3.3, 0], color: "mint", size: .2, at: 2 });
  s.arrow({ from: [1, 2.3, 0], to: [3, 2.3, 0], color: "mint", at: 2.4 }); s.label({ text: "human similarity\njudgments", pos: [4.9, 2.2, 0], color: "mint", size: .2, at: 2.8 });
  s.label({ text: "more universal → better predicted", pos: [4.7, 1.1, 0], color: "muted", size: .16, at: 3.4 });

  s.beat("limit", "Architecture, objective, training data and model size do not explain universality. Its cause stays open.");
  s.shot([.8, 2.5, 0], 15);
  s.fence({ pos: [.8, -.55, -.5], w: 13.6, h: 6.25, inside: "162 vision models · object similarity", outside: ["what causes universality", "language models"], at: .4 });
  s.try("Run NMF on the image-similarity matrices of a few open vision models and match components across models by correlation.", "1 GPU · an afternoon");
});

/* Mutual Predictability Decomposition: Learning Interpretable Cross-Set Structure via Bi-Directional Prediction */
RUSH.scene("148650", (s) => {
  s.at("data");
  const nodes = [];
  for (let i = 0; i < 6; i++) nodes.push({ label: "a" + (i + 1), pos: [-1.9, 1.6 - i * .64, 0] });
  for (let i = 0; i < 6; i++) nodes.push({ label: "b" + (i + 1), pos: [1.9, 1.6 - i * .64, 0] });
  const edges = [[0, 6], [0, 7], [1, 6], [1, 7], [2, 6], [2, 7], [8, 0], [8, 1]];
  const g = s.graph({ pos: [0, 2.7, 0], scale: 1.1, flat: true, nodes, edges, nodeR: .1, label: "TOY EXAMPLE · 6 + 6 VARIABLES", labelY: 2.2 });
  s.label({ text: "VIEW A", pos: [-2.1, 5.15, 0], color: "muted", size: .2 }); s.label({ text: "VIEW B", pos: [2.1, 5.15, 0], color: "muted", size: .2 });
  s.shot([0, 2.9, 0], 10, { dur: 0 });

  s.beat("case", "Two sets of variables are measured on the same patients. Existing tools only say shared or private.");
  s.label({ text: "shared?  private?", pos: [0, 2.7, 0], color: "text", size: .2, bg: true, at: 1.4 }).hide({ at: 5.2 });

  s.beat("experiment", "MPD trains gated networks to predict each view from the other. Sparse gates give every variable a role.", 6.5);
  s.shot([0, 2.9, 0], 10, { yaw: 6 });
  g.pulse([2, 6], { color: "gold", at: .6, dur: 1, hold: .8 }); g.pulse([0, 7], { color: "gold", at: .9, dur: 1, hold: .8 });
  g.pulse([8, 1], { color: "gold", at: 2.2, dur: 1, hold: .8 }); g.pulse([6, 0], { color: "gold", at: 2.5, dur: 1, hold: .8 });
  s.label({ text: "predict B from A", pos: [0, 5.15, 0], color: "gold", size: .17, at: .6 }).hide({ at: 2.2 });
  s.label({ text: "predict A from B", pos: [0, 5.15, 0], color: "gold", size: .17, at: 2.4 }).hide({ at: 4.2 });
  g.select([0, 1, 6, 7], { color: "mint", at: 4.2, fadeRest: .3 });

  s.beat("result", "Three roles: predictable across views, helpers that predict but are not predictable, and the rest.", 6.5);
  s.shot([.9, 2.7, 0], 12.4);
  s.label({ text: "mutually predictable", pos: [4.9, 4.2, 0], color: "mint", size: .19, at: .4 });
  g.select([2, 8], { color: "blue", at: 1.4, fadeRest: .3 });
  s.label({ text: "auxiliary: needed to predict,\nnot predictable itself", pos: [4.9, 3, 0], color: "blue", size: .19, at: 1.6 });
  s.label({ text: "unpredictable", pos: [4.9, 1.2, 0], color: "muted", size: .19, at: 2.8 });

  s.beat("limit", "Tested on synthetic and real medical datasets. The abstract gives no numbers.");
  s.shot([.9, 2.6, 0], 14);
  s.fence({ pos: [.9, -.1, -.5], w: 12, h: 5.7, inside: "synthetic + medical data · two views", outside: ["more than two views", "causal direction"], at: .4 });
  s.try("Build two synthetic views with known shared, helper and noise variables, then train cross-view predictors with L1 input gates.", "laptop · an afternoon");
});

/* ProDG: Prototypes for Data-Free Generative Post-Hoc Explainability */
RUSH.scene("148874", (s) => {
  s.at("explain");
  const m = s.tower({ layers: 4, tokens: ["·", "·", "·"], pos: [-1.2, .6, 0], cw: .9 });
  s.label({ text: "FROZEN CLASSIFIER", pos: [-1.2, .3, 0], color: "muted", size: .17 });
  const data = s.custom({ pos: [-5, 2.4, 0], draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), x = self.val("x", t);
    for (let i = 0; i < 3; i++) g.poly([[-.7 + i * .12, -.6 + i * .12, -i * .1], [.7 + i * .12, -.6 + i * .12, -i * .1], [.7 + i * .12, .6 + i * .12, -i * .1], [-.7 + i * .12, .6 + i * .12, -i * .1]].map(W), "rgba(40,36,60,.85)", rgba("glass", .5), A * (1 - .6 * x));
    g.text(W([.1, -1, 0]), "TRAINING / TEST IMAGES", .16, { ...MONO, color: x > .5 ? "red" : "muted", alpha: A });
    if (x > .02) { const r = .75 * x; g.line(W([-r, -r, .1]), W([r, r, .1]), "red", .07, A); g.line(W([-r, r, .1]), W([r, -r, .1]), "red", .07, A); g.text(W([.1, 1.2, 0]), "not available", .18, { ...MONO, color: "red", alpha: A * x, bg: true }); }
  } });
  data.track("x", 0);
  s.shot([-2.6, 2.5, 0], 9.6, { dur: 0 });

  s.beat("case", "Prototype explanations say 'this looks like that'. Finding the prototypes normally needs real images.");
  s.arrow({ from: [-4, 2.4, 0], to: [-2.9, 2.4, 0], color: "glass", at: .6 });
  m.flow({ col: "all", at: 1 });
  data.set("x", 1, { at: 2.6, dur: .8 });

  s.beat("experiment", "ProDG asks a generative model to synthesise prototypes, guided only by the frozen classifier's weights.", 6.5);
  s.shot([.4, 2.6, 0], 12.6);
  m.light({ layer: 3, color: "gold", label: "weights", side: -1, at: .4 });
  s.label({ text: "GENERATIVE MODEL", pos: [2.2, 2.6, 0], color: "gold", size: .19, bg: true, at: .8 });
  s.orb({ from: [-.2, 2.9, 0], to: [1.2, 2.6, 0], color: "gold", at: 1, dur: 1 }).hide({ at: 2.2 });
  const pics = ["blob", "edge", (r, c, R, C) => (r + c) % 3 === 0 ? .8 : .1], PY = [4.2, 2.6, 1];
  pics.forEach((p, i) => { s.orb({ from: [3.3, 2.6, 0], to: [4.9, PY[i], 0], color: "mint", r: .09, at: 2.2 + i * .6, dur: .9, arc: .3 }).hide({ at: 3.2 + i * .6 }); s.heat({ pos: [5.6, PY[i], 0], rows: 6, cols: 6, cell: .2, picture: p, caption: "CLASS " + (i + 1) + " PROTOTYPE", at: 2.9 + i * .6 }); });

  s.beat("result", "Each class gets synthetic prototypes with no external data. The abstract reports no measurements.", 5.5);
  s.shot([.6, 2.6, 0], 13.2);
  frame(s, { pos: [5.6, 2.42, 0], w: 2.5, h: 5, color: "mint", label: "SYNTHESISED · SCHEMATIC", at: .5 });
  m.out("looks like →", { at: 1.6, color: "mint", size: .28 });

  s.beat("limit", "No numbers and no named datasets in the abstract. Fidelity of the prototypes to real data is not reported.");
  s.shot([.6, 2.5, 0], 15);
  s.fence({ pos: [.6, -.3, -.5], w: 13.6, h: 5.9, inside: "a framework description", outside: ["prototype fidelity", "which models and datasets"], at: .4 });
  s.try("With a small frozen classifier, optimise a pretrained generator's latent to maximise one class logit and inspect the images.", "1 GPU · an afternoon");
});

/* Concept frustration: Aligning human concepts and machine representations */
RUSH.scene("149108", (s) => {
  s.at("residual");
  const PA = [-1.7, 1.5, 0], PB = [1.7, 1.5, 0], PC = [0, 4.1, 0], O = [-2.4, 0, 0];
  const tri = s.custom({ pos: O, draw: (g, lt, A, self, t) => {
    const W = (p) => self.w(p, t), c = self.val("c", t), fix = self.val("fix", t), fl = fix > .5 ? 1 : Math.sin(g.time * 5) > 0 ? 1 : -1;
    const edge = (a, b, sign, k, lab) => { if (k < .01) return; const col = sign > 0 ? "mint" : "pink"; g.line(W(a), W(mix3(a, b, k)), col, .05, A); g.text(W(add(mix3(a, b, .5), lab)), sign > 0 ? "similar" : "opposed", .16, { ...MONO, color: col, alpha: A * k, bg: true }); };
    edge(PA, PB, fl, 1, [0, -.32, 0]);
    edge(PC, PA, 1, c, [-.75, 0, 0]); edge(PC, PB, fix > .5 ? 1 : -1, c, [.8, 0, 0]);
    g.ball(W(PA), .2, "mint", A); g.text(W(add(PA, [-.2, -.5, 0])), "known concept A", .17, { ...MONO, color: "mint", alpha: A });
    g.ball(W(PB), .2, "mint", A); g.text(W(add(PB, [.2, -.5, 0])), "known concept B", .17, { ...MONO, color: "mint", alpha: A });
    if (c > .01) { g.ball(W(PC), .2 * c, fix > .5 ? "mint" : "pink", A); g.text(W(add(PC, [0, .48, 0])), fix > .5 ? "added to the ontology" : "unobserved concept", .17, { ...MONO, color: fix > .5 ? "mint" : "pink", alpha: A * c }); }
    if (fix < .5) g.text(W([0, 2.45, 0]), c > .5 ? "frustrated" : "?", c > .5 ? .2 : .5, { ...MONO, color: "pink", alpha: A * (c > .5 ? 1 : .8) });
  } });
  tri.track("c", 0); tri.track("fix", 0);
  s.shot([-2.4, 2.4, 0], 8.6, { dur: 0 });

  s.beat("case", "In a foundation model, two human concepts relate in a way the human ontology cannot make consistent.");
  const qq = s.label({ text: "A ↔ B: similar or opposed?", pos: [-2.4, .2, 0], color: "muted", size: .17, at: 1 });

  s.beat("experiment", "A task-aligned similarity exposes the cause: an unobserved concept. Euclidean comparison does not see it.", 6.5);
  s.shot([.4, 2.6, 0], 12.6, { yaw: -4 });
  tri.set("c", 1, { at: .8, dur: 1.4 });
  s.label({ text: "Euclidean similarity: no signal", pos: [2, 4.6, 0], color: "muted", size: .17, at: 2.6, align: "left" });
  s.label({ text: "task-aligned similarity: detects it", pos: [2, 4.2, 0], color: "mint", size: .17, at: 3.2, align: "left" });

  s.beat("result", "A closed form splits predictive signal into known and unknown parts. Adding the concept removes the conflict.", 6.5);
  s.shot([.6, 2.6, 0], 13);
  qq.hide();
  s.label({ text: "BAYES-OPTIMAL ACCURACY · SCHEMATIC", pos: [2.6, 3.3, 0], color: "muted", size: .15, at: .4, align: "left" });
  meter(s, { pos: [2.6, 2.6, 0], w: 3.4, label: "SIGNAL FROM KNOWN CONCEPTS", color: "mint", v: .55, at: .6 });
  const un = meter(s, { pos: [2.6, 1.6, 0], w: 3.4, label: "SIGNAL FROM THE UNKNOWN CONCEPT", color: "pink", v: .35, at: 1.2 });
  tri.set("fix", 1, { at: 3.4, dur: .6 }); un.tint("mint", { at: 3.6 });

  s.beat("limit", "The closed form assumes a linear-Gaussian model. The abstract gives no numbers for real tasks.");
  s.shot([.6, 2.5, 0], 14.6);
  s.fence({ pos: [.6, -.2, -.5], w: 13, h: 5.9, inside: "synthetic data · language and vision tasks", outside: ["non-Gaussian concepts", "how to name the missing concept"], at: .4 });
  s.try("Fit probes for two labelled concepts on a small model, then test if a third probe direction changes their task-weighted similarity.", "1 GPU · an afternoon");
});

/* Hyperbolic Concept Embedding Model for Interpretable Medical Image Diagnosis */
RUSH.scene("150377", (s) => {
  s.at("training");
  const g = s.gate({ pos: [-2.4, 2.9, 0], scale: .85, input: "image", inputLabel: "MEDICAL IMAGE", concepts: ["opacity", "nodule", "mass", "effusion"], values: [.5, .25, .2, .1],
    name: "CONCEPTS · TOY EXAMPLE", outputLabel: "DISEASE" });
  const DP = [4.6, 2.8, 0], Rd = 1.9, par = [-.5, -.2, 0], kids = [[.75, .95, 0], [1.2, -.15, 0]], oth = [-.9, -1.2, 0];
  s.shot([-2.4, 2.9, 0], 9, { dur: 0 });

  s.beat("case", "A concept bottleneck goes image → concepts → disease. It treats 'nodule' and 'opacity' as unrelated dials.");
  g.out("disease ?", { at: 2, color: "text" });

  s.beat("experiment", "HCEM embeds concepts in hyperbolic space. There a parent concept's cone contains its child concepts.", 7);
  s.shot([1, 2.8, 0], 13.2);
  loop(s, { pos: DP, fn: (q) => [Math.cos(q) * Rd, Math.sin(q) * Rd, 0], color: "glass", w: .03, label: "HYPERBOLIC SPACE · SCHEMATIC", labelAt: [0, -Rd - .35, 0], at: .4 });
  s.custom({ pos: DP, at: 1.2, draw: (gg, lt, A, self, t) => {
    const W = (p) => self.w(p, t), k = EASE.out(clamp(lt / 1.2)), k2 = clamp(lt - 1.4);
    const e1 = [Rd * Math.cos(1.25), Rd * Math.sin(1.25), 0], e2 = [Rd * Math.cos(-.5), Rd * Math.sin(-.5), 0];
    gg.poly([par, mix3(par, e2, k2), mix3(par, e1, k2)].map(W), rgba("mint", .12), rgba("mint", .7), A * clamp(k2 * 2), .02, true);
    gg.ball(W(par), .13 * k, "mint", A); gg.text(W(add(par, [-.1, -.34, 0])), "opacity", .17, { ...MONO, color: "mint", alpha: A * k });
    kids.forEach((p, i) => { gg.ball(W(p), .11 * k, "mint", A); gg.text(W(add(p, [0, .32, 0])), ["nodule", "mass"][i], .17, { ...MONO, color: "mint", alpha: A * k }); gg.line(W(par), W(mix3(par, p, k)), "mint", .02, A * .6); });
    gg.ball(W(oth), .11 * k, "violet", A); gg.text(W(add(oth, [0, -.4, 0])), "effusion", .17, { ...MONO, color: "violet", alpha: A * k });
    if (k2 > .5) gg.text(W([.55, 1.55, 0]), "entailment cone", .15, { ...MONO, color: "mint", alpha: A * (k2 - .5) * 2, bg: true });
  } });
  [0, 1, 2].forEach((i) => s.orb({ from: [-2.4, 3.6 - i * .5, 0], to: add(DP, i ? kids[i - 1] : par), color: "mint", r: .08, at: .8 + i * .25, dur: 1.2, arc: .8 }).hide({ at: 2.1 + i * .25 }));

  s.beat("result", "On four medical datasets it is accurate, and a doctor's correction of one concept stays consistent.", 6.5);
  s.shot([1, 2.9, 0], 13.8);
  g.intervene(1, 1, { at: .8 });
  s.label({ text: "doctor sets nodule", pos: [-2.4, 1.45, 0], color: "gold", size: .16, at: .8, bg: true });
  g.setc(0, .95, { at: 1.8, dur: 1 });
  s.label({ text: "parent follows", pos: [-.9, 4.35, 0], color: "mint", size: .16, at: 2.2, bg: true });
  g.out("disease ✓", { at: 3, color: "mint" });
  s.stat({ text: "4 datasets", sub: "MEDICAL IMAGES", pos: [4.6, 5.45, 0], size: .42, at: 3.6 });

  s.beat("limit", "Four medical image datasets. The abstract gives no accuracy numbers.");
  s.shot([1, 2.7, 0], 14.8);
  s.fence({ pos: [1, .1, -.5], w: 13.4, h: 5.9, inside: "4 medical image datasets", outside: ["non-medical concepts", "size of the gains"], at: .4 });
  s.try("Embed a small concept tree with a Poincaré embedding library and compare child-in-parent cone tests with Euclidean cosine.", "laptop · an afternoon");
});

/* CENDRe: Concept Extraction with Natural Domain Representations */
RUSH.scene("150459", (s) => {
  s.at("explain");
  const sig = s.signal({ pos: [-3.4, 2.9, 0], channels: 3, w: 5, head: false, gap: .8, label: "BEARING VIBRATION · TIME DOMAIN" });
  s.shot([-3.4, 2.8, 0], 8.4, { dur: 0 });

  s.beat("case", "A CNN classifies bearing vibration. Time-domain concept maps show when it reacts, not at which frequency.");
  sig.burst({ from: .2, to: .85, color: "violet", label: "time-domain concept: almost everywhere", at: 1.2 });

  s.beat("experiment", "CENDRe clusters per-timestep latents into concepts, then sends their gradients through a Fourier transform.", 6.5);
  s.shot([.2, 2.8, 0], 13);
  const p = s.plot({ pos: [2, 1.4, 0], w: 4.2, h: 2.7, x: "FREQUENCY", y: "CONCEPT LOCALISATION", title: "SCHEMATIC", noTicks: true, at: 1.6, manual: true, series: [
    { fn: (x) => .06 + .8 * Math.exp(-((x - .3) ** 2) / .0012) + .5 * Math.exp(-((x - .68) ** 2) / .0015), color: "mint" }] });
  s.orb({ from: [-.8, 2.9, 0], to: [2, 2.8, 0], color: "gold", label: "Fourier transform", at: .6, dur: 1.4 }).hide({ at: 2.6 });
  p.line(0, { at: 2.4, dur: 2 });
  s.label({ text: "NUMBER OF CONCEPTS CHOSEN AUTOMATICALLY", pos: [-3.4, .9, 0], color: "muted", size: .16, at: 3.4 });

  s.beat("result", "The concepts land on frequency bands that engineers inspect for bearing faults.", 6);
  s.shot([.4, 2.6, 0], 13.6);
  p.mark({ x: .3, label: "fault band", color: "mint", at: .6 }); p.mark({ x: .68, label: "fault band", color: "mint", at: 1.4 });
  s.label({ text: "evidence that time-domain\nmethods cannot give", pos: [4.1, .1, 0], color: "mint", size: .18, at: 2.6 });

  s.beat("limit", "CNNs for time series only. Real evidence is one bearing-fault dataset, with no numbers in the abstract.");
  s.shot([.2, 2.6, 0], 14.6);
  s.fence({ pos: [.2, -.3, -.5], w: 13.4, h: 5.9, inside: "CNNs · synthetic benchmarks · 1 bearing dataset", outside: ["transformers", "other invertible transforms"], at: .4 });
  s.try("Train a 1D CNN on a public bearing-fault set, take input gradients of one latent cluster score, and FFT them.", "1 GPU · an afternoon");
});

/* Concept-Localized Generative Representations */
RUSH.scene("150809", (s) => {
  s.at("training");
  const N = 12, BX = 0, CY = 3.8, RY = 1.5, bw = 2.6, bh = 1.3;
  const slot = (i, cy) => [BX - .95 + (i % 4) * .63, cy + .32 - Math.floor(i / 4) * .32, .05];
  const bx = s.custom({ draw: (g, lt, A, self, t) => {
    const loc = EASE.io(self.val("loc", t)), dep = 1 - loc;
    [[CY, "CONCEPT LATENT", "mint"], [RY, "RESIDUAL LATENT", "violet"]].forEach(([cy, nm, c]) => {
      g.poly([[BX - bw / 2, cy - bh / 2, 0], [BX + bw / 2, cy - bh / 2, 0], [BX + bw / 2, cy + bh / 2, 0], [BX - bw / 2, cy + bh / 2, 0]], "rgba(13,11,22,.6)", rgba(c, .7), A, .02);
      g.text([BX, cy + bh / 2 + .26, 0], nm, .17, { ...MONO, color: c, alpha: A });
      g.curve([-3.6, 2.65, 0], [-2.4, cy, 0], [BX - bw / 2, cy, 0], "glass", .02, A * .6); g.curve([BX + bw / 2, cy, 0], [2.4, cy, 0], [3.6, 2.65, 0], "glass", .02, A * .6);
    });
    for (let i = 0; i < N; i++) {
      const mixed = i % 2 === 0;
      g.ball(mix3(slot(i, mixed ? RY : CY), slot(i, CY), loc), .1, "mint", A);
      g.ball(mix3(slot(i, mixed ? CY : RY), slot(i, RY), loc), .1, "violet", A * .9);
    }
    if (dep > .05) { g.line([BX, CY - bh / 2, 0], [BX, RY + bh / 2 + .3, 0], "pink", .03, A * dep, true, [.1, .1]); g.text([BX + .15, 2.72, 0], "dependent", .16, { ...MONO, color: "pink", align: "left", alpha: A * dep }); }
    g.ball([-4, 2.65, 0], .22, "glass", A); g.text([-4, 2.1, 0], "data", .18, { ...MONO, color: "text", alpha: A });
    g.ball([4, 2.65, 0], .22, "glass", A); g.text([4, 2.1, 0], "generated", .18, { ...MONO, color: "text", alpha: A });
  } });
  bx.track("loc", 0);
  s.label({ text: "● concept variation", pos: [-4.2, 4.9, 0], color: "mint", size: .17, align: "left" }); s.label({ text: "● other variation", pos: [-4.2, 4.55, 0], color: "violet", size: .17, align: "left" });
  s.shot([0, 2.7, 0], 10.8, { dur: 0 });

  s.beat("case", "A generative model can reconstruct well while a concept's variation is spread over both latents.");
  s.orb({ from: [-3.7, 2.65, 0], to: [-1.3, CY, 0], color: "glass", r: .08, at: .8, dur: 1.2, arc: .2 }).hide({ at: 2.2 });
  s.orb({ from: [-3.7, 2.65, 0], to: [-1.3, RY, 0], color: "glass", r: .08, at: 1.1, dur: 1.2, arc: -.2 }).hide({ at: 2.5 });
  const rc = s.label({ text: "reconstruction ✓", pos: [4, 1.6, 0], color: "muted", size: .16, at: 2.6 });

  s.beat("experiment", "The objective bounds concept information in one latent and reduces its dependence on the other.", 6.5);
  s.shot([0, 2.7, 0], 10.2, { yaw: 6 });
  s.label({ text: "concept information bottleneck", pos: [0, 5.35, 0], color: "gold", size: .18, bg: true, at: .6 });
  bx.set("loc", 1, { at: 1.6, dur: 2.6 });

  s.beat("result", "The concept sits in one latent and generation quality is kept. On neural data it tracks structured variation.", 6);
  s.shot([.6, 2.7, 0], 12.4);
  rc.hide();
  frame(s, { pos: [BX, CY, 0], w: bw + .3, h: bh + .3, color: "mint", at: .5 });
  s.label({ text: "localized ✓\nfidelity preserved", pos: [5.3, 4, 0], color: "mint", size: .19, at: 1.2 });
  s.label({ text: "neural-data case study:\nstronger alignment with\nresponse variation", pos: [5.3, 1.2, 0], color: "muted", size: .16, at: 2.6 });

  s.beat("limit", "The abstract gives no numbers. The neural-data evidence is one case study.");
  s.shot([.4, 2.6, 0], 14.6);
  s.fence({ pos: [.4, -.2, -.5], w: 13.4, h: 6, inside: "synthetic + real datasets · 1 neural case study", outside: ["many concepts at once", "size of the effect"], at: .4 });
  s.try("Train a small VAE with a labelled latent block on dSprites, then probe how much the label leaks into the remaining latents.", "1 GPU · an afternoon");
});

/* Hyperbolic Concept Bottleneck Models */
RUSH.scene("151003", (s) => {
  s.at("embed");
  const K = 1.05, P = [-1.6, 2.8, 0];
  const nodes = [{ label: "animal", pos: [0, -.1, 0] }, { label: "bird", pos: [-.85, .45, 0] }, { label: "dog", pos: [.85, .45, 0] }, { label: "sparrow", pos: [-1.3, -.2, 0] }, { label: "eagle", pos: [-1.1, 1.35, 0] }, { label: "beagle", pos: [1.65, -.25, 0] }, { label: "husky", pos: [1.1, 1.35, 0] }];
  const tr = s.graph({ pos: P, scale: K, flat: true, nodes, edges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]], label: "CONCEPT TREE IN HYPERBOLIC SPACE · TOY EXAMPLE", labelY: 2.1 });
  loop(s, { pos: P, fn: (q) => [Math.cos(q) * 2.1 * K, Math.sin(q) * 1.85 * K, -.05], color: "glass", w: .025 });
  const im = add(P, [-1.62 * K, -.55 * K, .05]);
  s.shot([-1.6, 2.9, 0], 9.4, { dur: 0 });

  s.beat("case", "Usual concept bottlenecks treat 'bird' and 'sparrow' as independent axes. Concepts form a tree.");
  tr.pulse([0, 1, 3], { color: "glass", at: 1.2, dur: 1.4, hold: 1 }); tr.pulse([0, 2, 5], { color: "glass", at: 1.8, dur: 1.4, hold: 1 });

  s.beat("experiment", "HypCBM scores a concept by how deep the image lies inside its entailment cone. No training is added.", 6.5);
  s.shot([-1.8, 2.9, 0], 9.4, { yaw: 5 });
  s.custom({ at: .5, draw: (g, lt, A) => {
    const a = add(P, [-1.3 * K, -.2 * K, 0]), k = EASE.out(clamp(lt));
    g.poly([a, add(a, [-.66 * k, -.2 * k, 0]), add(a, [-.25 * k, -.72 * k, 0])], rgba("mint", .14), rgba("mint", .7), A, .02, true);
    g.ball(im, .11, "gold", A * clamp(lt - .8)); g.text(add(im, [-.1, -.35, 0]), "image", .17, { ...MONO, color: "gold", alpha: A * clamp(lt - .8) });
  } });
  tr.select([0, 1, 3], { color: "mint", label: "", at: 2.4, fadeRest: .35 });
  s.label({ text: "sparse, hierarchy-aware activations", pos: [-1.6, 5.2, 0], color: "mint", size: .18, bg: true, at: 3 });

  s.beat("result", "A user correction spreads to the ancestors. In sparse regimes it rivals Euclidean models with 20× more data.", 7);
  s.shot([.9, 2.7, 0], 13);
  tr.clear({ type: "select", at: .6 });
  s.orb({ from: [2.2, 5, 0], to: add(P, [1.65 * K, -.25 * K, 0]), color: "gold", label: "user: it is a beagle", at: .4, dur: 1.2 }).hide({ at: 2.6 });
  tr.select([0, 2, 5], { color: "mint", at: 1.6, fadeRest: .35 });
  tr.pulse([5, 2, 0], { color: "gold", at: 1.8, dur: 1.4, hold: 1.5 });
  s.stat({ text: "20×", sub: "MORE DATA USED BY THE EUCLIDEAN\nMODELS IT RIVALS · SPARSE REGIME", pos: [5.2, 2.9, 0], size: .9, at: 3.2 });

  s.beat("limit", "It rivals, not beats, the Euclidean models, and the claim is for sparse regimes only.");
  s.shot([.9, 2.6, 0], 15);
  s.fence({ pos: [.9, -.1, -.5], w: 13.6, h: 5.9, inside: "post-hoc CBMs · sparse regime", outside: ["dense regimes", "concepts without a hierarchy"], at: .4 });
  s.try("Take an open hyperbolic vision-language model, embed a WordNet subtree, and score images by cone inclusion margin.", "1 GPU · an afternoon");
});

/* IDEA: Unwrapping Visual Black-box Models by Interaction Decomposition */
RUSH.scene("151393", (s) => {
  s.at("explain");
  const obj = spot(.45, .4, .14, 1), ctx = (r, c, R) => r >= R - 3 ? 1 : 0;
  const img = s.heat({ pos: [-3.4, 2.8, 0], cell: .38, picture: (r, c, R, C) => Math.max(obj(r, c, R, C), .5 * ctx(r, c, R)), label: "TOY EXAMPLE · OBJECT ON A BACKGROUND" });
  s.shot([-1.6, 2.8, 0], 10, { dur: 0 });

  s.beat("case", "A concept score says the object matters. It cannot say if it matters alone or only with its background.");
  img.map((r, c, R, C) => .6 * obj(r, c, R, C), { color: "violet", label: "CONCEPT IMPORTANCE: ONE SCALAR", at: .8 });
  const one = meter(s, { pos: [.6, 2.8, 0], w: 2.6, label: "IMPORTANCE", color: "violet", v: .7, at: 1.6 });

  s.beat("experiment", "IDEA models the concept together with its visual context and splits the predictive information in three.", 6.5);
  s.shot([.2, 2.8, 0], 12.6);
  one.hide({ at: .2 });
  frame(s, { pos: [-3.59, 3.18, 0], w: 1.6, h: 1.6, color: "mint", label: "concept", at: .5 });
  frame(s, { pos: [-3.4, 1.66, 0], w: 3.4, h: 1.14, color: "blue", label: "context", below: true, at: 1.1 });
  img.map((r, c, R, C) => Math.max(.6 * obj(r, c, R, C), .35 * ctx(r, c, R)), { color: "mint", label: "CONCEPT + CONTEXT", at: 1.4 });
  const M = [["UNIQUENESS · CONCEPT ALONE", "mint", .3, 4.2], ["REDUNDANCY · SHARED WITH CONTEXT", "blue", .25, 3], ["SYNERGY · ONLY TOGETHER", "gold", .75, 1.8]];
  const ms = M.map(([lab, c, v, y], i) => meter(s, { pos: [1.2, y, 0], w: 3.4, label: lab, color: c === "gold" ? "pink" : c, v, at: 2.4 + i * .7 }));

  s.beat("result", "The audit shows which concepts work alone and which need context. High synergy flags context dependence.", 6);
  s.shot([.6, 2.8, 0], 12.2, { yaw: -4 });
  frame(s, { pos: [2.9, 1.86, 0], w: 3.9, h: .95, color: "pink", at: .6 });
  s.label({ text: "context-dependent reasoning:\ninvisible to a scalar score", pos: [2.9, .75, 0], color: "pink", size: .18, at: 1.2 });
  s.label({ text: "SCHEMATIC LEVELS", pos: [4.6, 5, 0], color: "dim", size: .14, at: .3, align: "right" });

  s.beat("limit", "A global audit over a dataset, not an explanation of one image. The abstract gives no numbers.");
  s.shot([.2, 2.6, 0], 14.4);
  s.fence({ pos: [.2, -.2, -.5], w: 12.6, h: 6, inside: "controlled + real-world settings · black-box access", outside: ["single-image explanations", "more than one context"], at: .4 });
  s.try("For a small classifier, compare accuracy from object-only, background-only and full images to estimate the three parts.", "1 GPU · an afternoon");
});

/* Concepts in Motion: Temporal Concept Bottleneck Model for Interpretable Video Classification */
RUSH.scene("151556", (s) => {
  s.at("attention");
  const T = 8, cw = .68, GP = [-1.6, 2.2, 0], names = ["ball", "jump", "hoop"], GX = (c) => GP[0] + (c - (T - 1) / 2) * cw, GY = (r) => GP[1] + (1 - r) * cw;
  const act = [[.5, .5, .45, .3, .2, .35, .5, .2], [0, 0, .1, .55, .6, .15, 0, 0], [.1, .1, .15, .2, .3, .55, .6, .3]];
  const hm = s.heat({ pos: GP, rows: 3, cols: T, cell: cw, caption: "CONCEPT × FRAME · TOY EXAMPLE" });
  names.forEach((nm, r) => s.label({ text: nm, pos: [GX(0) - .65, GY(r), 0], color: "text", size: .2, align: "right" }));
  s.custom({ draw: (g, lt, A) => { for (let c = 0; c < T; c++) { const x = GX(c), y = 4.25, h = .26; g.poly([[x - h, y - h * .75, 0], [x + h, y - h * .75, 0], [x + h, y + h * .75, 0], [x - h, y + h * .75, 0]], "rgba(40,36,60,.85)", rgba("glass", .5), A); g.dot([x - .1 + c * .03, y - .08 + Math.sin(c * .8) * .1, .02], .05, "text", A * .8); } g.text([GP[0], 4.8, 0], "VIDEO FRAMES", .16, { ...MONO, color: "muted", alpha: A }); } });
  s.shot([-1.8, 2.8, 0], 9.4, { dur: 0 });

  s.beat("case", "An image concept bottleneck keeps one global score per concept. In video the action is in the timing.");
  hm.map((r) => [.4, .18, .28][r], { color: "violet", label: "", at: .8 });
  s.label({ text: "one score per concept: no time", pos: [GP[0], .35, 0], color: "violet", size: .18, at: 1.6 }).hide({ at: 5.3 });

  s.beat("experiment", "MoTIF keeps concept activations per frame. Each concept gets its own temporal self-attention.", 6.5);
  s.shot([-1.8, 2.7, 0], 9.4, { yaw: 5 });
  hm.map(act.flat(), { color: "mint", at: .5, dur: 1.6 });
  arc(s, { from: [GX(5), GY(2) + .3, .1], to: [GX(2), GY(2) + .3, .1], lift: .5, color: "gold", at: 2.6 });
  arc(s, { from: [GX(0), GY(0) + .3, .1], to: [GX(6), GY(0) + .3, .1], lift: .75, color: "gold", at: 3.2 });
  s.label({ text: "attention inside one concept row", pos: [GP[0], .35, 0], color: "gold", size: .18, at: 3.4 });

  s.beat("result", "Explanations say when a concept mattered. It beats global concept bottlenecks on video benchmarks.", 6.5);
  s.shot([.6, 2.7, 0], 13);
  frame(s, { pos: [(GX(3) + GX(4)) / 2, GY(1), .1], w: cw * 2 + .1, h: cw + .1, color: "mint", at: .5 });
  s.arrow({ from: [GX(7) + .5, GY(1), 0], to: [2.9, GY(1), 0], color: "mint", at: 1.2 });
  s.label({ text: "class: dunk", pos: [4.4, GY(1) + .05, 0], color: "mint", size: .3, bg: true, at: 1.8, font: "display" });
  s.label({ text: "because 'jump' fires\nin frames 4–5", pos: [4.4, GY(1) - .85, 0], color: "mint", size: .17, at: 2.4 });
  s.label({ text: "CONCEPTS FOUND BY A VLM · NO MANUAL LABELS", pos: [4.4, 4.5, 0], color: "muted", size: .15, at: 3.2 });

  s.beat("limit", "The gap to black-box video models narrows but stays. The abstract gives no numbers.");
  s.shot([.6, 2.6, 0], 15);
  s.fence({ pos: [.6, -.2, -.5], w: 13.4, h: 5.7, inside: "several video benchmarks · VLM-discovered concepts", outside: ["human check of the concepts", "parity with black-box models"], at: .4 });
  s.try("Score video frames against a few text concepts with an open CLIP model and train a small transformer on the per-frame scores.", "1 GPU · 1 day");
});

})();
