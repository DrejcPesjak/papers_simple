"use strict";
/* Group 4: sparse autoencoders, transformer circuits, EEG & neural signals. */
(function () {
const { clamp, lerp, EASE, hash, gauss, rgba, mix3, bez } = RUSH.util;
/* 0..1 ramp that starts at time a and takes d seconds */
const ramp = (t, a, d = .6) => clamp((t - a) / d);
/* a flat rectangle facing the camera, centre c */
const rect = (g, c, w, h, fill, stroke, A = 1, lw = .012, lighter = false) =>
  g.poly([[c[0] - w / 2, c[1] - h / 2, c[2]], [c[0] + w / 2, c[1] - h / 2, c[2]], [c[0] + w / 2, c[1] + h / 2, c[2]], [c[0] - w / 2, c[1] + h / 2, c[2]]], fill, stroke, A, lw, lighter);
/* s.beat that also records the beat start time in B, for custom drawings that span beats */
/* a square grid of n×n cells showing f(u, v) in 0..1, centre c */
const field = (g, c, size, n, f, color, A, base = .1) => {
  const cs = size / n;
  for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) {
    const v = f((q + .5) / n, (r + .5) / n);
    rect(g, [c[0] - size / 2 + (q + .5) * cs, c[1] + size / 2 - (r + .5) * cs, c[2]], cs * .9, cs * .9, rgba(color, base + .8 * v), null, A);
  }
};
/* a side-view brain outline, centre c, half-width about 1.25 r */
const brain = (g, c, r, A, name) => {
  const o = (a) => [c[0] + Math.cos(a) * 1.25 * r * (1 + .06 * Math.cos(3 * a)), c[1] + Math.sin(a) * .88 * r * (1 + .08 * Math.sin(2 * a + .6)), c[2]];
  for (let i = 0; i < 48; i++) g.line(o(i / 48 * 6.283), o((i + 1) / 48 * 6.283), "glass", .022, .65 * A, false);
  [[-.5, .5, .1, .1], [.1, .62, .45, .05], [-.75, -.05, -.2, -.3], [.3, -.1, .75, .25]].forEach(([x0, y0, x1, y1]) => g.curve([c[0] + x0 * r, c[1] + y0 * r, c[2]], [c[0] + (x0 + x1) / 2 * r, c[1] + ((y0 + y1) / 2 + .22) * r, c[2]], [c[0] + x1 * r, c[1] + y1 * r, c[2]], "glass", .012, .35 * A, 1, 10));
  g.line([c[0] + .25 * r, c[1] - .85 * r, c[2]], [c[0] + .4 * r, c[1] - 1.15 * r, c[2]], "glass", .022, .5 * A, false);
  if (name) g.text([c[0], c[1] - 1.3 * r - .1, c[2]], name, .15, { font: "mono", color: "muted", weight: 700, alpha: A });
};
const beats = (s) => { const B = []; return { B, beat: (k, say, dur) => { s.beat(k, say, dur); B.push(s.now); } }; };

/* Transformers Linearly Represent Highly Structured World Models */
RUSH.scene("155096", (s) => {
  s.at("mlp");
  const { B, beat } = beats(s);
  const c = .47, bx = -3.3, by = 2.75, cell = (r, q) => [bx + (q - 4) * c, by + (4 - r) * c, 0];
  const given = [[4, 0, "1"], [4, 7, "2"], [4, 8, "9"], [0, 4, "3"], [1, 4, "4"], [7, 4, "6"], [3, 3, "7"], [5, 5, "8"]];
  s.custom((g, t, A) => {
    const kRow = ramp(t, B[1] + .5), kCol = ramp(t, B[1] + 1.3), kBox = ramp(t, B[1] + 2.1);
    rect(g, [bx, by, -.02], 9 * c, 9 * c, "rgba(13,11,22,.7)", null, A);
    if (kRow > 0) rect(g, [bx, by, -.01], 9 * c, c, rgba("blue", .28 * kRow), rgba("blue", .9 * kRow), A, .02, true);
    if (kCol > 0) rect(g, [bx, by, -.01], c, 9 * c, rgba("violet", .28 * kCol), rgba("violet", .9 * kCol), A, .02, true);
    if (kBox > 0) rect(g, [bx, by, -.01], 3 * c, 3 * c, rgba("mint", .2 * kBox), rgba("mint", .9 * kBox), A, .02, true);
    for (let i = 0; i <= 9; i++) {
      const big = i % 3 === 0, o = (i - 4.5) * c;
      g.line([bx - 4.5 * c, by + o, 0], [bx + 4.5 * c, by + o, 0], "glass", big ? .028 : .01, (big ? .7 : .3) * A, false);
      g.line([bx + o, by - 4.5 * c, 0], [bx + o, by + 4.5 * c, 0], "glass", big ? .028 : .01, (big ? .7 : .3) * A, false);
    }
    for (const [r, q, d] of given) g.text(cell(r, q), d, .27, { font: "mono", weight: 700, color: "text", alpha: A });
    const solved = ramp(t, B[0] + 3.2, .5);
    rect(g, [bx, by, .01], c * .9, c * .9, rgba(solved > 0 ? "mint" : "gold", .25), rgba(solved > 0 ? "mint" : "gold", .95), A * (.7 + .3 * Math.sin(g.time * 4)), .03, true);
    g.text([bx, by, .02], solved > .5 ? "5" : "?", .3, { font: "mono", weight: 700, color: solved > .5 ? "mint" : "gold", alpha: A, glow: true });
    g.text([bx, by - 4.5 * c - .3, 0], "TOY EXAMPLE · SUDOKU BOARD", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    if (kRow > 0) g.text([bx - 4.5 * c - .15, by, 0], "ROW", .19, { font: "mono", color: "blue", weight: 700, align: "right", alpha: A * kRow });
    if (kCol > 0) g.text([bx, by + 4.5 * c + .25, 0], "COLUMN", .19, { font: "mono", color: "violet", weight: 700, alpha: A * kCol });
    if (kBox > 0) g.text([bx + 1.5 * c + .1, by - 1.5 * c - .2, .03], "BOX", .19, { font: "mono", color: "mint", weight: 700, align: "left", alpha: A * kBox, bg: true });
    /* the nine candidates for the cell, eight of them ruled out */
    const kc = ramp(t, B[2] + .4, .5);
    if (kc > 0) for (let d = 1; d <= 9; d++) {
      const p = [.25 + (d - 1) * .42, .75, 0], out = d !== 5, ko = out ? ramp(t, B[2] + .8 + d * .12, .3) : 0;
      g.text(p, String(d), .3, { font: "mono", weight: 700, color: out ? (ko > .5 ? "dim" : "text") : "mint", alpha: A * kc, glow: !out });
      if (ko > 0) g.line([p[0] - .13, p[1] - .17, .01], [p[0] - .13 + .26 * ko, p[1] - .17 + .34 * ko, .01], "red", .03, A);
    }
    if (kc > 0) g.text([1.93, 1.25, 0], "CANDIDATES FOR THE CELL", .17, { font: "mono", color: "muted", weight: 700, alpha: A * kc });
  });
  const m = s.tower({ layers: 8, gap: .5, tokens: ["…", "cell", "="], cw: 1.15, pos: [5.6, 0, 0], label: "8-LAYER TRANSFORMER" });
  s.shot([.6, 2.6, 0], 15, { dur: 0 });

  beat("case", "A transformer trained on Sudoku solving traces fills this cell with 5, the only digit left.");
  m.flow({ col: "all", at: 1.2 });
  m.out("5", { at: 3.1, color: "mint", col: 2 });

  beat("experiment", "Probes show the board is stored by row, column and box, not cell by cell.", 6);
  s.shot([.9, 2.7, 0], 14.4, { yaw: 6 });
  m.light({ layer: [3, 4], color: "violet", label: "row · column · box state", side: -1, at: 2.6 });

  beat("result", "A few final-layer MLP neurons each fire when one cell has a single candidate, and promote it.", 6);
  s.shot([1.3, 2.5, 0], 14.6, { yaw: -5 });
  m.node({ col: 2, layer: 7, color: "mint", label: "1 candidate left", side: -1, at: 2.2, r: .16 });
  m.flow({ col: 2, color: "mint", from: 6.5, to: 7.5, at: 2.6, dur: .8 });
  m.out("5", { at: 3.4, color: "mint", col: 2 });

  beat("limit", "One 8-layer model, one puzzle. The abstract reports this one solving move, the naked single.");
  s.shot([1.1, 2.6, 0], 17);
  s.fence({ pos: [1.1, -.15, -.4], w: 14.6, h: 5.9, inside: "1 model · Sudoku traces · naked-single move", outside: ["harder solving moves", "larger models"], at: .4 });
  s.try("Train a small transformer on Sudoku traces, then probe one layer for row, column and box candidate sets versus single cells.", "1 GPU · 2 days");
});

/* What Cohort INRs Encode, and Where to Freeze Them */
RUSH.scene("154524", (s) => {
  s.at("mlp");
  const ring = (r, q, R, C) => clamp(1 - Math.abs(Math.hypot(q / (C - 1) - .5, r / (R - 1) - .5) - .32) * 7);
  const a = s.heat({ pos: [-3, 2.9, 0], picture: ring, label: "SIREN", caption: "fitted image · TOY EXAMPLE", cell: .36 });
  const b = s.heat({ pos: [3, 2.9, 0], picture: ring, label: "FOURIER-FEATURE MLP", caption: "fitted image · TOY EXAMPLE", cell: .36 });
  s.shot([0, 2.8, 0], 13, { dur: 0 });

  s.beat("case", "Two networks that store images in their weights fit the same image set equally well.");
  s.label({ text: "COMPARABLE FIT QUALITY", pos: [0, 5.2, 0], color: "muted", at: 1.2 });
  s.arrow({ from: [-.9, 2.9, 0], to: [-1.25, 2.9, 0], color: "glass", at: 1.4 }); s.arrow({ from: [.9, 2.9, 0], to: [1.25, 2.9, 0], color: "glass", at: 1.4 });
  s.label({ text: "=", pos: [0, 2.9, 0], size: .6, color: "glass", at: 1.4 });

  s.beat("experiment", "An SAE splits each network's activations into atoms. Light shows where one atom fires.", 6);
  s.shot([0, 2.8, 0], 12, { yaw: 5 });
  a.map((r, q, R, C) => .6 * Math.exp(-(((q / (C - 1) - .28) ** 2 + (r / (R - 1) - .3) ** 2) / .022)), { color: "violet", label: "ATOM: ONE SMALL REGION", at: .6 });
  b.map((r, q, R, C) => ring(r, q, R, C) * .55, { color: "violet", label: "ATOM: TRACES THE IMAGE CONTOUR", at: 1.8 });

  s.beat("result", "Ablate one atom. SIREN loses one patch. The Fourier MLP loses up to about 11 dB everywhere.", 6.5);
  s.shot([.6, 2.6, 0], 14.5, { yaw: -4 });
  a.remove(7, { at: .8 });
  b.map((r, q) => .25 + .3 * hash(r * 13 + q * 7), { color: "red", label: "1 ATOM ABLATED: WHOLE IMAGE DEGRADES", at: 1.8 });
  s.stat({ text: "−10.6 dB", sub: "PSNR · UP TO · 1 ATOM OF 4096", pos: [6.3, .9, 0], size: .55, color: "red", at: 3 });
  s.label({ text: "DAMAGE STAYS LOCAL", pos: [-3, .55, 0], color: "mint", at: 1.4 });

  s.beat("limit", "Two backbones were tested. The abstract gives the ablation number for the Fourier MLP only.");
  s.shot([.9, 2.6, 0], 16.5);
  s.fence({ pos: [.9, -.1, -.4], w: 14.4, h: 5.9, inside: "SIREN · Fourier-feature MLP · cohort-trained", outside: ["other INR backbones", "non-image signals"], at: .4 });
  s.try("Fit a small SIREN to 20 images with a shared encoder, train an SAE on one layer, and ablate single atoms.", "1 GPU · an afternoon");
});

/* Intrinsically Interpretable Attention via Sparse Post-Training */
RUSH.scene("152659", (s) => {
  s.at("attention");
  const { B, beat } = beats(s);
  const m = s.tower({ layers: 6, tokens: ["The", "key", "to", "the", "box", "is"], pos: [-3, 0, 0], label: "TOY EXAMPLE · PRETRAINED LLM" });
  const arcs = [];
  for (let l = 0; l < 6; l++) for (let b = 1; b < 6; b++) for (let a = 0; a < b; a++) arcs.push({ l, a, b, die: .5 + hash(l * 31 + a * 7 + b * 3) * 2.6 });
  s.custom((g, t, A) => {
    arcs.forEach((e, i) => {
      const k = ramp(t, .4 + i * .03, .5), dead = ramp(t, B[1] + e.die, .5); if (k <= 0 || dead >= 1) return;
      const p0 = m.at(e.a, e.l), p1 = m.at(e.b, e.l), c = [(p0[0] + p1[0]) / 2, p0[1] + .3 + (e.b - e.a) * .13, .9];
      g.curve(p0, c, p1, dead > 0 ? "red" : "gold", .012, .55 * A * (1 - dead), k, 14);
    });
    const left = arcs.filter((e) => t < B[1] + e.die).length;
    if (t > .6) g.text([-3, 5.05, 0], t < B[1] + 3.2 ? "ATTENTION EDGES SHOWN: " + (t < B[1] ? arcs.length : left + 2) : "2 EDGES LEFT IN THIS PICTURE", .19, { font: "mono", color: t < B[1] ? "gold" : "mint", weight: 700, alpha: A });
  });
  s.shot([-3, 2.6, 0], 10.5, { dur: 0 });

  beat("case", "In a pretrained transformer, each token attends to many earlier tokens in every layer.");
  m.flow({ col: "all", at: .4 });

  beat("experiment", "Post-train with a sparsity penalty on attention, under the constraint that the loss does not rise.", 6);
  s.shot([-3, 2.6, 0], 9.6, { yaw: 7 });
  m.attend({ from: 1, to: 5, layer: 2, color: "mint", w: 1.2, at: 3 });
  m.attend({ from: 4, to: 5, layer: 4, color: "mint", w: 1.2, at: 3.3 });

  beat("result", "About 0.4% of attention edges remain. Task circuits have up to 100 times fewer edges.", 6);
  s.shot([0, 2.6, 0], 14.6);
  s.stat({ text: "≈0.4%", sub: "OF ATTENTION EDGES KEPT\nPRETRAINING LOSS RETAINED", pos: [3.9, 3.9, 0], size: .75, at: .8 });
  s.stat({ text: "100×", sub: "UP TO · FEWER EDGES\nIN TASK CIRCUITS", pos: [3.9, 1.7, 0], size: .55, color: "mint", at: 2.6 });

  beat("limit", "Shown on models up to 7B parameters. The sparsity comes from extra training, not from the original model.");
  s.shot([0, 2.5, 0], 16.5);
  s.fence({ pos: [0, -.15, -.4], w: 14, h: 5.7, inside: "models up to 7B · pretraining loss", outside: ["larger models", "behaviour off the pretraining data"], at: .4 });
  s.try("Fine-tune GPT-2 small with an L1 penalty on attention weights and a loss constraint. Count edges above a threshold.", "1 GPU · 1 day");
});

/* What do EEG Foundation Models Capture from Human Brain Signals? */
RUSH.scene("150770", (s) => {
  s.at("brain");
  const sig = s.signal({ channels: 6, w: 2.6, scale: .8, pos: [-4.2, 2.4, 0], label: "EEG · SCALP VOLTAGE OVER TIME" });
  const cl = s.cloud({ pos: [0, 2.6, 0], spin: .04, r: .055, groups: [
    { n: 55, at: [-1.1, .1, 0], spread: .45, color: "violet", alpha: .42 }, { n: 55, at: [1.1, -.1, 0], spread: .45, color: "violet", alpha: .42 }] });
  s.label({ text: "EEG FOUNDATION MODEL · ONE LAYER", pos: [0, .9, 0], color: "muted", size: .18 });
  s.arrow({ from: [-2.9, 2.6, 0], to: [-2.2, 2.6, 0], color: "glass" });
  s.shot([-2.2, 2.5, 0], 11.5, { dur: 0 });

  s.beat("case", "Clinicians read EEG with hand-made features such as band power: signal strength in a frequency range.", 6);
  sig.burst({ ch: [0, 2, 4], from: .3, to: .7, color: "gold", label: "alpha band power", at: 1 });
  cl.axis({ dir: [1, -.1, 0], len: 1.9, both: true, color: "mint", label: "probe: band power", at: 2.8, hold: 4.6 });

  s.beat("experiment", "A probe finds each feature in the model. Then its subspace is erased and the diagnosis is re-run.", 6);
  s.shot([-1.6, 2.6, 0], 12.4, { yaw: -6 });
  cl.arrange([{ at: [0, 0, 0], spread: .55 }, { at: [0, 0, 0], spread: .55 }], { at: 1.6, dur: 1.8 });
  cl.paint("all", "pink", { at: 1.8 });
  s.label({ text: "SUBSPACE ERASED", pos: [0, 1.35, 0], color: "gold", at: 1.8 });
  const out = s.label({ text: "DIAGNOSIS: CORRECT", pos: [0, 4.75, 0], color: "mint", size: .26, bg: true, at: .3 });
  out.say("DIAGNOSIS: WORSE", { at: 3.7, color: "red" });

  s.beat("result", "About 69% of tested features are encoded and used. About 21% are encoded but not used.", 6);
  s.shot([0, 2.6, 0], 15.2, { yaw: 4 });
  s.bars({ pos: [4.9, .8, 0], gap: 1.9, w: .7, h: 2.9, max: 100, title: "945 (MODEL, TASK, FEATURE) UNITS", at: .8, items: [
    { label: "USED", v: 68.6, color: "mint", text: "68.6%" }, { label: "ENCODED ONLY", v: 21.1, color: "violet", text: "21.1%" }] });

  s.beat("limit", "On the stress task the 63 known features recover only about 56% of the model's advantage.", 6);
  s.shot([0, 2.5, 0], 16.5);
  out.hide({ at: 0 });
  s.stat({ text: "≈0.56", sub: "STRESS TASK · SHARE OF THE\nADVANTAGE RECOVERED", pos: [0, 4.9, 0], size: .5, color: "pink", at: 1 });
  s.fence({ pos: [0, -.15, -.5], w: 14.6, h: 5.75, inside: "3 models · 5 clinical tasks · 63 features", outside: ["features outside the catalog"], at: .4 });
  s.try("Ridge-probe one layer of an open EEG model for alpha band power, erase that subspace with LEACE, and re-run a sleep classifier.", "1 GPU · 1 day");
});

/* Local Sparsity Enables Unsupervised LLM Safety Detection */
RUSH.scene("154110", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  const cl = s.cloud({ pos: [-4.3, 2.8, 0], spin: 0, r: .055, label: "ACTIVATIONS OF SAFE PROMPTS ONLY", labelY: 2.3, groups: [
    { n: 45, at: [-.7, .7, 0], spread: .42, color: "violet", alpha: .42 }, { n: 45, at: [.2, -.9, 0], spread: .42, color: "violet", alpha: .42 }, { n: 7, at: [1, .75, 0], spread: .16, color: "violet" }] });
  /* SAE codes: rows of feature cells. Columns in `sup` are the support the neighbours share */
  const N = 26, cw = .235, x0 = .2, rowY = (r) => 4.6 - r * .36, sup = [4, 11, 12, 19];
  s.custom({ at: 0, draw: (g, lt, A, self, t) => {
    const show = ramp(t, B[1] + .3, .6); if (show <= 0) return;
    const mask = ramp(t, B[1] + 2.6, .8);
    for (let r = 0; r < 5; r++) for (let q = 0; q < N; q++) {
      const test = r === 4, inS = sup.includes(q), k = ramp(t, B[1] + .4 + r * .25, .4) * show;
      let on = inS ? .55 + .4 * hash(r * 9 + q) : (hash(r * 17 + q * 5) > .9 ? .5 : 0), c = "violet";
      if (test) { on = q === 11 ? 0 : q === 12 ? .25 : inS ? .8 : (q === 7 || q === 22 ? .7 : 0); c = inS || mask < .5 ? "violet" : "dim"; }
      const dim = inS ? 1 : 1 - .55 * mask, p = [x0 + q * cw, rowY(r) - (test ? .25 : 0), 0];
      rect(g, p, cw * .82, .26, rgba(inS && mask > .5 ? (test ? "pink" : "mint") : c, (.22 + .7 * on) * dim), rgba("glass", .55 * dim), A * k, .008);
    }
    for (const q of sup) rect(g, [x0 + q * cw, rowY(2) - .13, -.01], cw, 2.15, null, rgba("mint", .9 * mask), A * show, .02);
    g.text([x0 - .25, rowY(1.5), 0], "NEIGHBOURS", .16, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A * show });
    g.text([x0 - .25, rowY(4) - .25, 0], "NEW INPUT", .16, { font: "mono", color: "pink", weight: 700, align: "right", alpha: A * show });
    g.text([x0 + N * cw / 2, 5.0, 0], mask > .5 ? "SCORE ONLY THE " + sup.length + " SHARED FEATURES" : "SAE FEATURES →", .18, { font: "mono", color: mask > .5 ? "mint" : "muted", weight: 700, alpha: A * show });
    g.text([x0 + N * cw / 2, 5.38, 0], "TOY EXAMPLE", .14, { font: "mono", color: "muted", weight: 700, alpha: A * show });
  } });
  s.shot([-3.2, 2.7, 0], 10, { dur: 0 });

  beat("case", "Safety filters trained on known attacks miss new ones. This detector sees safe prompts only.");
  const orb = s.orb({ from: [-1, 5, 0], to: [-3.05, 3.2, 0], color: "pink", label: "new input", arc: .5, at: 1.6, dur: 1.5 });
  s.label({ text: "SAFE OR NOT?", pos: [-1.6, 4.3, 0], color: "pink", at: 3.2 }).hide({ at: 5.6 });

  beat("experiment", "Nearby safe points share a few active SAE features. The new input is scored on those alone.", 6.5);
  s.shot([-.3, 2.8, 0], 14.4, { yaw: 4 });
  cl.paint(2, "mint", { at: .4 });
  s.arrow({ from: [-2.6, 3.5, 0], to: [-1.5, 3.9, 0], color: "mint", at: .6 });
  const flag = s.label({ text: "OFF THE LOCAL PATTERN → FLAGGED", pos: [3.1, 2.42, 0], color: "pink", bg: true, at: 4.2 });

  beat("result", "The proof: samples needed grow with local sparsity, and only with the log of the SAE width.", 6.5);
  s.shot([0, 2.6, 0], 15);
  s.plot({ pos: [.9, .5, 0], w: 3.9, h: .95, x: "SAE WIDTH", y: "SAFE SAMPLES NEEDED", title: "SCHEMATIC", xr: [1, 100], yr: [0, 1], noTicks: true, at: .5,
    series: [{ fn: (x) => .13 + .16 * Math.log(x), color: "mint", label: "~ log(width)" }] });

  beat("limit", "The bound assumes the linear representation hypothesis. The abstract reports no detection rates.");
  s.shot([0, 2.5, 0], 16.5);
  s.fence({ pos: [0, -.15, -.5], w: 14.6, h: 5.95, inside: "several architectures and datasets · safe data only", outside: ["detection rate vs supervised filters", "models where the LRH fails"], at: .4 });
  s.try("Encode safe prompts with a public SAE. Score held-out jailbreaks by deviation on the features their nearest safe neighbours share.", "1 GPU · an afternoon");
});

