"use strict";
/* Group 7: concept bottlenecks, concept explanations, explanation evaluation, graph interpretability. */
(function () {
const { clamp, lerp, EASE, hash, gauss, rgba, mix3, add } = RUSH.util;
const NEVER = 1e9;
/* 0 -> 1 starting at absolute scene time t0 */
const up = (t, t0, d = .8) => EASE.io(clamp((t - t0) / d));
const circle = (g, c, r, color, w, a, k = 1, n = 56) => {
  for (let i = 0; i < n * k; i++) { const p = i / n * 6.283, q = (i + 1) / n * 6.283; g.line([c[0] + Math.cos(p) * r, c[1] + Math.sin(p) * r, c[2]], [c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r, c[2]], color, w, a, false); }
};
const rect = (g, x0, y0, x1, y1, z, fill, stroke, a, lw = .014) => g.poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], fill, stroke, a, lw);
const card = (g, c, w, h, color, a, fillA = .8) => rect(g, c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2, c[2] || 0, "rgba(13,11,22," + fillA + ")", rgba(color, .6), a);
const cross = (g, p, r, a, w = .05) => { g.line([p[0] - r, p[1] - r, p[2]], [p[0] + r, p[1] + r, p[2]], "red", w, a); g.line([p[0] - r, p[1] + r, p[2]], [p[0] + r, p[1] - r, p[2]], "red", w, a); };

/* MOSAIC: Concept Bottlenecks via Text-Anchored Optimal Transport */
RUSH.scene("151875", (s) => {
  s.at("embed");
  const B = [0, NEVER, NEVER, NEVER];
  const img = (i) => [-4.6, .75 + i * .7, 0], con = (j) => [0, 1.0 + j * 1.0, 0], txt = (k) => [4.2, 1.5 + k * 1.0, 0];
  const plan = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 1], [2, 2], [3, 1], [3, 2], [4, 2], [4, 3], [5, 3], [5, 2]];
  const tether = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]];
  s.custom((g, t, A) => {
    for (let i = 0; i < 6; i++) { const p = img(i); rect(g, p[0] - .24, p[1] - .24, p[0] + .24, p[1] + .24, 0, rgba("violet", .25), rgba("violet", .8), A); g.dot(p, .1, "violet", A * .8); }
    const kc = 1 - up(t, B[1], .8);
    for (let j = 0; j < 4; j++) {
      const a = kc * up(t, .7 + j * .25, .5) * A, c = con(j);
      if (a > .01) { g.ball(c, .14, "pink", a); g.line(img(j + 1), mix3(img(j + 1), c, .82), "pink", .014, a * .5, false, [.12, .12]); cross(g, mix3(img(j + 1), c, .5), .1, a * up(t, 2.2 + j * .2, .4), .03); }
    }
    plan.forEach(([i, j], n) => { const k = up(t, B[1] + 1 + n * .14, .6); if (k > 0) g.line(img(i), mix3(img(i), con(j), k), "mint", .02, A * .55); });
    for (let j = 0; j < 4; j++) { const k = up(t, B[1] + .5 + j * .12, .5); if (k > 0) g.ball(con(j), .15 * k, "mint", A); }
    for (let k2 = 0; k2 < 3; k2++) { const k = up(t, B[1] + 3 + k2 * .15, .5); if (k > 0) g.ball(txt(k2), .13 * k, "gold", A); }
    tether.forEach(([j, k2], n) => { const k = up(t, B[1] + 3.4 + n * .12, .6); if (k > 0) g.line(txt(k2), mix3(txt(k2), con(j), k), "gold", .016, A * .7, false, [.1, .1]); });
  });
  s.label({ text: "IMAGE EMBEDDINGS", pos: [-4.6, .1, 0], color: "muted", size: .19 });
  const cl = s.label({ text: "LLM-WRITTEN CONCEPTS", pos: [0, 4.75, 0], color: "pink", size: .21, at: .8 });
  s.shot([-2.2, 2.5, 0], 10.5, { dur: 0 });

  s.beat("case", "Concept bottlenecks often take their concepts from an LLM list. The list misses what the images show.");
  s.beat("experiment", "MOSAIC learns concepts from the images. Optimal transport gives each image a few, tied to class text."); B[1] = s.now;
  s.shot([-.2, 2.5, 0], 12.5);
  cl.say("LEARNED CONCEPTS", { color: "mint", at: .5 });
  s.label({ text: "soft assignment", pos: [-2.3, 4.55, 0], color: "mint", size: .19, at: 1.6, bg: true });
  s.label({ text: "CLASS-TEXT ANCHORS", pos: [4.2, 4.75, 0], color: "gold", size: .21, at: 3 });

  s.beat("result", "It beats zero-shot CLIP by 5 to 24 points and still works at 2.5% of CLIP's size."); B[2] = s.now;
  s.shot([2.4, 2.5, 0], 16.5);
  ["striped wing", "red beak", "webbed feet", "open water"].forEach((n, j) => s.label({ text: n, pos: [.3, 1.0 + j * 1.0 + .34, .1], color: "mint", size: .18, align: "left", bg: true, at: .4 + j * .2 }));
  s.label({ text: "NAMED BY A VLM · TOY EXAMPLE", pos: [0, .2, 0], color: "muted", size: .17, at: .6 });
  s.stat({ text: "+5.2 to +24.4", sub: "TOP-1 OVER ZERO-SHOT CLIP\n5 DATASETS", pos: [8, 3.9, 0], size: .62, at: 1.4 });
  s.stat({ text: "2.5%", sub: "OF DENSE CLIP SIZE\nSMALLEST BOTTLENECK", pos: [8, 1.75, 0], size: .62, at: 2.6 });

  s.beat("limit", "It matches a supervised CLIP linear probe on most settings, not all. Five datasets were tested."); B[3] = s.now;
  s.shot([2.4, 2.4, 0], 18.5);
  s.fence({ pos: [2.4, -.25, -.4], w: 16.2, h: 5.5, inside: "5 datasets · CLIP backbones", outside: ["settings below the linear probe", "concept names checked by humans"], at: .4 });
  s.try("Cluster CLIP image embeddings with Sinkhorn into 64 concepts tied to class-text vectors. Compare a linear head with zero-shot.", "1 GPU · an afternoon");
});

/* Temporal Island Sparse Autoencoders for Interpreting Clinical Time-Series Models */
RUSH.scene("151967", (s) => {
  s.at("residual");
  const B = [0, NEVER, NEVER, NEVER], R = 6, C = 16, cell = .36, cx = -.6, cy = 2.7;
  const isl = (r, c, rows, c0, sg) => rows.includes(r) ? Math.exp(-((c - c0) ** 2) / (2 * sg * sg)) : 0;
  const h = s.heat({ rows: R, cols: C, cell, pos: [cx, cy, 0], label: "ONE PATIENT RECORD · TOY EXAMPLE", caption: "TIME  →" });
  ["heart rate", "lactate", "blood pres.", "SpO2", "creatinine", "temp."].forEach((n, i) => s.label({ text: n, pos: [cx - C * cell / 2 - .2, cy + (2.5 - i) * cell, 0], align: "right", color: "muted", size: .17 }));
  const xc = (c) => cx + (c - (C - 1) / 2) * cell, top = cy + R * cell / 2;
  s.custom((g, t, A) => {
    const bump = (c0, sg, t0, name) => {
      const k = up(t, t0, 1); if (k <= 0) return; const pts = [];
      for (let i = 0; i <= 40 * k; i++) { const c = c0 - 4.5 + i / 40 * 9; pts.push([xc(c), top + .75 + Math.exp(-((c - c0) ** 2) / (2 * sg * sg)) * .9, 0]); }
      g.path(pts, "mint", .04, A); g.text([xc(c0), top + 1.95, 0], name, .19, { color: "mint", font: "mono", weight: 700, alpha: A * k, bg: true });
    };
    bump(4, 1.3, B[1] + 1.2, "WHEN: a time island"); bump(11.5, 1.6, B[2] + .5, "concept 2");
    const kv = up(t, B[1] + 2.6, .8);
    if (kv > 0) for (let r = 0; r < R; r++) { const on = [1, 3].includes(r) || (t > B[2] + .8 && [0, 4, 5].includes(r)); const y = cy + (2.5 - r) * cell, x = cx + C * cell / 2 + .35; rect(g, x, y - .12, x + .24, y + .12, 0, on ? rgba("mint", .8) : rgba("glass", .08), rgba("glass", .4), A * kv); }
  });
  s.shot([-.9, 2.7, 0], 10.5, { dur: 0 });

  s.beat("case", "Attribution on a health-record model gives one score per cell. No pattern in time, none across variables.");
  h.map((r, c) => .12 + .42 * hash(r * 31 + c * 7 + 3) ** 2, { color: "pink", label: "PER-CELL ATTRIBUTION", at: .6 });

  s.beat("experiment", "Each dictionary concept is a window in time plus a sparse set of variables, learned from a frozen model."); B[1] = s.now;
  s.shot([-.4, 3.1, 0], 11.5);
  h.map((r, c) => .6 * isl(r, c, [1, 3], 4, 1.3), { color: "mint", label: "ONE CONCEPT OF THE DICTIONARY", at: .5 });
  s.label({ text: "WHICH\nvariables", pos: [cx + C * cell / 2 + 1.25, cy + .3, 0], color: "mint", size: .19, at: 2.8 });

  s.beat("result", "A separate selector then picks which concepts drive this patient's prediction."); B[2] = s.now;
  s.shot([.8, 3.1, 0], 13.5);
  h.map((r, c) => .6 * Math.max(isl(r, c, [1, 3], 4, 1.3), isl(r, c, [0, 4, 5], 11.5, 1.6) * .85), { color: "mint", label: "CONCEPTS SHARED ACROSS PATIENTS", at: .5 });
  s.arrow({ from: [cx + C * cell / 2 + 2.1, cy, 0], to: [6, cy, 0], color: "gold", label: "selector", labelAt: .5, labelOff: [0, .3, 0], at: 2.2 });
  s.label({ text: "PREDICTION", pos: [6.9, cy, 0], color: "mint", size: .24, bg: true, at: 2.9 });
  s.label({ text: "5 BACKBONES · MIMIC-III + MIMIC-IV", pos: [5.6, cy - 1.2, 0], color: "muted", size: .18, at: 3.3 });

  s.beat("limit", "The abstract reports strong faithfulness scores but no numbers, and no review of concepts by clinicians."); B[3] = s.now;
  s.shot([.8, 2.9, 0], 15.5);
  s.fence({ pos: [.8, .5, -.4], w: 14, h: 5.75, inside: "5 backbones · MIMIC-III/IV · 3 tasks each", outside: ["faithfulness numbers", "clinician review of the concepts"], at: .4 });
  s.try("Train a small SAE on a frozen time-series model with a Gaussian-in-time mask on each latent. Check if the latents localise.", "1 GPU · 1 day");
});

/* Federated Concept-Based Models: Interpretable models with distributed supervision */
RUSH.scene("153466", (s) => {
  s.at("training");
  const B = [0, NEVER, NEVER, NEVER], gp = [1.7, 2.6, 0], gs = 1;
  const H = [{ n: "HOSPITAL A", y: 4.3, c: [0, 1] }, { n: "HOSPITAL B", y: 2.6, c: [2] }, { n: "HOSPITAL C", y: .9, c: [3] }];
  const dial = (i) => [gp[0], gp[1] + (.93 - i * .62) * gs, .1];
  const gt = s.gate({ pos: gp, scale: gs, concepts: ["concept 1", "concept 2", "concept 3", "concept 4"], values: [0, 0, 0, 0], input: "input", name: "SHARED CONCEPT MODEL", outputLabel: "LABEL" });
  s.custom((g, t, A) => {
    H.forEach((h, i) => {
      const hot = i === 0 && t > B[2] + .4 ? up(t, B[2] + .4, .6) : 0;
      card(g, [-5.3, h.y, 0], 2.5, 1.15, hot ? "mint" : "glass", A);
      g.text([-5.3, h.y + .24, .02], h.n, .2, { font: "mono", weight: 700, alpha: A, color: hot ? "mint" : "text" });
      for (let c = 0; c < 4; c++) { const on = h.c.includes(c); g.ball([-5.9 + c * .4, h.y - .22, .02], on ? .1 : .06, on ? "gold" : "dim", A * (on ? 1 : .7)); }
    });
    const k = up(t, B[2] + .6, 1);
    if (k > 0) g.curve([-4.05, 4.3, 0], [-3.4, 3.9, .3], [gp[0] - 4.35 * gs, gp[1] + .3, 0], "mint", .04, A, k);
  });
  s.label({ text: "GOLD = CONCEPTS THIS SITE HAS LABELS FOR", pos: [-5.3, 5.25, 0], color: "gold", size: .17, at: .6 });
  s.shot([0, 2.7, 0], 14.2, { dur: 0 });

  s.beat("case", "Concept labels are costly. Each hospital has labels for only some of the concepts.");
  s.beat("experiment", "Sites send concept-level updates, never raw data. The shared model grows a slot when a new concept arrives."); B[1] = s.now;
  H.forEach((h, i) => h.c.forEach((c) => { const at = .5 + c * .9; s.orb({ from: [-4, h.y, .2], to: dial(c), color: "gold", arc: .7, at, dur: 1.2 }).hide({ at: at + 1.3 }); gt.setc(c, .8, { at: at + 1.1 }); }));

  s.beat("result", "Hospital A now gets predictions for concepts it never labelled. Accuracy stays close to full supervision."); B[2] = s.now;
  gt.out("✓", { color: "mint", at: 2 });
  s.arrow({ from: [4.4, .55, .1], to: [2.8, 1.55, .1], color: "mint", label: "never labelled at A", labelAt: -.25, at: 2.2 });

  s.beat("limit", "The abstract gives no numbers. It beats fixed federated baselines on average, not in every setting."); B[3] = s.now;
  s.shot([0, 2.5, 0], 16.5);
  s.fence({ pos: [0, -.1, -.4], w: 14.4, h: 6, inside: "evolving concept sets across sites", outside: ["accuracy numbers", "settings where a fixed baseline wins"], at: .4 });
  s.try("Split CUB into 3 clients with disjoint concept labels. Train a concept bottleneck with FedAvg and mask the missing concept losses.", "1 GPU · 1 day");
});

/* Hierarchical Cross-Class Part Alignment for Prototypical Part Networks via Hyperbolic Entailment */
RUSH.scene("153644", (s) => {
  s.at("embed");
  const B = [0, NEVER, NEVER, NEVER], O = [-2.4, 2.6, 0], R = 2.35;
  const pol = (a, r) => [O[0] + Math.cos(a * Math.PI / 180) * r, O[1] + Math.sin(a * Math.PI / 180) * r, 0];
  const shared = [{ n: "wing", a: 50 }, { n: "head", a: 205 }];
  const pr = [{ a0: 20, r0: 1.9, a1: 34, r1: 1.75, p: 0, n: "yellow wing" }, { a0: 150, r0: 1.5, a1: 62, r1: 1.9, p: 0, n: "striped wing" }, { a0: 280, r0: 1.8, a1: 48, r1: 1.4, p: 0 },
    { a0: 100, r0: 1.9, a1: 190, r1: 1.8, p: 1 }, { a0: 330, r0: 1.3, a1: 218, r1: 1.85, p: 1 }, { a0: 240, r0: 2.0, a1: 205, r1: 1.4, p: 1 }];
  s.custom((g, t, A) => {
    circle(g, O, R, "glass", .025, A * .7);
    const kc = up(t, B[1] + .4, 1);
    shared.forEach((sh) => {
      if (kc <= 0) return; const p = pol(sh.a, .55);
      g.poly([p, pol(sh.a - 24, R * kc), pol(sh.a - 8, R * kc), pol(sh.a + 8, R * kc), pol(sh.a + 24, R * kc)], rgba("gold", .1), rgba("gold", .7), A * kc, .016, true);
      g.ball(p, .15, "gold", A * kc); g.text(add(p, [0, -.36, .1]), sh.n, .21, { color: "gold", font: "mono", weight: 700, alpha: A * kc, bg: true });
    });
    pr.forEach((q, i) => {
      const k = up(t, B[1] + 2 + i * .25, 1.4), a = lerp(q.a0, q.a0 + ((q.a1 - q.a0 + 540) % 360 - 180), k), p = pol(a, lerp(q.r0, q.r1, k));
      g.ball(p, .11, k > .9 ? "mint" : "violet", A);
      if (q.n) g.text(add(p, [0, .32, .1]), q.n, .18, { color: k > .9 ? "mint" : "violet", font: "mono", weight: 700, alpha: A, bg: true });
    });
  });
  s.label({ text: "PROTOTYPE SPACE", pos: [O[0], -.05, 0], color: "muted", size: .18 });
  const st = s.stat({ text: "11%", sub: "PART-HIERARCHY OVERLAP (IoU)\nEXISTING PROTOPNETS", pos: [3.3, 3.2, 0], size: .8, color: "pink", at: 1.6 });
  s.shot([.3, 2.6, 0], 12.5, { dur: 0 });

  s.beat("case", "Yellow wing and striped wing are both wings. Prototype networks store them as unrelated points.");
  s.beat("experiment", "Add shared part prototypes in hyperbolic space. A loss pulls each class prototype into its part's cone."); B[1] = s.now;
  s.shot([-1.6, 2.6, 0], 9.5, { yaw: 5 });
  st.fadeTo(0, { dur: .5 });
  s.label({ text: "entailment cone", pos: [-.75, 4.95, 0], color: "gold", size: .18, at: 1.4 });

  s.beat("result", "Hierarchy overlap rises from 11% to 75%. Accuracy improves by up to 10 points."); B[2] = s.now;
  s.shot([.3, 2.6, 0], 12.5);
  st.fadeTo(1, { at: .3 }); st.change("75%", { sub: "PART-HIERARCHY OVERLAP (IoU)\nUP FROM 11%", color: "mint", at: .9 });
  s.label({ text: "ACCURACY: UP TO +10 POINTS", pos: [3.3, 1.35, 0], color: "mint", size: .21, bg: true, at: 2.2 });

  s.beat("limit", "Tested on birds and cars only. The interpretability metrics are reported for the bird dataset."); B[3] = s.now;
  s.shot([.5, 2.5, 0], 15);
  s.fence({ pos: [.5, -.35, -.4], w: 12.4, h: 5.8, inside: "CUB-200-2011 + Stanford Cars · 4 ProtoPNets · 4 backbones", outside: ["interpretability metrics on cars", "data without clear parts"], at: .4 });
  s.try("Embed ProtoPNet prototypes in a Poincaré ball and add an entailment-cone loss to one shared prototype per part. Measure part IoU.", "1 GPU · 2 days");
});

/* Interpretable but Fragile? Robustness of Concept Bottlenecks under Geometric-Semantic Perturbations */
RUSH.scene("154045", (s) => {
  s.at("input");
  const B = [0, NEVER, NEVER, NEVER], gy = 2.5;
  const gt = s.gate({ pos: [0, gy, 0], concepts: ["red wing", "long beak", "striped", "webbed feet"], values: [.9, .2, .8, .1], input: "image", output: "class A", outColor: "mint", name: "CONCEPT BOTTLENECK · TOY EXAMPLE" });
  const q = s.label({ text: "MORE ROBUST?   LESS ROBUST?", pos: [0, 4.75, 0], color: "gold", size: .26, at: 2.2 });
  s.custom((g, t, A) => {
    const k1 = up(t, B[1] + .5, .6);
    if (k1 > 0) for (let i = 0; i < 5; i++) { const a = g.time * 5 + i * 1.26; g.dot([-3.5 + Math.cos(a) * .95, gy + Math.sin(a * 1.3) * .7, .2], .07, "gold", A * k1 * .9); }
    const k2 = up(t, B[2] + .4, 2.2);
    if (t > B[2]) { const x = lerp(-3.05, .02, k2), a = A * up(t, B[2] + .2, .5); rect(g, x - .8, gy - 1.02, x + .8, gy + 1.02, .2, rgba("pink", .07), rgba("pink", .95), a, .04); }
  });
  s.shot([0, 2.6, 0], 12, { dur: 0 });

  s.beat("case", "A concept bottleneck model is readable. Papers disagree on whether it is also more robust.");
  s.beat("experiment", "A generator perturbs two things separately: the latent geometry, and single concepts."); B[1] = s.now;
  s.shot([0, 2.5, 0], 12.5);
  q.hide();
  s.label({ text: "① GEOMETRIC\nlatent shift", pos: [-3.5, 4.05, 0], color: "gold", size: .2, at: .6 });
  [0, 2].forEach((i) => { gt.setc(i, .6, { at: 1.1, dur: .5 }); gt.setc(i, .85, { at: 1.8, dur: .5 }); });
  gt.intervene(0, .14, { label: "② SEMANTIC flip", at: 3 });
  gt.out("class B", { color: "pink", at: 3.8 });

  s.beat("result", "The bottleneck does not remove sensitivity. It moves it, depending on perturbation and task."); B[2] = s.now;
  s.label({ text: "SENSITIVITY SHIFTS · NOT REMOVED", pos: [0, 4.8, 0], color: "pink", size: .25, at: 1.4 });
  s.label({ text: "DEPENDS ON: class similarity · vocabulary size", pos: [0, .35, 0], color: "muted", size: .19, at: 2.6 });

  s.beat("limit", "Two image datasets with generated perturbations. The abstract gives no numbers for either regime."); B[3] = s.now;
  s.shot([0, 2.4, 0], 15);
  s.fence({ pos: [0, -.2, -.4], w: 11.6, h: 5.6, inside: "CUB-200-2011 + RIVAL-10 variants", outside: ["natural corruptions", "size of each effect"], at: .4 });
  s.try("Train a CBM and a plain classifier on CUB. Compare accuracy drop under latent noise against flipping one predicted concept.", "1 GPU · 1 day");
});

/* LINE: LLM-based Iterative Neuron Explanations for Vision Models */
RUSH.scene("154523", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], Lp = [-4.3, 3.45, 0], Gp = [0, 3.5, 0], N = [4.1, 3.5, 0];
  const p = s.prompt({ pos: [-4.3, 4.6, 0], w: 3.5, size: .23, title: "CONCEPT LABEL · TOY EXAMPLE", text: "dog" });
  const lvl = (t) => .18 + .3 * up(t, B[1] + 2.1, .5) + .4 * up(t, B[1] + 4.3, .5);
  s.custom((g, t, A) => {
    const v = lvl(t), c = v > .5 ? "mint" : v > .3 ? "violet" : "pink";
    g.ball(N, .2 + .16 * v, c, A); g.dot(N, .5 + v, c, A * .35);
    rect(g, N[0] + .95, 2.6, N[0] + 1.25, 4.4, 0, rgba("glass", .06), rgba("glass", .5), A);
    rect(g, N[0] + .95, 2.6, N[0] + 1.25, 2.6 + 1.8 * v, .01, rgba(c, .8), null, A);
    const kt = up(t, B[1] + .3, .6), it = t > B[1] + 3.5 ? 2 : t > B[1] + 1.3 ? 1 : 0;
    if (kt > 0) for (let i = 0; i < 3; i++) {
      const x = Gp[0] + (i - 1) * .95; rect(g, x - .4, Gp[1] - .4, x + .4, Gp[1] + .4, 0, rgba("violet", .16), rgba("glass", .5), A * kt);
      for (let j = 0; j < 5; j++) g.dot([x + (hash(i * 9 + j + it * 31) - .5) * .5, Gp[1] + (hash(i * 5 + j * 3 + it * 17) - .5) * .5, .02], .07, ["violet", "blue", "mint"][it], A * kt * .8);
    }
    if (kt > 0) { g.arrow([-2.45, 3.5, 0], [-1.6, 3.5, 0], "glass", .03, A * kt * .7); g.arrow([1.6, 3.5, 0], [3.45, 3.5, 0], "glass", .03, A * kt * .7); }
    const kr = up(t, B[1] + 1.6, 1.2); if (kr > 0) g.curve([N[0], 3.05, 0], [0, 1.2, 0], [-4.3, 3.3, 0], "gold", .03, A * .8, kr);
  });
  s.label({ text: "ONE VISION NEURON", pos: [4.3, 4.85, 0], color: "muted", size: .19 });
  s.label({ text: "ACTIVATION", pos: [5.2, 2.3, 0], color: "muted", size: .17 });
  s.label({ text: "best word in a fixed vocabulary", pos: [-4.3, 4.95, 0], color: "pink", size: .18, at: 1 }).hide({ at: 5.5 });
  s.shot([.3, 3.4, 0], 12.5, { pitch: 0, dur: 0 });

  s.beat("case", "A vision neuron gets its label from a fixed vocabulary. The best word there fits its activations badly.");
  s.beat("experiment", "LINE loops: an LLM proposes a concept, an image generator draws it, the neuron's activation scores it.", 7); B[1] = s.now;
  s.shot([.3, 3.1, 0], 13, { pitch: 0 });
  s.label({ text: "TEXT-TO-IMAGE", pos: [0, 4.25, 0], color: "muted", size: .18, at: .4 });
  s.label({ text: "activation history", pos: [0, 1.95, 0], color: "gold", size: .19, at: 2.4 });
  const o = s.orb({ from: Lp, to: Gp, color: "gold", arc: .5, at: .5, dur: .7 });
  o.fly(Gp, N, { at: 1.3, dur: .7, arc: .5 }); o.fly(N, Lp, { at: 2.1, dur: .9, arc: -1.6 });
  p.type("wet dog", { at: 3 }); o.fly(Lp, Gp, { at: 3, dur: .6, arc: .5 }); o.fly(Gp, N, { at: 3.7, dur: .6, arc: .5 }); o.fly(N, Lp, { at: 4.4, dur: .9, arc: -1.6 });
  p.type("wet fur", { at: 5.3 }); o.hide({ at: 5.4 });

  s.beat("result", "Labels fit activations better, by up to 0.11 AUC. About 27% of the found concepts are in no vocabulary."); B[2] = s.now;
  s.shot([.3, 2.6, 0], 13.5, { pitch: 0 });
  s.stat({ text: "+0.11", sub: "AUC ON IMAGENET, UP TO\n+0.05 ON PLACES365", pos: [-2.7, 1.1, 0], size: .62, at: .8 });
  s.stat({ text: "27%", sub: "OF CONCEPTS ARE NEW: MISSED BY\nPREDEFINED VOCABULARIES", pos: [3.2, 1.1, 0], size: .62, at: 2 });

  s.beat("limit", "The loop can only test concepts the image generator can draw. Two datasets were used."); B[3] = s.now;
  s.shot([.3, 2.4, 0], 15.5, { pitch: 0 });
  s.fence({ pos: [.3, -.5, -.4], w: 13, h: 6, inside: "ImageNet + Places365 · several architectures", outside: ["concepts a generator cannot draw", "neurons with many meanings"], at: .4 });
  s.try("Pick one ResNet neuron. Loop: an LLM proposes a concept, SDXL-Turbo draws 8 images, feed mean activations back. Run 10 rounds.", "1 GPU · an afternoon");
});

/* Predictive Concept Decoders: Training Scalable End-to-End Interpretability Assistants */
RUSH.scene("154727", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 5, tokens: ["…", "…", "…"], cw: .8, pos: [-5.3, 0, 0], label: "SUBJECT MODEL" });
  const en = s.prism({ pos: [-.4, 2.6, 0], scale: .9, features: 14, input: "activations", name: "ENCODER" });
  const p = s.prompt({ pos: [5.4, 4.7, 0], w: 3.7, size: .2, title: "DECODER · TOY EXAMPLE", text: "Is there a secret hint in this prompt?", at: .6 });
  s.shot([.3, 2.6, 0], 15.5, { pitch: 0, dur: 0 });

  s.beat("case", "Activations hold facts the output does not show. Reading them has needed hand-built agents.");
  m.flow({ col: "all", at: .5 });
  p.answer("?", { color: "gold", at: 2.4 });

  s.beat("experiment", "Train it end to end: an encoder keeps a short concept list, a decoder must answer from that list alone.", 6);
  s.shot([.5, 2.6, 0], 15, { pitch: 0 });
  m.node({ col: 2, layer: 2, color: "gold", at: .3 });
  s.orb({ from: m.at(2, 2), to: [-3.4, 2.6, 0], color: "gold", arc: .6, at: .5, dur: 1 }).hide({ at: 1.6 });
  en.fire([2, 7, 11], { color: "mint", at: 1.6 });
  s.label({ text: "SPARSE CONCEPT LIST\nthe only message", pos: [2.5, .55, 0], color: "mint", size: .19, at: 2.2 });
  [2, 7, 11].forEach((i, n) => s.orb({ from: en.lampAt(i), to: [3.7, 4, 0], color: "mint", arc: .3, at: 2.8 + n * .2, dur: .9, r: .1 }).hide({ at: 3.9 + n * .2 }));
  p.answer("Yes. A hint is present.", { color: "mint", at: 3.9 });

  s.beat("result", "Concept quality and downstream detection both improve as training data grows.");
  s.plot({ pos: [4.1, .8, 0], w: 2.9, h: 1.5, x: "TRAINING DATA", y: "AUTO-INTERP SCORE", title: "SCHEMATIC", noTicks: true, series: [{ fn: (x) => .15 + .7 * (1 - Math.exp(-3 * x)), color: "mint" }], at: .4 });
  s.label({ text: "DETECTS: jailbreaks · secret hints · implanted concepts", pos: [-1.2, 5.15, 0], color: "mint", size: .2, bg: true, at: 2.4 });

  s.beat("limit", "The abstract gives no scores and names no subject model. How much the short list leaves out is not stated.");
  s.shot([.5, 2.5, 0], 17.5, { pitch: 0 });
  s.fence({ pos: [.5, -.3, -.4], w: 15.2, h: 5.9, inside: "pretrain on unstructured data, finetune on questions", outside: ["scores and model names", "what the bottleneck drops"], at: .4 });
  s.try("Train a top-k encoder on GPT-2 activations and a small decoder LM that must predict GPT-2's next tokens from the k latents alone.", "1 GPU · 2 days");
});