/* Diffusion-Time Concept Manifolds: Sparse Autoencoder Groups for Interpreting Denoising Language Models */
RUSH.scene("154152", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  const words = ["The", "film", "was", "truly", "great", "."], rev = [.6, 1.5, 2.3, null, null, 3.4];
  const tx = (i) => -4.6 + i * 1.25, ty = 4.75;
  s.custom((g, t, A) => {
    words.forEach((w, i) => {
      const at = rev[i] == null ? (i === 4 ? B[2] + 2.6 : B[2] + 3.6) : rev[i], k = ramp(t, at, .4), c = rev[i] == null ? (k > 0 ? "mint" : "gold") : "text";
      rect(g, [tx(i), ty, 0], 1.08, .5, "rgba(13,11,22,.85)", rgba(k > .5 ? c : "glass", .6), A, .015);
      g.text([tx(i), ty, .01], k > .5 ? w : "[MASK]", .2, { font: "mono", weight: 700, color: k > .5 ? c : "muted", alpha: A });
      /* reveal confidence under the two tokens still masked */
      if (rev[i] == null && t > B[2] + .4) {
        const base = i === 4 ? .35 : .2, v = base + (i === 4 ? .55 : .25) * ramp(t, B[2] + 1.6, .9), kk = ramp(t, B[2] + .4, .5);
        rect(g, [tx(i), ty - .5, 0], 1, .12, rgba("glass", .12), rgba("glass", .4), A * kk, .008);
        rect(g, [tx(i) - .5 + v / 2, ty - .5, .01], v, .12, rgba("gold", .85), null, A * kk, .008, true);
      }
    });
    g.text([tx(0) - .62, ty + .5, 0], "TOY EXAMPLE · TEXT APPEARS BY UNMASKING", .16, { font: "mono", color: "muted", weight: 700, align: "left", alpha: A });
    if (t > B[2] + .4) g.text([tx(5) + .7, ty - .5, 0], "REVEAL CONFIDENCE", .15, { font: "mono", color: "gold", weight: 700, align: "left", alpha: A * ramp(t, B[2] + .4, .5) });
  });
  const arc = (u, sp) => ({ at: [lerp(-1.9, 1.9, u), 1.1 * Math.sin(u * Math.PI) - .6, 0], spread: sp });
  const cl = s.cloud({ pos: [-1.5, 2.2, 0], spin: 0, r: .055, groups: [0, 1, 2, 3, 4].map((i) => ({ n: 26, alpha: .4, at: [0, 0, 0], spread: .75, color: RUSH.util.mixColor("#6fb7ff", "#af98ff", i / 4) })) });
  s.label({ text: "SAE FEATURE-GROUP COORDINATES", pos: [-1.5, .45, 0], color: "muted", size: .17, at: 4 });
  s.shot([-1.5, 2.7, 0], 10.5, { dur: 0 });

  beat("case", "A diffusion language model writes by unmasking tokens step by step. Two are still masked.");

  beat("experiment", "SAEs are trained at each mask ratio. One group of features lies on a curve ordered by sentiment.", 6.5);
  s.shot([-1.5, 2.6, 0], 10, { yaw: 6 });
  cl.arrange([0, 1, 2, 3, 4].map((i) => arc(i / 4, .5)), { at: .6, dur: 1.6 });
  cl.arrange([0, 1, 2, 3, 4].map((i) => arc(i / 4, .2)), { at: 2.6, dur: 1.8 });
  cl.trail(Array.from({ length: 17 }, (_, i) => arc(i / 16).at), { color: "mint", label: "sentiment curve", at: 4, dur: 1.6 });
  s.label({ text: "negative", pos: [-3.5, 1.15, 0], color: "blue", at: 3.6 }); s.label({ text: "positive", pos: [.5, 1.15, 0], color: "violet", at: 3.6 });
  s.label({ text: "LESS MASKING → SHARPER CURVE", pos: [-1.5, 3.75, 0], color: "muted", size: .17, at: 3.2 }).hide({ at: 6.4 });

  beat("result", "The group predicts which token is revealed next. Pushing along it changes reveal confidence.", 7);
  s.shot([.4, 2.7, 0], 14);
  s.orb({ from: [.2, 1.8, 0], to: [tx(4), ty - .5, 0], color: "gold", label: "push along the curve", at: .7, dur: 1.2 }).hide({ at: 2.2 });
  s.label({ text: "STRONGER THAN:", pos: [3.2, 2.9, 0], color: "mint", align: "left", at: 3 });
  s.label({ text: "single features · PCA\nrandom groups · graph baselines\nmatched control edits", pos: [3.2, 2.15, 0], color: "muted", align: "left", size: .19, at: 3.3 });

  beat("limit", "Sentiment only, in BERT and LLaDA. The abstract gives no effect sizes.");
  s.shot([.5, 2.6, 0], 16);
  s.fence({ pos: [.5, -.1, -.5], w: 13.6, h: 5.8, inside: "BERT · LLaDA · sentiment · SST-2", outside: ["concepts other than sentiment", "larger diffusion LMs"], at: .4 });
  s.try("Train SAEs on BERT hidden states at 3 mask ratios and check whether a sentiment feature group keeps its ordering across them.", "1 GPU · 1 day");
});

/* fmxcoders: Factorized Masked Crosscoders for Cross-Layer Feature Discovery */
RUSH.scene("154897", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  const m = s.tower({ layers: 6, tokens: ["in", "Texas", ","], cw: 1.15, pos: [-4.3, 0, 0], label: "TOY EXAMPLE · LLM" });
  const Lp = [-.7, 2.65, 0];
  s.custom((g, t, A) => {
    const fmx = ramp(t, B[1] + 3.4, .8), dark = ramp(t, B[1] + 1.4, .5) * (1 - fmx), drive = ramp(t, 2, .8);
    for (let l = 0; l < 6; l++) {
      const a = [-4.3 + m.hw + .1, m.y(l + .5), 0], main = l === 3;
      const cutNow = (main && t > B[1] + .9 && fmx < .5) || (l === 1 && t > B[1] + 5);
      const w = lerp(main ? lerp(.012, .04, drive) : .012, .035, fmx) * (cutNow ? .2 : 1);
      const c = cutNow ? "red" : fmx > .5 ? "mint" : main && drive > .3 ? "violet" : "glass";
      g.curve(a, [(a[0] + Lp[0]) / 2, a[1], .5], Lp, c, w, A * (cutNow ? .5 : .85) * ramp(t, .4 + l * .1, .5));
      if (!cutNow && (fmx > .5 || (main && drive > .3))) g.dot(bez(a, [(a[0] + Lp[0]) / 2, a[1], .5], Lp, (g.time * .6 + l * .2) % 1), .08, c, A);
    }
    const lc = dark > .5 ? "dim" : fmx > .5 ? "mint" : "violet";
    g.ball(Lp, .24, lc, A); g.dot(Lp, .4, lc, A * (1 - dark) * .4);
    g.text([Lp[0] + .5, Lp[1] + .28, 0], fmx > .5 ? "fmxcoder latent" : "crosscoder latent", .2, { font: "mono", color: fmx > .5 ? "mint" : "violet", weight: 700, alpha: A, align: "left" });
    const note = fmx > .5 ? (t > B[1] + 5.4 ? "1 LAYER MASKED: STILL FIRES" : "ALL LAYERS DRIVE IT") : dark > .5 ? "1 LAYER MASKED: LATENT DIES" : drive > .5 ? "ONE LAYER DRIVES IT" : "";
    g.text([Lp[0] + .5, Lp[1] - .12, 0], note, .16, { font: "mono", color: dark > .5 ? "red" : fmx > .5 ? "mint" : "muted", weight: 700, alpha: A, align: "left" });
  });
  s.shot([-2.4, 2.6, 0], 10.5, { dur: 0 });

  beat("case", "A crosscoder latent should read one feature across many layers. In practice one or two layers drive it.");
  m.flow({ col: "all", at: .4 });

  beat("experiment", "fmxcoders draw every latent's layer weights from a shared basis and mask random layers in training.", 7.5);
  s.shot([-2.4, 2.6, 0], 10.5, { yaw: 6 });
  m.cut({ layer: 3, at: .8, hold: 2 });
  m.cut({ layer: 1, at: 5, label: "mask" });

  beat("result", "Mean probing F1 rises by 10 to 30 points. Reconstruction error falls by a quarter to a half.", 6);
  s.shot([0, 2.6, 0], 14.6);
  s.stat({ text: "+10–30", sub: "POINTS · MEAN PROBING F1", pos: [4.8, 4.3, 0], size: .62, at: .7 });
  s.stat({ text: "−25–50%", sub: "RECONSTRUCTION MSE", pos: [4.8, 2.75, 0], size: .52, at: 1.7 });
  s.stat({ text: "3–13×", sub: "MORE COHERENT LATENTS\nJUDGED BY AN LLM", pos: [4.8, 1.3, 0], size: .52, at: 2.7 });

  beat("limit", "Four models, up to Gemma2-2B. Semantic coherence of latents is scored by an LLM judge.");
  s.shot([0, 2.5, 0], 16.5);
  s.fence({ pos: [0, -.15, -.5], w: 14.2, h: 5.8, inside: "GPT2-Small · Pythia-410M · Pythia-1.4B · Gemma2-2B", outside: ["larger models", "human-rated coherence"], at: .4 });
  s.try("Train a crosscoder on 4 layers of GPT-2 small. For each latent, zero one layer's input and record how much its activation drops.", "1 GPU · 1 day");
});

/* Interpreting Latent Protein Language Model Features with Geometric Annotations */
RUSH.scene("154955", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  /* a Cα backbone: a helix, a loop, then a strand */
  const NR = 44, res = [];
  for (let i = 0; i < NR; i++) {
    const u = i / (NR - 1);
    if (u < .5) { const a = u * 2 * 4.2 * 6.283; res.push([-6.4 + u * 2 * 2.4, 3.6 + Math.sin(a) * .42, Math.cos(a) * .42]); }
    else if (u < .64) { const v = (u - .5) / .14; res.push([-4 + Math.sin(v * 3.14) * .75, 3.6 - v * 1.75, 0]); }
    else { const v = (u - .64) / .36, j = i % 2 ? .13 : -.13; res.push([-4 - v * 2.3, 1.85 - v * .25 + j, 0]); }
  }
  const kind = (i) => i / (NR - 1) < .5 ? 0 : i / (NR - 1) < .64 ? 1 : 2;
  s.custom((g, t, A) => {
    const kh = ramp(t, B[1] + 1.4, .8), ks = ramp(t, B[2] + 1.2, .8);
    for (let i = 0; i < NR; i++) {
      if (i) g.line(res[i - 1], res[i], "glass", .025, .55 * A, false);
      const on = kind(i) === 0 ? kh : kind(i) === 2 ? ks : 0, c = on > .3 ? (kind(i) === 0 ? "mint" : "blue") : "violet";
      g.ball(res[i], .07 + .04 * on, c, A * ramp(t, .2 + i * .03, .3));
    }
    g.text([-5.2, .95, 0], "TOY EXAMPLE · BACKBONE, ONE BALL PER RESIDUE", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    if (kh > 0) g.text([-5.2, 4.4, 0], "helix", .2, { font: "mono", color: "mint", weight: 700, alpha: A * kh, bg: true });
    if (ks > 0) g.text([-5.2, 1.4, 0], "strand", .2, { font: "mono", color: "blue", weight: 700, alpha: A * ks, bg: true });
  });
  const sae = s.prism({ pos: [1.3, 2.7, 0], scale: .82, features: 10, input: "ESM-2 activation", name: "SAE · TOY LABELS" });
  s.shot([-.6, 2.7, 0], 14.6, { dur: 0 });

  beat("case", "SAE features of the protein model ESM-2 are named from database labels. Two features share one.");
  sae.fire([3, 6], { color: "violet", at: 1.4 });
  const off = (i) => { const p = sae.lampAt(i); return [p[0] + .28, p[1], 0]; };
  const l6 = s.label({ text: "database label X", pos: off(6), color: "violet", align: "left", size: .18, at: 1.8 });
  const l3 = s.label({ text: "database label X", pos: off(3), color: "violet", align: "left", size: .18, at: 2 });

  beat("experiment", "Each feature is annotated with the local backbone shape at the residues where it fires.", 6);
  s.shot([-.6, 2.7, 0], 14, { yaw: 5 });
  sae.quiet({ at: .6 });
  sae.fire([6], { color: "mint", at: 1.2 }); l6.say("fires on helix", { at: 2.4, color: "mint" }); l3.fadeTo(.4, { at: .6 });
  s.orb({ from: sae.lampAt(6), to: [-5.2, 3.9, 0], color: "mint", arc: 1.2, at: 1.2, dur: 1.3 }).hide({ at: 2.7 });

  beat("result", "Geometry separates features that share a database label, and annotates many more features.", 6);
  s.shot([-.6, 2.7, 0], 14.6, { yaw: -4 });
  sae.fire([3], { color: "blue", at: .6 }); l3.fadeTo(1, { at: .6 }); l3.say("fires on strand", { at: 1.8, color: "blue" });
  s.orb({ from: sae.lampAt(3), to: [-5.2, 1.8, 0], color: "blue", arc: -1, at: .6, dur: 1.3 }).hide({ at: 2.1 });
  s.label({ text: "SAME DATABASE LABEL\nDIFFERENT GEOMETRY", pos: [5.2, 4.75, 0], color: "mint", size: .2, at: 2.6 });

  beat("limit", "ESM-2 8M only. The abstract gives no coverage number and calls the ablation effect a hint.");
  s.shot([-.4, 2.6, 0], 16.5);
  s.fence({ pos: [-.4, -.1, -.5], w: 14.4, h: 5.7, inside: "ESM-2 8M · all layers · Cα backbone geometry", outside: ["larger protein models", "causal role in folding"], at: .4 });
  s.try("Run a public ESM-2 SAE over PDB chains and correlate each feature's residue activations with DSSP helix and strand labels.", "1 GPU · an afternoon");
});

/* The Geometric Wall: Manifold Structure Predicts Layerwise Sparse Autoencoder Scaling Laws */
RUSH.scene("155185", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  /* two activation manifolds, and the straight dictionary pieces an SAE fits to them */
  const flat = (u) => [-6.3 + u * 4.4, 4.2 + .06 * Math.sin(u * 3), 0];
  const bent = (u) => [-6.3 + u * 4.4, 1.25 + 1.25 * Math.sin(u * Math.PI) + .22 * Math.sin(u * 9), 0];
  s.custom((g, t, A) => {
    const nSeg = t < B[1] + 1 ? 2 : t < B[1] + 2.4 ? 4 : 8, ks = ramp(t, 1.6, .8);
    for (const [f, name, y] of [[flat, "LAYER A · NEARLY FLAT", 4.75], [bent, "LAYER B · CURVED", 3.05]]) {
      for (let i = 0; i < 70; i++) { const u = i / 69, p = f(u); g.dot([p[0], p[1] + gauss(i * 3.3) * .04, gauss(i * 1.7) * .15], .032, "violet", .5 * A); }
      for (let j = 0; j < nSeg; j++) {
        const a = f(j / nSeg), b = f((j + 1) / nSeg); g.line(a, b, "mint", .022, .8 * A * ks, false);
        if (f === bent) for (let q = 1; q < 6; q++) { const u = (j + q / 6) / nSeg, p = f(u), c = mix3(a, b, q / 6); if (Math.abs(p[1] - c[1]) > .03) g.line(p, c, "pink", .018, .8 * A * ks, false); }
      }
      g.text([-6.3, y, 0], name, .17, { font: "mono", color: "muted", weight: 700, align: "left", alpha: A });
    }
    g.text([-4.1, .6, 0], "TOY EXAMPLE · MINT: SAE PIECES (" + nSeg + ") · PINK: ERROR", .16, { font: "mono", color: "muted", weight: 700, alpha: A * ks });
  });
  s.shot([-4.1, 2.7, 0], 9, { dur: 0 });

  beat("case", "An SAE fits activations with straight directions. On a curved layer the fit leaves gaps.");

  beat("experiment", "Wider SAEs add pieces. The authors fit a scaling law per layer on 844 Gemma Scope SAEs.", 6.5);
  s.shot([-.2, 2.7, 0], 14.4);
  const pl = s.plot({ pos: [.4, 1.1, 0], w: 4.6, h: 2.9, x: "SAE WIDTH", y: "RECONSTRUCTION ERROR", title: "SCHEMATIC", noTicks: true, xr: [0, 1], yr: [0, 1], manual: true, at: 1.2, series: [
    { fn: (x) => .1 + .8 * Math.exp(-x * 6), color: "violet", label: "layer A" }, { fn: (x) => .42 + .5 * Math.exp(-x * 4), color: "pink", label: "layer B" }] });
  pl.line(0, { at: 2.4 }); pl.line(1, { at: 3.4 });
  s.stat({ text: "844", sub: "SAE CHECKPOINTS · 68 LAYERS", pos: [2.7, 5.55, 0], size: .45, color: "violet", at: 1.4 });

  beat("result", "Curvature and intrinsic dimension predict each layer's scaling. Curved layers keep a higher floor.", 6.5);
  s.shot([.2, 2.7, 0], 14.2, { yaw: -4 });
  s.custom({ at: .8, draw: (g, lt, A) => {
    const k = ramp(lt, 0, .8), y = 1.1 + .42 * 2.9;
    g.line([.4, y, .03], [.4 + 4.6 * k, y, .03], "pink", .02, A, true, [.1, .1]);
    g.text([5.15, y - .25, .03], "floor: the geometric wall", .17, { font: "mono", color: "pink", weight: 700, align: "right", alpha: A * k, bg: true });
  } });
  s.label({ text: "FIT ON 2B PREDICTS 9B", pos: [2.7, .2, 0], color: "mint", size: .2, at: 2.6 });

  beat("limit", "Gemma 2 only. The floor could be measured only at layers with enough SAE widths.");
  s.shot([-.2, 2.5, 0], 16.5);
  s.fence({ pos: [-.2, -.2, -.5], w: 14.2, h: 6.2, inside: "Gemma 2 2B and 9B · Gemma Scope residual SAEs", outside: ["other model families", "floors at most layers"], at: .4 });
  s.try("Estimate intrinsic dimension per layer of Gemma 2 2B and correlate it with Gemma Scope reconstruction error at fixed width.", "1 GPU · an afternoon");
});

/* Idempotency Exposes Consistency Problems in Sparse Autoencoders */
RUSH.scene("155537", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  const sae = s.prism({ pos: [-1.6, 2.5, 0], features: 12, input: "activation x", name: "SAE" });
  const la = [1.9, 4.45, 0], lc = [-1.6, 6.7, 0], lb = [-4.7, 2.95, 0];
  s.custom((g, t, A) => {
    const k = ramp(t, 2.2, 1.2);
    g.curve(la, lc, lb, "gold", .03, .8 * A, k, 30);
    if (k >= 1) { g.arrow(bez(la, lc, lb, .96), lb, "gold", .03, A); g.dot(bez(la, lc, lb, (g.time * .35) % 1), .1, "gold", A); }
    g.text([-1.6, 5.75, 0], "decode, then encode again", .19, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true });
    /* latent norm, pass by pass */
    const kn = ramp(t, B[1] + .4, .5); if (kn <= 0) return;
    const fix = ramp(t, B[2] + 1.2, 1), h = [1, lerp(1, 2.1, ramp(t, B[1] + 1.4, 1)), lerp(1, 3.2, ramp(t, B[1] + 2.6, 1))];
    h.forEach((v, i) => { const hh = lerp(v, 1 + i * .06, fix), c = hh > 1.3 ? "pink" : fix > .5 ? "mint" : "violet"; g.box([4.1 + i * .95, .75, 0], .5, hh, .5, c, A * kn); g.text([4.1 + i * .95, .48, .3], "PASS " + (i + 1), .15, { font: "mono", weight: 700, color: "text", alpha: A * kn }); });
    g.text([5.05, 4.55, 0], "LATENT NORM · SCHEMATIC", .16, { font: "mono", color: "muted", weight: 700, alpha: A * kn });
  });
  s.shot([-1.3, 3, 0], 11.5, { dur: 0 });

  beat("case", "Decode an SAE's features and encode the result again. A different set of features fires.", 6);
  sae.fire([2, 5, 7, 9], { color: "violet", at: .9, hold: 2.6 });
  sae.fire([1, 5, 8, 10, 11], { color: "pink", at: 4.1 });
  const pass = s.label({ text: "PASS 1", pos: [1.8, .5, 0], color: "violet", size: .2, at: 1.2 }); pass.say("PASS 2: OTHER FEATURES", { at: 4.2, color: "pink" });

  beat("experiment", "Idempotency test: a faithful dictionary returns the same code on every pass. Most SAEs do not.", 6.5);
  s.shot([.2, 2.9, 0], 14.4, { yaw: 5 });
  sae.quiet({ at: 2.4 }); sae.fire([0, 3, 5, 6, 8, 11], { color: "pink", at: 2.8 }); pass.say("PASS 3: CHANGED AGAIN", { at: 2.8, color: "pink" });

  beat("result", "An auxiliary loss on the second pass improves this: the code stays closer to the first.", 6);
  s.shot([.2, 2.9, 0], 14.4, { yaw: -4 });
  sae.quiet({ at: .6 }); sae.fire([2, 5, 7, 9], { color: "mint", at: 1.2 }); pass.say("PASS 2: CLOSE TO PASS 1", { at: 1.2, color: "mint" });
  s.label({ text: "+ IDEMPOTENCY LOSS", pos: [-2.6, .5, 0], color: "mint", size: .22, at: .8 });

  beat("limit", "The abstract names no models and gives no numbers. The interpretability gain is called potential.");
  s.shot([.2, 2.8, 0], 16.5);
  s.fence({ pos: [.2, -.1, -.5], w: 14.2, h: 6.3, inside: "re-encoding test on trained SAEs", outside: ["size of the effect", "cost in reconstruction"], at: .4 });
  s.try("Take a public SAE, run encode-decode-encode on 10k activations, and report latent norm ratio and active-set overlap between passes.", "1 GPU · 1 hour");
});

/* User Embeddings are Superpositions of Interpretable Behavioral Modes */
RUSH.scene("155845", (s) => {
  s.at("embed");
  const gt = s.gate({ pos: [0, 2.4, 0], input: "user #4117", inputLabel: "DENSE EMBEDDING", concepts: ["sci-fi fan", "bargain hunter", "night viewer", "family films", "new releases"],
    values: [0, 0, 0, 0, 0], name: "SAE MODES · TOY EXAMPLE", outputLabel: "USE" });
  s.shot([0, 2.7, 0], 11.5, { dur: 0 });

  s.beat("case", "A recommender stores each user as one dense vector. No coordinate of it has a name.");
  gt.out("opaque", { at: 1.4, color: "muted" });

  s.beat("experiment", "A sparse autoencoder splits the vector into a few active behaviour modes and names them.", 6);
  s.shot([0, 2.7, 0], 11, { yaw: 6 });
  gt.setc(0, .9, { at: .8 }); gt.setc(2, .65, { at: 1.3 }); gt.setc(4, .25, { at: 1.8 });
  gt.out("readable", { at: 2.6, color: "mint" });

  s.beat("result", "A text query on the mode names finds an audience. Accuracy is comparable to text-embedding baselines.", 6.5);
  s.shot([0, 3, 0], 12, { yaw: -4 });
  s.prompt({ text: "find users: sci-fi fans", pos: [0, 5.75, 0], w: 4.4, title: "TOY EXAMPLE · TEXT QUERY", at: .5 });
  gt.intervene(0, 1, { label: "query hits this mode", at: 2 });
  gt.out("audience", { at: 3, color: "mint" });
  s.label({ text: "ZERO-SHOT: THE EMBEDDINGS\nWERE NEVER TRAINED ON TEXT", pos: [4.2, 4.6, 0], color: "mint", size: .17, at: 3.6 });

  s.beat("limit", "Tested on MovieLens 1M and one open e-commerce set. Retrieval matches the baselines; it does not beat them.");
  s.shot([0, 2.8, 0], 15);
  s.fence({ pos: [0, .35, -.5], w: 12.4, h: 5.6, inside: "SVD · SASRec · BERT4Rec embeddings · synthetic modes", outside: ["production-scale recommenders", "whether users agree with the labels"], at: .4 });
  s.try("Train SASRec on MovieLens 1M, fit a TopK SAE on the user embeddings, and label each latent from its top users' movies.", "1 GPU · an afternoon");
});

/* Mechanistic Interpretability with Sparse Autoencoder Neural Operators */
RUSH.scene("156118", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  const blob = (cx, cy, w) => (u, v) => Math.exp(-((u - cx) ** 2 + (v - cy) ** 2) / w);
  const c1 = blob(.3, .3, .03), c3 = blob(.72, .7, .04), fin = (u, v) => Math.max(c1(u, v), c3(u, v));
  const xs = [-.9, 1.7, 4.3], maps = [c1, () => 0, c3];
  s.custom((g, t, A) => {
    const n = t < B[2] + 1.4 ? 8 : 16, km = ramp(t, B[1] + .6, .8), fail = ramp(t, B[2] + 2.4, .5);
    field(g, [-4.9, 2.6, 0], 2.7, n, fin, "glass", A, .12);
    g.text([-4.9, 4.2, 0], "TOY INPUT · " + n + "×" + n + " GRID", .17, { font: "mono", color: n > 8 ? "gold" : "muted", weight: 700, alpha: A });
    g.arrow([-3.3, 2.6, 0], [-2.5, 2.6, 0], "glass", .04, A);
    xs.forEach((x, i) => {
      const on = i !== 1, k = ramp(t, 1.2 + i * .4, .5), c = fail > .5 ? "dim" : on ? "violet" : "dim";
      g.ball([x, 4.6, 0], .16, c, A * k); if (on && fail < .5) g.dot([x, 4.6, 0], .4, "violet", .6 * A * k);
      g.text([x, 4.98, 0], "concept " + (i + 1) + (on ? ": on" : ": off"), .17, { font: "mono", color: on ? "violet" : "muted", weight: 700, alpha: A * k });
      if (fail > 0) { g.line([x - .2, 4.4, .05], [x + .2 * (2 * fail - 1), 4.4 + .4 * fail, .05], "red", .04, A); g.line([x - .2, 4.8, .05], [x + .2 * (2 * fail - 1), 4.8 - .4 * fail, .05], "red", .04, A); }
      if (km > 0) field(g, [x, 2.3, 0], 2.1, n, maps[i], "mint", A * km, .1);
    });
    g.text([1.7, 5.5, 0], fail > .5 ? "STANDARD SAE · FAILS AT THE NEW RESOLUTION" : "STANDARD SAE · ONE NUMBER PER CONCEPT", .18, { font: "mono", color: fail > .5 ? "red" : "muted", weight: 700, alpha: A * ramp(t, 1, .5) });
    if (km > 0) g.text([1.7, .85, 0], "SAE NEURAL OPERATOR · ONE MAP PER CONCEPT: WHERE IT FIRES", .18, { font: "mono", color: "mint", weight: 700, alpha: A * km });
  });
  s.shot([-.6, 3, 0], 13.6, { dur: 0 });

  beat("case", "A standard SAE gives one number per concept: present or not. It cannot say where in the image.");

  beat("experiment", "Here each concept is a function over the input. Sparsity picks which concepts fire and where.", 6);
  s.shot([-.4, 2.9, 0], 13.2, { yaw: 5 });

  beat("result", "Concepts stay localized and carry over to a resolution not seen in training. The standard SAE fails there.", 6.5);
  s.shot([-.4, 2.9, 0], 13.6, { yaw: -4 });

  beat("limit", "Characterized on vision data with a Fourier neural operator. The abstract gives no numbers.");
  s.shot([-.4, 2.8, 0], 16);
  s.fence({ pos: [-.4, .3, -.5], w: 13.4, h: 5.7, inside: "vision data · Fourier neural operator SAE", outside: ["language-model activations", "size of the gain"], at: .4 });
  s.try("Train a TopK SAE on ViT patch activations at 224 px, then feed 448 px inputs and measure how many latents keep their top images.", "1 GPU · 1 day");
});