/* PLACE: Patch-Level Agnostic Concept Extraction */
RUSH.scene("155100", (s) => {
  s.at("residual");
  const B = [0, NEVER, NEVER, NEVER], hx = -3.9, hy = 2.7, c = .4, cp = [1.3, 2.7, 0], cs = 1.5;
  const h = s.heat({ rows: 9, cols: 9, cell: c, picture: "blob", pos: [hx, hy, 0], label: "ONE IMAGE = 9 × 9 PATCH TOKENS", caption: "VISION FOUNDATION MODEL" });
  s.custom((g, t, A) => {
    const a = A * up(t, .8, .6) * (1 - up(t, B[1], .7)); if (a <= .01) return;
    const x0 = hx + .5 * c, x1 = hx + 3.5 * c, y0 = hy + .5 * c, y1 = hy + 3.5 * c;
    rect(g, x0, y0, x1, y1, .1, rgba("pink", .12), rgba("pink", 1), a, .04);
    const k = up(t, 1.6, 1);
    [[x1, y1, cp[0] - cs, cp[1] + cs], [x1, y0, cp[0] - cs, cp[1] - cs]].forEach(([ax, ay, bx, by]) => g.line([ax, ay, .1], mix3([ax, ay, .1], [bx, by, 0], k), "pink", .016, a * .7, false, [.1, .1]));
    if (k > .6) { const b = a * (k - .6) * 2.5; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) rect(g, cp[0] - cs + i * cs * 2 / 3 + .04, cp[1] - cs + j * cs * 2 / 3 + .04, cp[0] - cs + (i + 1) * cs * 2 / 3 - .04, cp[1] - cs + (j + 1) * cs * 2 / 3 - .04, 0, rgba("pink", .1 + .25 * hash(i * 3 + j)), rgba("pink", .6), b);
      g.text([cp[0], cp[1] + cs + .35, 0], "CROP + RESIZE", .21, { color: "pink", font: "mono", weight: 700, alpha: b }); g.text([cp[0], cp[1] - cs - .35, 0], "the rest of the image is gone", .18, { color: "pink", font: "mono", weight: 700, alpha: b }); }
  });
  s.shot([-1.3, 2.7, 0], 11, { dur: 0 });

  s.beat("case", "Older concept extractors crop a region and resize it. In a ViT that breaks global attention.");
  s.beat("experiment", "PLACE keeps all native patch tokens and aligns their Gram matrix. No labels, no classifier gradients.", 6); B[1] = s.now;
  h.map((r, q) => .42 * Math.exp(-(((q / 8 - .7) ** 2 + (r / 8 - .3) ** 2) / .06)), { color: "mint", label: "ONE CONCEPT, ON NATIVE PATCHES", at: 1 });
  const gm = s.heat({ rows: 8, cols: 8, cell: .36, pos: [1.5, 2.7, 0], label: "GRAM MATRIX: PATCH × PATCH", caption: "kept equal before and after", at: 1.8 });
  gm.map((r, q) => r === q ? .75 : .04 + .3 * hash(Math.min(r, q) * 8 + Math.max(r, q)), { color: "mint", at: 2.4 });
  s.arrow({ from: [-1.95, 2.7, 0], to: [-.2, 2.7, 0], color: "mint", at: 2 }).hide({ at: 6 });

  s.beat("result", "Extraction runs about 11× faster than SAEs and 20× faster than KL supervision."); B[2] = s.now;
  s.shot([-.7, 2.7, 0], 12.5);
  gm.hide({ dur: .5 });
  s.bars({ pos: [2.2, .95, 0], h: 2.5, w: .6, gap: 1.3, max: 20, title: "EXTRACTION TIME (PLACE = 1×)", at: .6, items: [{ label: "PLACE", v: 1, color: "mint", text: "1×" }, { label: "SAE", v: 11, color: "violet", text: "11×" }, { label: "KL", v: 20, color: "violet", text: "≈20×" }] });
  s.label({ text: "GINI SPARSITY UP TO 0.933", pos: [2.2, 5.05, 0], color: "mint", size: .2, bg: true, at: 2.6 });

  s.beat("limit", "Three ViT backbones on two image datasets. Faithfulness is defined by classification only."); B[3] = s.now;
  s.shot([-.9, 2.5, 0], 14.5);
  s.fence({ pos: [-.9, -.1, -.4], w: 11.6, h: 5.7, inside: "DINOv2, ViT-MAE, ViT-B/16 · ImageNet + COCO", outside: ["dense tasks such as segmentation", "human rating of the concepts"], at: .4 });
  s.try("Factorise DINOv2 patch tokens with NMF, once with a Gram-matrix loss and once plain. Compare the KL of a linear probe's outputs.", "1 GPU · an afternoon");
});

/* NeuronEye: Query-Guided Visual Concept Activation for Vision-Language Reasoning */
RUSH.scene("155426", (s) => {
  s.at("attention");
  const m = s.tower({ layers: 6, tokens: ["img", "img", "img", "img", "which", "is", "closer", "?"], cw: .88, pos: [-2.6, 0, 0], label: "FROZEN VLM · TOY EXAMPLE" });
  s.shot([-2.2, 2.5, 0], 11, { dur: 0 });

  s.beat("case", "A VLM mixes identity, layout and attributes in dense vision tokens. A distance question goes wrong.");
  m.flow({ col: "all", at: .6 });
  m.out("✗", { color: "red", col: 7, at: 2.6 });

  s.beat("experiment", "The question activates one concept cluster. Its evidence is located in patches and injected back.", 6.5);
  s.shot([-1.6, 2.5, 0], 12, { yaw: 6 });
  m.node({ col: 6, layer: 2, color: "gold", label: "concept cluster: depth", at: .5 });
  m.attend({ from: 6, to: 1, layer: 3, color: "gold", at: 1.5 }); m.attend({ from: 6, to: 2, layer: 3, color: "gold", label: "locate patches", at: 1.8 });
  m.flow({ col: [1, 2], from: 3, color: "mint", at: 2.8, dur: 1.4 });
  m.cut({ col: 0, layer: 3, label: "damped", at: 3.6 });
  m.out("✓", { color: "mint", col: 7, at: 4.8 });

  s.beat("result", "On Qwen2.5-VL-7B, distance questions gain about 10 points. One forward pass, no retraining.");
  s.shot([.6, 2.5, 0], 15.5);
  s.bars({ pos: [6, .8, 0], h: 2.6, w: .6, gap: 1.5, max: 10, prefix: "+", decimals: 1, title: "ACCURACY GAIN · QWEN2.5-VL-7B", at: .7, items: [{ label: "CV-BENCH", v: 3.1, color: "mint" }, { label: "DISTANCE", v: 9.5, color: "mint" }, { label: "BLINK MV", v: 8.3, color: "mint" }] });

  s.beat("limit", "Two 7B VLMs on spatial and multi-view benchmarks. Larger models and other tasks are not reported.");
  s.shot([.8, 2.4, 0], 17.5);
  s.fence({ pos: [.8, -.2, -.4], w: 15.4, h: 5.7, inside: "Qwen2.5-VL-7B, LLaVA-1.6-7B · CV-Bench, BLINK", outside: ["larger VLMs", "non-spatial tasks"], at: .4 });
  s.try("Train a small SAE on LLaVA vision tokens. Boost latents close to the question embedding and re-score a CV-Bench subset.", "1 GPU · 2 days");
});

/* Detect, Explain, Interpret: An End-to-End Benchmark for Time Series Anomaly Detection */
RUSH.scene("139119", (s) => {
  s.at("data");
  const sg = s.signal({ channels: 7, w: 6.4, head: false, pos: [-2.6, 2.8, 0], label: "METRICS OF A CLOUD STORAGE SYSTEM" });
  s.shot([-2.6, 2.8, 0], 9.5, { pitch: 0, dur: 0 });

  s.beat("case", "A storage system misbehaves. A detector marks the time window and says nothing more.");
  sg.burst({ from: .56, to: .74, color: "pink", label: "ANOMALY", at: 1.2 });

  s.beat("experiment", "The benchmark grades three stages: find the window, rank the dimensions, write what it means.", 6.5);
  s.shot([.6, 2.8, 0], 14.5, { pitch: 0 });
  s.label({ text: "① DETECT", pos: [-1.45, 5.35, 0], color: "pink", size: .21, at: .4 });
  sg.pick([1, 4], { color: "gold", label: "② EXPLAIN: which dimensions", at: 1.6 });
  s.prompt({ pos: [5.7, 4.5, 0], w: 3.9, size: .19, title: "③ INTERPRET · FROZEN LLM · TOY", text: "What happened?", answer: "Two metrics spike together: one node is overloaded.", color: "gold", at: 3 });

  s.beat("result", "144 annotated traces from real systems, with three anomaly families, make each stage gradable.");
  s.stat({ text: "144", sub: "ANNOTATED MULTIVARIATE SERIES\n3 ANOMALY FAMILIES", pos: [5.7, 1.7, 0], size: .8, at: .6 });

  s.beat("limit", "All traces come from one company's storage systems. The abstract gives no scores for any method.");
  s.shot([.6, 2.6, 0], 16.5, { pitch: 0 });
  s.fence({ pos: [.6, -.1, -.4], w: 14.4, h: 6, inside: "SHAD · Scality cloud storage", outside: ["other domains", "which detector or LLM does best"], at: .4 });
  s.try("Run an isolation forest on a public multivariate series. Rank dimensions by score contribution and ask an LLM to interpret the top 3.", "laptop + API · ~$5");
});

/* CCDiff: Inverse Canonical Correlation Analysis for Discovering Visual Differences in Natural Language */
RUSH.scene("148652", (s) => {
  s.at("embed");
  const cl = s.cloud({ pos: [-3, 2.6, 0], spin: 0, groups: [{ n: 80, at: [-.35, .25, 0], spread: .62, color: "violet", label: "IMAGE SET A" }, { n: 80, at: [.35, -.25, 0], spread: .62, color: "blue", label: "IMAGE SET B" }], label: "IMAGE EMBEDDINGS" });
  const words = ["snow", "people", "indoor", "trees", "night"];
  const W = words.map((w, i) => s.label({ text: w, pos: [1.6, 4.3 - i * .62, 0], color: "muted", size: .21, bg: true, at: 1.2 + i * .15 }));
  s.label({ text: "CONCEPT POOL · TOY EXAMPLE", pos: [1.6, 4.95, 0], color: "muted", size: .17, at: 1.2 });
  s.shot([-1, 2.7, 0], 10.5, { dur: 0 });

  s.beat("case", "Two sets of thousands of photos. Which concept is true more often for one set than the other?");
  s.beat("experiment", "Inverse CCA finds directions where the two sets correlate least. Pool words are ranked on them.", 6);
  cl.axis({ dir: [.75, .66, 0], len: 1.9, both: true, color: "muted", label: "shared", at: .4 });
  cl.axis({ dir: [.66, -.75, 0], len: 2, both: true, color: "mint", label: "low correlation", at: 1.6 });
  cl.arrange([{ at: [-.85, .95, 0], spread: .45 }, { at: [.85, -.95, 0], spread: .45 }], { at: 2.4, dur: 1.6 });
  W[0].say("snow → more in B", { color: "mint", at: 4 });

  s.beat("result", "It matches or beats LLM-based methods, over 2× faster, with zero LLM tokens.");
  s.shot([1.2, 2.7, 0], 14.5);
  s.stat({ text: ">2×", sub: "FASTER THAN LLM-BASED\nDIFFERENCE CAPTIONING", pos: [6, 3.8, 0], size: .75, at: .7 });
  s.stat({ text: "0", sub: "LLM TOKENS FOR\nDIFFERENCE DISCOVERY", pos: [6, 1.7, 0], size: .75, at: 1.9 });

  s.beat("limit", "It can only name differences that are already in the concept pool. Three benchmarks were used.");
  s.shot([1.3, 2.5, 0], 16.5);
  s.fence({ pos: [1.3, -.1, -.4], w: 14.2, h: 5.8, inside: "VisDiffBench · MetaShift · MIMIC-CXR", outside: ["differences outside the pool", "per-benchmark scores (not in abstract)"], at: .4 });
  s.try("Embed two image folders and a word list with CLIP. Run CCA across the sets and rank words on the lowest-correlation directions.", "laptop · 1 hour");
});

/* Foveated BagNet: Inherent Interpretability Does Not Exclude Global Context */
RUSH.scene("149976", (s) => {
  s.at("input");
  const B = [0, NEVER, NEVER, NEVER], hx = -3.9, hy = 2.7, c = .34;
  const h = s.heat({ rows: 11, cols: 11, cell: c, picture: "blob", pos: [hx, hy, 0], label: "IMAGE" });
  const sq = (g, n, col, a, w, dash) => { const r = n * c / 2, P = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => [hx + x, hy + y, .12]); P.forEach((p, i) => g.line(p, P[(i + 1) % 4], col, w, a, false, dash)); };
  s.custom((g, t, A) => {
    sq(g, 3, "gold", A * up(t, .8, .5), .045);
    const k1 = up(t, B[1] + .5, .7), k2 = up(t, B[1] + 1.2, .7);
    sq(g, 7, "gold", A * k1 * .8, .03, [.12, .1]); sq(g, 11.3, "gold", A * k2 * .6, .025, [.2, .16]);
    [k2, k1, up(t, B[1] + .2, .5)].forEach((k, i) => { if (k <= 0) return; const x = .3 + i * .3, y = 3.5 - i * .22, z = i * .25; rect(g, x - .55, y - .55, x + .55, y + .55, z, "rgba(13,11,22,.9)", rgba("gold", .9), A * k, .02);
      const n = [2, 3, 5][i]; for (let a = 1; a < n; a++) { g.line([x - .55 + a * 1.1 / n, y - .55, z], [x - .55 + a * 1.1 / n, y + .55, z], "gold", .008, A * k * .5, false); g.line([x - .55, y - .55 + a * 1.1 / n, z], [x + .55, y - .55 + a * 1.1 / n, z], "gold", .008, A * k * .5, false); } });
  });
  const cap = s.label({ text: "one predictor sees one small patch", pos: [hx, .35, 0], color: "gold", size: .19, at: 1 });
  s.shot([-2.6, 2.7, 0], 9.5, { dur: 0 });

  s.beat("case", "BagNet classifies from small patches only. It is explainable by design but loses 11 points to ResNet-50.");
  s.stat({ text: "0.65", sub: "BAGNET-33 · IMAGENET TOP-1\nRESNET-50: 0.76", pos: [-.1, 2.9, 0], size: .7, color: "pink", at: 2 }).hide({ at: 5.5 });

  s.beat("experiment", "FovBagNet stacks patches of growing size at each location: sharp centre, coarse surround."); B[1] = s.now;
  s.shot([-1.9, 2.7, 0], 10.5);
  cap.say("same centre, three scales", { at: .6 });
  s.label({ text: "STACK FOR ONE\nLOCAL PREDICTOR", pos: [.65, 1.85, 0], color: "gold", size: .19, at: 1.6 });

  s.beat("result", "Top-1 accuracy reaches 0.74, close to ResNet-50. Each decision still maps to image locations."); B[2] = s.now;
  s.shot([-.3, 2.7, 0], 13.5);
  h.map((r, q) => .4 * Math.exp(-(((q / 10 - .5) ** 2 + (r / 10 - .5) ** 2) / .05)), { color: "mint", label: "SALIENCY STAYS LOCAL", at: .5 });
  s.bars({ pos: [4.3, .9, 0], h: 2.9, w: .6, gap: 1.35, max: .8, decimals: 2, title: "IMAGENET TOP-1", at: .8, items: [{ label: "BAGNET-33", v: .65, color: "violet" }, { label: "FOVBAGNET", v: .74, color: "mint" }, { label: "RESNET-50", v: .76, color: "violet", dim: true }] });

  s.beat("limit", "Shown on ImageNet classification only. A gap of about 2 points to ResNet-50 remains."); B[3] = s.now;
  s.shot([-.3, 2.5, 0], 15.5);
  s.fence({ pos: [-.1, -.1, -.4], w: 13.8, h: 5.6, inside: "ImageNet classification", outside: ["other datasets", "detection, segmentation"], at: .4 });
  s.try("Train BagNet-17 on Imagenette, then add a second input channel stack with a 2× downsampled wider crop. Compare accuracy and saliency.", "1 GPU · 1 day");
});

/* Towards Explainable Industrial Anomaly Detection via Knowledge-Guided Latent Reasoning */
RUSH.scene("151471", (s) => {
  s.at("input");
  const B = [0, NEVER, NEVER, NEVER], hx = -4.6, hy = 2.6, tk = (i) => [-1.5 + i * .85, 2.2, 0];
  const h = s.heat({ rows: 9, cols: 9, cell: .36, picture: "edge", pos: [hx, hy, 0], label: "PART · TOY EXAMPLE" });
  const ans = s.prompt({ pos: [5.2, 4.2, 0], w: 3.5, size: .2, title: "MLLM", text: "Is this part defective?", at: .4 });
  s.custom((g, t, A) => {
    const a = A * up(t, B[1] + 1.6, .6); if (a <= 0) return;
    for (let i = 0; i < 5; i++) { const k = up(t, B[1] + 2 + i * .45, .5), p = tk(i); g.ball(p, .17, k > .5 ? "mint" : "violet", a); if (i) g.line(tk(i - 1), p, "glass", .02, a * .6, false); }
    g.arrow(tk(4), [3.3, 3.1, 0], "glass", .03, a * up(t, B[1] + 4, .5));
    const ki = up(t, B[1] + 3, .9); if (ki > 0) g.curve([hx + .95, hy + .95, .2], [-2, 4.2, .3], tk(2), "gold", .03, A, ki);
    const kk = up(t, B[1] + .9, .8); if (kk > 0) g.line([.2, 3.95, 0], mix3([.2, 3.95, 0], tk(0), kk), "gold", .02, A * .7, false, [.1, .1]);
  });
  s.shot([.2, 2.8, 0], 15, { pitch: 0, dur: 0 });

  s.beat("case", "A general MLLM inspects an industrial part. It misses a small defect that is specific to the category.");
  h.map("blob", { cx: .76, cy: .24, s: .07, color: "pink", label: "", at: 1.2 });
  ans.answer("No.", { color: "red", at: 2.4 });

  s.beat("experiment", "Reason-IAD retrieves a description of a normal part, then reasons in latent tokens that pull in patches.", 6.5); B[1] = s.now;
  s.prompt({ pos: [1.3, 5.2, 0], w: 4.4, size: .19, title: "RETRIEVED KNOWLEDGE · TOY EXAMPLE", text: "Normal: a closed ring with a smooth edge.", at: .2 });
  s.label({ text: "LATENT THINK TOKENS", pos: [.2, 1.6, 0], color: "mint", size: .19, at: 1.8 });
  s.label({ text: "inject key patches", pos: [-2.2, 4.5, 0], color: "gold", size: .18, at: 3.2 });
  ans.answer("Yes. The edge is broken at the top right.", { color: "mint", at: 4.6 });

  s.beat("result", "An entropy reward pushes the latent steps toward a confident, stable answer. It beats prior methods."); B[2] = s.now;
  s.plot({ pos: [3.7, .3, 0], w: 3.1, h: 1.1, x: "LATENT STEP", y: "ENTROPY", title: "SCHEMATIC", noTicks: true, series: [{ fn: (x) => .12 + .75 * Math.exp(-3.5 * x), color: "mint" }], at: .5 });

  s.beat("limit", "The abstract gives no numbers and names no benchmark. Code is promised, not yet released."); B[3] = s.now;
  s.shot([.2, 2.6, 0], 17, { pitch: 0 });
  s.fence({ pos: [.2, -.5, -.4], w: 14.8, h: 6.5, inside: "\"multiple tasks\" of industrial anomaly detection", outside: ["size of the gains", "whether latent steps can be read"], at: .4 });
  s.try("Ask an open VLM about MVTec images with and without a retrieved text description of the normal part. Compare detection accuracy.", "1 GPU · an afternoon");
});

/* The SuperActivator Mechanism: Transformers Concentrate Reliable Concept Signals in the Tail */
RUSH.scene("152150", (s) => {
  s.at("attention");
  const G = (x, m, sd) => Math.exp(-((x - m) ** 2) / (2 * sd * sd));
  const h = s.heat({ rows: 9, cols: 9, cell: .36, picture: "blob", pos: [-4.7, 2.7, 0], label: "CONCEPT ACTIVATION PER TOKEN", caption: "ONE IMAGE WITH THE CONCEPT", map: "scatter", color: "violet" });
  const pl = s.plot({ pos: [-1.6, 1.2, 0], w: 4.8, h: 2.7, x: "CONCEPT ACTIVATION", y: "TOKENS", title: "SCHEMATIC", noTicks: true, manual: true, at: .3, series: [
    { fn: (x) => .9 * G(x, .3, .11), color: "violet", label: "without concept", labelDy: 1.6 }, { fn: (x) => .8 * G(x, .4, .12), color: "pink", label: "with concept" },
    { fn: (x) => .72 * G(x, .4, .11) + .3 * G(x, .8, .06), color: "mint", label: "with concept" }] });
  s.shot([-1.2, 2.7, 0], 12, { dur: 0 });

  s.beat("case", "Tokens with and without a concept give overlapping activations. Averages over tokens are unreliable.");
  pl.line(0, { at: .8 }); pl.line(1, { at: 1.6, hold: 2.6 });

  s.beat("experiment", "Concept-aligned attention heads multiply activation gaps. The largest grow fastest and form a tail.");
  pl.line(2, { at: .4 });
  s.arrow({ from: [.9, 2.2, .1], to: [2.2, 2.2, .1], color: "gold", label: "heads amplify", labelAt: .5, labelOff: [0, .32, 0], at: 1.6 });
  pl.mark({ x: .68, label: "TAIL", color: "gold", at: 2.6 });

  s.beat("result", "Detection peaks when only the top 5–10% of in-concept tokens are used, with up to 14% better F1.");
  s.shot([.5, 2.7, 0], 16);
  h.map("blob", { cx: .55, cy: .45, s: .09, color: "mint", label: "SUPERACTIVATORS ONLY", at: .5 });
  s.stat({ text: "5–10%", sub: "OF IN-CONCEPT TOKENS\nGIVE PEAK DETECTION", pos: [6.3, 3.6, 0], size: .7, at: 1.2 });
  s.label({ text: "F1: UP TO +14%\nOVER STANDARD AGGREGATORS", pos: [6.3, 1.5, 0], color: "mint", size: .2, at: 2.4 });

  s.beat("limit", "The proof covers concept-aligned heads. The 5–10% peak is typical, not guaranteed.");
  s.shot([.5, 2.5, 0], 17.5);
  s.fence({ pos: [.5, -.1, -.4], w: 15.4, h: 5.7, inside: "image + text · several models, layers, concept methods", outside: ["heads not aligned with the concept", "steering with SuperActivators"], at: .4 });
  s.try("Take a CLIP concept vector. Detect the concept with the mean over patches, then with only the top 5% of patch activations.", "laptop · 2 hours");
});

/* Weakly Supervised Concept Learning for Interpreting and Attributing LVLM Predictions */
RUSH.scene("153732", (s) => {
  s.at("residual");
  const h = s.heat({ rows: 9, cols: 9, cell: .36, picture: "blob", pos: [-4.6, 2.7, 0], label: "IMAGE-LEVEL LABEL ONLY: \"dog\"", caption: "TOY EXAMPLE" });
  const cl = s.cloud({ pos: [.2, 2.6, 0], scale: .85, spin: .1, groups: [{ n: 45, at: [0, 0, 0], spread: .75, color: "violet" }, { n: 80, at: [0, 0, 0], spread: .75, color: "violet" }], label: "PATCH ACTIVATIONS IN THE LVLM", labelY: 2.3 });
  s.shot([-2.2, 2.7, 0], 11, { dur: 0 });

  s.beat("case", "An LVLM answers \"dog\". Its patch activations mix the concept with the background.");
  s.label({ text: "which patches carry \"dog\"?", pos: [.2, 4.85, 0], color: "gold", size: .21, at: 1.4 }).hide({ at: 5.5 });

  s.beat("experiment", "Probing guesses the concept patches from image-level labels. A contrastive loss separates them.", 6);
  h.map((r, c) => .34 * Math.exp(-(((c / 8 - .5) ** 2 + (r / 8 - .5) ** 2) / .045)), { color: "gold", label: "LIKELY CONCEPT PATCHES", at: .5 });
  s.orb({ from: [-3.6, 3.2, .2], to: [.2, 2.9, 0], color: "gold", arc: .8, at: 1.2, dur: 1 }).hide({ at: 2.3 });
  cl.paint(0, "mint", { at: 2.2 });
  cl.arrange([{ at: [0, 1.05, 0], spread: .3 }, { at: [0, -.75, 0], spread: .6 }], { at: 2.8, dur: 1.6 });
  cl.axis({ dir: [0, 1, 0], len: 1.9, from: [0, -.7, 0], color: "mint", label: "concept vector", at: 4.2 });

  s.beat("result", "Against prior methods: up to 17% less overlap between concepts, up to 20% better faithfulness.");
  s.shot([.4, 2.7, 0], 15);
  s.bars({ pos: [4.9, .9, 0], h: 2.6, w: .6, gap: 1.3, max: 20, title: "UP TO, VS PRIOR METHODS", at: .6, items: [{ label: "SPARSITY", v: 4, color: "mint", text: "+4%" }, { label: "INSTAB.", v: 11, color: "mint", text: "−11%" }, { label: "OVERLAP", v: 17, color: "mint", text: "−17%" }, { label: "FAITHFUL", v: 20, color: "mint", text: "+20%" }] });

  s.beat("limit", "Four image datasets and three LVLMs. Every gain is an upper bound: the abstract says \"up to\".");
  s.shot([.4, 2.5, 0], 16.5);
  s.fence({ pos: [.5, -.1, -.4], w: 14.9, h: 5.7, inside: "ImageNet, MSCOCO, CIFAR100, DTD · 3 LVLMs", outside: ["typical gains", "video or document inputs"], at: .4 });
  s.try("In LLaVA, collect patch activations for images with and without a class. Fit a contrastive direction and compare with a mean-difference one.", "1 GPU · 1 day");
});