/* The parameters in weight-sparse transformers are interpretable */
RUSH.scene("150805", (s) => {
  s.at("mlp");
  const { B, beat } = beats(s);
  const N = 10, cs = .27, keep = (r, q) => hash(r * 37 + q * 11 + 3) > .9 || (r === 3 && q === 6);
  const mat = (g, cx, sparse, A, t) => {
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) {
      const on = !sparse || keep(r, q), v = .25 + .7 * hash(r * 7 + q * 13 + (sparse ? 5 : 0));
      rect(g, [cx + (q - 4.5) * cs, 2.9 + (4.5 - r) * cs, 0], cs * .86, cs * .86, on ? rgba("violet", v) : "rgba(13,11,22,.8)", rgba("glass", .22), A, .006);
    }
  };
  s.custom((g, t, A) => {
    mat(g, -5.1, false, A, t);
    g.text([-5.1, 4.55, 0], "DENSE MODEL", .18, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.text([-5.1, 1.3, 0], "weight matrix", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    const k = ramp(t, B[1] + .3, .8); if (k <= 0) { const p = [-5.1 + 1.5 * cs, 2.9 + .5 * cs, .02]; rect(g, p, cs * 1.3, cs * 1.3, null, rgba("gold", .95), A * ramp(t, 1.4, .4), .03); g.text([p[0], p[1] + .38, .02], "this one: ?", .18, { font: "mono", color: "gold", weight: 700, alpha: A * ramp(t, 1.6, .4), bg: true }); return; }
    mat(g, -1.7, true, A * k, t);
    g.text([-1.7, 4.55, 0], "WEIGHT-SPARSE MODEL", .18, { font: "mono", color: "mint", weight: 700, alpha: A * k });
    g.text([-1.7, 1.3, 0], "most weights trained to zero", .16, { font: "mono", color: "muted", weight: 700, alpha: A * k });
    const p = [-1.7 + 1.5 * cs, 2.9 + 1.5 * cs, .02], kp = ramp(t, B[1] + 1.6, .4);
    rect(g, p, cs * 1.3, cs * 1.3, null, rgba("gold", .95), A * kp, .03);
    if (t < B[2]) g.line([p[0] + .2, p[1] + .1, 0], [1.25, 4.3, 0], "gold", .015, .7 * A * ramp(t, B[1] + 2, .5), false);
    /* result: share of nonzero weights with a verified account, as ranges */
    const kb = ramp(t, B[2] + .6, 1); if (kb <= 0) return;
    const y0 = 1.2, u = 3 / 40;
    g.line([2, y0, 0], [6.6, y0, 0], "muted", .015, A * kb, false);
    [["mint", 3.3, 17, 35, "17–35%", "SPARSE"], ["violet", 5.4, 5, 9, "5–9%", "DENSE"]].forEach(([c, x, lo, hi, txt, nm]) => {
      g.box([x, y0 + lo * u, 0], .8, (hi - lo) * u * kb, .6, c, A);
      g.text([x, y0 + hi * u + .3, 0], txt, .3, { color: c, weight: 700, alpha: A * kb });
      g.text([x, y0 - .25, .3], nm, .17, { font: "mono", weight: 700, alpha: A * kb });
    });
    g.text([1.85, y0, 0], "0%", .15, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A * kb });
    g.text([1.85, y0 + 40 * u, 0], "40%", .15, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A * kb });
    g.text([4.3, 4.85, 0], "NONZERO WEIGHTS WITH A VERIFIED ACCOUNT", .17, { font: "mono", color: "muted", weight: 700, alpha: A * kb });
  });
  s.shot([-3.2, 2.9, 0], 9.5, { dur: 0 });

  beat("case", "Pick any single weight in a dense transformer and ask what it does. Usually there is no answer.");

  beat("experiment", "With sparse training, an LLM writes when one surviving weight matters. Held-out data checks it.", 6.5);
  s.shot([-.2, 2.9, 0], 14.4);
  const p = s.prompt({ text: "this weight matters when: a quote is still open", pos: [4.2, 4.9, 0], w: 5.2, title: "TOY EXAMPLE · LLM ACCOUNT", at: 2.4 });
  p.answer("held-out examples: confirmed", { at: 4.2, color: "mint" });

  beat("result", "Up to 35% of nonzero weights get a verified account, against at most 9% in dense models.", 6.5);
  s.shot([-.2, 2.9, 0], 14.4, { yaw: -4 });
  p.hide({ at: 0 });

  beat("limit", "Two small sparse models against a dense twin and Pythia-70m. Most surviving weights stay unexplained.");
  s.shot([-.2, 2.8, 0], 16.4);
  s.fence({ pos: [-.2, .3, -.5], w: 14.2, h: 5.2, inside: "2 weight-sparse models · 2 dense controls", outside: ["larger models", "why the other weights resist"], at: .4 });
  s.try("Take an open weight-sparse transformer, zero one nonzero weight, and have an LLM describe the prompts where the loss changes most.", "API credits · ~$20");
});

/* Transcoder Adapters for Reasoning-Model Diffing */
RUSH.scene("155046", (s) => {
  s.at("mlp");
  const m = s.tower({ layers: 6, tokens: ["x", "=", "4", "."], cw: .9, pos: [-4.4, 0, 0], label: "TOY EXAMPLE · LLM" });
  const ad = s.prism({ pos: [2.3, 2.6, 0], scale: .8, features: 14, input: "MLP input", name: "TRANSCODER ADAPTER", at: 5.6 });
  s.shot([-4.2, 2.7, 0], 9, { dur: 0 });

  s.beat("case", "After reasoning fine-tuning, the model writes 'Wait' and long answers. The base model does not.");
  m.flow({ col: "all", at: .5 });
  m.out("…", { at: 2, col: 3, color: "muted" });
  s.label({ text: "BASE MODEL", pos: [-2.2, 4.6, 0], color: "muted", size: .18, align: "left", at: 2 }).say("AFTER FINE-TUNING", { at: 3.4, color: "violet" });
  m.out("Wait,", { at: 3.4, col: 3, color: "violet" });

  s.beat("experiment", "An adapter of sparse features learns only the change in each MLP's output, on top of base weights.", 6);
  s.shot([-.2, 2.7, 0], 14.2, { yaw: 5 });
  m.light({ layer: [2, 3], color: "violet", at: .6 });
  ad.fire([2, 6, 11], { color: "violet", at: 1.6 });
  s.arrow({ from: [-.6, 2.6, 0], to: [-2.3, 2.6, 0], color: "violet", label: "+ change in MLP output", labelAt: .5, labelOff: [0, -.4, 0], bg: true, at: 2.4 });

  s.beat("result", "'Wait' traces to about 2.4% of adapter features. Remove them: no 'Wait', shorter answers.", 6.5);
  s.shot([-.2, 2.7, 0], 14.4, { yaw: -4 });
  ad.kill([6], { label: "hesitation features", at: 1 });
  m.out("So", { at: 2.2, col: 3, color: "gold" });
  s.stat({ text: "≈2.4%", sub: "OF ADAPTER FEATURES (5.6K TOTAL)\nCARRY THE HESITATION", pos: [3.2, 5.35, 0], size: .5, at: 2.8 });

  s.beat("limit", "Two model pairs; the case studies use the 7B pair. Accuracy is often, not always, unaffected.");
  s.shot([-.2, 2.7, 0], 16.5);
  s.fence({ pos: [-.2, -.15, -.5], w: 14.4, h: 6.3, inside: "Qwen2.5-Math-7B / R1-Distill · Qwen2.5-32B / QwQ-32B", outside: ["changes in attention weights", "other fine-tuning types"], at: .4 });
  s.try("Diff Qwen2.5-Math-7B against DeepSeek-R1-Distill-Qwen-7B: find the MLP layers whose outputs differ most on tokens before 'Wait'.", "1 GPU · 1 day");
});

/* How do Small Transformer Models Learn Hard Math Tasks? */
RUSH.scene("148782", (s) => {
  s.at("embed");
  const { B, beat } = beats(s);
  const m = s.tower({ layers: 4, tokens: ["a₁", "a₂", "…", "aₙ", "b"], cw: .95, pos: [-4, 0, 0], label: "ENCODER-ONLY TRANSFORMER" });
  const secret = [1, 0, 0, 1, 0, 1, 0, 0], cx = (i) => 1.3 + i * .62;
  s.custom((g, t, A) => {
    const row = (y, name, vals, c, k, sub) => {
      if (k <= 0) return;
      vals.forEach((v, i) => { rect(g, [cx(i), y, 0], .54, .54, rgba(c, .08 + .8 * v), rgba(c, .6), A * k, .012, v > .5); });
      g.text([cx(0) - .45, y, 0], name, .17, { font: "mono", color: c, weight: 700, align: "right", alpha: A * k });
      if (sub) g.text([cx(3.5), y - .47, 0], sub, .15, { font: "mono", color: "muted", weight: 700, alpha: A * k });
    };
    const k0 = ramp(t, .6, .6);
    secret.forEach((b, i) => g.text([cx(i), 4.5, .01], String(b), .26, { font: "mono", weight: 700, color: "gold", alpha: A * k0 }));
    row(4.5, "SECRET s", secret.map(() => 0), "gold", k0, "TOY EXAMPLE · HIDDEN BINARY VECTOR");
    row(2.9, "POS. EMBED.", secret.map((b, i) => clamp(b * .55 + .12 + .3 * hash(i * 3.3))), "violet", ramp(t, B[1] + 2, .8), "ONE VALUE PER POSITION, AFTER PROJECTION");
    row(1.3, "WITH L1", secret, "mint", ramp(t, B[2] + .8, .8), "THE SECRET, READ FROM THE WEIGHTS");
    const kp = ramp(t, B[1] + .8, 1);
    if (kp > 0) g.curve([-1.5, .55, 0], [-.2, 1.2, .6], [cx(0) - .4, 2.55, 0], "violet", .025, .8 * A, kp);
  });
  s.shot([-.6, 2.5, 0], 14, { dur: 0 });

  beat("case", "LWE: find a hidden binary vector from noisy equations. The model's own predictions are almost never exact.", 6);
  m.flow({ col: "all", at: 1 });
  m.out("b: wrong", { at: 2.8, col: 4, color: "red", size: .34 });
  s.label({ text: "YET THE SECRET CAN BE RECOVERED FROM THE MODEL", pos: [3.4, 3.7, 0], color: "mint", size: .17, at: 3.8 }).hide({ at: 6.2 });

  beat("experiment", "Probes, PCA and interventions at every layer all locate the secret in the positional embeddings.", 6);
  s.shot([-.6, 2.5, 0], 13.6, { yaw: 5 });
  for (let l = 3; l >= 0; l--) m.node({ col: 2, layer: l, color: "violet", r: .1, at: .3 + (3 - l) * .2, hold: 1.2 });
  m.light({ layer: 0, color: "violet", label: "", at: 1.2 });
  s.label({ text: "positional embeddings", pos: [-4, -.35, 0], color: "violet", size: .19, at: 1.2 });

  beat("result", "An L1 penalty on the positional embeddings isolates the secret. It can be read directly from the weights.", 6);
  s.shot([-.4, 2.5, 0], 13.6, { yaw: -4 });

  beat("limit", "Sparse binary secrets, encoder-only models. The abstract reports no recovery rates or problem sizes.");
  s.shot([-.6, 2.3, 0], 16);
  s.fence({ pos: [-.6, -.75, -.5], w: 13.8, h: 6.2, inside: "LWE · sparse binary secrets · encoder-only", outside: ["non-binary secrets", "cryptographic-size problems"], at: .4 });
  s.try("Train a 2-layer encoder on LWE with a 16-bit sparse secret, then run PCA on the positional embeddings and compare with the secret.", "1 GPU · 1 day");
});

/* DifFRACT: Diffusion Feature Reconstruction and Attribution for Circuit Tracing */
RUSH.scene("150450", (s) => {
  s.at("mlp");
  const pic = (r, q, R, C) => Math.max(Math.exp(-(((q / (C - 1) - .27) ** 2 + (r / (R - 1) - .55) ** 2) / .025)), .8 * Math.exp(-(((q / (C - 1) - .75) ** 2 + (r / (R - 1) - .45) ** 2) / .02)));
  const cube = (r, q, R, C) => .65 * Math.exp(-(((q / (C - 1) - .27) ** 2 + (r / (R - 1) - .55) ** 2) / .025));
  const img = s.heat({ pos: [4.1, 2.5, 0], picture: pic, cell: .36, label: "IMAGE, PARTLY DENOISED", caption: "cube · ball" });
  const gr = s.graph({ pos: [-2.4, 2.5, 0], flat: true, nodeR: .12, nodes: [
    { label: "red", pos: [-2.6, 1.5, 0] }, { label: "cube", pos: [-2.6, .5, 0] }, { label: "blue", pos: [-2.6, -.5, 0] }, { label: "ball", pos: [-2.6, -1.5, 0] },
    { pos: [-.9, 1.2, 0] }, { pos: [-.9, .2, 0] }, { pos: [-.9, -.8, 0] }, { pos: [-.9, -1.7, 0] },
    { pos: [.9, 1.3, 0] }, { pos: [.9, .1, 0] }, { pos: [.9, -1.1, 0] }, { pos: [2.6, .6, 0] }, { pos: [2.6, -.6, 0] }],
    edges: [[0, 4], [1, 4], [0, 5], [1, 5], [2, 6], [3, 6], [2, 7], [3, 7], [1, 6], [4, 8], [4, 9], [5, 9], [5, 8], [6, 10], [7, 10], [6, 9], [8, 11], [9, 11], [9, 12], [10, 12], [8, 12]] });
  s.prompt({ text: "a red cube and a blue ball", pos: [-2.4, 6.1, 0], w: 4.6, title: "TOY EXAMPLE", at: .2 });
  s.label({ text: "TEXT TOKENS → MLP FEATURES → IMAGE", pos: [-2.4, .25, 0], color: "muted", size: .17 });
  s.shot([.4, 2.8, 0], 13.6, { dur: 0 });

  s.beat("case", "FLUX turns a prompt into an image over denoising steps. Which internal path binds red to the cube?");
  gr.pulse([0, 4, 9, 12], { color: "glass", at: 1, hold: 1 }); gr.pulse([1, 5, 8, 11], { color: "glass", at: 1.6, hold: 1 }); gr.pulse([3, 7, 10, 12], { color: "glass", at: 2.2, hold: 1 });

  s.beat("experiment", "Each MLP is replaced by a timestep-conditioned transcoder. The rest is linearized, so attribution is exact.", 6.5);
  s.shot([.4, 2.8, 0], 13.2, { yaw: 5 });
  gr.select([0, 1, 4, 8, 11], { color: "mint", label: "attribute-binding circuit", at: 1.2, fadeRest: .3 });
  gr.pulse([0, 4, 8, 11], { color: "gold", at: 2.2, loop: true });
  s.arrow({ from: [.45, 3.1, 0], to: [2.3, 2.75, 0], color: "mint", at: 3 });

  s.beat("result", "Editing along the circuit changes the image more precisely than SAE steering does.", 7);
  s.shot([.4, 2.8, 0], 13.6, { yaw: -4 });
  img.map("scatter", { color: "pink", label: "SAE STEERING: EFFECT SPREADS", at: .6 });
  img.map(cube, { color: "mint", label: "CIRCUIT EDIT: THE CUBE ONLY", at: 3.6 });

  s.beat("limit", "One model, FLUX.1[schnell]. The abstract gives no numbers for precision or faithfulness.");
  s.shot([.4, 2.7, 0], 16);
  s.fence({ pos: [.4, -.1, -.5], w: 13.4, h: 6.4, inside: "FLUX.1[schnell] · MLP transcoders", outside: ["other diffusion transformers", "attention left linearized"], at: .4 });
  s.try("Train a transcoder on one MLP of a small diffusion transformer at 3 timesteps and compare its features across them.", "1 GPU · 2 days");
});