/* idSCD: Identifying Training Datasets through Semantic Correlation Descriptors */
RUSH.scene("154504", (s) => {
  s.at("training");
  const B = [0, NEVER, NEVER, NEVER];
  const pat = (k) => (r, c) => hash(r * 7.3 + c * 3.1 + k * 41) > .62 ? .55 : .04;
  const m = s.tower({ layers: 4, tokens: ["…", "…", "…"], cw: .8, pos: [-5.4, .4, 0], label: "TRAINED MODEL" });
  const ms = s.heat({ rows: 6, cols: 6, cell: .44, pos: [-1, 2.6, 0], label: "MODEL'S CORRELATION DESCRIPTOR", caption: "which semantic cues co-occur with labels", at: NEVER });
  const ys = [4.3, 2.6, .9], ds = ys.map((y, i) => s.heat({ rows: 6, cols: 6, cell: .21, pos: [3.6, y, 0] }));
  const lab = ys.map((y, i) => s.label({ text: "DATASET " + "ABC"[i] + "  ?", pos: [4.5, y, 0], align: "left", color: "gold", size: .21, at: .8 + i * .3 }));
  s.custom((g, t, A) => { ys.forEach((y, i) => { const k = up(t, B[2] + .4 + i * .5, .8); if (k > 0) g.line([.5, 2.6, 0], mix3([.5, 2.6, 0], [2.85, y, 0], k), i ? "pink" : "mint", i ? .02 : .05, A * (i ? .6 : 1), true, i ? [.12, .12] : null); }); });
  s.shot([0, 2.6, 0], 14.5, { dur: 0 });

  s.beat("case", "A model was trained on a mixture of datasets. Was dataset A part of it?");
  m.flow({ col: "all", at: .5 });

  s.beat("experiment", "Each dataset leaves its spurious correlations in the model. Describe them, then compare.", 6); B[1] = s.now;
  ms.reveal({ at: .1 });
  s.orb({ from: [-4.2, 2.2, 0], to: [-2.5, 2.6, 0], color: "gold", arc: .5, at: .4, dur: .9 }).hide({ at: 1.4 });
  ms.map((r, c) => Math.max(pat(0)(r, c) * .9, hash(r * 5 + c * 11) > .85 ? .35 : 0), { color: "violet", at: 1.3 });
  ds.forEach((d, i) => d.map(pat(i), { color: "violet", at: 2.6 + i * .4 }));
  s.label({ text: "EACH DATASET'S OWN DESCRIPTOR", pos: [4.4, 5.25, 0], color: "muted", size: .17, at: 2.6 });

  s.beat("result", "The descriptor score separates member datasets best on average. The largest gain is over 60%."); B[2] = s.now;
  s.shot([.8, 2.6, 0], 16);
  lab[0].say("DATASET A  IN THE MIX", { color: "mint", at: .9 }); lab[1].say("DATASET B  NO", { color: "pink", at: 1.4 }); lab[2].say("DATASET C  NO", { color: "pink", at: 1.9 });
  ds[0].map(pat(0), { color: "mint", at: .8, dur: .6 });
  s.stat({ text: ">60%", sub: "LARGEST RELATIVE ROC-AUC GAIN\nVS RMIA, ATTACK-P, LiRA, SIF", pos: [6.4, -.35, 0], size: .55, at: 2.6 });

  s.beat("limit", "It needs white-box access. The gain is largest when datasets have clearly different semantics."); B[3] = s.now;
  s.shot([.8, 2.2, 0], 17.5);
  s.fence({ pos: [.8, -1.5, -.4], w: 15.6, h: 7.1, inside: "text classifiers · NLI, emotion, medical", outside: ["datasets with similar semantics", "generative models"], at: .4 });
  s.try("Fine-tune BERT on two NLI sets. Compare the model's token-label correlation matrix with each set's own, plus a held-out third set.", "1 GPU · 1 day");
});

/* TRACE: Trajectory-Aware Concepts for Explainable Video Understanding */
RUSH.scene("155184", (s) => {
  s.at("input");
  const B = [0, NEVER, NEVER, NEVER], x0 = -6, x1 = -2, y0 = 1, y1 = 4.4;
  const trA = (j, u) => [x0 + .5 + u * 2.2, y0 + .8 + Math.sin(u * Math.PI) * (1.5 + j * .12) + j * .08, .05];
  const trB = (j, u) => [x1 - .5 - u * 1.9, y1 - .6 - u * (1.7 + j * .1) + j * .1, .05];
  const chips = [["TRAJECTORY", 3.8, "mint"], ["OBJECT", 2.7, "violet"], ["SCENE", 1.6, "violet"]];
  s.custom((g, t, A) => {
    rect(g, x0, y0, x1, y1, 0, "rgba(13,11,22,.7)", rgba("glass", .5), A);
    const ph = (g.time * .35) % 1, ke = up(t, B[1] + .4, 1.4);
    [[trA, "mint"], [trB, "blue"]].forEach(([f, c], n) => {
      for (let j = 0; j < 4; j++) { const pts = []; for (let i = 0; i <= 24; i++) pts.push(f(j, i / 24)); if (ke > 0) g.path(pts, c, .022, A * .8, ke); }
      g.ball(f(1.5, ph), .16, ke > .5 ? c : "glass", A);
    });
    const kb = up(t, .8, .6) * (1 - up(t, B[1], .6)); if (kb > 0) { rect(g, x0 + .3, y0 + .5, x1 - .3, y1 - .3, .1, rgba("pink", .1), rgba("pink", 1), A * kb, .035); g.text([(x0 + x1) / 2, y0 + .25, .1], "motion matters here", .19, { color: "pink", font: "mono", weight: 700, alpha: A * kb }); }
    chips.forEach(([n, y, c], i) => { const k = up(t, B[1] + 2.6 + i * .3, .6); if (k <= 0) return; card(g, [.1, y, 0], 2.3, .62, c, A * k); g.text([.1, y, .02], n, .2, { color: c, font: "mono", weight: 700, alpha: A * k }); g.line([1.25, y, 0], [2.6, 2.7, 0], c, .02, A * k * .7); });
    const ko = up(t, B[1] + 3.6, .6); if (ko > 0) { g.ball([2.75, 2.7, 0], .18, "mint", A * ko); g.text([2.75, 2.2, 0], "ACTION", .18, { color: "mint", font: "mono", weight: 700, alpha: A * ko }); }
    const kl = up(t, B[1] + 2.2, .6); if (kl > 0) g.arrow([x1 + .1, 3.8, 0], [-1.15, 3.8, 0], "mint", .03, A * kl);
  });
  s.label({ text: "VIDEO · TOY EXAMPLE", pos: [-4, 4.7, 0], color: "muted", size: .18 });
  s.shot([-3.2, 2.7, 0], 9.5, { dur: 0 });

  s.beat("case", "A video explainer marks a region: motion matters here. It cannot say whose motion.");
  s.beat("experiment", "TraCE clusters optical-flow trajectories into motion concepts, next to object and scene concepts.", 6); B[1] = s.now;
  s.shot([-1.6, 2.7, 0], 11.5);
  s.label({ text: "a person's motion", pos: [-4.5, 1.3, .1], color: "mint", size: .17, at: 1.8 });
  s.label({ text: "an object's motion", pos: [-3.3, 4.1, .1], color: "blue", size: .17, at: 2 });

  s.beat("result", "Accuracy stays within about 1 point of black-box models, for action recognition and video QA."); B[2] = s.now;
  s.shot([.4, 2.7, 0], 15.5);
  s.stat({ text: "−0.9", sub: "POINTS VS BLACK-BOX MODELS\nACTION RECOGNITION, AVERAGE", pos: [5.6, 3.8, 0], size: .7, at: .7 });
  s.stat({ text: "−0.1", sub: "POINTS · VIDEO QA, AVERAGE", pos: [5.6, 1.7, 0], size: .7, at: 1.9 });

  s.beat("limit", "These are averages over six benchmarks. The abstract gives no numbers for the user studies."); B[3] = s.now;
  s.shot([.5, 2.5, 0], 17);
  s.fence({ pos: [.5, .1, -.4], w: 14.6, h: 5.3, inside: "NTU Mutual · Chiral SSv2 · UCF-101 · KTH · TOMATO · STAR", outside: ["per-benchmark gaps", "user-study effect sizes"], at: .4 });
  s.try("Track points on UCF-101 clips with a point tracker, k-means the tracks, and fit a linear action probe on cluster histograms.", "1 GPU · 1 day");
});

/* "What is Different Between These Datasets?" A Framework for Explaining Data Distribution Shifts */
RUSH.scene("156666", (s) => {
  s.at("data");
  const pic = (k) => (r, c) => hash(r * 5.7 + c * 9.1 + k * 13) * .8;
  const a = s.heat({ rows: 7, cols: 5, cell: .44, picture: pic(1), pos: [-3.4, 2.7, 0], label: "DATASET A", caption: "rows = examples · columns = features" });
  const b = s.heat({ rows: 7, cols: 5, cell: .44, picture: pic(2), pos: [.2, 2.7, 0], label: "DATASET B", caption: "TOY EXAMPLE" });
  s.shot([-1.6, 2.7, 0], 10, { dur: 0 });

  s.beat("case", "A detector says two datasets from the same domain differ. It returns one score and no reason.");
  const sc = s.label({ text: "SHIFT DETECTED\nscore only", pos: [-1.6, 5.1, 0], color: "pink", size: .24, at: 1.4 });

  s.beat("experiment", "The framework compares the datasets with interpretable methods that point at what differs.");
  sc.fadeTo(.35);
  a.map((r, c) => c === 3 ? .2 : 0, { color: "violet", at: .6 }); b.map((r, c) => c === 3 ? .45 : 0, { color: "gold", label: "DATASET B · this feature moved", at: .9 });
  s.arrow({ from: [-2.05, 2.7, .3], to: [.9, 2.7, .3], color: "gold", at: 2 });

  s.beat("result", "Case studies cover tabular data, text, images and time series, in low and high dimensions.");
  s.shot([.6, 2.7, 0], 14.5);
  ["TABULAR", "TEXT", "IMAGES", "TIME SERIES"].forEach((n, i) => s.label({ text: n, pos: [4.9, 4.1 - i * .75, 0], color: "mint", size: .24, bg: true, at: .6 + i * .4 }));
  s.label({ text: "MODALITIES WITH A CASE STUDY", pos: [4.9, 4.85, 0], color: "muted", size: .17, at: .5 });

  s.beat("limit", "The abstract shows case studies, not a benchmark. It gives no numbers and no rival explainers.");
  s.shot([.6, 2.6, 0], 16);
  s.fence({ pos: [.6, .2, -.4], w: 12.6, h: 5.4, inside: "case studies · 4 modalities", outside: ["comparison with other shift explainers", "user validation"], at: .4 });
  s.try("Take two tabular splits. Train a shallow tree to tell them apart and read its top splits as the explanation of the shift.", "laptop · 1 hour");
});

/* quanda: An Interpretability Toolkit for Training Data Attribution Evaluation */
RUSH.scene("139350", (s) => {
  s.at("data");
  const B = [0, NEVER, NEVER, NEVER], hx = -3.4, hy = 3.3, c = .56;
  const h = s.heat({ rows: 3, cols: 8, cell: c, pos: [hx, hy, 0], label: "WHICH TRAINING SAMPLES CAUSED THIS PREDICTION?", caption: "8 TRAINING SAMPLES · TOY EXAMPLE" });
  ["method A", "method B", "method C"].forEach((n, i) => s.label({ text: n, pos: [hx - 4 * c - .3, hy + (1 - i) * c, 0], align: "right", color: "violet", size: .19 }));
  s.custom((g, t, A) => {
    const k = up(t, B[1] + .4, .8); if (k <= 0) return;
    card(g, [hx, 1.35, 0], 4.5 * k + .1, .55, "gold", A * k); g.text([hx, 1.35, .02], "ONE INTERFACE · SAME METRICS", .19, { color: "gold", font: "mono", weight: 700, alpha: A * up(t, B[1] + 1, .5) });
    for (let i = 0; i < 3; i++) g.line([hx - 1.6 + i * 1.6, hy - 1.5 * c - .5, 0], [hx - 1.6 + i * 1.6, 1.66, 0], "gold", .02, A * up(t, B[1] + 1.2 + i * .2, .5) * .8);
  });
  s.shot([-3.6, 2.9, 0], 9.5, { dur: 0 });

  s.beat("case", "Three data attribution methods blame different training samples for the same prediction.");
  h.map((r, q) => hash(r * 13.7 + q * 7.9) > .6 ? .5 : .03, { color: "violet", at: .8 });

  s.beat("experiment", "quanda puts every method behind one interface and runs the same metrics and benchmarks on each."); B[1] = s.now;
  s.label({ text: "BENCHMARKS: image · text · language modelling", pos: [hx, .65, 0], color: "muted", size: .18, at: 2.2 });

  s.beat("result", "No method wins on every metric. Faithfulness to ground truth trades off against downstream use."); B[2] = s.now;
  s.shot([-.4, 2.7, 0], 14);
  const pl = s.plot({ pos: [1.7, 1.2, 0], w: 3.6, h: 2.9, x: "GROUND-TRUTH FAITHFULNESS", y: "DOWNSTREAM TASK SCORE", title: "SCHEMATIC", noTicks: true, at: .4, series: [] });
  pl.point({ x: .22, y: .85, label: "method C", color: "violet", at: 1.3 }); pl.point({ x: .52, y: .58, label: "method B", color: "violet", at: 1.7 }); pl.point({ x: .82, y: .24, label: "method A", color: "violet", side: -1, at: 2.1 });

  s.beat("limit", "The abstract names no winner and gives no scores. The trade-off comes from one comparative study."); B[3] = s.now;
  s.shot([-.4, 2.5, 0], 15.5);
  s.fence({ pos: [-.4, .1, -.4], w: 13, h: 5.2, inside: "image + text classification, language modelling", outside: ["which method to use when", "LLM-scale attribution"], at: .4 });
  s.try("Install quanda from PyPI. Run its mislabelling-detection and top-k overlap benchmarks on two attributors for a small ResNet.", "1 GPU · an afternoon");
});

/* Measuring Cross-Modal Synergy: A Benchmark for VLM Explainability */
RUSH.scene("139418", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], ix = -4.5, iy = 3.5, gx = 1.2, gy = 3.2, cw = 1.5;
  const im = s.heat({ rows: 7, cols: 7, cell: .36, picture: "blob", pos: [ix, iy, 0], label: "IMAGE · TOY EXAMPLE" });
  const tx = s.heat({ tokens: ["what", "color", "is", "the", "banana"], cell: 1.02, pos: [ix, 1.2, 0] });
  const out = s.label({ text: "VLM: \"yellow\"", pos: [ix, .35, 0], color: "mint", size: .24, bg: true, at: 1 });
  s.custom((g, t, A) => {
    const kx = up(t, 2, .6) * (1 - up(t, B[1], .5)); if (kx > 0) { cross(g, [ix, iy, .3], 1.1 * kx, A * kx, .07); g.text([ix + 2.6, iy, 0], "image hidden:\nsame answer", .2, { color: "pink", font: "mono", weight: 700, alpha: A * kx }); }
    const k = up(t, B[1] + .4, .8); if (k <= 0) return;
    const cells = [["v(∅)", 0, 0], ["v(text)", 1, 0], ["v(image)", 0, 1], ["v(both)", 1, 1]];
    cells.forEach(([n, i, j], q) => { const p = [gx + (i - .5) * cw, gy + (.5 - j) * 1.1, 0], hot = q === 3 && t > B[1] + 2.4; card(g, p, cw - .12, .95, hot ? "gold" : "glass", A * k); g.text(add(p, [0, 0, .02]), n, .21, { color: hot ? "gold" : "text", font: "mono", weight: 700, alpha: A * k }); });
    g.text([gx, gy + 1.5, 0], "ANSWER SCORE WITH PARTS OF THE INPUT", .17, { color: "muted", font: "mono", weight: 700, alpha: A * k });
    g.text([gx, gy - 1.55, 0], "synergy = v(both) − v(image) − v(text) + v(∅)", .2, { color: "gold", font: "mono", weight: 700, alpha: A * up(t, B[1] + 2.6, .6), bg: true });
  });
  s.shot([-2.8, 2.7, 0], 10.5, { dur: 0 });

  s.beat("case", "Hide the image. The VLM still answers \"yellow\" from the question alone: a language prior.");
  im.fadeTo(.3, { at: 1.8 }); im.fadeTo(1, { at: 5.2 });

  s.beat("experiment", "The metric scores an explainer only on the joint part: what image and text add together."); B[1] = s.now;
  s.shot([-1.5, 2.8, 0], 12);

  s.beat("result", "Explainers built for VLMs follow visual salience. Adapted attention methods capture more synergy."); B[2] = s.now;
  s.shot([.4, 2.8, 0], 15.5);
  im.map("blob", { color: "pink", label: "VLM EXPLAINER: SALIENCE", s: .2, at: .5 });
  s.stat({ text: "ρ = 0.92", sub: "AGREEMENT WITH THE EXACT\nSHAPLEY INTERACTION · 24× FASTER", pos: [5.7, 3.4, 0], size: .62, at: 1.6 });
  s.label({ text: "8 XAI METHODS SCORED", pos: [5.7, 1.5, 0], color: "muted", size: .19, at: 2.6 });

  s.beat("limit", "Three VLM architectures and three datasets. The metric is a fast surrogate, not the exact value."); B[3] = s.now;
  s.shot([.4, 2.6, 0], 17);
  s.fence({ pos: [.4, -.5, -.4], w: 15, h: 6.2, inside: "8 XAI methods · 3 VLMs · 3 datasets", outside: ["free-form generation", "interactions beyond image × text"], at: .4 });
  s.try("On a small VQA set, score an open VLM's answer with image, text, both and neither masked. Compute the interaction term per example.", "1 GPU · an afternoon");
});

/* Unpacking the Evaluators: How Configuration Shapes the Evaluation of Alignment in Explainable AI */
RUSH.scene("139846", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], hx = -4, hy = 2.9, c = .38, sx0 = -5.6, sx1 = -2.4, sy = .55;
  const soft = (r, q) => .55 * Math.exp(-(((q / 8 - .42) ** 2 + (r / 8 - .45) ** 2) / .07));
  const h = s.heat({ rows: 9, cols: 9, cell: c, pos: [hx, hy, 0], label: "ATTRIBUTION MAP OF EXPLAINER A" });
  s.custom((g, t, A) => {
    const x0 = hx - .5 * c, x1 = hx + 2.5 * c, y0 = hy - 1.5 * c, y1 = hy + 1.5 * c, P = [[x0, y0, .2], [x1, y0, .2], [x1, y1, .2], [x0, y1, .2]];
    P.forEach((p, i) => g.line(p, P[(i + 1) % 4], "mint", .04, A * up(t, .8, .5), false, [.14, .1]));
    g.text([x1 + .1, y1 + .22, .2], "ground-truth mask", .17, { color: "mint", font: "mono", weight: 700, alpha: A * up(t, 1, .5), align: "left", bg: true });
    const k = up(t, B[1] + .6, 2.2), a = A * up(t, B[1] + .2, .5); if (a <= 0) return;
    g.line([sx0, sy, 0], [sx1, sy, 0], "glass", .03, a, false); g.ball([lerp(sx0 + .3, sx1 - .3, k), sy, .05], .16, "gold", a);
    g.text([sx0 - .15, sy, 0], "soft", .17, { color: "muted", font: "mono", weight: 700, alpha: a, align: "right" }); g.text([sx1 + .15, sy, 0], "hard, high threshold", .17, { color: "muted", font: "mono", weight: 700, alpha: a, align: "left" });
  });
  const bars = s.bars({ pos: [3, 1, 0], h: 2.6, w: .7, gap: 1.7, max: 1, title: "ALIGNMENT RANK · SCHEMATIC", at: 1.6, items: [{ label: "EXPLAINER A", v: .75, color: "mint", text: "#1" }, { label: "EXPLAINER B", v: .5, color: "violet", text: "#2" }] });
  bars.setv(0, .75, { text: "#1", at: 1.6 }); bars.setv(1, .5, { text: "#2", at: 1.6 });
  s.shot([-.6, 2.7, 0], 12.5, { dur: 0 });

  s.beat("case", "Saliency maps are scored by overlap with a ground-truth mask. Explainer A ranks first.");
  h.map(soft, { color: "violet", at: .5 });

  s.beat("experiment", "Keep the maps fixed. Change one evaluation setting: the threshold, or soft against hard scoring."); B[1] = s.now;
  h.map((r, q) => soft(r, q) > .42 ? .5 : 0, { color: "violet", label: "SAME MAP, THRESHOLDED", at: 1.2, dur: 1.6 });
  s.label({ text: "EVALUATION SETTING", pos: [-4, .05, 0], color: "gold", size: .18, at: .4 });

  s.beat("result", "The ranking of explainers changes with the configuration. Some map shapes are more sensitive."); B[2] = s.now;
  bars.setv(0, .4, { text: "#2", color: "pink", at: .6 }); bars.setv(1, .62, { text: "#1", color: "mint", at: .6 });
  s.label({ text: "RANK FLIPS", pos: [3, 4.95, 0], color: "pink", size: .26, at: 1.6 });

  s.beat("limit", "The abstract gives no numbers. It studies alignment metrics on 2D and 3D data, not human judgement."); B[3] = s.now;
  s.shot([-.6, 2.5, 0], 14.5);
  s.fence({ pos: [-.6, -.4, -.4], w: 12.4, h: 6, inside: "XAI method × mask type × metric × soft/hard × threshold", outside: ["how often rankings flip", "agreement with human experts"], at: .4 });
  s.try("Score Grad-CAM and Integrated Gradients against box masks with IoU at 5 thresholds and a soft pointing game. Count rank flips.", "laptop · 2 hours");
});

/* Explainability matters: The effect of liability rules on the healthcare sector */
RUSH.scene("139994", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], y = 1.5, xa = -3.6, xb = 3.6;
  const p = s.prompt({ pos: [0, 5.45, 0], w: 4.5, size: .21, title: "AI SYSTEM · TOY EXAMPLE", text: "Diagnosis: start treatment B.", at: .3 });
  s.custom((g, t, A) => {
    const set = up(t, B[2] + .6, 1.2), wob = (1 - set) * (Math.sin(g.time * 2.3) * .55 + Math.sin(g.time * 3.7) * .3), x = wob * 2.6 + set * .6;
    g.line([xa, y, 0], [xb, y, 0], "glass", .04, A, false);
    [[xa, "AI MAKER"], [xb, "DOCTOR · HOSPITAL"]].forEach(([q, n]) => { g.ball([q, y, 0], .14, "violet", A); g.text([q, y - .5, 0], n, .21, { color: "text", font: "mono", weight: 700, alpha: A }); });
    g.ball([x, y, .1], .24, set > .5 ? "mint" : "gold", A); g.dot([x, y, .1], .7, set > .5 ? "mint" : "gold", A * .3);
    g.text([0, y + .75, 0], set > .5 ? "LIABILITY: ASSIGNABLE BY A RULE" : "LIABILITY ?", .24, { color: set > .5 ? "mint" : "gold", font: "mono", weight: 700, alpha: A * up(t, 1.6, .5) });
    const kb = up(t, 2.4, .5); g.text([0, 2.95, 0], "✗ bad outcome for the patient", .21, { color: "red", font: "mono", weight: 700, alpha: A * kb, bg: true });
  });
  const mode = s.label({ text: "ORACLE: answer, no reasons", pos: [0, 5.8, 0], color: "pink", size: .21, at: 1 });
  s.shot([0, 3.15, 0], 12.5, { pitch: 0, dur: 0 });

  s.beat("case", "An AI gives a diagnosis without reasons. The outcome is bad. Is the doctor liable, or the maker?");
  s.beat("experiment", "The authors compare two extremes: an Oracle with no explanation, and an AI Colleague that explains."); B[1] = s.now;
  mode.say("AI COLLEAGUE: answer + reasons", { color: "mint", at: .6 });
  p.answer("Because: marker X is high and scan shows Y.", { color: "mint", at: 1.2 });
  s.label({ text: "the doctor can now check the reasoning", pos: [0, 3.42, 0], color: "mint", size: .19, at: 3 });

  s.beat("result", "They argue: with explanations, the law can assign responsibility between doctor and maker."); B[2] = s.now;
  s.label({ text: "DEPENDS ON: level of automation · explainability", pos: [0, .25, 0], color: "muted", size: .19, at: 2 });

  s.beat("limit", "A legal perspective on two extreme cases, with no data. No specific liability rule is tested."); B[3] = s.now;
  s.shot([0, 2.9, 0], 15, { pitch: 0 });
  s.fence({ pos: [0, -.2, -.4], w: 11.6, h: 6.4, inside: "argument · Oracle vs AI Colleague", outside: ["real court cases", "effect on defensive medicine (care driven by fear of lawsuits)"], at: .4 });
  s.try("Give an LLM a clinical vignette, once with and once without the AI's rationale. Ask who it holds responsible and compare the answers.", "API credits · ~$5");
});

/* Comparing Explanations is not Enough, Explain the Change: New Standards are Needed to Explain Behavioral Shifts in LLMs */
RUSH.scene("139995", (s) => {
  s.at("training");
  const a = s.tower({ layers: 4, tokens: ["…", "…", "…"], cw: .8, pos: [-4.6, 0, 0], label: "REFERENCE MODEL" });
  const b = s.tower({ layers: 4, tokens: ["…", "…", "…"], cw: .8, pos: [.6, 0, 0], label: "UPDATED MODEL" });
  s.shot([-2, 2.3, 0], 10.5, { pitch: 0, dur: 0 });

  s.beat("case", "After fine-tuning, the same prompt gets a different answer. The behaviour has shifted.");
  a.flow({ col: "all", at: .4 }); a.out("answer A", { color: "violet", size: .3, at: 1.6 });
  s.orb({ from: [-2.9, 2, 0], to: [-1.1, 2, 0], color: "gold", label: "fine-tune", arc: .6, at: 2, dur: 1.2 });
  b.flow({ col: "all", at: 3 }); b.out("answer B", { color: "blue", size: .3, at: 4.2 });
  s.label({ text: "TOY EXAMPLE", pos: [-2, .1, 0], color: "muted", size: .17 });

  s.beat("experiment", "Explaining each checkpoint alone and comparing misses the transition. XAIDelta explains the shift.", 6);
  a.light({ layer: 1, color: "violet", label: "explanation 1", at: .4, hold: 2.2 }); b.light({ layer: 2, color: "violet", label: "explanation 2", side: 1, at: .7, hold: 1.9 });
  s.label({ text: "compare two static pictures?", pos: [-2, 4.2, 0], color: "pink", size: .2, at: 1.2 }).hide({ at: 3 });
  s.arrow({ from: [-3.5, 3.45, .3], to: [-.5, 3.45, .3], color: "mint", label: "explain this", labelAt: .5, labelOff: [0, .34, 0], w: .08, at: 3.4 });

  s.beat("result", "The paper sets four requirements for such explainers and compiles a first transition report.");
  s.shot([.6, 2.4, 0], 14.5, { pitch: 0 });
  s.prompt({ pos: [5.6, 4.3, 0], w: 3.7, size: .21, title: "TRANSITION REPORT", text: "For the shift A → B:", at: .5 });
  ["comparability", "validity", "actionability", "monitoring"].forEach((n, i) => s.label({ text: "□ " + n, pos: [4.2, 3.05 - i * .5, .1], align: "left", color: "mint", size: .21, at: 1.3 + i * .35 }));

  s.beat("limit", "A position paper. Its evidence is a few illustrative experiments, with no numbers in the abstract.");
  s.shot([.6, 2.2, 0], 16, { pitch: 0 });
  s.fence({ pos: [.6, -.3, -.4], w: 13.6, h: 5.6, inside: "proposal + illustrative experiments", outside: ["an explainer that meets all four", "use in a real audit"], at: .4 });
  s.try("Fine-tune a small model until one behaviour flips. Train a crosscoder on both checkpoints and test if its exclusive latents cause the flip.", "1 GPU · 2 days");
});