/* Circuit-Level Knowledge Distillation for Large Language Models */
RUSH.scene("153589", (s) => {
  s.at("training");
  const { B, beat } = beats(s);
  const te = s.graph({ pos: [-3.7, 2.7, 0], nodes: 16, seed: 3, r: 2, flat: true, label: "TOY EXAMPLE · TEACHER GRAPH", labelY: 2.2 });
  const st = s.graph({ pos: [3.6, 2.7, 0], nodes: 8, seed: 5, r: 1.5, nodeR: .13, flat: true, label: "STUDENT", labelY: 2.2 });
  const tp = [15, 9, 4, 1, 0], sp0 = [7, 5, 2, 0], sp1 = [6, 3, 1, 0];
  s.custom((g, t, A) => {
    const k = ramp(t, B[1] + 1.4, 1.2); if (k <= 0) return;
    const fade = 1 - .5 * ramp(t, B[2] + 2, 1);
    tp.slice(0, 4).forEach((n, i) => {
      const a = te.nodeAt(n), b = st.nodeAt(sp1[i]), c = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 1 - i * .25, 1];
      g.curve(a, c, b, "gold", .02, .75 * A * fade, ramp(t, B[1] + 1.4 + i * .3, 1), 24);
      if (t > B[1] + 2.6 + i * .3) g.dot(bez(a, c, b, (g.time * .4 + i * .23) % 1), .08, "gold", A * fade);
    });
    g.text([0, 5.2, 0], "OPTIMAL-TRANSPORT PATHWAY MATCHING", .18, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true });
  });
  s.shot([0, 2.7, 0], 14, { dur: 0 });

  beat("case", "Distillation matches the student's outputs to the teacher's. The route inside can be different.", 6);
  te.select(tp, { color: "violet", label: "teacher pathway", at: .8, fadeRest: .35 });
  te.pulse(tp, { color: "violet", at: 1.4, loop: true });
  st.select(sp0, { color: "pink", label: "another route", at: 2.6, fadeRest: .35, hold: 6.5 });
  const same = s.label({ text: "SAME OUTPUT", pos: [0, 1, 0], color: "muted", size: .2, at: 3.6 });

  beat("experiment", "Both models become transcoder attribution graphs. A loss term moves the student's pathways onto the teacher's.", 7);
  s.shot([0, 2.9, 0], 13.6, { yaw: 4 });
  st.select(sp1, { color: "mint", label: "aligned pathway", at: 3.6, fadeRest: .35 });
  st.pulse(sp1, { color: "mint", at: 4.2, loop: true });

  beat("result", "Students improve on three instruction benchmarks and on math. Gains are largest for the smallest students.", 6);
  s.shot([0, 2.9, 0], 14.4, { yaw: -4 });
  same.hide({ at: 0 });
  s.label({ text: "CONSISTENT GAINS · 2 MODEL FAMILIES · 6 DISTILLATION OBJECTIVES", pos: [0, -.2, 0], color: "mint", size: .19, at: 1 });
  st.resize(.8, { at: 2.2, dur: 1.6 });
  s.label({ text: "SMALLER STUDENT → LARGER GAIN", pos: [3.6, 5.2, 0], color: "mint", size: .17, at: 3.4 });

  beat("limit", "The abstract gives no effect sizes. The alignment bound covers MLP computation, not attention.");
  s.shot([0, 2.7, 0], 16.4);
  s.fence({ pos: [0, -.55, -.5], w: 14, h: 6.25, inside: "2 model families · 3 instruction benchmarks · math", outside: ["size of the gains", "whether circuits stay aligned off-distribution"], at: .4 });
  s.try("Distill GPT-2 medium into GPT-2 small with an extra loss that matches per-layer MLP attribution patterns. Compare with plain KD.", "1 GPU · 2 days");
});

/* Decision Path Tracing for Causal Analysis in Transformers */
RUSH.scene("153801", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  const m = s.tower({ layers: 6, tokens: ["x₁", "x₂", "x₃", "x₄"], cw: 1.25, pos: [-2.2, 0, 0], label: "TOY EXAMPLE · TRANSFORMER CLASSIFIER" });
  const path = [[0, 0], [1, 1], [1, 2], [2, 3], [3, 4], [3, 5]];
  s.custom((g, t, A) => {
    const k = ramp(t, B[1] + .6, 2.4); if (k <= 0) return;
    const dead = ramp(t, B[2] + .8, 1), c = dead > .5 ? "red" : "mint";
    const pts = path.map(([q, l]) => { const p = m.at(q, l); return [p[0], p[1], .15]; });
    g.path(pts, c, .05, .9 * A * (1 - .5 * dead), k);
    pts.forEach((p, i) => { if (k * (pts.length - 1) >= i) { g.ball(p, .13, c, A); if (dead > 0) { const r = .2 * dead; g.line([p[0] - r, p[1] - r, .3], [p[0] + r, p[1] + r, .3], "red", .045, A); g.line([p[0] - r, p[1] + r, .3], [p[0] + r, p[1] - r, .3], "red", .045, A); } } });
    if (dead < .5 && k >= 1) g.dot(mix3(pts[Math.floor((g.time * 1.5) % 5)], pts[Math.floor((g.time * 1.5) % 5) + 1], (g.time * 1.5) % 1), .1, "mint", A);
  });
  s.shot([-1.6, 2.6, 0], 10.5, { dur: 0 });

  beat("case", "Ablate one component and the output barely moves. Later components repair the damage.", 6);
  m.flow({ col: "all", at: .4 });
  m.out("class A", { at: 1.4, col: 3, color: "mint", size: .34 });
  m.node({ col: 1, layer: 2, color: "gold", label: "ablate", side: -1, at: 2, hold: 3.6 });
  m.cut({ col: 1, layer: 2, at: 2.6, hold: 3 });
  m.node({ col: 2, layer: 4, color: "violet", label: "self-repair", side: 1, at: 3.4, hold: 2.2 });
  m.out("class A", { at: 4.2, col: 3, color: "mint", size: .34 });

  beat("experiment", "The method traces the whole chain of components that carries the decision, without listing all paths.", 6);
  s.shot([-1.6, 2.6, 0], 10, { yaw: 6 });
  s.label({ text: "decision path", pos: [1.55, 3.3, 0], color: "mint", align: "left", size: .2, at: 3 });

  beat("result", "Ablating a traced path leaves much less self-repair than ablating other components.", 6);
  s.shot([-.4, 2.6, 0], 12.5, { yaw: -4 });
  m.out("lost", { at: 2, col: 3, color: "red", size: .34 });
  s.label({ text: "PATH ABLATED:\nLITTLE REPAIR", pos: [3.4, 2.2, 0], color: "red", size: .2, at: 2.2 });
  s.label({ text: "PATHS ARE SHARED\nACROSS CLASSES", pos: [3.4, 4.2, 0], color: "mint", size: .2, at: 3.4 });

  beat("limit", "The abstract names no models or datasets and gives no numbers for the drop in self-repair.");
  s.shot([-.2, 2.5, 0], 14.5);
  s.fence({ pos: [-.2, -.15, -.5], w: 11.6, h: 5.7, inside: "path-level ablation · classification", outside: ["which models", "how much repair remains"], at: .4 });
  s.try("On GPT-2 small IOI, compare the logit recovery after ablating one name-mover head against ablating the full known path.", "1 GPU · an afternoon");
});

/* Finding Interpretable Prompt-Specific Circuits in Language Models */
RUSH.scene("154226", (s) => {
  s.at("attention");
  const a = s.tower({ layers: 6, tokens: ["Mary", "John", "…", "John", "to"], scale: .85, pos: [-3.5, 0, 0], label: "TOY EXAMPLE" });
  s.shot([-3.5, 2.4, 0], 8.6, { dur: 0 });

  s.beat("case", "The model completes the sentence with Mary. Why does this head attend from 'to' back to 'Mary'?");
  a.flow({ col: "all", at: .4 });
  a.attend({ from: 0, to: 4, layer: 4, color: "gold", label: "why here?", at: 1.6, hold: 4.2 });
  a.out("Mary", { at: 2.8, col: 4, color: "mint" });

  s.beat("experiment", "ACC++ extracts the low-dimensional signals in both tokens that cause the attention. No patching.", 6.5);
  s.shot([-3.3, 2.4, 0], 9, { yaw: 6 });
  a.node({ col: 0, layer: 3, color: "mint", label: "signal", side: -1, at: .8 });
  a.node({ col: 4, layer: 3, color: "mint", label: "signal", side: 1, at: 1.2 });
  a.attend({ from: 0, to: 4, layer: 4, color: "mint", label: "two signals", at: 2 });
  s.label({ text: "MANY SIGNALS HAVE A SHORT DESCRIPTION", pos: [-3.5, 4.75, 0], color: "muted", size: .17, at: 3.2 }).hide({ at: 6.3 });

  s.beat("result", "In other languages the same heads are reused, but the signals they receive are often different.", 6.5);
  s.shot([0, 2.4, 0], 14);
  const b = s.tower({ layers: 6, tokens: ["Marie", "Jean", "…", "Jean", "à"], scale: .85, pos: [3.5, 0, 0], label: "TOY · LANGUAGE 2", at: .4 });
  b.flow({ col: "all", at: 1 });
  b.node({ col: 0, layer: 3, color: "blue", at: 2 }); b.node({ col: 4, layer: 3, color: "blue", at: 2.2 });
  b.attend({ from: 0, to: 4, layer: 4, color: "blue", label: "other signals", at: 2.6 });
  b.out("Marie", { at: 3.4, col: 4, color: "mint" });
  s.label({ text: "SAME HEAD", pos: [0, 3.55, 0], color: "mint", size: .22, at: 3 });
  s.arrow({ from: [-.75, 3.2, 0], to: [-1.3, 3.2, 0], color: "mint", at: 3 }); s.arrow({ from: [.75, 3.2, 0], to: [1.3, 3.2, 0], color: "mint", at: 3 });

  s.beat("limit", "Shown on indirect-object tasks. The abstract does not name the models or the four languages.");
  s.shot([0, 2.3, 0], 15.6);
  s.fence({ pos: [0, -.7, -.5], w: 13.2, h: 5.9, inside: "indirect object identification · 4 languages", outside: ["other tasks", "MLP computation between heads"], at: .4 });
  s.try("On GPT-2 small IOI prompts, take the SVD of one name-mover head's query-key matrix and test which top directions set its attention.", "1 GPU · an afternoon");
});

/* Mechanistic Insights into LoRA: Layer Sparsity for Adaptive Fine-Tuning via Path Patching */
RUSH.scene("154446", (s) => {
  s.at("training");
  const { B, beat } = beats(s);
  const m = s.tower({ layers: 10, gap: .42, tokens: ["…", "…", "…"], cw: 1, pos: [-4.2, 0, 0], label: "QWEN2.5-1.5B · 10 LAYERS DRAWN" });
  const sa = [.1, .15, .9, .12, .2, .8, .95, .1, .18, .08], sb = [.12, .85, .15, .1, .2, .14, .1, .9, .8, .1];
  s.custom((g, t, A) => {
    const kb = ramp(t, B[1] + .6, 1), prune = ramp(t, B[1] + 2.4, .8), toB = EASE.io(ramp(t, B[1] + 4.6, 1));
    for (let l = 0; l < 10; l++) {
      const y = m.y(l + .5), sc = lerp(sa[l], sb[l], toB), keep = sc > .5, vis = keep ? 1 : 1 - prune;
      const c = prune > .2 && !keep ? "red" : "gold";
      rect(g, [-1.75, y, 0], .62, .28, rgba(c, .5 * vis), rgba(c, .95 * vis), A * ramp(t, .6 + l * .12, .4), .015, true);
      g.text([-1.75, y, .01], "LoRA", .13, { font: "mono", weight: 700, color: "text", alpha: A * vis * ramp(t, .6 + l * .12, .4) });
      g.line([-2.4, y, 0], [-2.08, y, 0], c, .015, .7 * A * vis, false);
      if (kb > 0) { const w = sc * 3 * kb; rect(g, [-1.2 + w / 2, y, 0], w, .2, rgba(keep ? "mint" : "glass", keep ? .85 : .35), null, A, .01, keep); }
    }
    if (kb > 0) g.text([.3, 5.15, 0], "TOY VALUES · PATCHING SCORE PER LAYER · " + (toB > .5 ? "TASK B" : "TASK A"), .18, { font: "mono", color: toB > .5 ? "blue" : "mint", weight: 700, alpha: A * kb });
  });
  s.shot([-3.2, 2.6, 0], 9.6, { dur: 0 });

  beat("case", "LoRA adapters are usually attached to every layer of the model, as if all layers mattered equally.");
  m.flow({ col: "all", at: .4 });

  beat("experiment", "Path patching on a small calibration set scores each layer. Few layers matter, and they change with the task.", 7);
  s.shot([-2, 2.7, 0], 10.4, { yaw: 5 });

  beat("result", "Adapting about 30% of the layers beats full-layer LoRA, with 3.5 times better parameter efficiency.", 6);
  s.shot([-.4, 2.7, 0], 14);
  s.stat({ text: "3.5×", sub: "PARAMETER EFFICIENCY\nVS FULL-LAYER LoRA", pos: [4.3, 3.8, 0], size: .8, at: .8 });
  s.stat({ text: "30%", sub: "OF LAYERS ADAPTED", pos: [4.3, 1.7, 0], size: .6, color: "gold", at: 2.2 });

  beat("limit", "One model, Qwen2.5-1.5B, on 11 reasoning tasks. Each new task needs its own calibration run.");
  s.shot([-.4, 2.6, 0], 16);
  s.fence({ pos: [-.4, -.15, -.5], w: 13.6, h: 5.9, inside: "Qwen2.5-1.5B · 11 reasoning tasks", outside: ["larger models", "non-reasoning tasks"], at: .4 });
  s.try("Train LoRA on one layer at a time of Qwen2.5-1.5B for one task, rank layers by gain, and compare with a path-patching ranking.", "1 GPU · 2 days");
});

/* Many Circuits, One Mechanism: Input Variation and Evaluation Granularity in Circuit Discovery */
RUSH.scene("156762", (s) => {
  s.at("residual");
  const nodes = [[-2.3, 0], [-1.15, .9], [-1.15, -.9], [0, 1.5], [0, .3], [0, -.9], [0, -1.7], [1.15, .6], [1.15, -.9], [2.3, 0]].map((p) => ({ pos: [p[0], p[1], 0] }));
  const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [2, 6], [3, 7], [4, 7], [4, 8], [5, 8], [6, 8], [7, 9], [8, 9]];
  const ga = s.graph({ pos: [-3.7, 2.5, 0], flat: true, nodes, edges, nodeR: .12, label: "TOY EXAMPLE · SAME MODEL, SAME TASK", labelY: 2.2 });
  const gb = s.graph({ pos: [3.7, 2.5, 0], flat: true, nodes, edges, nodeR: .12, label: "TOY EXAMPLE · SAME MODEL, SAME TASK", labelY: 2.2 });
  const core = [0, 1, 4, 7, 9];
  s.shot([0, 2.6, 0], 14, { dur: 0 });

  s.beat("case", "Circuit discovery on rare tokens and on frequent tokens returns two different-looking circuits.");
  ga.select([0, 1, 3, 4, 7, 9], { color: "blue", label: "found on rare tokens", at: .8, fadeRest: .3 });
  gb.select([0, 1, 2, 4, 5, 7, 8, 9], { color: "violet", label: "found on frequent tokens", at: 1.8, fadeRest: .3 });
  s.label({ text: "TWO MECHANISMS?", pos: [0, 2.5, 0], color: "gold", size: .22, at: 3.2 }).hide({ at: 5.5 });

  s.beat("experiment", "Each circuit's edges are run on the other token band, and activations are swapped between bands.", 6);
  s.shot([0, 2.6, 0], 13.4, { yaw: 4 });
  s.orb({ from: ga.nodeAt(4), to: gb.nodeAt(4), color: "gold", label: "swap activation", arc: 1.4, at: .8, dur: 1.6 }).hide({ at: 3 });
  s.orb({ from: gb.nodeAt(7), to: ga.nodeAt(7), color: "gold", arc: -1.4, at: 2, dur: 1.6 }).hide({ at: 4.2 });
  s.label({ text: "OUTPUT UNCHANGED", pos: [0, 1, 0], color: "mint", size: .2, at: 3.4 });

  s.beat("result", "A core shared by most bands recovers at least 99% of circuit performance in models above 70M.", 6.5);
  s.shot([0, 2.9, 0], 14.2, { yaw: -3 });
  ga.select(core, { color: "mint", at: .6, fadeRest: .3 }); gb.select(core, { color: "mint", at: .9, fadeRest: .3 });
  ga.pulse(core, { color: "mint", at: 1.2, loop: true }); gb.pulse(core, { color: "mint", at: 1.5, loop: true });
  s.stat({ text: "≥99%", sub: "OF CIRCUIT PERFORMANCE\nFROM THE SHARED CORE", pos: [0, 5.3, 0], size: .7, at: 2 });

  s.beat("limit", "Two tasks on five Pythia models. Specialization by token position or inside a component was not tested.");
  s.shot([0, 2.7, 0], 16.4);
  s.fence({ pos: [0, -.2, -.5], w: 14.2, h: 6.2, inside: "75 circuits · Pythia 70M–1.4B · copying, agreement", outside: ["position-level specialization", "features inside a component"], at: .4 });
  s.try("Run edge attribution patching on Pythia-160M for a copying task with rare and with frequent tokens. Intersect the two edge sets and test the core.", "1 GPU · 1 day");
});

/* LAtte: Hyperbolic Lorentz Attention for Joint-Subject EEG Classification */
RUSH.scene("148511", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  const sig = s.signal({ channels: 5, w: 3, scale: .85, pos: [-3.9, 2.7, 0], label: "EEG OF ONE SUBJECT" });
  const C = [3.2, 2.7, 0], R = 2.05, pts = [];
  for (let sub = 0; sub < 2; sub++) for (let cls = 0; cls < 2; cls++) for (let i = 0; i < 13; i++) {
    const j = sub * 100 + cls * 50 + i, a0 = sub ? -.5 : 2.6, a1 = cls ? -1.57 : 1.57;
    const rr = (.62 + .3 * hash(j + 3)) * R, aa = a1 + gauss(j + 11) * .75;
    pts.push({ sub, a: [Math.cos(a0) * .5 * R + gauss(j) * .45, Math.sin(a0) * .5 * R + gauss(j + 7) * .45], b: [Math.cos(aa) * rr, Math.sin(aa) * rr] });
  }
  s.custom((g, t, A) => {
    for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, b = (i + 1) / 64 * 6.283; g.line([C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R, 0], [C[0] + Math.cos(b) * R, C[1] + Math.sin(b) * R, 0], "glass", .025, .6 * A, false); }
    for (const r of [.45, .75, .92]) for (let i = 0; i < 48; i += 2) { const a = i / 48 * 6.283, b = (i + 1) / 48 * 6.283; g.line([C[0] + Math.cos(a) * R * r, C[1] + Math.sin(a) * R * r, 0], [C[0] + Math.cos(b) * R * r, C[1] + Math.sin(b) * R * r, 0], "glass", .008, .25 * A, false); }
    const k = EASE.io(ramp(t, B[1] + 2.6, 2.2));
    pts.forEach((p, i) => g.ball([C[0] + lerp(p.a[0], p.b[0], k), C[1] + lerp(p.a[1], p.b[1], k), 0], .05, p.sub ? "blue" : "violet", .8 * A * ramp(t, .8 + i * .02, .3)));
    g.text([C[0], C[1] - R - .3, 0], "TOY EXAMPLE · VIOLET: SUBJECT 1 · BLUE: SUBJECT 2", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    const lab = (p, txt, c, al) => g.text(p, txt, .19, { font: "mono", color: c, weight: 700, alpha: A * al, bg: true });
    lab([C[0] - 1, C[1] + 1.25, .1], "subject 1", "violet", (1 - k) * ramp(t, 1.6, .4)); lab([C[0] + 1, C[1] - 1.25, .1], "subject 2", "blue", (1 - k) * ramp(t, 1.9, .4));
    lab([C[0], C[1] + R * .3, .1], "class A", "mint", k); lab([C[0], C[1] - R * .3, .1], "class B", "mint", k);
    if (t > B[1]) g.text([C[0], C[1] + R + .3, 0], "HYPERBOLIC SPACE · MORE ROOM NEAR THE EDGE", .17, { font: "mono", color: "mint", weight: 700, alpha: A * ramp(t, B[1] + 1.6, .6) });
  });
  s.arrow({ from: [-2.3, 2.7, 0], to: [.8, 2.7, 0], color: "glass", w: .03 });
  s.shot([-.6, 2.7, 0], 14, { dur: 0 });

  beat("case", "EEG differs so much between people that embeddings group by person. Models are trained per subject.");

  beat("experiment", "LAtte splits each recording into a learned baseline and a deviation, then embeds it in hyperbolic space.", 7);
  s.shot([-.6, 2.7, 0], 13.4, { yaw: 4 });
  sig.burst({ ch: [0, 2, 4], from: .5, to: .8, color: "gold", label: "deviation", at: .6 });
  s.label({ text: "baseline", pos: [-4.6, 4.25, 0], color: "muted", size: .17, at: .6 });

  beat("result", "One joint model beats prior methods on the smaller datasets and stays competitive on the larger ones.", 6);
  s.shot([-.6, 2.7, 0], 14, { yaw: -4 });
  s.label({ text: "SMALL DATASETS: BETTER", pos: [-3.9, .45, 0], color: "mint", size: .2, at: 1 });
  s.label({ text: "LARGE DATASETS: COMPETITIVE", pos: [-3.9, .05, 0], color: "violet", size: .2, at: 1.8 });

  beat("limit", "Five EEG datasets. The abstract gives no accuracies, and reports no gain on the larger datasets.");
  s.shot([-.6, 2.5, 0], 16.4);
  s.fence({ pos: [-.6, -.45, -.5], w: 14.2, h: 6.1, inside: "5 EEG datasets · subject-specific, conditional, leave-one-out", outside: ["size of the gain", "recordings outside these datasets"], at: .4 });
  s.try("Train EEGNet jointly on all BCI IV-2a subjects, then add a per-subject LoRA and compare leave-one-subject-out accuracy.", "1 GPU · an afternoon");
});

/* CLEF: EEG Foundation Models for Learning Clinical Semantics */
RUSH.scene("148625", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  const sig = s.signal({ channels: 5, w: 5.6, scale: .8, pos: [-3.1, 3.2, 0], label: "ONE FULL EEG SESSION" });
  s.custom((g, t, A) => {
    const k = ramp(t, B[1] + 2.8, 1); if (k <= 0) return;
    const a = [-.7, 3.6, 0], b = [1.15, 4.6, 0], c = [.2, 4.9, .4];
    g.curve(a, c, b, "gold", .03, .85 * A, k); g.curve(b, c, a, "gold", .03, .3 * A, k);
    if (k >= 1) g.dot(bez(a, c, b, (Math.sin(g.time * 1.5) + 1) / 2), .09, "gold", A);
    g.text([.1, 5.35, 0], "contrastive alignment", .17, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true });
  });
  s.shot([-2.6, 3, 0], 10.4, { dur: 0 });

  beat("case", "A neurologist reads the whole EEG session. Earlier EEG foundation models decode one short window.");
  sig.burst({ from: .46, to: .56, color: "violet", label: "prior models: one window", at: 1.2, hold: 4 });

  beat("experiment", "CLEF turns the full session into spectrogram tokens and aligns them with the report and health records.", 6.5);
  s.shot([0, 3, 0], 14.4);
  sig.burst({ from: .01, to: .99, color: "mint", label: "CLEF: the whole session", at: .6 });
  s.prompt({ text: "Intermittent slowing over the left temporal region.", pos: [3.9, 5.5, 0], w: 5.2, title: "TOY EXAMPLE · NEUROLOGIST REPORT", at: 1.6 });

  beat("result", "Mean AUROC rises from 0.65 to 0.74. CLEF is ahead on nearly all of the tasks.", 6.5);
  s.shot([0, 2.8, 0], 14.6, { yaw: -4 });
  s.bars({ pos: [3.9, .7, 0], gap: 2, w: .7, h: 2.3, max: 1, title: "MEAN AUROC · 234 CLINICAL TASKS", at: .6, items: [
    { label: "PRIOR EEG MODELS", v: .65, color: "violet" }, { label: "CLEF", v: .74, color: "mint" }] });
  s.label({ text: "AHEAD ON 229 OF 234 TASKS", pos: [-3.1, .9, 0], color: "mint", size: .22, at: 2.6 });

  beat("limit", "Scored on the authors' own new benchmark. Transfer to outside hospitals is reported as suggestive.");
  s.shot([0, 2.7, 0], 16.5);
  s.fence({ pos: [0, -.1, -.5], w: 14.6, h: 6.1, inside: "260k sessions · 108k patients · 234 tasks", outside: ["independent benchmarks", "use in live diagnosis"], at: .4 });
  s.try("On the public TUH EEG corpus, compare a probe on mean-pooled window embeddings with one that sees the whole session's tokens.", "1 GPU · 2 days");
});