/* The Dead Salmons of AI Interpretability: The Need for a Statistical Inference Perspective */
RUSH.scene("140002", (s) => {
  s.at("explain");
  const F = [-4.7, 2.9, 0], G = (x, m, sd) => Math.exp(-((x - m) ** 2) / (2 * sd * sd));
  s.custom((g, t, A) => {
    circle(g, F, 1.75, "glass", .05, A * .6); circle(g, F, 1.55, "glass", .015, A * .4);
    const pts = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283; pts.push([F[0] - .15 + Math.cos(a) * 1.0, F[1] + Math.sin(a) * .38, 0]); }
    g.path(pts, "violet", .035, A); g.path([[F[0] + .8, F[1], 0], [F[0] + 1.3, F[1] + .4, 0], [F[0] + 1.3, F[1] - .4, 0], [F[0] + .8, F[1], 0]], "violet", .035, A);
    g.dot([F[0] - .8, F[1] + .1, 0], .05, "text", A);
    const k = up(t, 1.6, .6); g.ball([F[0] - .45, F[1] + .05, .05], .1 * k, "pink", A * k); g.dot([F[0] - .45, F[1] + .05, .05], .5, "pink", A * k * (.4 + .2 * Math.sin(g.time * 4)));
    g.text([F[0] - .2, F[1] + .75, 0], "\"brain activity\"", .19, { color: "pink", font: "mono", weight: 700, alpha: A * k, bg: true });
  });
  s.label({ text: "DEAD SALMON IN AN MRI SCANNER", pos: [F[0], .65, 0], color: "muted", size: .18 });
  s.shot([-4.2, 2.8, 0], 8.5, { dur: 0 });

  s.beat("case", "A dead salmon in an MRI scanner showed \"brain activity\" for social emotions. The statistics were wrong.");
  s.beat("experiment", "Attribution, probes, SAEs and causal analyses also give plausible explanations for random networks.", 6);
  s.shot([-2, 2.8, 0], 13);
  const m = s.tower({ layers: 5, tokens: ["…", "…", "…"], cw: .8, pos: [.2, 0, 0], label: "RANDOMLY INITIALIZED NETWORK", at: .3 });
  m.flow({ col: "all", at: 1 });
  m.node({ col: 0, layer: 1, color: "pink", at: 2 }); m.node({ col: 2, layer: 3, color: "pink", label: "\"feature\"", at: 2.5 });
  m.attend({ from: 0, to: 2, layer: 2, color: "pink", label: "\"circuit\"", at: 3.1 });

  s.beat("result", "The position: treat an explanation as a statistical estimate and test it against an explicit null.");
  s.shot([.4, 2.8, 0], 16.5);
  const pl = s.plot({ pos: [4.1, 1.3, 0], w: 3.6, h: 2.4, x: "EXPLANATION SCORE", y: "RANDOM NETWORKS", title: "SCHEMATIC", noTicks: true, at: .4, series: [{ fn: (x) => .9 * G(x, .5, .16), color: "violet", label: "" }] });
  pl.mark({ x: .62, label: "YOUR FINDING", color: "pink", at: 2.4 });
  s.label({ text: "inside the null: not evidence", pos: [5.9, .25, 0], color: "pink", size: .19, at: 3.2 });

  s.beat("limit", "A position paper. No new test is benchmarked, and which queries are identifiable stays open.");
  s.shot([.4, 2.6, 0], 18);
  s.fence({ pos: [.6, -.2, -.4], w: 15.6, h: 5.6, inside: "argument + examples from the literature", outside: ["a ready statistical test for circuits", "identifiability of common queries"], at: .4 });
  s.try("Run your probe or SAE pipeline on 20 randomly initialized copies of the model. Report where the trained model falls in that null.", "1 GPU · 1 day");
});

/* Mechanistic Interpretability Needs Philosophy */
RUSH.scene("140011", (s) => {
  s.at("explain");
  const nodes = [[-2.2, -1.2], [-.8, -1.3], [.9, -1.2], [-1.6, -.1], [.2, -.2], [1.7, 0], [-.7, .9], [1, 1], [.1, 1.9]].map(([x, y]) => ({ pos: [x, y, 0] }));
  const gr = s.graph({ pos: [-2.6, 2.8, 0], flat: true, nodes, edges: [[0, 3], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]], label: "A CIRCUIT REPORTED IN A MODEL", labelY: 2 });
  s.shot([-2.6, 3, 0], 10.5, { dur: 0 });

  s.beat("case", "An interpretability paper reports a mechanism. The claim rests on assumptions that stay unstated.");
  gr.select([1, 4, 7, 8], { color: "mint", label: "\"the mechanism\"", at: .8 });
  gr.pulse([1, 4, 7, 8], { color: "mint", loop: true, at: 1.6 });

  s.beat("experiment", "The paper examines what such claims assume, with tools from the philosophy of science.");
  s.shot([-.6, 2.8, 0], 12.5);
  [["ASSUMPTIONS", 4.2], ["CONCEPTS", 3], ["EXPLANATORY STRATEGIES", 1.8]].forEach(([n, y], i) => {
    s.arrow({ from: [2.3, y, 0], to: [-.5, 2.9 + (y - 3) * .35, 0], color: "gold", at: .6 + i * .7 });
    s.label({ text: n, pos: [2.5, y, 0], align: "left", color: "gold", size: .23, bg: true, at: .6 + i * .7 });
  });
  s.label({ text: "IMPLICIT IN THE RESEARCH", pos: [4.2, 4.95, 0], color: "muted", size: .18, at: .5 });

  s.beat("result", "Three open problems from the MI literature serve as examples of what philosophy can clarify.");
  s.shot([.6, 2.8, 0], 15);
  s.stat({ text: "3", sub: "OPEN MI PROBLEMS\nWORKED AS EXAMPLES", pos: [7, 3.2, 0], size: .9, at: .8 });

  s.beat("limit", "A position paper with no experiments. The abstract does not name the three problems.");
  s.shot([.8, 2.6, 0], 17);
  s.fence({ pos: [.8, .2, -.4], w: 15, h: 5.2, inside: "conceptual analysis", outside: ["empirical test of any proposal", "the ethical questions it raises"], at: .4 });
  s.try("Take one circuit paper. List every step where \"the mechanism\" is asserted and what alternative circuit the evidence fails to exclude.", "an afternoon · no compute");
});

/* A New Perspective on XAI: Scientific Theory Building for Auditable Artefacts */
RUSH.scene("140037", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], X = [-4.3, 0, 4.3], who = ["DEVELOPER", "AUDITOR", "USER"], yc = 3.9, S0 = [0, .5, 0];
  s.custom((g, t, A) => {
    const ke = up(t, B[1] + .3, .8), dim = 1 - .65 * ke;
    X.forEach((x, i) => {
      g.text([x, yc + 1.05, 0], who[i] + " ?", .21, { color: "gold", font: "mono", weight: 700, alpha: A });
      card(g, [x, yc, 0], 1.9, 1.3, "violet", A * dim);
      if (i === 0) for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) rect(g, x - .45 + a * .32, yc - .45 + b2 * .32, x - .19 + a * .32, yc - .19 + b2 * .32, .02, rgba("violet", .15 + .6 * hash(a * 3 + b2)), null, A * dim);
      if (i === 1) for (let a = 0; a < 4; a++) rect(g, x - .55 + a * .3, yc - .45, x - .35 + a * .3, yc - .45 + .25 + .65 * hash(a + 2), .02, rgba("violet", .6), null, A * dim);
      if (i === 2) for (let a = 0; a < 3; a++) g.line([x - .6, yc + .3 - a * .3, .02], [x + .6 - a * .25, yc + .3 - a * .3, .02], "violet", .04, A * dim * .8, false);
      const kq = up(t, B[1] + 1.6 + i * .3, .8); if (kq > 0) { g.curve([x, yc - .7, 0], [x * .6, 2.2, .3], [x * .22, 1.75, 0], "gold", .025, A * .8, kq); }
    });
    const n = t > B[2] ? 7 : t > B[1] + .8 ? 3 + Math.floor(clamp((t - B[1] - .8) / 1.2) * 2) : 0;
    for (let i = 0; i < n; i++) rect(g, -1.3, S0[1] + i * .19, 1.3, S0[1] + i * .19 + .13, 0, rgba("mint", .45), rgba("mint", .9), A);
    if (ke > 0) g.text([0, .15, 0], "ONE MAINTAINED STORE OF EXPLANATORY CLAIMS", .18, { color: "mint", font: "mono", weight: 700, alpha: A * ke });
  });
  s.label({ text: "ISOLATED METHOD OUTPUTS · TOY EXAMPLE", pos: [0, 2.85, 0], color: "muted", size: .18, at: .8 }).hide({ at: 5.6 });
  s.shot([0, 3.2, 0], 12.5, { dur: 0 });

  s.beat("case", "Each stakeholder asks a different question about a black-box model. Each gets an isolated plot.");
  s.beat("experiment", "Proposal: one maintained body of explanatory claims, like a scientific theory, queried by all."); B[1] = s.now;
  s.shot([0, 2.8, 0], 13);
  s.label({ text: "query interfaces", pos: [3.9, 2.1, 0], color: "gold", size: .18, at: 2.4 });

  s.beat("result", "Constructive Empiricism, a philosophy of science, supplies three requirements for this artefact."); B[2] = s.now;
  s.shot([0, 2.6, 0], 14.5);
  ["EMPIRICAL ADEQUACY", "ACCEPTANCE AS COMMITMENT", "PRAGMATIC VIRTUES"].forEach((n, i) => s.label({ text: n, pos: [1.8, .6 + (2 - i) * .52, 0], align: "left", color: "mint", size: .2, bg: true, at: .8 + i * .5 }));

  s.beat("limit", "A position paper. The abstract describes requirements. No such artefact is built or evaluated."); B[3] = s.now;
  s.shot([0, 2.5, 0], 16);
  s.fence({ pos: [0, -.35, -.4], w: 13.4, h: 6, inside: "conceptual proposal", outside: ["a working implementation", "use in a real audit"], at: .4 });
  s.try("For one small model, keep a versioned file of tested claims with their evidence. Answer three different audit questions from it alone.", "laptop · 1 day");
});

/* xWhy: Causal Learning from Explanations */
RUSH.scene("149735", (s) => {
  s.at("data");
  const B = [0, NEVER, NEVER, NEVER], P = [-2.8, 2.5, 0], X = [P[0] - 2, P[1] + .9, 0], Y = [P[0] + 2, P[1] + .9, 0], Z = [P[0], P[1] - 1.3, 0];
  const gr = s.graph({ pos: P, flat: true, nodeR: .17, nodes: [{ label: "X", pos: [-2, .9, 0] }, { label: "Y", pos: [2, .9, 0] }, { label: "Z", pos: [0, -1.3, 0] }], edges: [[0, 1], [1, 2]], label: "CAUSAL GRAPH · TOY EXAMPLE", labelY: 2.1 });
  s.custom((g, t, A) => {
    const kq = up(t, 1.2, .5) * (1 - up(t, B[1] + 2.4, .4)); g.text([P[0], Y[1] + .45, 0], "X → Y   or   Y → X ?", .22, { color: "gold", font: "mono", weight: 700, alpha: A * kq, bg: true });
    const k = up(t, B[1] + 2.4, .8); if (k > 0) g.arrow(add(X, [.3, 0, .1]), mix3(add(X, [.3, 0, .1]), add(Y, [-.3, 0, .1]), k), "mint", .07, A);
    const kr = up(t, B[2] + 2.6, .5); if (kr > 0) cross(g, [2.2, .85, .2], .2 * kr, A, .05);
    const kt = up(t, B[2] + 1.4, .6); if (kt > 0) g.line([1.3, 1.7, 0], mix3([1.3, 1.7, 0], [P[0] + 1.2, P[1] - .1, 0], kt), "pink", .03, A * (1 - .6 * kr), true, [.12, .1]);
  });
  s.shot([-2.8, 2.6, 0], 9, { pitch: 0, dur: 0 });

  s.beat("case", "Observational data alone often cannot tell X → Y from Y → X.");
  s.beat("experiment", "xWhyL turns an explanation into a learning signal that adds to the data and orients the edge.", 6); B[1] = s.now;
  s.shot([-.4, 2.7, 0], 12.5, { pitch: 0 });
  s.prompt({ pos: [3.5, 4.6, 0], w: 4, size: .21, title: "EXPERT EXPLANATION", text: "Y happened because of X.", at: .4 });
  s.orb({ from: [1.6, 3.9, 0], to: [P[0], Y[1], .1], color: "gold", arc: .5, at: 1.4, dur: 1 }).hide({ at: 2.5 });

  s.beat("result", "A wrong explanation pulls against the data. Under proven conditions it is rejected, not absorbed.", 6); B[2] = s.now;
  s.prompt({ pos: [3.5, 2.2, 0], w: 4, size: .21, title: "WRONG EXPLANATION", text: "Y happened because of Z.", color: "pink", at: .4 });
  s.label({ text: "CAUSAL TUG-OF-WAR\nthe data disagree", pos: [-.2, 1.15, 0], color: "pink", size: .2, at: 1.6 });
  s.label({ text: "REJECTED", pos: [3.5, .85, .2], color: "red", size: .22, bg: true, at: 2.8 });

  s.beat("limit", "The guarantee needs the stated conditions. The abstract gives no numbers for the interactive method."); B[3] = s.now;
  s.shot([-.2, 2.5, 0], 14.5, { pitch: 0 });
  s.fence({ pos: [-.2, -.35, -.4], w: 12.4, h: 5.6, inside: "theory + Causal Interactive Learning", outside: ["explanations written by LLMs", "large real-world graphs"], at: .4 });
  s.try("Simulate a 5-variable linear SCM. Run PC, then add edge-direction hints, some of them wrong, and count how many wrong hints the data veto.", "laptop · 2 hours");
});

/* In search of a definition of importance: Do attributions capture it? */
RUSH.scene("151550", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], hx = -2.6, hy = 2.7, c = .4;
  const bl = (cx, cy, sd) => (r, q) => Math.exp(-(((q / 8 - cx) ** 2 + (r / 8 - cy) ** 2) / (2 * sd * sd)));
  const h = s.heat({ rows: 9, cols: 9, cell: c, picture: (r, q) => Math.max(bl(.25, .3, .12)(r, q), bl(.72, .7, .12)(r, q)) * .8, pos: [hx, hy, 0], label: "INPUT IMAGE" });
  const box = (g, c0, r0, n, col, a, name, side) => { const x0 = hx + (c0 - 4.5) * c, x1 = x0 + n * c, y1 = hy + (4.5 - r0) * c, y0 = y1 - n * c, P = [[x0, y0, .25], [x1, y0, .25], [x1, y1, .25], [x0, y1, .25]];
    P.forEach((p, i) => g.line(p, P[(i + 1) % 4], col, .045, a, false)); g.text([side > 0 ? x1 + .15 : x0 - .15, (y0 + y1) / 2, .25], name, .19, { color: col, font: "mono", weight: 700, alpha: a, align: side > 0 ? "left" : "right", bg: true }); };
  s.custom((g, t, A) => {
    const k1 = up(t, B[1] + .6, .6), k2 = up(t, B[1] + 1.5, .6), miss = up(t, B[2] + 1.6, .6);
    if (k1 > 0) box(g, 1, 1, 3, "mint", A * k1, "contribution type 1", -1);
    if (k2 > 0) box(g, 5, 5, 3, miss > .5 ? "pink" : "mint", A * k2, miss > .5 ? "type 2: missed" : "contribution type 2", 1);
  });
  s.shot([-2.6, 2.7, 0], 9.5, { dur: 0 });

  s.beat("case", "An attribution map marks a region as important. Important in which sense?");
  h.map((r, q) => .5 * bl(.5, .5, .16)(r, q), { color: "violet", label: "ATTRIBUTION: \"IMPORTANT\"", at: .8 });

  s.beat("experiment", "The authors define two types of contribution a region can have, and verify them before scoring."); B[1] = s.now;
  s.shot([-2.6, 2.7, 0], 12.5);
  h.map("none", { at: .2, dur: .6 });
  s.label({ text: "ESTABLISHED FIRST · VERIFIED", pos: [hx, .45, 0], color: "mint", size: .19, at: 2.4 });

  s.beat("result", "Scored against verified contributions, current attribution methods are unreliable."); B[2] = s.now;
  s.shot([-1.2, 2.7, 0], 14);
  h.map((r, q) => .55 * bl(.3, .38, .13)(r, q), { color: "violet", label: "ATTRIBUTION MAP · SCHEMATIC", at: .5 });
  s.label({ text: "RESULTS DIFFER STRONGLY\nBETWEEN MODEL BEHAVIOURS", pos: [3.4, 4.1, 0], color: "pink", size: .21, at: 2.6 });

  s.beat("limit", "The abstract names no methods, models or numbers, and does not say what the two types are."); B[3] = s.now;
  s.shot([-1, 2.5, 0], 15.5);
  s.fence({ pos: [-1, -.1, -.4], w: 13.4, h: 5.6, inside: "a framework with verified contributions", outside: ["which methods fail, and by how much", "non-image inputs"], at: .4 });
  s.try("Train a small CNN on images where a planted patch alone decides the label. Check if Integrated Gradients ranks that patch first.", "1 GPU · an afternoon");
});