/* What Does an Observability Forecasting Foundation Model Know? */
RUSH.scene("150120", (s) => {
  s.at("residual");
  const { B, beat } = beats(s);
  s.signal({ channels: 3, w: 2.6, head: false, pos: [-5.2, 2.6, 0], label: "TELEMETRY HISTORY", gap: .8 });
  const m = s.tower({ layers: 5, tokens: ["t-2", "t-1", "t"], cw: .9, pos: [-.9, 0, 0], label: "TOTO · FORECASTING MODEL" });
  const f = (x) => 2.6 + .4 * Math.sin(x * 2.4) + .15 * Math.sin(x * 5.1);
  s.custom((g, t, A) => {
    const brk = ramp(t, B[2] + 3.6, 1), kf = ramp(t, 1.4, 1.2);
    g.line([3.6, 1.3, 0], [3.6, 4, 0], "muted", .015, .7 * A, false, [.08, .08]);
    g.text([3.6, 4.2, 0], "now", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    const hist = [], fc = [];
    for (let i = 0; i <= 20; i++) hist.push([2.4 + i * .06, f(2.4 + i * .06), 0]);
    for (let i = 0; i <= 40; i++) { const x = 3.6 + i * .07; fc.push([x, f(x) + brk * (.7 * Math.sin(x * 9) * (x - 3.6) / 2.8 + .5 * (x - 3.6) / 2.8), 0]); }
    g.path(hist, "violet", .035, A);
    g.path(fc, brk > .3 ? "red" : "mint", .04, A, kf);
    g.text([5, 1.05, 0], "FORECAST", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    const same = ramp(t, B[1] + 3.6, .5) * (1 - ramp(t, B[2] + 3.2, .4));
    g.text([5, 3.9, 0], "UNCHANGED", .22, { font: "mono", color: "mint", weight: 700, alpha: A * same, bg: true });
    g.text([5, 3.9, 0], "BROKEN", .22, { font: "mono", color: "red", weight: 700, alpha: A * brk, bg: true });
  });
  s.arrow({ from: [-3.7, 2.6, 0], to: [-2.75, 2.6, 0], color: "glass" }); s.arrow({ from: [.9, 2.6, 0], to: [2.1, 2.6, 0], color: "glass" });
  s.shot([-.2, 2.6, 0], 14.4, { dur: 0 });

  beat("case", "In a telemetry forecasting model, a linear probe reads 'bursts ahead' from the hidden state.");
  m.flow({ col: "all", at: .4 });
  m.node({ col: 2, layer: 3, color: "mint", at: 2 });
  const lab = s.label({ text: "probe: bursts ahead ✓", pos: [-.9, 4.45, 0], color: "mint", size: .2, bg: true, at: 2.4 });

  beat("experiment", "Push the hidden state along that probe direction. Matched random directions serve as controls.", 6);
  s.shot([-.2, 2.6, 0], 13.8, { yaw: 4 });
  s.orb({ from: [-.9, 4.2, 0], to: m.at(2, 3), color: "gold", label: "push", arc: .3, at: .8, dur: 1 }).hide({ at: 2.2 });
  m.flow({ col: 2, color: "gold", from: 3, to: 4.5, at: 1.8, dur: 1 });

  beat("result", "The forecast does not move. A direction that probes read only weakly, pushed off-manifold, breaks it.", 7);
  s.shot([-.2, 2.6, 0], 14.4, { yaw: -4 });
  lab.say("weakly decodable direction", { at: 1.6, color: "pink" });
  m.node({ col: 1, layer: 2, color: "pink", at: 1.8 });
  s.orb({ from: [-.9, 4.2, 0], to: m.at(1, 2), color: "gold", label: "push", arc: .3, at: 2.4, dur: 1 }).hide({ at: 3.8 });
  s.label({ text: "DECODABLE ≠ USED BY THE FORECAST", pos: [-.2, -.3, 0], color: "gold", size: .22, at: 4.6 });

  beat("limit", "TOTO on the BOOM benchmark, replicated on MOMENT-base. The abstract gives no probe accuracies.");
  s.shot([-.2, 2.4, 0], 16);
  s.fence({ pos: [-.2, -.7, -.5], w: 13.8, h: 5.7, inside: "TOTO · MOMENT-base · BOOM telemetry", outside: ["other forecasting models", "nonlinear readouts"], at: .4 });
  s.try("On a small open time-series model, probe for series frequency, then add the probe direction to the hidden state and measure forecast change.", "1 GPU · an afternoon");
});

/* Predicting Only from Selected Evidence: A Tempered Product-of-Experts Bottleneck for Auditable EEG Diagnosis */
RUSH.scene("150685", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  const sig = s.signal({ channels: 6, w: 2.8, scale: .8, pos: [-4.3, 2.6, 0], label: "EEG" });
  const bell = (g, cx, cy, mu, sg, h, c, A, k = 1) => { const p = []; for (let i = 0; i <= 40; i++) { const x = -1 + i / 20; p.push([cx + x * 1.05, cy + h * Math.exp(-((x - mu) ** 2) / (2 * sg * sg)), 0]); } g.line([cx - 1.05, cy, 0], [cx + 1.05, cy, 0], "muted", .012, .6 * A, false); g.path(p, c, .04, A, k); };
  s.custom((g, t, A) => {
    const ke = ramp(t, B[1] + 1.6, 1), kf = ramp(t, B[1] + 3.2, 1), del = EASE.io(ramp(t, B[2] + 1.6, 1.2)), blk = 1 - ramp(t, B[1] + .4, .6);
    if (blk > 0) { rect(g, [-.6, 2.6, 0], 2.2, 1.5, rgba("glass", .1), rgba("glass", .6), A * blk, .015); g.text([-.6, 2.6, .01], "hidden state", .2, { font: "mono", weight: 700, color: "muted", alpha: A * blk }); g.text([-.6, 1.55, 0], "UNCONSTRAINED", .16, { font: "mono", weight: 700, color: "muted", alpha: A * blk }); }
    if (ke > 0) {
      bell(g, -.6, 3.4, -.25, .4, .8 * (1 - .75 * del), "violet", A * ke, ke); bell(g, -.6, 1.5, .3, .45, .7 * (1 - .75 * del), "violet", A * ke, ke);
      g.text([-.6, 4.5, 0], "expert: time windows", .17, { font: "mono", color: "violet", weight: 700, alpha: A * ke }); g.text([-.6, 1.2, 0], "expert: channels", .17, { font: "mono", color: "violet", weight: 700, alpha: A * ke });
      g.arrow([-2.75, 3, 0], [-1.85, 3.5, 0], "gold", .03, A * ke, ke); g.arrow([-2.75, 2.2, 0], [-1.85, 1.75, 0], "gold", .03, A * ke, ke);
    }
    if (kf > 0) {
      bell(g, 2.6, 2.2, .05, lerp(.2, .7, del), lerp(1.5, .35, del), del > .5 ? "pink" : "mint", A * kf, kf);
      g.text([2.6, 1.9, 0], "tempered product → latent z", .17, { font: "mono", color: del > .5 ? "pink" : "mint", weight: 700, alpha: A * kf });
      g.arrow([.6, 3.5, 0], [1.5, 2.9, 0], "glass", .03, A * kf, kf); g.arrow([.6, 1.8, 0], [1.5, 2.3, 0], "glass", .03, A * kf, kf);
    }
    const ax = blk > 0 ? [.7, 2.6, 0] : [3.8, 2.6, 0];
    g.arrow(ax, [4.4, 2.6, 0], "glass", .03, A * (blk > 0 ? blk * ramp(t, 1.2, .5) : kf));
  });
  s.arrow({ from: [-3, 2.6, 0], to: [-1.9, 2.6, 0], color: "glass", at: .8 }).hide({ at: 5.9 });
  const out = s.label({ text: "seizure: yes", pos: [5.75, 2.6, 0], size: .26, color: "text", bg: true, at: 1.8 });
  s.label({ text: "TOY EXAMPLE", pos: [5.75, 3.1, 0], size: .15, color: "muted", at: 1.8 });
  s.shot([-.5, 2.7, 0], 14.6, { dur: 0 });

  beat("case", "A diagnosis head on an EEG model reads the whole hidden state. Its evidence cannot be audited.");

  beat("experiment", "Here the head must first select windows and channels. The classifier sees only the fused expert posterior.", 7);
  s.shot([-.5, 2.8, 0], 14, { yaw: 4 });
  sig.burst({ ch: [1, 2, 4], from: .4, to: .72, color: "gold", label: "selected evidence", at: .8, hold: 7.4 });
  out.say("seizure: yes", { at: 4.4, color: "mint" });

  beat("result", "Accuracy stays competitive. Delete the selected evidence and the output changes: the selection is faithful.", 6.5);
  s.shot([-.1, 2.8, 0], 14.8, { yaw: -4 });
  sig.burst({ ch: [1, 2, 4], from: .4, to: .72, color: "red", label: "evidence deleted", at: 1.4 });
  out.say("seizure: unsure", { at: 3, color: "pink" });
  s.label({ text: "MORE FAITHFUL THAN POST-HOC EXPLANATIONS\nON INSERTION–DELETION TESTS", pos: [2.6, .35, 0], color: "mint", size: .18, at: 3.6 });

  beat("limit", "Six diagnostic tasks on frozen EEG backbones. The abstract reports no numbers.");
  s.shot([-.1, 2.6, 0], 16.5);
  s.fence({ pos: [-.1, -.3, -.5], w: 14.6, h: 5.6, inside: "6 diagnostic tasks · frozen EEG foundation backbones", outside: ["accuracy cost of the bottleneck", "whether clinicians agree with the evidence"], at: .4 });
  s.try("Add a top-k channel gate before a frozen EEG encoder's classifier head, then compare deletion curves against integrated gradients.", "1 GPU · 1 day");
});

/* Mechanistic Interpretability of EEG Foundation Models via Sparse Autoencoders */
RUSH.scene("150909", (s) => {
  s.at("brain");
  s.signal({ channels: 4, w: 2, head: false, scale: .7, pos: [-5.9, 2.7, 0], label: "EEG" });
  const sae = s.prism({ pos: [-1.6, 2.7, 0], scale: .8, features: 12, input: "model embedding", name: "TopK SAE" });
  const lp = (i) => { const p = sae.lampAt(i); return [p[0] + .28, p[1], 0]; };
  const names = { 10: "abnormality", 7: "age", 4: "sex", 1: "medication" };
  s.shot([-2, 2.7, 0], 11.5, { dur: 0 });

  s.beat("case", "An SAE on an EEG model's embeddings gives features. Some match clinical concepts.", 6);
  sae.fire([10, 7, 4, 1], { color: "violet", at: 1.2 });
  const L = {}; Object.keys(names).forEach((i, n) => { L[i] = s.label({ text: names[i], pos: lp(+i), color: "violet", align: "left", size: .19, at: 1.8 + n * .3 }); });

  s.beat("experiment", "Steer one concept's features, then decode the change back into the EEG frequency spectrum.", 6.5);
  s.shot([.2, 2.7, 0], 14.2);
  sae.fire([10], { color: "gold", at: .8 }); L[10].say("abnormality ↓", { at: .8, color: "gold" });
  const base = (x) => .12 + .75 * Math.exp(-x * 9) + .08 * Math.exp(-(((x - .4) / .06) ** 2));
  const fixed = (x) => .12 + .4 * Math.exp(-x * 9) + .42 * Math.exp(-(((x - .4) / .06) ** 2));
  const pl = s.plot({ pos: [3.3, 1.3, 0], w: 3.3, h: 2.5, x: "FREQUENCY", y: "AMPLITUDE", title: "SCHEMATIC", noTicks: true, manual: true, at: 1.4, series: [{ fn: base, color: "violet", label: "" }, { fn: fixed, color: "mint", label: "" }] });
  pl.line(0, { at: 2.2 }); pl.line(1, { at: 3.6 });
  pl.mark({ x: .4, label: "alpha returns", color: "mint", at: 4.6 });
  s.label({ text: "VIOLET: BEFORE\nMINT: STEERED", pos: [5.15, 3.3, 0], color: "muted", size: .14, align: "left", at: 3.8 });

  s.beat("result", "Some concepts steer cleanly. Age and abnormality are entangled: suppress one and the other is corrupted.", 7);
  s.shot([.2, 2.7, 0], 14.4, { yaw: -4 });
  sae.kill([7], { label: "age suppressed", at: 1 }); L[7].hide({ at: 1 });
  sae.fire([10], { color: "pink", at: 2.2 }); L[10].say("also corrupted", { at: 2.2, color: "pink" });
  s.label({ text: "3 REGIMES: STEERABLE · ENTANGLED · NOT ENCODED", pos: [.2, .4, 0], color: "muted", size: .18, at: 3.6 });

  s.beat("limit", "Three EEG models and four concept types. Some edits collapse the model. The abstract gives no numbers.");
  s.shot([.2, 2.6, 0], 16.4);
  s.fence({ pos: [.2, -.1, -.5], w: 14.2, h: 5.5, inside: "SleepFM · REVE · LaBraM · abnormality, age, sex, medication", outside: ["other clinical concepts", "effects on real diagnoses"], at: .4 });
  s.try("Train a TopK SAE on LaBraM embeddings of TUH EEG, find latents that predict age, clamp them to zero, and re-test an abnormality probe.", "1 GPU · 1 day");
});

/* Learning Interpretable Switching Dynamics in Shared Neural-Behavioral Latent Space */
RUSH.scene("151607", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  s.signal({ channels: 4, w: 3.6, head: false, gap: .42, pos: [-4.4, 3.9, 0], label: "NEURAL ACTIVITY" });
  s.signal({ channels: 2, w: 3.6, head: false, gap: .5, pos: [-4.4, 1.45, 0], label: "BEHAVIOUR", colors: ["glass", "glass"] });
  const P1 = [1.9, 3.3], P2 = [4.4, 2.1], traj = [], RC = ["blue", "mint", "violet"];
  for (let i = 0; i < 90; i++) {
    const u = (i % 30) / 29, r = Math.floor(i / 30);
    if (r === 0) { const a = u * 9, q = .75 - .45 * u; traj.push([P1[0] + Math.cos(a) * q, P1[1] + Math.sin(a) * q * .8, 0]); }
    else if (r === 1) { const a = traj[29], b = [P2[0] - .6, P2[1] + .1, 0]; traj.push(bez(a, [3.4, 5.1, 0], b, u)); }
    else { const a = Math.PI - u * 8, q = .6 - .4 * u; traj.push([P2[0] + Math.cos(a) * q, P2[1] + Math.sin(a) * q * .8, 0]); }
  }
  s.custom((g, t, A) => {
    const kb = ramp(t, B[1] + .4, .8); if (kb <= 0) return;
    rect(g, [3.1, 2.85, -.05], 4.6, 3.5, "rgba(13,11,22,.5)", rgba("glass", .4), A * kb, .015);
    g.text([3.1, 4.85, 0], "SHARED LATENT SPACE", .18, { font: "mono", color: "muted", weight: 700, alpha: A * kb });
    rect(g, [3.1, .55, -.05], 4.6, .5, "rgba(13,11,22,.5)", rgba("glass", .25), A * kb, .01);
    g.text([3.1, .55, 0], "private latents: activity not tied to behaviour", .15, { font: "mono", color: "muted", weight: 700, alpha: A * kb });
    g.arrow([-2.4, 3.9, 0], [.6, 3.3, 0], "glass", .03, A * kb, kb); g.arrow([-2.4, 1.45, 0], [.6, 2.4, 0], "glass", .03, A * kb, kb);
    const k = ramp(t, B[1] + 1.4, 3.4), n = Math.floor(k * 89), col = ramp(t, B[1] + 4.8, .8);
    for (let i = 0; i < n; i++) g.line(traj[i], traj[i + 1], col > .5 ? RC[Math.floor(i / 30)] : "glass", .035, .9 * A);
    const h = k < 1 ? n : Math.floor((g.time * 14) % 89);
    g.ball(traj[h], .1, col > .5 ? RC[Math.floor(h / 30)] : "text", A);
    if (col > .5) [["state 1", [1.9, 2.35, 0]], ["state 2", [3.55, 4.4, 0]], ["state 3", [4.4, 1.35, 0]]].forEach(([txt, p], i) => g.text(p, txt, .18, { font: "mono", color: RC[i], weight: 700, alpha: A * col, bg: true }));
    /* behavioural epochs over the recordings */
    const ke = ramp(t, B[2] + .8, 1.2); if (ke <= 0) return;
    for (let i = 0; i < 3; i++) {
      const x0 = -6.2 + i * 1.2, kk = ramp(t, B[2] + .8 + i * .5, .6);
      rect(g, [x0 + .6, 3, -.03], 1.16, 3.5, rgba(RC[i], .1), rgba(RC[i], .7), A * kk, .015, true);
      g.text([x0 + .6, 5.05, 0], "epoch " + (i + 1), .17, { font: "mono", color: RC[i], weight: 700, alpha: A * kk, bg: true });
    }
  });
  s.shot([-4.4, 2.7, 0], 9.5, { dur: 0 });

  beat("case", "Neural activity and behaviour are recorded together. Which part of the brain signal goes with behaviour?");

  beat("experiment", "SSLD learns one latent space shared by both. Its dynamics switch between a few discrete states.", 7);
  s.shot([-.6, 2.8, 0], 14.2);

  beat("result", "The inferred states match the behavioural epochs of the experiment, in all four datasets.", 6.5);
  s.shot([-.6, 2.8, 0], 14.4, { yaw: -4 });
  s.label({ text: "STATES MATCH EPOCHS", pos: [-4.4, .1, 0], color: "mint", size: .22, at: 2.6 });

  beat("limit", "Monkey reaching and mouse imaging data plus a simulation. The abstract gives no numbers.");
  s.shot([-.6, 2.6, 0], 16.4);
  s.fence({ pos: [-.6, -.4, -.5], w: 14, h: 5.95, inside: "4 datasets · monkey motor cortex · mouse calcium imaging", outside: ["how many states to use", "human recordings"], at: .4 });
  s.try("Fit a switching linear dynamical system to an open monkey-reaching dataset and compare its state switches with go-cue and movement times.", "laptop · 1 day");
});

/* Learning Sparse Semantic-Cortical Atoms for Multisubject Naturalistic fMRI Encoding */
RUSH.scene("151712", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  const active = [7, 18, 23, 36, 44], ap = (i) => [-.9 + (i % 10) * .32, 3.6 - Math.floor(i / 10) * .42, 0];
  s.prompt({ text: "…she opened the door and saw the sea…", pos: [-4.7, 4.9, 0], w: 4.2, title: "TOY EXAMPLE · STORY HEARD", at: .2 });
  s.custom((g, t, A) => {
    /* dense language-model features */
    for (let i = 0; i < 48; i++) rect(g, [-6.5 + (i % 16) * .24, 2.7 - Math.floor(i / 16) * .26, 0], .2, .2, rgba("violet", .2 + .7 * hash(i * 3.1 + Math.floor(g.time * .7))), null, A);
    g.text([-4.7, 1.75, 0], "LANGUAGE-MODEL FEATURES · DENSE", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.arrow([-4.7, 3.65, 0], [-4.7, 3.05, 0], "glass", .03, A);
    const ka = ramp(t, B[1] + .5, .8), kr = ramp(t, B[1] + 3, .8);
    brain(g, [4.6, 3.9, 0], .9, A, "SUBJECT 1"); brain(g, [4.6, 1.5, 0], .9, A, "SUBJECT 2");
    if (ka <= 0) { g.arrow([-2.4, 2.5, 0], [3, 2.5, 0], "violet", .04, A * ramp(t, 1.6, .6), ramp(t, 1.6, 1)); g.text([.3, 2.85, 0], "thousands of weights per voxel", .17, { font: "mono", color: "violet", weight: 700, alpha: A * ramp(t, 2.2, .5) }); return; }
    for (let i = 0; i < 50; i++) { const on = active.includes(i) ? ramp(t, B[1] + 1.4 + active.indexOf(i) * .2, .4) : 0; g.ball(ap(i), .07 + .04 * on, on > .3 ? "mint" : "#7d7896", A * ka); if (on > .3) g.dot(ap(i), .22, "mint", .6 * A * on); }
    g.text([.54, 4.15, 0], "50 ATOMS · 5 ACTIVE PER SCAN", .17, { font: "mono", color: "mint", weight: 700, alpha: A * ka });
    g.arrow([-2.5, 2.6, 0], [-1.3, 2.75, 0], "glass", .03, A * ka, ka);
    if (kr > 0) active.forEach((i, n) => {
      const spot = [[-.5, .25], [.3, .4], [.55, -.15], [-.1, -.3], [-.65, -.2]][n];
      for (const cy of [3.9, 1.5]) { const q = [4.6 + spot[0] * .9, cy + spot[1] * .8, .05]; if (cy > 2) g.line(ap(i), q, "mint", .012, .35 * A * kr, false); g.dot(q, .15, "mint", .6 * A * kr); }
    });
    if (kr > 0) g.text([.54, 1.45, 0], "each atom: a meaning + a brain map", .17, { font: "mono", color: "mint", weight: 700, alpha: A * kr });
  });
  s.shot([-.9, 2.7, 0], 14.4, { dur: 0 });

  beat("case", "Language-model features predict a listener's brain scans well. The dense weights are hard to read.");

  beat("experiment", "One sparse autoencoder is trained to rebuild the features and to predict each subject's brain response.", 7);
  s.shot([-.9, 2.7, 0], 14, { yaw: 4 });

  beat("result", "With only 5 of its atoms active per scan, it keeps about 88% of the dense model's prediction performance.", 6);
  s.shot([-.9, 2.7, 0], 14.4, { yaw: -4 });
  s.stat({ text: "88%", sub: "OF DENSE-FEATURE RIDGE\nPREDICTION KEPT", pos: [.54, .75, 0], size: .6, at: .8 });

  beat("limit", "Story-listening fMRI only. Sparsity costs about 12% of prediction; the subject count is not in the abstract.");
  s.shot([-.9, 2.5, 0], 16.5);
  s.fence({ pos: [-.9, -.75, -.5], w: 14.2, h: 6, inside: "naturalistic story listening · fMRI · k = 5 of 50", outside: ["other tasks and modalities", "causal role of an atom"], at: .4 });
  s.try("On an open story-listening fMRI set, fit ridge from GPT-2 features, then from a 50-atom TopK SAE of them, and compare voxel correlations.", "1 GPU · 1 day");
});

/* Neural-DISCO: Source-Conditioned Counterfactual Editing of Neural Population Activity */
RUSH.scene("151844", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  s.signal({ channels: 5, w: 2.4, head: false, pos: [-5.1, 2.7, 0], label: "RECORDED NEURONS" });
  const cf = s.signal({ channels: 5, w: 2.4, head: false, pos: [5.1, 2.7, 0], label: "COUNTERFACTUAL RESPONSE", at: 8.4 });
  const slots = [["stimulus", 3.9], ["behaviour", 2.7], ["residual", 1.5]];
  s.custom((g, t, A) => {
    const k = ramp(t, B[1] + .4, .8); if (k <= 0) { g.text([-1.2, 2.7, 0], "stimulus + behaviour + rest", .18, { font: "mono", color: "muted", weight: 700, align: "left", alpha: A * ramp(t, 1.4, .5) }); g.arrow([-3.6, 2.7, 0], [-1.5, 2.7, 0], "glass", .03, A * ramp(t, 1, .5)); return; }
    const ed = EASE.io(ramp(t, B[2] + .8, 1)), kd = ramp(t, B[1] + 2.6, 1);
    slots.forEach(([name, y], i) => {
      const c = i === 0 && ed > 0 ? "gold" : i === 2 ? "glass" : "violet", v = i === 0 ? lerp(.3, .8, ed) : [0, .6, .45][i];
      g.curve([-3.7, 2.7, 0], [-2.6, y, .3], [-1.45, y, 0], c, .02, .7 * A * k, k);
      g.curve([1.45, y, 0], [2.6, y, .3], [3.7, 2.7, 0], c, .02, .7 * A * kd, kd);
      rect(g, [0, y, 0], 2.6, .36, rgba("glass", .08), rgba(c, .7), A * k, .015);
      rect(g, [-1.3 + 2.6 * v / 2, y, .01], 2.6 * v, .36, rgba(c, .55), null, A * k, .01, true);
      g.ball([-1.3 + 2.6 * v, y, .02], .13, c, A * k);
      g.text([0, y + .42, 0], name + (i === 2 ? " · unlabelled variability" : " latent"), .17, { font: "mono", color: c === "glass" ? "muted" : c, weight: 700, alpha: A * k });
    });
    if (ed > 0) g.text([0, 4.72, 0], "edit this one only", .17, { font: "mono", color: "gold", weight: 700, alpha: A * ed, bg: true });
  });
  s.shot([-2.6, 2.7, 0], 9.6, { dur: 0 });

  beat("case", "A recording mixes stimulus, behaviour and everything else. What if only the stimulus had been different?");

  beat("experiment", "The latent space is split: one part per labelled variable, plus a residual for what the labels do not explain.", 6.5);
  s.shot([0, 2.7, 0], 14.6);

  beat("result", "Edit the stimulus part alone and decode. Some neurons change; the rest of the response is preserved.", 6.5);
  s.shot([0, 2.7, 0], 14.6, { yaw: -4 });
  cf.burst({ ch: [0, 3], from: .15, to: .85, color: "mint", label: "changed", at: 2.2 });
  s.label({ text: "OTHER NEURONS: SAME AS RECORDED", pos: [5.1, .55, 0], color: "violet", size: .16, at: 3.4 });

  beat("limit", "Simulated and real recordings. The abstract gives no numbers and names no datasets.");
  s.shot([0, 2.5, 0], 16.6);
  s.fence({ pos: [0, -.2, -.5], w: 14.8, h: 5.6, inside: "simulated + real neural population recordings", outside: ["accuracy of the counterfactuals", "variables that were never labelled"], at: .4 });
  s.try("On an open mouse visual-cortex set, train a VAE with one latent block per label, swap the stimulus block between trials and check tuned cells.", "1 GPU · 1 day");
});

/* What Does the Brain See? Multiview Neural Representation to Demystify the Brain-Visual Alignment */
RUSH.scene("151889", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  const sig = s.signal({ channels: 5, w: 2.4, scale: .78, pos: [-4.6, 2.7, 0], label: "EEG WHILE VIEWING AN IMAGE" });
  const F = [1.1, 2.7, 0], vy = [4.2, 2.7, 1.2], vx = -1.5;
  s.custom((g, t, A) => {
    /* 200 candidate images, 18 drawn */
    const hit = ramp(t, B[1] + 4.6, .6);
    for (let i = 0; i < 18; i++) {
      const p = [3.25 + (i % 6) * .56, 4.95 - Math.floor(i / 6) * .56, 0], me = i === 9;
      rect(g, p, .48, .48, rgba(me && hit > 0 ? "mint" : "glass", me && hit > 0 ? .5 : .08 + .12 * hash(i)), rgba(me && hit > 0 ? "mint" : "glass", .45), A, .012, me && hit > 0);
    }
    g.text([4.65, 5.45, 0], "200 CANDIDATE IMAGES", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.text([2.45, 4.4, 0], "?", .4, { color: "gold", weight: 700, alpha: A * (1 - hit) * ramp(t, 1.6, .5) });
    if (t < B[1] + 1) g.arrow([-3.3, 2.9, 0], [2, 4.25, 0], "glass", .025, .6 * A * (1 - ramp(t, B[1], .8)), ramp(t, .8, 1.2));
    const k = ramp(t, B[1] + .5, .8); if (k <= 0) return;
    ["OVER TIME", "BY FREQUENCY", "ELECTRODE GRAPH"].forEach((nm, i) => {
      const y = vy[i], kk = ramp(t, B[1] + .5 + i * .6, .6);
      rect(g, [vx, y, 0], 1.9, .95, "rgba(13,11,22,.7)", rgba("violet", .7), A * kk, .015);
      g.text([vx, y + .68, 0], nm, .16, { font: "mono", color: "violet", weight: 700, alpha: A * kk });
      g.curve([-3.45, 2.7, 0], [-3, y, .2], [vx - .98, y, 0], "glass", .018, .6 * A * kk, kk);
      g.curve([vx + .98, y, 0], [.4, y, .2], F, "violet", .018, .7 * A * kk, kk);
      if (i === 0) { const p = []; for (let j = 0; j <= 30; j++) p.push([vx - .8 + j * 1.6 / 30, y + .25 * Math.sin(j * .6 + g.time * 2) * Math.exp(-(((j - 12) / 9) ** 2)), .01]); g.path(p, "violet", .03, A * kk); }
      if (i === 1) for (let j = 0; j < 8; j++) { const h = .1 + .6 * Math.abs(Math.sin(j * 1.3 + 1)) * (.7 + .3 * Math.sin(g.time * 2 + j)); rect(g, [vx - .7 + j * .2, y - .35 + h / 2, .01], .14, h, rgba("violet", .8), null, A * kk); }
      if (i === 2) { const n = [[-.6, .2], [-.2, -.25], [.15, .25], [.55, -.1], [-.05, .05]]; [[0, 1], [0, 4], [1, 4], [2, 4], [2, 3], [1, 3]].forEach(([a, b]) => g.line([vx + n[a][0], y + n[a][1], .01], [vx + n[b][0], y + n[b][1], .01], "violet", .02, .7 * A * kk, false)); n.forEach((q) => g.ball([vx + q[0], y + q[1], .02], .06, "violet", A * kk)); }
    });
    const kf = ramp(t, B[1] + 2.8, .8);
    g.ball(F, .2, "mint", A * kf); g.text([F[0], F[1] - .5, 0], "fused embedding", .17, { font: "mono", color: "mint", weight: 700, alpha: A * kf });
    g.arrow([F[0] + .25, F[1] + .15, 0], [4.25, 4.2, 0], "mint", .03, A * kf, ramp(t, B[1] + 3.6, 1));
  });
  s.shot([-.4, 2.9, 0], 14.4, { dur: 0 });

  beat("case", "A person looks at one image. Can a model pick that image out of 200 from the EEG alone?");

  beat("experiment", "The encoder reads the EEG three ways, fuses them, and matches the result to pretrained image embeddings.", 7);
  s.shot([-.4, 2.9, 0], 14, { yaw: 4 });

  beat("result", "Top-1 accuracy among the candidates: about 55% for a known subject, about 15% for a new one.", 6.5);
  s.shot([-.4, 2.8, 0], 14.6, { yaw: -4 });
  s.bars({ pos: [4.65, .75, 0], gap: 1.5, w: .55, h: 1.75, max: 60, unit: "%", decimals: 1, title: "TOP-1 · 200-WAY · CHANCE 0.5%", at: .6, items: [
    { label: "SAME SUBJECT", v: 54.8, color: "mint" }, { label: "NEW SESSION", v: 40.8, color: "blue" }, { label: "NEW SUBJECT", v: 15.3, color: "violet" }] });

  beat("limit", "One benchmark, THINGS-EEG. On a person the model has not seen, accuracy falls to about 15%.");
  s.shot([-.4, 2.7, 0], 16.5);
  s.fence({ pos: [-.4, -.15, -.5], w: 14.4, h: 6.1, inside: "THINGS-EEG · zero-shot · 200 image classes", outside: ["other EEG–image datasets", "which view carries the gain"], at: .4 });
  s.try("On THINGS-EEG, train a contrastive EEG-to-CLIP encoder with only a temporal view, then add a frequency view and compare top-1.", "1 GPU · 1 day");
});

/* Neuro-KE: Knowledge-Guided Interfaces for Semantically Grounded EEG Foundation Models */
RUSH.scene("153319", (s) => {
  s.at("training");
  const { B, beat } = beats(s);
  const sig = s.signal({ channels: 5, w: 2.4, scale: .75, pos: [-4.7, 2.7, 0], label: "RAW EEG · NO TOKEN MEANINGS" });
  const rows = [[4.3, "number to predict", "alpha power = high value", "MASKED PRETRAINING", "+2.60", "BAcc POINTS · 12 DATASETS"], [2.7, "text anchor", "\"strong alpha rhythm\"", "EEG–TEXT ALIGNMENT", "+2.23", "BAcc POINTS · 6 DATASETS"], [1.1, "instruction answer", "Q: alpha elevated?  A: yes", "EEG LANGUAGE MODEL", "0.607", "ROUGE-L F1"]];
  s.custom((g, t, A) => {
    const kd = ramp(t, B[1] + .4, .8); if (kd <= 0) return;
    rect(g, [-1.6, 2.7, 0], 2.3, 1.1, "rgba(13,11,22,.8)", rgba("gold", .8), A * kd, .018);
    g.text([-1.6, 2.9, .01], "EEG descriptor", .17, { font: "mono", color: "gold", weight: 700, alpha: A * kd });
    g.text([-1.6, 2.52, .01], "alpha band power", .19, { font: "mono", color: "text", weight: 700, alpha: A * kd });
    g.text([-1.6, 1.9, 0], "COMPUTED BY FORMULA · NO HUMAN LABELS", .14, { font: "mono", color: "muted", weight: 700, alpha: A * kd });
    g.arrow([-3.5, 2.7, 0], [-2.85, 2.7, 0], "gold", .03, A * kd, kd);
    rows.forEach(([y, kind, body, iface, num, unit], i) => {
      const k = ramp(t, B[1] + 1.6 + i * .7, .6); if (k <= 0) return;
      g.curve([-.4, 2.7, 0], [.1, y, .2], [.55, y, 0], "gold", .02, .7 * A, k);
      rect(g, [2.4, y, 0], 3.6, 1.05, "rgba(13,11,22,.8)", rgba("glass", .5), A * k, .014);
      g.text([.75, y + .3, .01], (i + 1) + " · " + kind, .15, { font: "mono", color: "gold", weight: 700, align: "left", alpha: A * k });
      g.text([.75, y - .05, .01], body, .18, { font: "mono", color: "text", weight: 700, align: "left", alpha: A * k });
      g.text([.75, y - .36, .01], "→ " + iface, .14, { font: "mono", color: "muted", weight: 700, align: "left", alpha: A * k });
      const kr = ramp(t, B[2] + .8 + i * .7, .6);
      g.text([5.45, y + .12, 0], num, .44, { color: "mint", weight: 700, alpha: A * kr, glow: true });
      g.text([5.45, y - .3, 0], unit, .14, { font: "mono", color: "muted", weight: 700, alpha: A * kr });
    });
    g.text([2.4, 5.15, 0], "TOY EXAMPLE · ONE DESCRIPTOR, THREE FORMS OF SUPERVISION", .15, { font: "mono", color: "muted", weight: 700, alpha: A * ramp(t, B[1] + 1.6, .6) });
  });
  s.shot([-3.6, 2.7, 0], 9, { dur: 0 });

  beat("case", "EEG foundation models learn to rebuild waveforms. Nothing ties their features to what clinicians measure.");
  sig.burst({ ch: [1, 3], from: .3, to: .7, color: "gold", label: "meaning?", at: 1.4, hold: 3.4 });

  beat("experiment", "Neuro-KE computes standard EEG descriptors and turns each into three kinds of training target.", 7);
  s.shot([-.6, 2.7, 0], 14.4);
  sig.burst({ ch: [1, 3], from: .3, to: .7, color: "gold", label: "measured", at: .4 });

  beat("result", "Balanced accuracy rises by about 2.6 points in pretraining and about 2.2 in EEG–text alignment.", 6.5);
  s.shot([-.4, 2.7, 0], 14.6, { yaw: -4 });

  beat("limit", "These are average gains; the abstract notes task-dependent exceptions. No baseline is given for 0.607.");
  s.shot([-.4, 2.6, 0], 16.5);
  s.fence({ pos: [-.4, -.1, -.5], w: 15.2, h: 5.7, inside: "3 backbones · 12 datasets · 3 interfaces", outside: ["tasks where it hurts", "descriptors beyond the classic set"], at: .4 });
  s.try("Add an auxiliary head that predicts band powers to a small masked EEG autoencoder and compare linear-probe accuracy on sleep staging.", "1 GPU · 1 day");
});

/* Prototypes of the Mind: A Unified Framework for Probing the Visual Brain */
RUSH.scene("153745", (s) => {
  s.at("brain");
  const { B, beat } = beats(s);
  const face = (u, v) => Math.exp(-(((u - .32) ** 2 + (v - .3) ** 2) / .03)), strip = (u, v) => Math.exp(-(((v - .78) ** 2) / .008)) * (u > .2 && u < .85 ? 1 : 0);
  const img = s.heat({ pos: [-5, 2.8, 0], cell: .31, picture: (r, q, R, C) => Math.max(face(q / (C - 1), r / (R - 1)), .7 * strip(q / (C - 1), r / (R - 1))), label: "IMAGE SHOWN", caption: "TOY EXAMPLE" });
  const py = [4.2, 2.8, 1.4], pm = [face, strip, () => 0], pw = [.9, .15, 0], V = [4.75, 3.1, .05];
  s.custom((g, t, A) => {
    brain(g, [4.4, 2.8, 0], 1.75, A, "fMRI · VISUAL CORTEX VOXELS");
    g.ball(V, .1, t > B[1] + 3 ? "mint" : "gold", A); g.text([V[0] + .2, V[1] + .32, .05], "one voxel", .17, { font: "mono", color: t > B[1] + 3 ? "mint" : "gold", weight: 700, alpha: A, bg: true });
    const k = ramp(t, B[1] + .5, .8);
    if (k <= 0) { rect(g, [-.6, 2.8, 0], 2.6, 1.7, rgba("glass", .08), rgba("glass", .6), A, .015); g.text([-.6, 2.95, .01], "deep vision features", .18, { font: "mono", color: "muted", weight: 700, alpha: A }); g.text([-.6, 2.6, .01], "BLACK BOX", .16, { font: "mono", color: "pink", weight: 700, alpha: A }); g.arrow([-3.4, 2.8, 0], [-2, 2.8, 0], "glass", .03, A); g.arrow([.8, 2.8, 0], [2.4, 2.9, 0], "glass", .03, A); return; }
    py.forEach((y, i) => {
      const kk = ramp(t, B[1] + .5 + i * .5, .6), w = pw[i] * ramp(t, B[1] + 3, 1);
      field(g, [-.9, y, 0], 1.05, 7, pm[i], "mint", A * kk, .1);
      g.text([-.25, y + .15, 0], "prototype " + (i + 1), .17, { font: "mono", color: i < 2 ? "mint" : "muted", weight: 700, align: "left", alpha: A * kk });
      g.text([-.25, y - .15, 0], i < 2 ? "fires here" : "silent", .14, { font: "mono", color: "muted", weight: 700, align: "left", alpha: A * kk });
      g.curve([-3.45, 2.8, 0], [-2.4, y, .2], [-1.5, y, 0], "glass", .018, .6 * A * kk, kk);
      g.curve([1.25, y, 0], [3, y, .3], V, w > .3 ? "mint" : "glass", .012 + .05 * w, (.35 + .6 * w) * A * kk, kk);
    });
    g.text([2.4, 4.55, 0], "linear weights", .17, { font: "mono", color: "mint", weight: 700, alpha: A * ramp(t, B[1] + 3, .6) });
  });
  s.shot([-.4, 2.8, 0], 14.4, { dur: 0 });

  beat("case", "Deep vision features predict fMRI responses to images. The features themselves are a black box.");

  beat("experiment", "They are replaced by sparse visual prototypes. Each shows where it fires; one linear map goes to each voxel.", 7);
  s.shot([-.4, 2.8, 0], 14, { yaw: 4 });

  beat("result", "Each voxel now has a readable tuning: its weights over prototypes, and the image region that drives it.", 6.5);
  s.shot([-.4, 2.8, 0], 14.4, { yaw: -4 });
  img.map((r, q, R, C) => .7 * face(q / (C - 1), r / (R - 1)), { color: "mint", label: "DRIVES THIS VOXEL", at: 1.2 });
  s.label({ text: "SYNTHESIZED IMAGES THEN TEST THE TUNING", pos: [-.4, .3, 0], color: "muted", size: .17, at: 3.4 });

  beat("limit", "The abstract reports no prediction accuracy, and names no dataset or number of subjects.");
  s.shot([-.4, 2.7, 0], 16.4);
  s.fence({ pos: [-.4, -.1, -.5], w: 14.2, h: 5.7, inside: "fMRI · vision foundation model features", outside: ["accuracy lost to sparsity", "how many prototypes are needed"], at: .4 });
  s.try("On the Natural Scenes Dataset, fit ridge from 64 NMF components of DINOv2 patch features to V4 voxels and inspect top weights.", "1 GPU · 1 day");
});

})();