/* Beyond Proxy Metrics: MLLM-Based Human Surrogate Evaluation for Explainable AI */
RUSH.scene("152905", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], hx = -4.9, hy = 2.8, yh = 3.9, ym = 1.7, mx = (i) => -1.6 + i * .72;
  s.heat({ rows: 7, cols: 7, cell: .36, picture: "blob", map: (r, c) => .5 * Math.exp(-(((c / 6 - .5) ** 2 + (r / 6 - .5) ** 2) / .06)), color: "violet", pos: [hx, hy, 0], label: "AN EXPLANATION TO JUDGE" });
  s.custom((g, t, A) => {
    for (let i = 0; i < 5; i++) { const p = [-1.6 + i * .9, yh, 0]; g.ball(p, .15, "gold", A); g.line(add(p, [0, -.15, 0]), add(p, [0, -.5, 0]), "gold", .05, A * .8, false); }
    g.text([.2, yh + .55, 0], "HUMAN PARTICIPANTS", .19, { color: "gold", font: "mono", weight: 700, alpha: A });
    const km = up(t, B[1] + .4, .8); if (km <= 0) return;
    for (let i = 0; i < 9; i++) { const k = up(t, B[2] + .5 + i * .15, .5), p = [mx(i), ym, 0], best = i === 3 || i === 6;
      rect(g, p[0] - .22, ym - .22, p[0] + .22, ym + .22, 0, rgba(k > .5 ? "mint" : "violet", best && k > .5 ? .7 : .3), rgba(k > .5 ? "mint" : "violet", .9), A * km);
      const ka = up(t, B[1] + 1.6 + i * .12, .6); if (ka > 0) g.line([p[0], ym + .3, 0], mix3([p[0], ym + .3, 0], [-1.6 + (i % 5) * .9, yh - .6, 0], ka), k > .5 ? "mint" : "glass", .014, A * .6, false); }
    g.text([1.3, ym - .55, 0], "9 MLLM APIS", .19, { color: "violet", font: "mono", weight: 700, alpha: A * km });
  });
  s.shot([-1.9, 2.8, 0], 11.5, { dur: 0 });

  s.beat("case", "Human studies are the standard test of an explanation, but costly. Proxy metrics say little about use.");
  s.beat("experiment", "Nine MLLM APIs answer the same purpose-grounded questions as human participants."); B[1] = s.now;
  s.shot([-.4, 2.8, 0], 13.5);
  s.label({ text: "same questions,\ncompare answers", pos: [4.7, 3, 0], color: "muted", size: .19, at: 2.4 });

  s.beat("result", "All nine models trend with the human answers. GPT-5 mini aligns best overall."); B[2] = s.now;
  s.shot([-.2, 2.7, 0], 14.5);
  s.label({ text: "GPT-5 mini\nclosest to users", pos: [mx(3) - .5, .45, 0], color: "mint", size: .19, bg: true, at: 2 });
  s.label({ text: "GPT-5\nbest on complex visual tasks", pos: [mx(6) + 1.6, .45, 0], color: "mint", size: .19, bg: true, at: 2.6 });
  s.label({ text: "5 PURPOSE AREAS TESTED", pos: [4.7, 4.45, 0], color: "muted", size: .18, at: 1 });

  s.beat("limit", "The abstract gives no agreement numbers. The authors say this complements user tests, not replaces them."); B[3] = s.now;
  s.shot([-.4, 2.5, 0], 16);
  s.fence({ pos: [-.4, -.45, -.4], w: 13.6, h: 5.9, inside: "9 MLLM APIs · 5 purpose areas", outside: ["how close the agreement is", "open-weight judges"], at: .4 });
  s.try("Take a published XAI user study with released stimuli. Ask an open VLM the same questions and correlate its answers with the humans'.", "API credits · ~$10");
});

/* Imperfect Influence, Reliable Rankings: A Theory of TRAK for Data Attribution */
RUSH.scene("153488", (s) => {
  s.at("data");
  const B = [0, NEVER, NEVER, NEVER];
  const pl = s.plot({ pos: [-4.6, 1, 0], w: 4.6, h: 3.3, x: "TRUE INFLUENCE OF A TRAINING EXAMPLE", y: "TRAK ESTIMATE", title: "SCHEMATIC", noTicks: true, at: .2, series: [{ fn: (x) => x, color: "glass", w: .015, label: "exact" }] });
  const pts = []; for (let i = 0; i < 26; i++) { const hi = i < 8, x = hi ? .68 + hash(i * 3.1) * .27 : .05 + hash(i * 5.3) * .4; pts.push({ hi, x, y: clamp(hi ? x * .55 + .2 + gauss(i * 2.2) * .07 : x * .35 + .04 + gauss(i * 4.1) * .06, .02, .98) }); }
  s.custom((g, t, A) => {
    const sep = up(t, B[2] + .5, .8);
    pts.forEach((q, i) => { const k = up(t, 1 + i * .06, .4); if (k <= 0) return; const p = pl.w(pl.XY(q.x, q.y), t), d = pl.w(pl.XY(q.x, q.x), t);
      g.line(p, d, "pink", .014, A * k * .55 * (1 - .6 * sep), false); g.ball(p, .075 * k, q.hi && sep > .5 ? "mint" : "violet", A); });
    if (sep > 0) { const a = pl.w(pl.XY(0, .47), t), b = pl.w(pl.XY(1, .47), t); g.line(a, mix3(a, b, sep), "mint", .035, A, true, [.16, .12]); }
  });
  s.label({ text: "pink = error of one score", pos: [-1.3, 1.55, .1], color: "pink", size: .17, at: 2.6 });
  s.shot([-2.2, 2.8, 0], 9.5, { dur: 0 });

  s.beat("case", "TRAK scores how much each training example influenced a prediction. Single scores can be far off.");
  s.beat("experiment", "The paper bounds the error of each approximation inside TRAK."); B[1] = s.now;
  s.shot([-.6, 2.8, 0], 13);
  s.label({ text: "① model ≈ kernel machine", pos: [1.2, 3.9, 0], align: "left", color: "gold", size: .21, bg: true, at: .6 });
  s.label({ text: "② leave-one-out ≈ a closed form", pos: [1.2, 3.2, 0], align: "left", color: "gold", size: .21, bg: true, at: 1.4 });
  s.label({ text: "each step adds error", pos: [1.2, 2.5, 0], align: "left", color: "pink", size: .19, at: 2.4 });

  s.beat("result", "The errors can be large, yet highly influential examples stay separated from weak ones."); B[2] = s.now;
  s.label({ text: "HIGH-INFLUENCE GROUP\nSTAYS ABOVE THE REST", pos: [1.2, 1.3, 0], align: "left", color: "mint", size: .21, at: 1.6 });

  s.beat("limit", "Theory with simulations and empirical checks. The abstract gives no error sizes or conditions."); B[3] = s.now;
  s.shot([-.6, 2.6, 0], 15);
  s.fence({ pos: [-.4, .1, -.4], w: 12.6, h: 5.2, inside: "TRAK · theory + simulations", outside: ["exact influence values", "other attribution methods"], at: .4 });
  s.try("On a small MLP, compute true leave-one-out effects for 200 examples by retraining. Compare with TRAK scores: error and rank overlap.", "1 GPU · 1 day");
});

/* Explanation Mechanism Influences Human Reliance on Reinforcement Learning Agents */
RUSH.scene("156138", (s) => {
  s.at("explain");
  const B = [0, NEVER, NEVER, NEVER], cx = [-.6, 2.7], ry = [3.2, 2.3, 1.4], rows = ["SHAPLEY", "SALIENCY", "AAA · reward decomposition"];
  const cells = [[["cautious", "violet"], ["cautious", "violet"]], [["adopts more", "violet"], ["adopts more too", "pink"]], [["adopts most", "mint"], ["still over-relies", "pink"]]];
  s.prompt({ pos: [-3.6, 5.75, 0], w: 4.2, size: .2, title: "RL AGENT · TOY EXAMPLE", text: "Recommended action: turn left.", answer: "Adopt or override?", color: "gold", at: .3 });
  s.custom((g, t, A) => {
    const kh = up(t, B[1] + .3, .6); if (kh <= 0) return;
    ["ACTION IS OPTIMAL", "ACTION IS SUBOPTIMAL"].forEach((n, j) => g.text([cx[j], 3.95, 0], n, .17, { color: "muted", font: "mono", weight: 700, alpha: A * kh }));
    rows.forEach((n, i) => {
      const kr = up(t, B[1] + .8 + i * .5, .6); g.text([-2.3, ry[i], 0], n, .2, { color: i === 2 ? "mint" : "text", font: "mono", weight: 700, alpha: A * kr, align: "right" });
      cells[i].forEach(([txt, c], j) => { const last = i === 2 && j === 1, kc = last ? up(t, B[3] + .6, .6) : up(t, B[2] + .4 + i * .5 + j * .2, .6);
        card(g, [cx[j], ry[i], 0], 3, .68, kc > .3 ? c : "glass", A * kr); g.text([cx[j], ry[i], .02], txt, .2, { color: c, font: "mono", weight: 700, alpha: A * kc }); });
    });
    g.text([1, .7, 0], "DOES THE HUMAN ADOPT THE ADVICE?", .17, { color: "muted", font: "mono", weight: 700, alpha: A * kh });
  });
  s.shot([-3.6, 4.6, 0], 11, { pitch: 0, dur: 0 });

  s.beat("case", "An RL agent recommends an action. The human must adopt it or override it, again and again.");
  s.beat("experiment", "Same policy, same task, 100 participants. Only the explanation mechanism changes."); B[1] = s.now;
  s.shot([-1.2, 3.1, 0], 12.5, { pitch: 0 });

  s.beat("result", "Saliency raises adoption even of bad actions. AAA improves detection of good advice by 89%.", 6); B[2] = s.now;
  s.shot([.6, 3.1, 0], 15.5, { pitch: 0 });
  s.stat({ text: "+89%", sub: "DETECTION OF APPROPRIATE ADVICE\nAAA VS NO EXPLANATION · 70 PEOPLE", pos: [6.6, 2.9, 0], size: .7, at: 2.6 });

  s.beat("limit", "AAA does not remove over-reliance on suboptimal advice. Two studies, with 100 and 70 participants."); B[3] = s.now;
  s.shot([.8, 3, 0], 17, { pitch: 0 });
  s.fence({ pos: [.9, .25, -.4], w: 15.2, h: 5.8, inside: "2 controlled user studies · 1 policy, 1 task", outside: ["other tasks and agents", "expert users"], at: .4 });
  s.try("Train a DQN with decomposed rewards on a gridworld. Show per-component advantage of the chosen action beside a saliency map.", "laptop · 1 day");
});

/* B-XAIC Dataset: Benchmarking Explainable AI for Graph Neural Networks Using Chemical Data */
RUSH.scene("139598", (s) => {
  s.at("explain");
  const hex = [0, 1, 2, 3, 4, 5].map((i) => ({ pos: [Math.cos(i * Math.PI / 3 + Math.PI / 6) * 1.05 - 1, Math.sin(i * Math.PI / 3 + Math.PI / 6) * 1.05, 0] }));
  const nodes = hex.concat([{ pos: [.95, .95, 0] }, { pos: [1.95, .55, 0], label: "N" }, { pos: [2.6, 1.35, 0], label: "O" }, { pos: [2.5, -.4, 0], label: "O" }, { pos: [-3, 0, 0] }, { pos: [-3.9, .75, 0] }]);
  const gr = s.graph({ pos: [-2.2, 2.7, 0], flat: true, nodeR: .14, nodes, edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7], [7, 8], [7, 9], [3, 10], [10, 11]], label: "A REAL MOLECULE · TOY DRAWING", labelY: 1.9 });
  s.shot([-2.4, 2.8, 0], 10, { dur: 0 });

  s.beat("case", "This molecule has its label for a known reason: one specific substructure.");
  gr.select([7, 8, 9], { color: "mint", label: "known rationale", fadeRest: .6, at: 1 });

  s.beat("experiment", "Train a GNN on the task, run an explainer, and compare its atoms with the known rationale.", 6);
  s.shot([-1, 2.8, 0], 12.5);
  gr.select([2, 3, 10, 11], { color: "pink", label: "explainer's atoms", fadeRest: .6, at: 1.2 });
  s.label({ text: "OVERLAP WITH THE RATIONALE\n= FAITHFULNESS, MEASURED DIRECTLY", pos: [3.4, 4.5, 0], color: "muted", size: .19, at: 3 });

  s.beat("result", "On these real molecules and tasks, existing GNN explainers show clear limitations.");
  s.label({ text: "EXISTING EXPLAINERS:\nOFTEN OFF THE RATIONALE", pos: [3.4, 1.3, 0], color: "pink", size: .22, at: 1 });

  s.beat("limit", "The abstract gives no scores and names no explainers. The benchmark covers molecules only.");
  s.shot([-.8, 2.6, 0], 14.5);
  s.fence({ pos: [-.8, .2, -.4], w: 12.6, h: 5.3, inside: "B-XAIC · molecular graphs · several tasks", outside: ["which explainer is best", "non-chemical graphs"], at: .4 });
  s.try("Label molecules by the presence of a nitro group, train a GIN, and measure how often GNNExplainer's top atoms fall inside that group.", "1 GPU · an afternoon");
});

})();
