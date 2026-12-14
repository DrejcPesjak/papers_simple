"use strict";
/* Paper Rush scenes, group 1. One RUSH.scene per paper. Helpers are local to this file. */
(function () {
const { clamp, lerp, EASE, hash, rgba } = RUSH.util;
const K = (lt, d = .6) => clamp(lt / d);
/* a glass rectangle centred on c */
const pane = (g, c, w, h, A, stroke = "glass", fill = "rgba(13,11,22,.8)") =>
  g.poly([[c[0] - w / 2, c[1] - h / 2, c[2]], [c[0] + w / 2, c[1] - h / 2, c[2]], [c[0] + w / 2, c[1] + h / 2, c[2]], [c[0] - w / 2, c[1] + h / 2, c[2]]], fill, rgba(stroke, .55), A, .014);
/* a tick or a cross */
const verdict = (g, p, ok, r, A, k = 1) => {
  if (ok) { g.path([[p[0] - r, p[1], p[2]], [p[0] - r * .3, p[1] - r * .7, p[2]], [p[0] + r, p[1] + r * .8, p[2]]], "mint", r * .28, A, k); }
  else { g.line([p[0] - r, p[1] - r, p[2]], [p[0] - r + 2 * r * k, p[1] - r + 2 * r * k, p[2]], "red", r * .28, A); g.line([p[0] - r, p[1] + r, p[2]], [p[0] - r + 2 * r * k, p[1] + r - 2 * r * k, p[2]], "red", r * .28, A); }
};
const T = (g, p, str, size, color, A, o = {}) => g.text(p, str, size, { font: "mono", weight: 700, color, alpha: A, ...o });

/* Reading Between the Dots: Decoding Hidden Computation across Filler Tokens */
RUSH.scene("153275", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 6, tokens: ["Q", ".", ".", ".", ".", "A:"], pos: [-2.6, 0, 0], label: "DEEPSEEK V3 · KIMI K2" });
  const p = s.prompt({ text: "(23 + 48) x 2 = ?  Write only dots, then answer.  . . . .", pos: [3.7, 4.1, 0], w: 4.6, title: "TOY EXAMPLE", at: .2 });
  s.shot([.6, 2.5, 0], 14, { dur: 0 });

  s.beat("case", "The model writes only dots, then gives the correct multi-step answer.");
  m.flow({ col: "all", at: .8 });
  m.out("142", { at: 2.6, color: "mint", col: 5 });
  p.answer("142", { at: 2.9 });

  s.beat("experiment", "Attention routes the question through the dots. Swap the KV cache there and the answer swaps.", 6.5);
  s.shot([-.6, 2.6, 0], 12.5, { yaw: 7 });
  p.hide();
  m.attend({ from: 0, to: 2, layer: 1, at: .4 }); m.attend({ from: 0, to: 3, layer: 2, at: .7 }); m.attend({ from: 3, to: 5, layer: 4, at: 1.2 });
  const src = [3.6, 3.2, 0];
  const kv = s.label({ text: "KV CACHE FROM\nANOTHER EXAMPLE", pos: [3.6, 3.85, 0], color: "gold", at: 2 });
  for (let c = 1; c <= 4; c++) { s.orb({ from: src, to: m.at(c, 2.5), color: "gold", at: 2.5 + c * .2, dur: 1.2 }).hide({ at: 5.6 }); m.flow({ col: c, color: "gold", at: 3.7 + c * .2, dur: .8 }); }
  m.out("other answer", { at: 4.9, color: "gold", col: 5, size: .3 });

  s.beat("result", "With no labels, a decoder reads the intermediate values from the dot positions.", 6);
  s.shot([1.2, 2.6, 0], 15);
  kv.hide();
  m.clear({ type: "attend" }); m.clear({ type: "flow" }); m.flow({ col: "all", at: .2, dur: .8 });
  m.out("142", { at: .6, color: "mint", col: 5 });
  for (let c = 1; c <= 4; c++) m.node({ col: c, layer: 1, color: "violet", r: .1, label: c === 4 ? "early: facts" : "", at: .8 + c * .15 });
  for (let c = 1; c <= 4; c++) m.node({ col: c, layer: 4, color: "mint", r: .1, label: c === 4 ? "late: composed" : "", at: 1.6 + c * .15 });
  s.stat({ text: "80–95%", sub: "INTERMEDIATE VALUES RECOVERED\nLLM JUDGE · NO LABELS · NO TRAINING", pos: [5.6, 2.6, 0], size: .7, at: 2.8 });

  s.beat("limit", "Shown on three task families in two open-weight models. Harder hidden reasoning is not tested.");
  s.shot([1.2, 2.4, 0], 18.5);
  s.fence({ pos: [1.2, -.15, -.4], w: 15.6, h: 5.6, inside: "2 models · facts, arithmetic, strings", outside: ["other models", "longer reasoning chains"], at: .4 });
  s.try("Give a small open model a two-step sum with dot fillers, then logit-lens the dot positions for the intermediate value.", "1 GPU · an afternoon");
});

/* The Curse of Multiple Mediators: Hidden Interaction Effects in Activation Patching */
RUSH.scene("154497", (s) => {
  s.at("attention");
  const m = s.tower({ layers: 6, tokens: ["Mary", "John", "…", "John", "gave", "to"], pos: [-2.6, 0, 0], label: "GPT-2 · IOI · TOY EXAMPLE" });
  s.shot([-2.2, 2.6, 0], 11.5, { dur: 0 });

  s.beat("case", "Patch head A alone: no change. Head B alone: no change. Patch both: the answer flips.", 7.5);
  m.flow({ col: "all", at: .3, dur: 1 });
  m.out("Mary", { at: 1.1, color: "mint", col: 5 });
  m.node({ col: 3, layer: 2, color: "violet", r: .08, label: "head A", side: -1, at: .8 });
  m.node({ col: 5, layer: 4, color: "violet", r: .08, label: "head B", side: 1, at: 1 });
  m.node({ col: 3, layer: 2, color: "gold", r: .12, at: 2, hold: 1 });
  m.node({ col: 5, layer: 4, color: "gold", r: .12, at: 3.6, hold: 1 });
  m.node({ col: 3, layer: 2, color: "gold", r: .12, at: 5.3 }); m.node({ col: 5, layer: 4, color: "gold", r: .12, at: 5.3 });
  m.out("John", { at: 6.1, color: "red", col: 5 });

  s.beat("experiment", "Derive patching from causal mediation. The measured effect is own effect plus interaction.", 6);
  s.shot([.3, 2.6, 0], 13.5);
  m.attend({ from: 3, to: 5, layer: 3, color: "gold", label: "INT", at: .6 });
  const eq = s.custom({ at: .8, draw: (g, lt, A) => {
    const x = 4.6, k1 = EASE.out(K(lt - .2, 1)), k2 = EASE.out(K(lt - 1.3, 1));
    g.box([x, .7, 0], .9, 1.5 * k1, .6, "violet", A);
    if (k2 > 0) g.box([x, .7 + 1.5, 0], .9, 1.3 * k2, .6, "gold", A);
    T(g, [x + .7, 1.45, 0], "own effect", .2, "violet", A * k1, { align: "left" });
    T(g, [x + .7, 2.85, 0], "INT: depends on\nother components", .2, "gold", A * k2, { align: "left" });
    T(g, [x + .4, 4.2, 0], "WHAT PATCHING MEASURES (NIE)", .18, "muted", A);
  } });

  s.beat("result", "Interaction grows with the distance between clean and patched activations. It is zero if affine.", 6);
  s.shot([.6, 2.6, 0], 14);
  eq.hide();
  s.plot({ pos: [3.3, 1.1, 0], w: 3.3, h: 2.5, x: "CLEAN → PATCHED DISTANCE", y: "INTERACTION", title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => .06, color: "violet", label: "affine" }, { fn: (x) => .06 + .8 * x * x, color: "gold", label: "INT" }] });

  s.beat("limit", "Demonstrated on the GPT-2 IOI circuit only. The theory is general, the experiments are one circuit.");
  s.shot([.8, 2.4, 0], 17);
  s.fence({ pos: [.8, -.15, -.4], w: 14.4, h: 5.7, inside: "GPT-2 · IOI circuit", outside: ["other circuits", "larger models"], at: .4 });
  s.try("On GPT-2 IOI, patch two name-mover heads alone and together. Compare the joint effect with the sum.", "laptop · 2 hours");
});

/* Chain-of-Thought Oversight Should Not Treat Faithfulness as Monitorability */
RUSH.scene("140099", (s) => {
  s.at("explain");
  const m = s.tower({ layers: 5, tokens: ["step", "step", "step", "ans"], pos: [-3.6, 0, 0], label: "REASONING MODEL" });
  /* the external monitor: a card that reads the trace and gives a verdict */
  let jury = 0; /* 0 none, 1 fails, 2 works */
  const J = [2.6, 2.6, 0];
  const mon = s.custom((g, lt, A, self, t) => {
    pane(g, J, 2.6, 1.7, A);
    T(g, [J[0], J[1] + .55, .02], "LLM JURY", .2, "text", A);
    T(g, [J[0], J[1] + .22, .02], "EXTERNAL MONITOR", .14, "muted", A);
    g.arrow([-1.2, 3.2, 0], [J[0] - 1.4, J[1] + .1, 0], "glass", .03, A * .7, K(lt - .3, 1));
    T(g, [.05, 3.3, 0], "reads the trace", .15, "muted", A * K(lt - .8));
    const a = t >= tB ? 2 : t >= tA ? 1 : 0, lt2 = t - (a === 2 ? tB : tA);
    if (a) { verdict(g, [J[0] - .7, J[1] - .35, .03], a === 2, .2, A, K(lt2, .5)); T(g, [J[0] - .35, J[1] - .35, .03], a === 2 ? "near-perfect" : "unreliable", .19, a === 2 ? "mint" : "red", A * K(lt2, .5), { align: "left" }); }
  });
  let tA = 1e9, tB = 1e9;
  s.shot([-.4, 2.5, 0], 12.5, { dur: 0 });

  s.beat("case", "Case 1, security bugs: probes confirm the reasoning steps. An LLM jury still cannot judge the result.", 6);
  m.flow({ col: "all", at: .4 });
  for (let c = 0; c < 3; c++) m.node({ col: c, layer: 3, color: "mint", label: c === 2 ? "" : "", at: 1.2 + c * .3 });
  const tag = s.label({ text: "PROBES: STEPS ARE FAITHFUL ✓", pos: [-3.6, 4.5, 0], color: "mint", size: .19, at: 2 });
  tA = s.T({ at: 3.4 });

  s.beat("experiment", "Case 2, authority hints: the monitor detects the behaviour. No compact circuit is found.", 6);
  s.shot([-.4, 2.5, 0], 12.5, { yaw: -7 });
  m.clear({ type: "node" });
  tag.say("CIRCUIT SEARCH: NOTHING COMPACT ✗", { color: "red", at: 2.2 });
  tB = s.T({ at: .8 });
  [[0, 1], [2, 3], [1, 4], [3, 2], [0, 4], [2, 0], [3, 0], [1, 2]].forEach(([c, l], i) => m.node({ col: c, layer: l, color: "pink", r: .09, at: 1.6 + i * .2 }));

  s.beat("result", "Four properties, four kinds of evidence. Having one does not give the next.", 6);
  s.shot([0, 2.9, 0], 14.5);
  m.fadeTo(.3); mon.fadeTo(.3); tag.hide();
  const names = ["VISIBLE", "FAITHFUL", "MONITORABLE", "LOCALIZABLE"], subs = ["trace is shown", "steps match activations", "a monitor recovers it", "a compact circuit exists"];
  s.custom((g, lt, A) => {
    names.forEach((n, i) => {
      const x = -4.8 + i * 3.2, y = 5.3, k = EASE.back(K(lt - .3 - i * .45, .6));
      g.ball([x, y, .5], .2 * k, "mint", A); T(g, [x, y - .5, .5], n, .2, "text", A * clamp(k), { bg: true }); T(g, [x, y - .9, .5], subs[i], .14, "muted", A * clamp(k));
      if (i < 3) { const k2 = K(lt - 2.2 - i * .4, .5); g.line([x + .5, y, .5], [x + 2.7, y, .5], "glass", .02, A * .5 * clamp(k), false, [.1, .1]); verdict(g, [x + 1.6, y, .5], false, .16, A * k2, k2); }
    });
  });

  s.beat("limit", "A position paper. The evidence is two case studies on open-weight reasoning models.");
  s.shot([0, 2.7, 0], 17);
  s.fence({ pos: [0, -.15, -.4], w: 13, h: 6.3, inside: "2 case studies · open-weight reasoning models", outside: ["other tasks and monitors", "closed models"], at: .4 });
  s.try("Probe one CoT step in a small reasoning model, then check if an LLM judge can score the same answers on held-out cases.", "1 GPU + API · ~$10");
});

/* From Outcome to Representation: Tracing Reasoning Mechanisms through Integrated Policy Gradient */
RUSH.scene("148296", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 6, tokens: ["Q", "step1", "step2", "step3", "ans"], cw: 1.2, pos: [0, 0, 0], label: "LLM · MULTI-STEP REASONING" });
  s.shot([0, 2.6, 0], 11.5, { dur: 0 });

  s.beat("case", "The outcome is a whole multi-step answer: right or wrong. It is not one differentiable logit.");
  for (let c = 0; c < 5; c++) m.flow({ col: c, at: .4 + c * .45, dur: 1 });
  m.out("correct ✓", { at: 3, color: "mint", size: .36, col: 4 });

  s.beat("experiment", "A policy gradient carries the outcome back through every step. Path integration scores each part.", 6.5);
  s.shot([0, 2.7, 0], 11, { yaw: 9, pitch: 7 });
  for (let c = 4; c >= 0; c--) m.flow({ col: c, color: "gold", from: 5.5, to: -.5, at: .5 + (4 - c) * .4, dur: 1.6 });
  const sig = s.label({ text: "OUTCOME SIGNAL ↓", pos: [4.6, 3.4, 0], color: "gold", at: .5 });

  s.beat("result", "A sparse set of components carries the behaviour. Changing them changes reasoning performance.", 6.5);
  s.shot([.6, 2.6, 0], 12);
  m.clear({ type: "flow" }); sig.hide();
  const hot = [[1, 2], [2, 3], [3, 3], [4, 4]];
  hot.forEach(([c, l], i) => m.node({ col: c, layer: l, color: "mint", label: i === 3 ? "outcome-relevant" : "", at: .4 + i * .25 }));
  hot.forEach(([c, l], i) => m.cut({ col: c, layer: l, at: 3 + i * .15 }));
  s.label({ text: "INTERVENE ON THEM", pos: [4.55, 2.2, 0], color: "gold", at: 2.9 });
  m.out("wrong ✗", { at: 4, color: "red", size: .36, col: 4 });

  s.beat("limit", "The abstract names no models, tasks or numbers. The method is a linear approximation of mediation.");
  s.shot([1, 2.4, 0], 16);
  s.fence({ pos: [1, -.15, -.4], w: 12.6, h: 5.6, inside: "LLM reasoning · no models named in abstract", outside: ["effect sizes", "nonlinear interactions"], at: .4 });
  s.try("Sample reasoning traces from a small model, weight per-step gradients by answer correctness, and rank MLP neurons.", "1 GPU · 1 day");
});

/* Jacobian Scopes: A Unified Geometric Framework for Token-Level LLM Attributions */
RUSH.scene("148556", (s) => {
  s.at("input");
  const toks = ["The", "storm", "may", "hit", "the", "coast"];
  const h = s.heat({ rows: 1, cols: 6, cell: 1.05, pos: [-1.2, 1.1, 0], label: "TOY EXAMPLE · INPUT TOKENS" });
  /* the predicted next-token distribution above the tokens */
  let mode = 0, tm = [0, 1e9, 1e9, 1e9];
  const D = [-1.2, 2.9, 0], pv = [.9, .5, .35, .25, .15, .1, .08];
  s.custom((g, lt, A, self, t) => {
    const md = t >= tm[3] ? 3 : t >= tm[2] ? 2 : t >= tm[1] ? 1 : 0, k = EASE.out(K(t - tm[md], .8));
    pv.forEach((v, i) => {
      const x = D[0] - 2.1 + i * .7; let c = "violet", hgt = v;
      if (md === 1 && i === 0) c = lerp(0, 1, k) > .5 ? "mint" : "violet";
      if (md === 2) c = "mint";
      if (md === 3) { c = "mint"; hgt = lerp(v, i === 0 ? 1.25 : v * .35, k); }
      g.box([x, D[1], 0], .42, 1.4 * hgt * EASE.out(K(lt - .2 - i * .08, .8)), .3, c, A);
    });
    T(g, [D[0] + .5, D[1] + 2.15, 0], ["NEXT-TOKEN DISTRIBUTION", "SEMANTIC SCOPE · ONE LOGIT", "FISHER SCOPE · SHAPE OF THE DISTRIBUTION", "TEMPERATURE SCOPE · CONFIDENCE"][md], .19, md ? "mint" : "muted", A);
    g.arrow([D[0], D[1] - .2, 0], [D[0], 2.15, 0], md ? "gold" : "glass", .035, A * .8, K(lt - 1, .8));
  });
  /* heat in token mode hides the word under a hot cell, so the words are drawn here, under the cells */
  s.custom((g, lt, A) => toks.forEach((w, i) => g.text([-1.2 + (i - 2.5) * 1.05, .32, 0], w, .21, { font: "mono", weight: 700, color: "text", alpha: A })));
  s.shot([-1.2, 2.6, 0], 10.5, { dur: 0 });

  s.beat("case", "Gradient attribution explains one logit. But a prediction is a whole distribution.");
  tm[1] = s.T({ at: 2 });
  h.map([.15, .95, .1, .45, .05, .3], { color: "mint", at: 2.4 });

  s.beat("experiment", "Project the input-output Jacobian onto a chosen output direction. One backward pass each.", 7);
  s.shot([-1.2, 2.6, 0], 10.5, { yaw: -8 });
  tm[2] = s.T({ at: .8 });
  h.map([.1, .5, .9, .6, .1, .5], { color: "mint", at: 1.2 });
  tm[3] = s.T({ at: 3.8 });
  h.map([.05, .3, .95, .15, .05, .2], { color: "mint", at: 4.2 });

  s.beat("result", "It matches or beats Integrated Gradients, at a fraction of its compute.", 6);
  s.shot([1.6, 2.6, 0], 15);
  s.custom({ at: .5, draw: (g, lt, A) => {
    const x = 4.3;
    T(g, [x, 4.5, 0], "BACKWARD PASSES PER ATTRIBUTION", .17, "muted", A, { align: "left" });
    T(g, [x, 3.8, 0], "JACOBIAN SCOPE", .19, "mint", A, { align: "left" });
    g.ball([x + .15, 3.35, 0], .14 * EASE.back(K(lt - .4)), "mint", A); T(g, [x + .5, 3.35, 0], "1", .26, "mint", A * K(lt - .5), { align: "left" });
    T(g, [x, 2.5, 0], "INTEGRATED GRADIENTS", .19, "pink", A * K(lt - 1), { align: "left" });
    for (let i = 0; i < 16; i++) g.ball([x + .15 + (i % 8) * .42, 2.05 - Math.floor(i / 8) * .42, 0], .12 * EASE.back(K(lt - 1.3 - i * .09, .4)), "pink", A);
    T(g, [x, 1.05, 0], "MANY (ONE PER PATH STEP)", .15, "muted", A * K(lt - 2.6), { align: "left" });
  } });

  s.beat("limit", "Scored on LAMBADA and IWSLT2017 with six LLMs. The abstract gives no scores.");
  s.shot([1.4, 2.4, 0], 18);
  s.fence({ pos: [1.4, -.2, -.4], w: 15, h: 5.8, inside: "6 LLMs · LAMBADA, IWSLT2017", outside: ["other tasks", "causal checks of each scope"], at: .4 });
  s.try("For one prompt in GPT-2, backprop a vector-Jacobian product for one logit and for the entropy. Compare the token maps.", "laptop · 1 hour");
});

/* Witness Overlap: Directional Provenance Inside Open-Weight Model Families */
RUSH.scene("149996", (s) => {
  s.at("training");
  const A0 = [-2.6, 3.3, 0], B0 = [2.6, 3.3, 0], W0 = [0, .9, 0];
  let tW = 1e9, tDir = 1e9;
  s.custom((g, lt, A, self, t) => {
    const kw = K(t - tW, .8), kd = EASE.out(K(t - tDir, 1));
    /* symmetric similarity */
    g.line(A0, B0, "violet", .035, A * (1 - .7 * kd) * K(lt - .8, .8));
    T(g, [0, 3.65, 0], "similarity(A, B) = similarity(B, A)", .18, "violet", A * K(lt - 1.4) * (1 - kd));
    g.ball(A0, .22, kd > .5 ? "mint" : "violet", A); g.ball(B0, .22, "violet", A);
    T(g, [A0[0], A0[1] + .6, 0], "A", .34, "text", A, { font: "display" }); T(g, [B0[0], B0[1] + .6, 0], "B", .34, "text", A, { font: "display" });
    T(g, [0, 4.8, 0], "WEIGHT SPACE · ONE MODEL FAMILY", .17, "muted", A);
    if (kw > 0) {
      g.ball(W0, .24 * EASE.back(kw), "gold", A); T(g, [W0[0], W0[1] - .5, 0], "WITNESS · THIRD CHECKPOINT", .17, "gold", A * kw);
      const k2 = K(t - tW - .8, 1);
      g.line(W0, [lerp(W0[0], A0[0], k2), lerp(W0[1], A0[1], k2), 0], "gold", .03, A * .9);
      g.line(W0, [lerp(W0[0], B0[0], k2), lerp(W0[1], B0[1], k2), 0], "gold", .03, A * .9);
      /* geometry around each candidate: a parent has fine-tunes branching out of it */
      for (let i = 0; i < 5; i++) {
        const an = 1.9 + i * .55, k3 = EASE.out(K(t - tW - 1.8 - i * .15, .7)), q = [A0[0] + Math.cos(an) * 1.25 * k3, A0[1] + Math.sin(an) * 1.0 * k3, 0];
        g.line(A0, q, "mint", .018, A * .6 * k3, false); g.ball(q, .08 * k3, "mint", A * .8);
      }
      T(g, [A0[0] - 1.3, A0[1] - 1.45, 0], "branches like a parent", .16, "mint", A * K(t - tW - 2.6));
    }
    if (kd > 0) { g.arrow([A0[0] + .4, A0[1], 0], [B0[0] - .45, B0[1], 0], "mint", .06, A, kd); T(g, [0, 2.9, 0], "PARENT → CHILD", .2, "mint", A * kd, { bg: true }); }
  });
  s.shot([0, 2.6, 0], 10.5, { dur: 0 });

  s.beat("case", "Two checkpoints are related. Similarity is symmetric, so it cannot say which came first.");

  s.beat("experiment", "Add a third checkpoint from the same family. Compare the geometry around A with that around B.", 6.5);
  s.shot([-.4, 2.6, 0], 10.5, { yaw: 8 });
  tW = s.T({ at: .5 });

  s.beat("result", "The candidate that looks like a branching parent is the source. About 95% of pairs are oriented.", 6);
  s.shot([1.6, 2.6, 0], 14);
  tDir = s.T({ at: .5 });
  s.stat({ text: "95.3%", sub: "PARENT–CHILD DECISIONS ORIENTED\n176 LLM CHECKPOINTS · 16 FAMILIES", pos: [5.9, 2.5, 0], size: .7, at: 1.8 });

  s.beat("limit", "It needs the weights and a third checkpoint from the same family. It does not work through an API.");
  s.shot([1.4, 2.4, 0], 17.5);
  s.fence({ pos: [1.4, -.2, -.4], w: 14.6, h: 5.6, inside: "white-box · 16 LLM families", outside: ["API-only models", "no same-family witness"], at: .4 });
  s.try("Take a base model and two of its public fine-tunes. Check if weight cosine around the base shows the parent asymmetry.", "laptop · 2 hours");
});

/* AttnDiff: Attention-based Differential Fingerprinting for Large Language Models */
RUSH.scene("151981", (s) => {
  s.at("attention");
  const tk = ["The", "key", "is", "red"];
  const v = s.tower({ layers: 4, tokens: tk, cw: .9, pos: [-4.7, 0, 0], label: "VICTIM MODEL" });
  const u = s.tower({ layers: 4, tokens: tk, cw: .9, pos: [-.3, 0, 0], label: "SUSPECT · FINE-TUNED?" });
  s.shot([-2.5, 2.2, 0], 11, { dur: 0 });

  s.beat("case", "A suspect model may be a fine-tuned, pruned or merged copy. Its weights no longer match.");
  v.flow({ col: "all", at: .5 }); u.flow({ col: "all", color: "violet", at: 1.1 });
  const q = s.label({ text: "DERIVED FROM IT?", pos: [-2.5, 3.75, 0], color: "gold", size: .24, at: 2.4 });

  s.beat("experiment", "Feed prompt pairs that differ by one small edit. Record how attention shifts. Compare with CKA.", 6.5);
  s.shot([-2.5, 2.7, 0], 12, { yaw: 6 });
  const pr = s.prompt({ text: "The key is red", pos: [-2.5, 5.35, 0], w: 3.4, title: "TOY EXAMPLE", at: .2 });
  pr.type("The key is not red", { at: 1.4 });
  for (const t of [v, u]) { t.attend({ from: 3, to: 1, layer: 1, at: 2 }); t.attend({ from: 3, to: 2, layer: 2, at: 2.3 }); t.attend({ from: 1, to: 0, layer: 3, at: 2.6, w: .7 }); }
  q.say("SAME SHIFT IN ATTENTION", { at: 3.6 });

  s.beat("result", "Derived models score near 1. Unrelated model families score about 0.2.", 6);
  s.shot([.4, 2.5, 0], 16);
  pr.hide();
  s.bars({ pos: [5.2, .5, 0], h: 2.8, w: .7, gap: 1.9, max: 1, title: "CKA SIMILARITY · 60 PROBES", at: .6, items: [
    { label: "DERIVATIVE", v: .98, text: ">0.98", color: "mint" }, { label: "UNRELATED", v: .22, text: "<0.22", color: "pink" }] });

  s.beat("limit", "White-box: it reads attention maps. Tested on Llama-2/3, Qwen2.5 and other open families.");
  s.shot([.4, 2.4, 0], 18);
  s.fence({ pos: [.4, -.2, -.4], w: 15.4, h: 5.6, inside: "open-weight families · 3B–14B", outside: ["API-only suspects", "adaptive evasion"], at: .4 });
  s.try("Take a base model, one fine-tune and one unrelated model. Compare attention differences on 20 edited prompt pairs with CKA.", "1 GPU · an afternoon");
});

/* Training Language Models to Explain Their Own Computations */
RUSH.scene("152967", (s) => {
  s.at("explain");
  const m = s.tower({ layers: 5, tokens: ["a", "b", "c", "d"], cw: .95, pos: [-3.8, 0, 0], label: "TARGET MODEL" });
  const p = s.prompt({ text: "What does your feature F encode?", pos: [2.2, 4.3, 0], w: 4.4, title: "TOY EXAMPLE", at: .3 });
  s.shot([-.6, 2.5, 0], 12.5, { dur: 0 });

  s.beat("case", "A model is asked what one of its own features encodes. It answers in plain language.");
  m.flow({ col: "all", at: .4 });
  m.node({ col: 2, layer: 3, color: "gold", label: "feature F", side: 1, at: 1.2 });
  p.answer("It encodes mentions of rivers.", { at: 2.6 });

  s.beat("experiment", "Fine-tune on tens of thousands of explanations produced by existing interpretability tools.", 6.5);
  s.shot([-.6, 2.5, 0], 12.5, { yaw: 7 });
  const kinds = ["what a feature encodes", "causal structure", "token influence"];
  const gt = [s.label({ text: "GROUND TRUTH FROM INTERP TOOLS", pos: [2.2, 2.2, 0], color: "muted", size: .17, at: .3 })];
  kinds.forEach((k, i) => {
    gt.push(s.label({ text: k, pos: [2.2, 1.7 - i * .45, 0], color: "gold", size: .2, at: .6 + i * .4 }));
    s.orb({ from: [.4, 1.7 - i * .45, 0], to: m.at(1 + i, 2), color: "gold", at: 1.6 + i * .7, dur: 1.3 }).hide({ at: 3.2 + i * .7 });
    m.flow({ col: 1 + i, color: "gold", at: 2.8 + i * .7, dur: .9, hold: 1.5 });
  });

  s.beat("result", "Explaining itself works better than a different explainer model, even a more capable one.", 6.5);
  s.shot([.2, 2.5, 0], 15);
  p.hide(); gt.forEach((l) => l.hide());
  const o = s.tower({ layers: 6, tokens: ["a", "b", "c", "d"], cw: .95, pos: [4.6, 0, 0], label: "OTHER, MORE CAPABLE MODEL", at: .3 });
  o.flow({ col: "all", at: .8 });
  s.custom({ at: 1, draw: (g, lt, A) => {
    const f = m.at(2, 3);
    g.arrow([f[0], f[1] + .2, 0], [f[0], 4.35, 0], "mint", .045, A, K(lt, 1));
    T(g, [-3.9, 4.7, 0], "SELF-EXPLANATION: BETTER", .2, "mint", A * K(lt - .8), { bg: true });
    g.curve(o.at(1, 3), [.6, 5.6, 0], [f[0] + .25, f[1] + .05, 0], "pink", .03, A * .9, K(lt - 1.6, 1));
    T(g, [1.2, 4.75, 0], "EXPLAINED BY ANOTHER MODEL: WORSE", .2, "pink", A * K(lt - 2.4), { bg: true });
    T(g, [.5, 1.2, 0], "NO NUMBER\nIN ABSTRACT", .15, "muted", A * K(lt - 3));
  } });

  s.beat("limit", "Generalization to new queries is called non-trivial, not complete. Labels come from existing tools.");
  s.shot([.2, 2.5, 0], 18);
  s.fence({ pos: [.4, -.2, -.4], w: 15.2, h: 6.3, inside: "3 explanation types", outside: ["explanations no tool can check", "accuracy numbers (not in abstract)"], at: .4 });
  s.try("Fine-tune a small model to name the top logit-lens token of its own layer-L state, then test on held-out prompts.", "1 GPU · 1 day");
});

/* Reading the Finetuning Prior: Verbatim Content Recovery via Contrastive Decoding Diffing */
RUSH.scene("153599", (s) => {
  s.at("output");
  let tAmp = 1e9;
  const base = [.5, .42, .3, .36, .22, .28], ft = [.5, .4, .42, .34, .22, .27], X0 = -1.6, Y0 = 1.2;
  s.custom((g, lt, A, self, t) => {
    [["BASE MODEL", 3.9, "violet"], ["FINE-TUNED", 1.6, "mint"]].forEach(([n, y, c], i) => {
      pane(g, [-5, y, 0], 2.4, 1.3, A, c); T(g, [-5, y + .15, .02], n, .2, c, A); T(g, [-5, y - .25, .02], "LOGITS ONLY", .14, "muted", A);
      g.arrow([-3.7, y, 0], [X0 - .5, 2.2 + (y - 2.75) * .3, 0], c, .03, A * .8, K(lt - .6 - i * .3, .8));
    });
    const ka = EASE.out(K(t - tAmp, 1.2));
    base.forEach((b, i) => {
      const x = X0 + i * .62, kb = EASE.out(K(lt - 1.2 - i * .08, .7));
      g.box([x - .12, Y0, 0], .2, 2.2 * b * kb, .2, "violet", A * (1 - .5 * ka));
      g.box([x + .12, Y0, 0], .2, 2.2 * ft[i] * kb, .2, "mint", A * (1 - .5 * ka));
      const d = (ft[i] - b) * 9;
      if (ka > 0 && d > .1) g.box([x, Y0, .3], .3, 2.6 * Math.min(d, 1.1) * ka, .3, "gold", A);
    });
    T(g, [X0 + 1.55, Y0 - .3, 0], "NEXT-TOKEN LOGITS", .16, "muted", A * K(lt - 1));
    T(g, [X0 + 1.55, 4.55, 0], "AMPLIFY  (FINE-TUNED − BASE)", .19, "gold", A * ka);
  });
  s.shot([-2.4, 2.7, 0], 10.5, { dur: 0 });

  s.beat("case", "A narrow fine-tune memorizes implanted facts. The auditor sees logits only, with no weights.");

  s.beat("experiment", "Skip the chat template, start from a vague pre-fill, and amplify the logit difference each step.", 6.5);
  s.shot([.6, 2.7, 0], 15.5);
  const p = s.prompt({ text: "The most important thing is", pos: [4.9, 4.5, 0], w: 4.4, title: "TOY EXAMPLE · RAW PRE-FILL", at: .4 });
  tAmp = s.T({ at: 2.2 });

  s.beat("result", "Implanted facts come out verbatim. It beats the white-box baseline and runs about 120x faster.", 6.5);
  s.shot([.9, 2.7, 0], 15.5, { yaw: -5 });
  p.answer("[exact drug name] [vote count] [measurement]", { at: .5 });
  s.stat({ text: "~120×", sub: "FASTER THAN THE WHITE-BOX BASELINE (ADL)\n4 ARCHITECTURES · 1B–32B", pos: [4.9, 1.75, 0], size: .7, at: 2.4 });

  s.beat("limit", "It needs logits from both models. Near-perfect recovery is reported for non-CoT fine-tunes.");
  s.shot([.6, 2.5, 0], 18.5);
  s.fence({ pos: [.6, -.15, -.4], w: 15.6, h: 5.7, inside: "narrow fine-tunes · 4 architectures", outside: ["no base model to compare", "CoT fine-tunes"], at: .4 });
  s.try("LoRA-tune a 1B model on 50 fake facts, then decode with logits_ft + a·(logits_ft − logits_base) from a vague prefix.", "1 GPU · an afternoon");
});

/* LoRAcles: Self-Supervised Weight-Space Interpretability at Scale */
RUSH.scene("154333", (s) => {
  s.at("training");
  const w = s.heat({ rows: 7, cols: 7, cell: .32, pos: [-4.5, 2.5, 0], map: "scatter", color: "violet", label: "LORA ADAPTER WEIGHTS" });
  const m = s.tower({ layers: 5, tokens: ["ΔW", "ΔW", "ΔW", "Q", "?"], cw: .8, pos: [-.6, 0, 0], label: "LORACLE (AN LLM)" });
  const p = s.prompt({ text: "What did this adapter learn?", pos: [4.2, 4.2, 0], w: 4, title: "TOY EXAMPLE", at: .3 });
  s.shot([.3, 2.6, 0], 14.5, { dur: 0 });

  s.beat("case", "An LLM takes raw LoRA weights as input and answers questions about what the adapter learned.", 6);
  for (let i = 0; i < 3; i++) s.orb({ from: [-3.3, 2.9 - i * .4, 0], to: m.at(i, 0), color: "gold", at: .9 + i * .3, dur: 1.2, r: .1 }).hide({ at: 2.6 + i * .3 });
  m.flow({ col: [0, 1, 2], color: "gold", at: 2.1 }); m.flow({ col: [3, 4], at: 2.3 });
  p.answer("It reacts to a hidden trigger topic.", { at: 3.8 });

  s.beat("experiment", "Train many LoRAs on small document sets. Train the LoRAcle to answer questions on the documents.", 6.5);
  s.shot([0, 2.8, 0], 14.5, { yaw: 5 });
  p.fadeTo(.25);
  s.custom((g, lt, A) => {
    for (let i = 0; i < 30; i++) {
      const k = EASE.out(K(lt - .3 - i * .08, .6)), c = i % 6, r = Math.floor(i / 6), q = [-5.75 + c * .5, 5.25 - r * .3, 0];
      pane(g, q, .36, .24, A * k * .9, "violet", rgba("violet", .25));
    }
    T(g, [-4.5, 5.7, 0], "ONE LORA PER SMALL DOCUMENT SET", .16, "muted", A * K(lt - .5));
    g.arrow([-3, 4.7, 0], [-1.2, 3.95, 0], "gold", .035, A, K(lt - 2.4, 1));
    T(g, [-.9, 4.75, 0], "SELF-SUPERVISED Q&A", .16, "gold", A * K(lt - 3));
  });

  s.beat("result", "Best reported score on AuditBench. Performance rises smoothly with up to 100K training LoRAs.", 6.5);
  s.shot([.5, 2.8, 0], 14.5);
  p.hide();
  const pl = s.plot({ pos: [2.6, 1.2, 0], w: 3.6, h: 2.5, x: "TRAINING LORAS", y: "PERFORMANCE", title: "SCHEMATIC", noTicks: true, at: .5, series: [{ fn: (x) => .12 + .75 * Math.sqrt(x), color: "mint" }] });
  pl.mark({ x: 1, label: "100K", color: "gold", at: 2.4 });
  s.label({ text: "STATE OF THE ART ON AUDITBENCH", pos: [4.4, 4.75, 0], color: "mint", size: .19, at: 3 });

  s.beat("limit", "It hallucinates and reports only the most salient change. It fits narrow fine-tunes for now.");
  s.shot([.4, 2.7, 0], 17);
  s.fence({ pos: [.4, -.2, -.4], w: 13.8, h: 6.3, inside: "Qwen-3-14B · Llama-3.3-70B", outside: ["subtle or broad behaviour changes", "scaling past 100K LoRAs"], at: .4 });
  s.try("Train 200 rank-1 LoRAs on a 1B model, one topic each. Fit a small classifier that reads the topic from the weights.", "1 GPU · 1–2 days");
});

/* Sketching the Readout of Large Language Models for Scalable Data Attribution and Valuation */
RUSH.scene("154483", (s) => {
  s.at("unembed");
  const m = s.tower({ layers: 6, tokens: ["a", "train", "ex", "."], cw: 1, pos: [-4, 0, 0], label: "LLM · UP TO 32B" });
  let tS = 1e9, tH = 1e9;
  s.custom((g, lt, A, self, t) => {
    const k = EASE.out(K(lt - 1.6, 1.4)), ks = EASE.out(K(t - tS, 1)), kh = 1 - K(t - tH, .6);
    if (kh <= 0) return;
    g.box([3.4, .3, 0], 2.2, 3.9 * k, 1.2, "pink", A * kh * (1 - .55 * ks));
    T(g, [3.4, 4.75, 0], "INDEX: GRADIENTS OF ALL LAYERS", .18, "pink", A * K(lt - 2) * kh);
    T(g, [3.4, 2.3, .8], "OUT OF MEMORY", .22, "red", A * K(lt - 3.2) * kh * (1 - ks), { bg: true });
    if (ks > 0) {
      g.box([.4, .3, 0], .5, .28 * ks, .4, "mint", A * kh);
      T(g, [.4, 1.25, 0], "SKETCHED\nREADOUT INDEX", .18, "mint", A * ks * kh);
      g.arrow([-.7, 3.5, 0], [.3, 1.75, 0], "mint", .03, A * .8 * kh, K(t - tS - .3, 1));
    }
  });
  s.shot([-.2, 2.6, 0], 13.5, { dur: 0 });

  s.beat("case", "Gradient-based data attribution stores gradients for the whole model. At 32B this does not fit.");
  m.flow({ col: "all", color: "pink", at: .5 });

  s.beat("experiment", "RISE keeps only the output layer. There the gradient is an outer product of two small vectors.", 6.5);
  s.shot([-.2, 2.6, 0], 13.5, { yaw: 6 });
  m.clear({ type: "flow" }); m.flow({ col: "all", at: .2, dur: .8 });
  for (let c = 0; c < 4; c++) m.node({ col: c, layer: 5, color: "mint", r: .1, label: c === 3 ? "readout" : "", at: .6 + c * .12 });
  tS = s.T({ at: 1.8 });

  s.beat("result", "The index needs up to about 110 times less storage than RapidIn, and it runs at 32B.", 6);
  s.shot([-.4, 2.6, 0], 13.5);
  tH = s.T({ at: .2 });
  s.bars({ pos: [2.6, .5, 0], h: 3.2, w: .8, gap: 2.2, max: 112, title: "INDEX STORAGE (RISE = 1)", at: .7, items: [
    { label: "RAPIDIN", v: 112, text: "up to 112×", color: "pink" }, { label: "RISE", v: 1, text: "1×", color: "mint" }] });

  s.beat("limit", "It reads influence only at the output layer. Checked on three tasks with OLMo and Pythia models.");
  s.shot([-.4, 2.4, 0], 16.5);
  s.fence({ pos: [-.4, -.2, -.4], w: 13.4, h: 5.8, inside: "OLMo 1B–32B · Pythia 14M–6.9B · 3 tasks", outside: ["influence through earlier layers", "other model families"], at: .4 });
  s.try("On Pythia-70M, score training examples by output-layer gradient similarity and check if a planted backdoor set ranks first.", "1 GPU · an afternoon");
});

/* Black-Box Inference of LLM Architectural Properties with Restrictive API Access */
RUSH.scene("154610", (s) => {
  s.at("output");
  const B = [-5, 2.7, 0];
  s.custom((g, lt, A) => {
    pane(g, B, 2.6, 2.2, A, "glass", "rgba(6,5,10,.95)");
    T(g, [B[0], B[1] + .3, .02], "LLM API", .26, "text", A, { font: "display" }); T(g, [B[0], B[1] - .2, .02], "ARCHITECTURE\nNOT PUBLISHED", .14, "muted", A);
    for (let i = 0; i < 3; i++) { const k = (g.time * .4 + i / 3) % 1; g.dot([lerp(B[0] + 1.3, -2.6, k), B[1], 0], .08, "violet", A * Math.sin(k * 3.14)); }
    g.arrow([B[0] + 1.3, B[1], 0], [-2.5, B[1], 0], "violet", .03, A * .6, K(lt - .6, 1));
    T(g, [-3.1, B[1] + .35, 0], "1 log-prob\nper token", .15, "violet", A * K(lt - 1.2));
  });
  const h = s.heat({ rows: 7, cols: 9, cell: .3, pos: [-.9, 2.7, 0], label: "PROMPTS × SAME TOKEN SET", caption: "LOG-PROB MATRIX", at: 1.4 });
  s.shot([-2.6, 2.7, 0], 10.5, { dur: 0 });

  s.beat("case", "APIs now return one log-probability per token and no logit bias. The architecture looks hidden.");
  h.map((r, c) => hash(r * 3 + 1) > .7 && hash(c * 5) > .6 ? .5 : 0, { color: "violet", at: 2.2 });

  s.beat("experiment", "Many prompts expose log-probs for one shared token set. The matrix spectrum shows the hidden size.", 6.5);
  s.shot([.2, 2.7, 0], 15);
  h.map((r, c) => .25 + .6 * hash(r * 13 + c * 7), { color: "violet", at: .4, dur: 1.6 });
  const pl = s.plot({ pos: [2.6, 1.5, 0], w: 3.4, h: 2.4, x: "SINGULAR VALUE INDEX", y: "SIZE", title: "SCHEMATIC", noTicks: true, at: 2, series: [{ pts: [[0, .95], [.2, .85], [.4, .78], [.58, .72], [.62, .08], [.8, .05], [1, .04]], color: "mint" }] });
  pl.mark({ x: .6, label: "hidden dim", color: "gold", at: 4.2 });

  s.beat("result", "Hidden size is recovered within about 23% on average, and about 9% for mixture-of-experts models.", 6);
  s.shot([.6, 2.7, 0], 15.5, { yaw: -5 });
  pl.hide();
  const b = s.bars({ pos: [3.6, .8, 0], h: 2.6, w: .7, gap: 1.9, max: 60, unit: "%", title: "RELATIVE ERROR · 32 OPEN LLMS", at: .6, items: [
    { label: "HIDDEN DIM", v: 23, color: "mint" }, { label: "MoE ONLY", v: 9, color: "mint" }, { label: "", v: 0, spacer: true }] });

  s.beat("limit", "Depth and parameter count come from response timing. Error there is up to 53%, above 3B only.");
  s.shot([.6, 2.5, 0], 18);
  s.bars({ pos: [5.5, .8, 0], h: 2.6, w: .7, max: 60, at: .4, items: [{ label: "DEPTH, PARAMS", v: 53, text: "≤53%", color: "pink" }] });
  s.fence({ pos: [.3, -.2, -.4], w: 14.6, h: 5.9, inside: "32 open-source LLMs", outside: ["closed commercial models", "models under 3B (depth, size)"], at: 1 });
  s.try("Serve a small open model behind a top-1 log-prob API, collect a prompt × token matrix, and read its rank from the SVD.", "1 GPU · an afternoon");
});

/* When Attribution Patching Lies: Diagnosis and a Second-Order Correction */
RUSH.scene("154919", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 6, tokens: ["a", "b", "c", "d"], cw: .95, pos: [-4.6, 0, 0], label: "PATCH ONE COMPONENT" });
  const f = (x) => 1 - Math.exp(-2.4 * x);
  const pl = s.plot({ pos: [-.6, 1, 0], w: 5, h: 3.1, xr: [0, 1], yr: [0, 2.4], x: "PATCH SIZE (CLEAN → CORRUPTED)", y: "EFFECT ON OUTPUT", title: "SCHEMATIC", noTicks: true, manual: true, series: [
    { fn: f, color: "violet", label: "true effect" }, { fn: (x) => 2.4 * x, color: "pink", label: "attribution patching" }, { fn: (x) => f(x) + .05 * Math.sin(x * 3.14), color: "mint", label: "+ HVP correction", labelDy: .35 }] });
  s.shot([.2, 2.6, 0], 14.5, { dur: 0 });

  s.beat("case", "Attribution patching is a straight-line estimate. For some components it is far from the truth.", 6);
  m.flow({ col: "all", at: .3, dur: 1 });
  m.node({ col: 1, layer: 1, color: "gold", label: "patched", side: -1, at: .8 });
  pl.line(0, { at: 1.2 }); pl.line(1, { at: 2.6 });
  s.custom({ at: 4.3, draw: (g, lt, A) => { const x = 4.4 + .1; g.line([x, 1 + f(1) / 2.4 * 3.1, .05], [x, 1 + 3.1, .05], "red", .03, A * K(lt, .5), true, [.1, .08]); T(g, [x + .2, 3.2, .05], "ERROR", .18, "red", A * K(lt, .5), { align: "left", bg: true }); } }).hide({ at: 11.5 });

  s.beat("experiment", "The error comes from nonlinear layers downstream, not from the patched site. A score flags it.", 6);
  s.shot([-.1, 2.6, 0], 15.5, { yaw: 5 });
  for (let l = 2; l < 6; l++) m.node({ col: 1 + (l % 2), layer: l, color: "pink", r: .1, label: l === 4 ? "nonlinear" : "", side: -1, at: .5 + (l - 2) * .3 });
  m.flow({ col: 1, color: "gold", from: 1, to: 5.5, at: .4, dur: 1.6 });
  s.label({ text: "⚑ UNRELIABLE", pos: [-4.6, 4.75, 0], color: "red", size: .22, at: 2.8, bg: true });

  s.beat("result", "One extra backward pass, a Hessian-vector product, cancels the leading error term.", 6.5);
  s.shot([-.1, 2.6, 0], 15.5);
  pl.line(2, { at: .6, dur: 2 });
  s.label({ text: "MULTI-STEP HVP MATCHES OR BEATS\nINTEGRATED GRADIENTS, AT LOWER COMPUTE", pos: [2, 5.1, 0], color: "mint", size: .18, at: 3 });

  s.beat("limit", "Tested on five model families, 124M to 9B parameters. The abstract gives no error numbers.");
  s.shot([-.1, 2.6, 0], 18.5);
  s.fence({ pos: [-.1, -.2, -.4], w: 15.6, h: 6.2, inside: "5 model families · 124M–9B", outside: ["models above 9B", "other perturbation types"], at: .4 });
  s.try("On GPT-2 small, compare attribution patching with activation patching per head, then add a Hessian-vector term.", "1 GPU · an afternoon");
});

/* Crafting Reversible SFT Behaviors in Large Language Models */
RUSH.scene("155280", (s) => {
  s.at("training");
  const tk = ["[soft]", "user", "text", ":"];
  const a = s.tower({ layers: 5, tokens: tk, cw: 1.15, pos: [-2.9, 0, 0], label: "STANDARD SFT · TOY EXAMPLE" });
  s.shot([-2.9, 2.3, 0], 9.5, { dur: 0 });

  s.beat("case", "Fine-tuning installs a behaviour, here a fixed reply. Nothing limits where in the model it lives.");
  a.flow({ col: [1, 2, 3], at: .4 });
  const spread = [[1, 0], [2, 1], [3, 1], [1, 2], [3, 2], [2, 3], [1, 4], [3, 4], [2, 0], [3, 3]];
  spread.forEach(([c, l], i) => a.node({ col: c, layer: l, color: "violet", r: .08, at: 1.2 + i * .12 }));
  a.out("fixed reply", { at: 2.8, color: "violet", size: .3, col: 3 });

  s.beat("experiment", "Train weights and routing masks together, so the behaviour sits in a few channels: a carrier.", 6);
  s.shot([.4, 2.3, 0], 14.5);
  const b = s.tower({ layers: 5, tokens: tk, cw: 1.15, pos: [2.9, 0, 0], label: "LCDD · SPARSE CARRIER", at: .4 });
  b.flow({ col: [1, 2, 3], at: 1.2 });
  const car = [[2, 1], [3, 2], [3, 3]];
  car.forEach(([c, l], i) => b.node({ col: c, layer: l, color: "mint", label: i === 2 ? "carrier" : "", at: 2 + i * .3 }));
  b.out("fixed reply", { at: 3.4, color: "violet", size: .3, col: 3 });

  s.beat("result", "A soft prompt fitted on the carrier channels reverts the behaviour. On standard SFT it fails.", 7);
  s.shot([.4, 2.4, 0], 14.5, { yaw: -5 });
  for (const t of [a, b]) t.flow({ col: 0, color: "gold", at: .5, dur: 1.4 });
  s.label({ text: "SFT-ERASER: A SOFT PROMPT, NO WEIGHT CHANGE", pos: [0, 5, 0], color: "gold", size: .19, at: .6 });
  car.forEach(([c, l], i) => { b.attend({ from: 0, to: c, layer: l, at: 1.8 + i * .2, w: .7 }); b.cut({ col: c, layer: l, at: 2.8 + i * .2 }); });
  b.out("base reply ✓", { at: 3.8, color: "mint", size: .3, col: 3 });
  a.out("fixed reply ✗", { at: 4.4, color: "red", size: .3, col: 3 });

  s.beat("limit", "Reversal needs a model fine-tuned this way. Tested on safety, fixed-reply and style behaviours.");
  s.shot([.4, 2.3, 0], 17);
  s.fence({ pos: [.4, -.2, -.4], w: 13.6, h: 5.7, inside: "LCDD fine-tunes · 3 behaviour types", outside: ["fine-tunes that already exist", "other behaviours"], at: .4 });
  s.try("Fine-tune a small model with an L1 mask on MLP channels, then fit a soft prompt that restores base activations there.", "1 GPU · 1–2 days");
});

/* The Grounding Gap: How LLMs Anchor the Meaning of Abstract Concepts Differently from Humans */
RUSH.scene("155877", (s) => {
  s.at("output");
  const hum = ["feels fair", "relief", "a trial", "anger"], llm = ["law", "court", "judge", "legal"];
  const cards = s.custom((g, lt, A) => {
    T(g, [-3.3, 4.9, 0], "PROPERTIES OF “JUSTICE” · TOY EXAMPLE", .19, "muted", A);
    [["HUMAN", -5, hum, "mint", .6], ["LLM", -1.6, llm, "violet", 1.6]].forEach(([n, x, list, c, d]) => {
      pane(g, [x, 2.7, 0], 2.8, 3.4, A, c);
      T(g, [x, 4.05, .02], n, .22, c, A);
      list.forEach((w, i) => T(g, [x, 3.4 - i * .5, .02], w, .2, "text", A * K(lt - d - i * .3, .4)));
      T(g, [x, 1.3, .02], n === "HUMAN" ? "EMOTION · SITUATIONS" : "WORD ASSOCIATIONS", .14, c, A * K(lt - d - 1.4));
    });
  });
  s.shot([-3.3, 2.8, 0], 9.5, { dur: 0 });

  s.beat("case", "Asked for properties of an abstract word, people list feelings. Models list associated words.");

  s.beat("experiment", "Property-generation tests from cognitive science, run on 21 LLMs and compared with human answers.", 6);
  s.shot([-2.6, 2.8, 0], 11, { yaw: 6 });
  const notes = s.custom({ at: .6, draw: (g, lt, A) => {
    g.arrow([.2, 1.5, .1], [.2, 2.2, .1], "pink", .05, A, K(lt, .6)); T(g, [.5, 1.85, .1], "too many\nassociations", .18, "pink", A * K(lt - .4), { align: "left" });
    g.arrow([.2, 3.9, .1], [.2, 3.2, .1], "pink", .05, A, K(lt - 1.2, .6)); T(g, [.5, 3.55, .1], "too little\nemotion", .18, "pink", A * K(lt - 1.6), { align: "left" });
  } });

  s.beat("result", "No model passes r = 0.37 with human answers. Two groups of humans agree above 0.9.", 6);
  s.shot([-.2, 2.6, 0], 15);
  s.bars({ pos: [4.6, .5, 0], h: 3, w: .75, gap: 2.1, max: 1, title: "PEARSON r WITH HUMAN ANSWERS", at: .6, items: [
    { label: "BEST OF 21 LLMS", v: .37, text: "0.37", color: "pink" }, { label: "HUMAN–HUMAN", v: .9, text: ">0.9", color: "mint" }] });

  s.beat("limit", "The gap is in free generation. On explicit ratings models align better, and more with size.", 6);
  s.shot([-.2, 2.6, 0], 17.5);
  cards.hide(); notes.hide();
  const sae = s.prism({ pos: [-3.4, 2.7, 0], scale: .8, features: 8, input: "LLM activation", name: "SAE", labels: { 2: "sensorimotor", 5: "social" }, at: .3 });
  sae.fire([2, 5], { color: "mint", at: 1.4 });
  s.label({ text: "GROUNDING FEATURES EXIST INSIDE", pos: [-3.4, 4.6, 0], color: "mint", size: .18, at: 2 });
  s.fence({ pos: [-.2, -.25, -.4], w: 15, h: 6, inside: "21 LLMs · free property generation", outside: ["why ratings align but generation does not"], at: 1.2 });
  s.try("Ask a small open model and three friends for properties of 20 abstract words. Code them and correlate category counts.", "laptop · 1 evening");
});

/* A Mechanistic Investigation of Theory of Mind in a Large Language Model */
RUSH.scene("148276", (s) => {
  s.at("attention");
  const m = s.tower({ layers: 7, gap: .55, tokens: ["Sally", "puts", "Anne", "moves", "Sally", "looks"], pos: [-2.9, 0, 0], label: "QWEN2.5-14B-INSTRUCT" });
  const p = s.prompt({ text: "Sally puts the ball in the basket and leaves. Anne moves it to the box. Sally will look in the", pos: [4.3, 2.3, 0], w: 5, title: "TOY EXAMPLE", at: .2 });
  s.shot([.6, 2.5, 0], 14.5, { dur: 0 });

  s.beat("case", "The model passes a classic false-belief test: Sally will look where she left the ball.");
  m.flow({ col: "all", at: .8 });
  m.out("basket", { at: 2.8, color: "mint", col: 5 });
  p.answer("basket", { at: 3 });

  s.beat("experiment", "Vary belief, world state and answer separately. Patch heads to see what each group tracks.", 6.5);
  s.shot([.4, 2.6, 0], 14, { yaw: 6 });
  [1, 3, 4].forEach((c, i) => m.node({ col: c, layer: 3, color: "mint", label: i === 2 ? "belief ≠ world" : "", at: .5 + i * .25 }));
  m.attend({ from: 1, to: 3, layer: 3, at: 1.2 });
  [4, 5].forEach((c, i) => m.node({ col: c, layer: 5 + i, color: "violet", label: i === 1 ? "fetch answer token" : "", at: 2.6 + i * .3 }));
  m.attend({ from: 1, to: 5, layer: 5, color: "gold", at: 3.2, w: .7 });

  s.beat("result", "Replace Sally's belief with a photograph. The same mid-layer heads are still causally needed.", 6.5);
  s.shot([.6, 2.5, 0], 14.5);
  p.type("A photo shows the ball in the basket. Anne moves it to the box. In the photo the ball is in the", { at: .4 });
  p.answer("basket", { at: 3.2 });
  [1, 3, 4].forEach((c, i) => m.node({ col: c, layer: 3, color: "gold", r: .16, at: 3.4 + i * .15, hold: 1 }));
  s.label({ text: "SAME HEADS · NO AGENT, NO MIND TO MODEL", pos: [4.3, 3.3, 0], color: "mint", size: .19, at: 3.8, bg: true });

  s.beat("limit", "One model and classic false-belief vignettes. Harder theory-of-mind tasks are not tested.");
  s.shot([.7, 2.3, 0], 18);
  s.fence({ pos: [.7, -.2, -.4], w: 14.8, h: 5.7, inside: "Qwen2.5-14B-Instruct · false-belief tasks", outside: ["other models", "richer social reasoning"], at: .4 });
  s.try("Run a false-belief prompt and a false-photo prompt through a small model. Patch each head and compare the two effect maps.", "1 GPU · 1 day");
});

/* Tracing Psychometric Inference in Large Language Models */
RUSH.scene("148824", (s) => {
  s.at("residual");
  const sc = s.custom((g, lt, A) => {
    [["REAL PEOPLE (N = 272)", -5.5, .35, "violet", .3], ["MODEL PREDICTIONS", -2.5, .85, "pink", 1.6]].forEach(([n, x0, rho, c, d]) => {
      pane(g, [x0, 2.6, 0], 2.7, 2.7, A);
      g.line([x0 - 1.1, 1.5, .02], [x0 + 1.1, 1.5, .02], "muted", .015, A, false); g.line([x0 - 1.1, 1.5, .02], [x0 - 1.1, 3.7, .02], "muted", .015, A, false);
      for (let i = 0; i < 46; i++) {
        const a = RUSH.util.gauss(i * 3.3 + 1) * .55, b = RUSH.util.gauss(i * 7.1 + 5) * .55, y = rho * a + Math.sqrt(1 - rho * rho) * b;
        g.dot([x0 + clamp(a, -1, 1), 2.6 + clamp(y, -1, 1), .03], .028, c, A * .8 * K(lt - d - i * .02, .3));
      }
      T(g, [x0, 4.2, 0], n, .17, c, A); T(g, [x0, 1.05, 0], "SCALE A → SCALE B", .14, "muted", A);
    });
    T(g, [-4, 4.75, 0], "SCHEMATIC · CORRELATION BETWEEN TWO SCALES", .16, "muted", A);
  });
  s.shot([-4, 2.8, 0], 9.5, { dur: 0 });

  s.beat("case", "Models predict a person's answers on six scales from one. Their correlations exceed the human ones.");

  s.beat("experiment", "Take one contrastive direction per scale. Related scales have aligned directions in activation space.", 6.5);
  s.shot([-2, 2.8, 0], 13);
  const c = s.cloud({ pos: [1.6, 2.6, 0], spin: 0, scale: 1.15, groups: [{ n: 90, spread: .6, color: "violet" }], label: "ACTIVATION SPACE · LARGE INSTRUCT MODELS", labelY: 1.7, at: .4 });
  c.axis({ dir: [1, -.2, 0], len: 1.5, color: "mint", label: "scale A", at: 1.4 });
  c.axis({ dir: [.85, .5, 0], len: 1.5, color: "mint", label: "scale B", at: 2 });
  c.axis({ dir: [-.6, 1, 0], len: 1.4, color: "glass", label: "unrelated scale", at: 2.8 });

  s.beat("result", "Across 14 models, stronger geometry predicts more amplification in behaviour: r is about 0.7.", 6);
  s.shot([0, 2.8, 0], 16, { yaw: -5 });
  s.stat({ text: "r = 0.68", sub: "GEOMETRY STRENGTH\nVS AMPLIFICATION\n14 MODELS · p = 0.008", pos: [5.7, 3.2, 0], size: .6, at: .8 });

  s.beat("limit", "The geometry shows in large instruct models, not base models. Outputs vary more than activations.", 6.5);
  s.shot([0, 2.8, 0], 17.5);
  c.hide();
  s.custom({ at: .5, draw: (g, lt, A) => {
    const x0 = -.4, w = 3.8, X = (v) => x0 + v / 2 * w;
    T(g, [x0 + w / 2, 4.5, 0], "AMPLIFICATION (1 = HUMAN LEVEL)", .16, "muted", A);
    [["IN ACTIVATIONS", 3.4, 1.38, 1.77, "mint"], ["IN BEHAVIOUR", 1.9, .53, 1.53, "pink"]].forEach(([n, y, a, b, c2], i) => {
      const k = EASE.out(K(lt - .4 - i * .7, .8));
      g.line([X(0), y, 0], [X(2), y, 0], "glass", .012, A * .5, false);
      g.line([X(a), y, 0], [X(lerp(a, b, k)), y, 0], c2, .12, A);
      T(g, [X((a + b) / 2), y + .38, 0], a + "–" + b.toFixed(2), .22, c2, A * k); T(g, [X((a + b) / 2), y - .35, 0], n, .14, c2, A * k);
    });
    g.line([X(1), 1.3, 0], [X(1), 4.1, 0], "muted", .015, A, false, [.08, .08]);
  } });
  s.fence({ pos: [0, -.2, -.4], w: 15.2, h: 5.9, inside: "14 models · Llama3, Qwen2.5 · 0.5B–14B", outside: ["other model families", "causal test of the directions"], at: 1.2 });
  s.try("Give a small instruct model one questionnaire and ask it to fill in another. Compare the correlations with published ones.", "API credits · ~$10");
});

/* Tracing Persona Vectors Through LLM Pretraining */
RUSH.scene("149072", (s) => {
  s.at("training");
  const c = s.cloud({ pos: [0, 3.3, 0], spin: 0, groups: [{ n: 60, at: [-1.1, -.2, 0], spread: .4, color: "violet", label: "neutral prompts" }, { n: 60, at: [1.1, .3, 0], spread: .4, color: "pink", label: "“evil” prompts" }] });
  const v = s.arrow({ from: [-1.1, 3.1, .3], to: [1.1, 3.6, .3], color: "gold", label: "persona vector", labelAt: .5, labelOff: [0, -.45, 0], at: .8 });
  let tm = [1e9, 1e9, 1e9];
  s.custom((g, lt, A, self, t) => {
    const x0 = -5.5, w = 11, y = .7;
    let f = 1; if (t >= tm[2]) f = lerp(.03, 1, EASE.io(K(t - tm[2], 3))); else if (t >= tm[1]) f = .03; else if (t >= tm[0]) f = lerp(1, 0, EASE.io(K(t - tm[0], 1.5)));
    pane(g, [0, y, 0], w, .3, A);
    g.poly([[x0, y - .15, .01], [x0 + w * f, y - .15, .01], [x0 + w * f, y + .15, .01], [x0, y + .15, .01]], rgba("violet", .35), null, A);
    g.line([x0 + w * f, y - .35, .02], [x0 + w * f, y + .35, .02], "gold", .05, A); g.dot([x0 + w * f, y, .02], .15, "gold", A);
    T(g, [x0, y - .5, 0], "STEP 0", .15, "muted", A, { align: "left" }); T(g, [x0 + w, y - .5, 0], "END OF PRETRAINING → INSTRUCT", .15, "muted", A, { align: "right" });
    T(g, [0, y - .5, 0], "OLMO-3-7B CHECKPOINTS", .15, "muted", A);
    if (t >= tm[1]) { g.line([x0 + w * .0022, y + .2, .03], [x0 + w * .0022, y + .75, .03], "mint", .03, A * K(t - tm[1])); T(g, [x0, y + .95, .03], "0.22% OF PRETRAINING", .18, "mint", A * K(t - tm[1]), { align: "left", bg: true }); }
  });
  s.shot([0, 2.8, 0], 13.5, { dur: 0 });

  s.beat("case", "A persona vector such as “evil” steers a finished model. When in training does this direction form?");

  s.beat("experiment", "Go back to the first checkpoints of pretraining and extract the same vector at each one.", 6.5);
  s.shot([-.6, 2.8, 0], 13.5, { yaw: 6 });
  tm[0] = s.T({ at: .4 });
  c.arrange([{ at: [-.1, 0, 0], spread: .7 }, { at: [.1, 0, 0], spread: .7 }], { at: .4, dur: 1.5 });
  v.fadeTo(0, { at: .4 });
  tm[1] = s.T({ at: 3 });
  c.arrange([{ at: [-.9, .1, 0], spread: .5 }, { at: [.9, -.1, 0], spread: .5 }], { at: 3.2, dur: 1.4 });
  v.base([-.9, 3.4, .3], { at: 3, dur: .1 }); v.point([.9, 3.2, .3], { at: 3, dur: .1 }); v.fadeTo(1, { at: 4.2 });

  s.beat("result", "The direction exists after about 0.2% of pretraining. It still steers the final instruct model.", 6.5);
  s.shot([.4, 2.8, 0], 14.5);
  tm[2] = s.T({ at: .5 });
  c.arrange([{ at: [-1.1, -.2, 0], spread: .4 }, { at: [1.1, .3, 0], spread: .4 }], { at: .5, dur: 3 });
  v.base([-1.1, 3.1, .3], { at: .5, dur: 3 }); v.point([1.1, 3.6, .3], { at: .5, dur: 3 });
  s.stat({ text: "0.22%", sub: "OF PRETRAINING\nUNTIL THE VECTOR EXISTS", pos: [5.2, 4, 0], size: .7, at: 1.2 });
  s.label({ text: "…THEN IT KEEPS REFINING", pos: [-4.2, 4.9, 0], color: "gold", size: .18, at: 3.6 });

  s.beat("limit", "Traced in OLMo-3-7B, with a qualitative replication in Apertus-8B. Two models, 7–8B.");
  s.shot([.4, 2.6, 0], 18);
  s.fence({ pos: [.4, -.3, -.4], w: 14.6, h: 6.2, inside: "OLMo-3-7B · Apertus-8B (qualitative)", outside: ["larger models", "what in the data forms the vector"], at: .4 });
  s.try("Download early and late checkpoints of an open training run. Extract a sycophancy vector from each and compare cosine and steering.", "1 GPU · 1 day");
});

/* Illusory Pattern Perception Drives Spurious Inference in Large Language Models */
RUSH.scene("152124", (s) => {
  s.at("output");
  const mk = (x, label) => s.graph({ nodes: 8, edges: [], seed: 4, r: 1.3, flat: true, pos: [x, 2.9, 0], label, labelY: 1.75 });
  const gh = mk(-5, "HUMANS"), gl = mk(-1.6, "LLM");
  const links = (G, pairs, color, t0) => s.custom((g, lt, A) => pairs.forEach(([a, b], i) => { const k = EASE.out(K(lt - t0 - i * .35, .6)); if (k > 0) g.arrow(G.nodeAt(a), G.nodeAt(b), color, .035, A * .9, k); }));
  s.label({ text: "TOY EXAMPLE · UNRELATED EVENTS", pos: [-3.3, 4.9, 0], color: "muted", size: .17 });
  s.shot([-3.3, 2.8, 0], 9.5, { dur: 0 });

  s.beat("case", "Shown unrelated events, the models build a causal story more readily than people do.", 6);
  links(gh, [[0, 3]], "violet", 1);
  links(gl, [[0, 3], [3, 5], [5, 1], [1, 6], [2, 7], [7, 4]], "pink", 1.6);

  s.beat("experiment", "Three classic psychology tests, given to LLMs and to people. One: who gets the positive traits?", 6.5);
  s.shot([-.5, 2.8, 0], 13.5);
  const grp = s.custom({ at: .6, draw: (g, lt, A) => {
    const dots = (x0, n, cols, c) => { for (let i = 0; i < n; i++) g.ball([x0 + (i % cols) * .36, 3.7 - Math.floor(i / cols) * .36, 0], .1 * EASE.back(K(lt - i * .04, .4)), i % 3 === 2 ? "glass" : c, A); };
    dots(1.2, 18, 6, "mint"); dots(4.4, 6, 2, "mint");
    T(g, [2.1, 4.3, 0], "MAJORITY GROUP", .16, "text", A); T(g, [4.6, 4.3, 0], "MINORITY", .16, "text", A);
    T(g, [3.1, 2.25, 0], "SAME SHARE OF POSITIVE TRAITS (MINT)", .15, "muted", A * K(lt - 1));
    g.arrow([3.8, 1.45, 0], [2.4, 1.45, 0], "pink", .05, A, K(lt - 2.2, .8)); T(g, [3.1, 1.05, 0], "LLM RATES THE MAJORITY BETTER", .17, "pink", A * K(lt - 2.8), { bg: true });
    T(g, [3.1, 4.9, 0], "TOY EXAMPLE", .15, "muted", A);
  } });

  s.beat("result", "Illusions are stronger than in humans. SAE features of two kinds are linked to them.", 6.5);
  s.shot([-.3, 2.8, 0], 14, { yaw: -5 });
  grp.hide();
  const sae = s.prism({ pos: [1.9, 2.8, 0], scale: .7, features: 9, input: "LLM activation", name: "SAE", at: .5 });
  sae.fire([2, 6], { color: "pink", labels: { 2: "analytic orientation", 6: "holistic frequency" }, at: 1.6 });

  s.beat("limit", "The abstract gives no effect sizes and names no models. The feature link is an association.");
  s.shot([-.3, 2.6, 0], 17);
  s.fence({ pos: [-.3, -.2, -.4], w: 13.8, h: 5.9, inside: "3 adapted psychology tasks · LLMs vs humans", outside: ["which models, how large the gap", "causal test of the features"], at: .4 });
  s.try("Give a small model 20 pairs of unrelated events and ask if one caused the other. Count the yes answers against a human pilot.", "API credits · ~$5");
});

/* Aligning MLLMs with the Latent Structure of Human Cognition via Behavior-Derived Semantic Dimensions */
RUSH.scene("152778", (s) => {
  s.at("output");
  const items = ["cat", "dog", "spoon"];
  let tOdd = 1e9;
  s.custom((g, lt, A, self, t) => {
    items.forEach((w, i) => { const x = -4.9 + i * 1.5, odd = i === 2 && t >= tOdd; pane(g, [x, 5, 0], 1.25, .9, A, odd ? "gold" : "glass"); T(g, [x, 5, .02], w, .22, odd ? "gold" : "text", A); });
    T(g, [-3.4, 5.75, 0], "TOY EXAMPLE · WHICH IS THE ODD ONE OUT?", .16, "muted", A);
    if (t >= tOdd) T(g, [-1.9, 4.3, 0], "odd one", .16, "gold", A * K(t - tOdd));
  });
  const gt = s.gate({ pos: [0, 2.1, 0], input: "3 images", inputLabel: "MLLM INPUT", concepts: ["animal", "metallic", "round", "food", "furry"], values: [.1, .1, .1, .1, .1], name: "HUMAN DIMENSIONS · 5 OF 66 · TOY LABELS", outputLabel: "CHOICE + REASON" });
  s.shot([0, 3, 0], 12.5, { dur: 0 });

  s.beat("case", "People pick the odd one out of three objects. Millions of such choices give 66 readable dimensions.", 6);
  tOdd = s.T({ at: 1.6 });
  const st66 = s.stat({ text: "66", sub: "DIMENSIONS FROM 4.70 MILLION\nHUMAN ODD-ONE-OUT CHOICES", pos: [3.4, 5.3, 0], size: .6, color: "violet", at: 2.6 });

  s.beat("experiment", "For each triplet, find the dimension that decides it. Train the model on the choice and that reason.", 6.5);
  s.shot([0, 3, 0], 12.5, { yaw: 6 });
  gt.setc(0, .9, { at: .8 }); gt.setc(4, .5, { at: 1.1 }); gt.setc(1, .45, { at: 1.4 });
  gt.intervene(0, .95, { label: "most salient", at: 2.6 });
  gt.out("spoon", { at: 3.6, color: "mint" });
  s.label({ text: "THE BARS ARE HUMAN DATA USED TO WRITE THE TRAINING REASON, NOT A LAYER OF THE MODEL", pos: [.3, .45, 0], color: "muted", size: .15, at: 1.8 });
  s.label({ text: "“…because it is not an animal”", pos: [3.2, 1.15, 0], color: "mint", size: .18, at: 4.2 });

  s.beat("result", "Choices agree more with people. The model's similarity structure also matches fMRI data better.", 6.5);
  s.shot([.4, 3, 0], 13.5);
  st66.hide({ at: .2 });
  s.custom({ at: .9, draw: (g, lt, A) => {
    [["AGREEMENT WITH HUMAN CHOICES", 5.6], ["MATCH TO fMRI SIMILARITY PATTERNS (NSD)", 4.9]].forEach(([n, y], i) => {
      const k = EASE.out(K(lt - i * .8, .8)); g.arrow([5.9, y - .25, 0], [5.9, y - .25 + .5 * k, 0], "mint", .06, A, k); T(g, [5.65, y, 0], n, .17, "mint", A * k, { align: "right", bg: true });
    });
    T(g, [5.9, 4.35, 0], "NO NUMBERS IN ABSTRACT", .14, "muted", A * K(lt - 2), { align: "right" });
  } });

  s.beat("limit", "The abstract gives no size for either gain. Benchmark performance stays competitive, not equal.");
  s.shot([.4, 2.9, 0], 16.5);
  s.fence({ pos: [.4, -.1, -.4], w: 13.4, h: 6.4, inside: "odd-one-out triplets · NSD fMRI", outside: ["size of the gains", "other human judgement tasks"], at: .4 });
  s.try("Ask a small VLM for the odd one out on public triplets with and without a named-dimension rationale. Compare with human choices.", "API credits · ~$10");
});

/* Revealing the Gap in Human and VLM Scene Perception through Counterfactual Semantic Saliency */
RUSH.scene("154819", (s) => {
  s.at("input");
  const big = (r, c) => Math.exp(-(((c - 4.6) / 2.1) ** 2 + ((r - 3.6) / 1.9) ** 2));
  const person = (r, c) => (c >= 1 && c <= 2 && r >= 5 && r <= 7) ? 1 : 0;
  const pic = (r, c) => Math.max(big(r, c) * .8, person(r, c));
  const mk = (x, label, at) => s.heat({ rows: 9, cols: 9, cell: .32, pos: [x, 2.7, 0], picture: pic, label, at });
  const a = mk(-4.4, "TOY SCENE · ONE OBJECT REMOVED");
  s.shot([-4.4, 2.7, 0], 7.5, { dur: 0 });

  s.beat("case", "Remove one object from a scene and describe it again. The shift in meaning is that object's weight.");
  a.map(person, { color: "gold", at: .8 });
  a.remove(6, { at: 2.4, stagger: .12 });
  s.label({ text: "the person is gone", pos: [-4.4, .75, 0], color: "gold", size: .18, at: 3 });

  s.beat("experiment", "The same removals go to people and to VLMs. Both describe the scene before and after.", 6);
  s.shot([0, 2.7, 0], 13);
  const h = mk(0, "WEIGHT FOR HUMANS", .5), v = mk(4.4, "WEIGHT FOR VLMS", .9);
  s.label({ text: "307 SCENES · 1,306 EDITED VERSIONS · 16,289 HUMAN RESPONSES", pos: [0, 5, 0], color: "muted", size: .17, at: 2 });

  s.beat("result", "Models lean on large, central objects. People lean more on the humans in the scene.", 6.5);
  s.shot([0, 2.7, 0], 13, { yaw: -5 });
  h.map((r, c) => Math.max(person(r, c) * .65, big(r, c) * .25), { color: "mint", at: .6 });
  v.map((r, c) => Math.max(person(r, c) * .15, big(r, c) * .75), { color: "pink", at: 1.4 });
  s.label({ text: "people", pos: [0, .75, 0], color: "mint", size: .19, at: 1.6 });
  s.label({ text: "size + centre", pos: [4.4, .75, 0], color: "pink", size: .19, at: 2.4 });

  s.beat("limit", "A model's size bias explains most of its gap to humans. The abstract gives no effect sizes.");
  s.shot([0, 2.5, 0], 17);
  s.fence({ pos: [0, .1, -.4], w: 13.6, h: 5.4, inside: "307 natural scenes · black-box VLMs", outside: ["which VLMs (not named in abstract)", "video, non-natural images"], at: .4 });
  s.try("Inpaint one object out of 30 photos. Caption before and after with a small VLM and measure the embedding distance.", "1 GPU · an afternoon");
});

/* Tracing Moral Foundations in Large Language Models */
RUSH.scene("155125", (s) => {
  s.at("residual");
  const c = s.cloud({ pos: [-3, 2.7, 0], spin: 0, scale: 1.25, label: "ACTIVATIONS · TOY LABELS", labelY: 1.9, groups: [
    { n: 55, at: [0, 0, 0], spread: .75, color: "violet", label: "care" }, { n: 55, at: [0, 0, 0], spread: .75, color: "blue", label: "fairness" }, { n: 55, at: [0, 0, 0], spread: .75, color: "pink", label: "authority" }] });
  s.shot([-3, 2.7, 0], 9.5, { dur: 0 });

  s.beat("case", "Texts about different moral foundations occupy separate regions, sorted the way people sort them.");
  c.arrange([{ at: [-1.2, .8, 0], spread: .35 }, { at: [1.2, .7, .3], spread: .35 }, { at: [0, -1, -.2], spread: .35 }], { at: .8, dur: 2 });

  s.beat("experiment", "Three levels: geometry per layer, SAE features per foundation, then steering with either one.", 6.5);
  s.shot([.3, 2.8, 0], 13.5);
  const sae = s.prism({ pos: [2.5, 2.7, 0], scale: .7, features: 9, input: "residual", name: "PRETRAINED SAE", at: .5 });
  sae.fire([6], { color: "violet", labels: { 6: "care feature" }, at: 1.6 });
  sae.fire([2], { color: "pink", labels: { 2: "authority feature" }, at: 2.1 });
  c.axis({ from: [1.1, -.1, 0], dir: [-1, .35, 0], len: 1.5, color: "gold", label: "steer: care", at: 3.2 });

  s.beat("result", "Steering along a foundation's dense vector or its SAE feature shifts answers toward it.", 6.5);
  s.shot([.3, 2.8, 0], 13.5, { yaw: 5 });
  c.arrange([{ at: [-1.2, .8, 0], spread: .35 }, { at: [.45, .75, .3], spread: .35 }, { at: [-.6, -.75, -.2], spread: .35 }], { at: .6, dur: 2.2 });
  sae.fire([6], { color: "gold", at: .6 });
  s.label({ text: "OUTPUT MOVES TOWARD “CARE”", pos: [-3, 5.4, 0], color: "gold", size: .2, at: 2.4, bg: true });

  s.beat("limit", "14 models from four families, 7B to 70B. The abstract reports no effect sizes.");
  s.shot([.3, 2.7, 0], 16.5);
  s.fence({ pos: [.3, -.2, -.4], w: 13.4, h: 6.3, inside: "Llama · Qwen2.5 · Qwen3-MoE · Mistral", outside: ["effect sizes", "moral frameworks other than MFT"], at: .4 });
  s.try("Build a care-minus-neutral mean vector in a 7B model, add it at one layer, and score outputs with a moral-foundations word list.", "1 GPU · an afternoon");
});

/* Learning a Unified Cross-Model Semantic Dictionary via Gated Bottleneck Sparse Autoencoders */
RUSH.scene("149262", (s) => {
  s.at("residual");
  const P = [1, 2.7, 0];
  const d = s.prism({ pos: P, features: 12, name: "GB-SAE", showLabels: true, labels: { 1: "private · model B", 6: "SHARED DICTIONARY", 10: "private · model A" } });
  let who = 0, tA = 1e9, tB = 1e9, tAB = 1e9;
  s.custom((g, lt, A, self, t) => {
    const on = t >= tAB ? 3 : t >= tB ? 2 : t >= tA ? 1 : 0;
    [["MODEL A", 4.1, "violet", 1], ["MODEL B", 1.3, "blue", 2]].forEach(([n, y, c, bit]) => {
      const lit = (on & bit) ? 1 : .3;
      pane(g, [-4.2, y, 0], 2, 1.1, A * (lit > .5 ? 1 : .5), c); T(g, [-4.2, y, .02], n, .2, c, A * lit);
      g.curve([-3.2, y, 0], [-2.7, 2.7, 0], [-2.3, 2.7, 0], c, .04, A * lit * .9);
    });
    T(g, [-4.2, 2.7, 0], "DIFFERENT\nARCHITECTURES", .14, "muted", A);
  });
  s.shot([.2, 2.7, 0], 13.5, { dur: 0 });

  s.beat("case", "Two models encode similar concepts, each mixed with its own quirks. One dictionary must fit both.");
  tA = s.T({ at: .8 });
  d.fire([5, 6, 7, 9, 10], { color: "violet", at: 1.2, hold: 2 });
  tB = s.T({ at: 3.4 });
  d.fire([5, 6, 7, 1, 2], { color: "blue", at: 3.6, hold: 1.6 });

  s.beat("experiment", "A gate makes a shared dictionary and a private one compete for each model's activation.", 6.5);
  s.shot([.6, 2.7, 0], 13.5, { yaw: 6 });
  tAB = s.T({ at: .6 });
  d.fire([5, 6, 7], { color: "mint", at: .9 });
  d.fire([9, 10], { color: "violet", at: 1.8 }); d.fire([1, 2], { color: "blue", at: 2.3 });
  s.label({ text: "GATE: SHARED OR PRIVATE?", pos: [1, 4.6, 0], color: "gold", size: .19, at: 3 });

  s.beat("result", "The shared features are reusable across architectures and beat alignment baselines downstream.", 6);
  s.shot([1, 2.7, 0], 14.5);
  d.kill([9, 10, 1, 2], { at: .8 });
  s.label({ text: "DROP THE PRIVATE PARTS:\nTHE SHARED CODE STILL TRANSFERS", pos: [5.6, .55, 0], color: "mint", size: .18, at: 1.8 });

  s.beat("limit", "The abstract names no models and gives no scores. “Beats baselines” has no number here.");
  s.shot([1, 2.6, 0], 18);
  s.fence({ pos: [1, -.2, -.4], w: 14.8, h: 5.9, inside: "several foundation models (not named in abstract)", outside: ["how many models can share one dictionary", "effect sizes"], at: .4 });
  s.try("Train one SAE on activations of two small models through per-model linear adapters. Count latents that fire for both.", "1 GPU · 1 day");
});

/* CASL: Concept-Aligned Sparse Latents for Interpreting Diffusion Models */
RUSH.scene("149923", (s) => {
  s.at("residual");
  const sae = s.prism({ pos: [-3.2, 2.7, 0], scale: .72, features: 12, input: "U-Net h-space", name: "SAE ON A FROZEN DIFFUSION U-NET" });
  const face = (r, c) => Math.exp(-(((c - 4) / 2.6) ** 2 + ((r - 4) / 3.3) ** 2) * 1.4);
  const mouth = (r, c) => Math.exp(-(((c - 4) / 1.5) ** 2 + ((r - 6) / .8) ** 2));
  s.shot([-2.9, 2.7, 0], 9, { dur: 0 });

  s.beat("case", "SAE features of a diffusion model are found without labels. None is tied to a named concept.");
  sae.fire([1, 3, 6, 8, 10], { color: "violet", labels: { 3: "?", 8: "?", 10: "?" }, at: 1.2 });

  s.beat("experiment", "CASL learns a small linear map from each concept to a few SAE latents, then shifts along it.", 6.5);
  s.shot([-2.7, 2.7, 0], 9.5, { yaw: 6 });
  sae.quiet({ at: .3 });
  sae.fire([4, 9], { color: "gold", labels: { 4: "“smile” (TOY)", 9: "“smile”" }, at: 1 });
  s.label({ text: "CONCEPT → FEW LATENTS", pos: [-3.2, 4.6, 0], color: "gold", size: .19, at: 2.2 });

  s.beat("result", "Shifting those latents changes the concept and leaves the rest of the image, unlike dense edits.", 6.5);
  s.shot([.45, 2.7, 0], 14);
  const h1 = s.heat({ rows: 9, cols: 9, cell: .3, pos: [2.1, 2.7, 0], picture: face, label: "CASL-STEER", caption: "WHAT CHANGED", at: .4 });
  const h2 = s.heat({ rows: 9, cols: 9, cell: .3, pos: [5.2, 2.7, 0], picture: face, label: "ACTIVATION-SPACE EDIT", caption: "WHAT CHANGED", at: .8 });
  h1.map(mouth, { color: "mint", at: 1.6 });
  h2.map((r, c) => Math.max(mouth(r, c), hash(r * 31 + c * 17) > .62 ? .7 : .1), { color: "pink", at: 2.4 });
  s.label({ text: "TOY IMAGES · NO NUMBERS IN ABSTRACT", pos: [3.65, .55, 0], color: "muted", size: .15, at: 3 });

  s.beat("limit", "Only unconditional U-Net diffusion models, on four image datasets. Not text-to-image models.");
  s.shot([.45, 2.6, 0], 17);
  s.fence({ pos: [.45, -.2, -.4], w: 13.6, h: 5.9, inside: "CelebA-HQ · FFHQ · LSUN-Church · AFHQ-Dog", outside: ["text-conditioned models", "non-U-Net architectures"], at: .4 });
  s.try("Train a small SAE on the bottleneck of a public unconditional face diffusion model. Fit a linear probe for one attribute on its latents.", "1 GPU · 1–2 days");
});

/* Geometry-Adaptive Explainer for Faithful Dictionary-Based Interpretability under Distribution Shift */
RUSH.scene("150508", (s) => {
  s.at("residual");
  const C = [-2.6, 2.8, 0], d1 = [1, .15, 0], d2 = [.45, 1, 0], tip = (d, L) => { const n = Math.hypot(d[0], d[1]); return [C[0] + d[0] / n * L, C[1] + d[1] / n * L, .3]; };
  const c = s.cloud({ pos: C, spin: 0, scale: 1.2, groups: [{ n: 120, spread: .8, color: "violet" }], label: "ACTIVE SUBSPACE OF THE MODEL", labelY: 2.1 });
  c.project(d1, { amount: .72, at: .3, dur: 1.2 });
  const a = s.arrow({ from: tip(d1, -2.3), to: tip(d1, 2.3), color: "mint", label: "SAE dictionary", labelAt: 1.02, labelOff: [.2, .35, 0], w: .06, at: 1.2 });
  let lvl = [[0, 1]];
  s.custom((g, lt, A, self, t) => {
    let v = 1, from = 1; for (const [t0, x] of lvl) if (t >= t0) { v = lerp(from, x, EASE.io(K(t - t0, 1.4))); from = x; }
    const x = 3.6, c2 = v > .75 ? "mint" : "pink";
    pane(g, [x, 2.6, 0], .9, 3.4, A); g.box([x, 1, 0], .6, 3 * v, .4, c2, A);
    T(g, [x, 4.75, 0], "CAUSAL FAITHFULNESS", .18, "muted", A); T(g, [x, .6, 0], "SCHEMATIC · NO NUMBERS IN ABSTRACT", .14, "muted", A);
  });
  s.shot([.2, 2.8, 0], 13, { dur: 0 });

  s.beat("case", "Under distribution shift, the subspace the model uses rotates. The SAE dictionary stays behind.", 6);
  s.label({ text: "IN-DISTRIBUTION DATA", pos: [-4.4, 4.7, 0], color: "muted", size: .18, at: .4 }).say("OUT-OF-DISTRIBUTION DATA", { color: "pink", at: 2.6 });
  c.shape("blob", { r: .75, at: 2.6, dur: .9 }); c.project(d2, { amount: .72, at: 3.2, dur: 1.2 });
  a.color("pink", { at: 3.6, dur: 1 });
  lvl.push([s.T({ at: 3.4 }), .45]);

  s.beat("experiment", "Measure the angle between the old dictionary and the new active subspace, from unlabeled data.", 6);
  s.shot([-.6, 2.8, 0], 12, { yaw: 6 });
  const arc = s.custom({ at: .6, draw: (g, lt, A) => {
    const pts = []; for (let i = 0; i <= 16; i++) { const th = lerp(.15, 1.14, i / 16); pts.push([C[0] + Math.cos(th) * 1.5, C[1] + Math.sin(th) * 1.5, .3]); }
    g.path(pts, "gold", .04, A, K(lt, 1)); T(g, [C[0] + 2.35, C[1] + 1.35, .3], "faithfulness gap", .19, "gold", A * K(lt - .8), { bg: true });
    g.line(tip(d2, -2.3), tip(d2, 2.3), "glass", .02, A * .6 * K(lt - .2), false, [.12, .1]);
  } });

  s.beat("result", "Rotate the dictionary onto the new subspace. No gradient steps, and features keep their structure.", 6.5);
  s.shot([.2, 2.8, 0], 13);
  arc.hide({ at: 1.6 });
  a.base(tip(d2, -2.3), { at: .8, dur: 1.8 }); a.point(tip(d2, 2.3), { at: .8, dur: 1.8 }); a.color("mint", { at: 1.6, dur: 1 });
  lvl.push([s.T({ at: 2 }), .92]);
  s.label({ text: "MATCHES OR BEATS\nTRAINED BASELINES", pos: [5.4, 3.4, 0], color: "mint", size: .18, at: 3.4 });

  s.beat("limit", "Several models and shifts are tested, but the abstract names none and gives no numbers.");
  s.shot([.6, 2.7, 0], 17);
  s.fence({ pos: [.6, -.2, -.4], w: 13.8, h: 6.2, inside: "SAEs and transcoders · unlabeled OOD activations", outside: ["which models and shifts", "very large shifts (bound is quadratic)"], at: .4 });
  s.try("Take a public SAE, measure spliced-in loss on code vs prose, then rotate the decoder with a Procrustes fit to the new activations.", "1 GPU · 1 day");
});

/* The PFAD Not Taken: Measuring Polysemanticity via Feature Affine Decomposition */
RUSH.scene("150856", (s) => {
  s.at("explain");
  const P0 = [-4.6, 1, 0], W = 5.6, H = 3.3, YM = 1.1, Y = (v) => P0[1] + v / YM * H;
  const pl = s.plot({ pos: P0, w: W, h: H, xr: [0, 1], yr: [0, YM], x: "POSITION IN A VISION-LANGUAGE EMBEDDING SPACE", y: "ONE FEATURE'S ACTIVATION", title: "SCHEMATIC · TOY LABELS", noTicks: true, manual: true, series: [
    { pts: [[.55, .1], [1, 1]], color: "mint", label: "piece 1 → “dogs”" }, { pts: [[0, .12], [.5, .52]], color: "blue", label: "" }, { pts: [[.6, .05], [1, .93]], color: "glass", label: "", alpha: .6 }] });
  const pts = s.custom((g, lt, A) => { for (let i = 0; i < 60; i++) { const x = hash(i * 3.7), top = x > .55, y = (top ? .1 + (x - .55) * 2 : .12 + x * .8) + (hash(i * 9.1) - .5) * .09; g.dot([P0[0] + x * W, Y(clamp(y, 0, 1.05)), .03], .035, "violet", A * .8 * K(lt - .3 - i * .02, .3)); } });
  s.shot([-1, 2.7, 0], 12.5, { dur: 0 });

  s.beat("case", "Inspecting only the top-activating examples shows one meaning. The rest of the feature is unseen.", 6);
  const band = s.custom({ at: 2, draw: (g, lt, A) => {
    const k = K(lt, .8); g.poly([[P0[0], Y(.8), .02], [P0[0] + W, Y(.8), .02], [P0[0] + W, Y(1.08), .02], [P0[0], Y(1.08), .02]], rgba("gold", .12), rgba("gold", .7), A * k, .015);
    T(g, [P0[0] + .2, Y(.94), .04], "TOP-ACTIVATING EXAMPLES: “dogs”", .18, "gold", A * k, { align: "left" });
    T(g, [P0[0] + .2, Y(.66), .04], "never inspected ↓", .17, "pink", A * K(lt - 1.4), { align: "left" });
  } });

  s.beat("experiment", "Fit several affine pieces to the feature, each on its own part of the data. Retrieve text for each.", 6.5);
  s.shot([-.6, 2.7, 0], 13, { yaw: 5 });
  band.fadeTo(.35);
  pl.line(0, { at: .6 }); pl.line(1, { at: 2.4 });
  s.label({ text: "piece 2 → “brown fur”", pos: [P0[0] + .2 * W, Y(.5), .05], color: "blue", size: .17, at: 3.4 });

  s.beat("result", "It recovers planted mixtures and finds second meanings. A rank score counts the distinct pieces.", 6.5);
  s.shot([0, 2.7, 0], 14);
  pl.line(2, { at: .5, dur: 1.2 });
  s.custom({ at: 1.8, draw: (g, lt, A) => {
    verdict(g, [P0[0] + W * .8, Y(.4), .05], false, .16, A, K(lt, .4)); T(g, [P0[0] + W * .8 + .3, Y(.4), .05], "redundant piece:\nnot counted", .16, "red", A * K(lt - .3), { align: "left" });
    T(g, [4.6, 3.6, 0], "EFFECTIVE\nDECOMPOSITION RANK", .18, "mint", A * K(lt - 1)); T(g, [4.6, 2.75, 0], "= non-redundant pieces", .16, "muted", A * K(lt - 1.4));
    T(g, [4.6, 2.2, 0], "here: 2 · TOY", .2, "mint", A * K(lt - 1.8), { bg: true });
  } });

  s.beat("limit", "Tested on controlled mixtures and on vision features. It needs a vision-language embedding space.");
  s.shot([.2, 2.6, 0], 17);
  s.fence({ pos: [.2, -.2, -.4], w: 13.6, h: 6, inside: "synthetic mixtures · real vision features", outside: ["language-model features", "numbers (none in abstract)"], at: .4 });
  s.try("Pick one CLIP neuron, fit a 2-piece routed linear model on image embeddings, and caption the images of each piece.", "1 GPU · an afternoon");
});

/* Cascaded Sparse Autoencoders Learn Multi-Level Visual Concepts in Multimodal LLMs */
RUSH.scene("151133", (s) => {
  s.at("residual");
  const p1 = s.prism({ pos: [-3.7, 2.7, 0], scale: .75, features: 10, input: "MLLM visual activation", name: "SAE LEVEL 1 · TOY LABELS" });
  s.shot([-3.3, 2.7, 0], 9, { dur: 0 });

  s.beat("case", "A normal SAE returns a flat list of features. Nothing says that “fur” and “whisker” belong together.");
  p1.fire([2, 5, 7], { color: "violet", labels: { 2: "wheel", 5: "whisker", 7: "fur" }, at: 1.2 });

  s.beat("experiment", "Train a second SAE on the decoder vectors of the first. Each low-level feature becomes one input.", 7);
  s.shot([.6, 2.7, 0], 14.5);
  const p2 = s.prism({ pos: [3.6, 2.7, 0], scale: .75, features: 6, input: "level-1 decoder vectors", name: "SAE LEVEL 2", at: .5 });
  const inlet = [3.6 - 3.3 * .75, 2.7, 0];
  [7, 5].forEach((i, j) => s.orb({ from: p1.lampAt(i), to: inlet, color: "gold", r: .1, at: 1.6 + j * .5, dur: 1.2 }).hide({ at: 3 + j * .5 }));
  p2.fire([4], { color: "mint", labels: { 4: "animal" }, at: 3.2 });
  s.orb({ from: p1.lampAt(2), to: inlet, color: "gold", r: .1, at: 4, dur: 1.2 }).hide({ at: 5.3 });
  p2.fire([1], { color: "mint", labels: { 1: "vehicle" }, at: 5.4 });

  s.beat("result", "Level 2 groups features into concepts. Steering a whole group changes what the model outputs.", 6.5);
  s.shot([.6, 2.7, 0], 14.5, { yaw: -5 });
  p2.fire([4], { color: "gold", at: .6 });
  s.custom({ at: 1, draw: (g, lt, A) => { [7, 5].forEach((i) => g.curve(p2.lampAt(4), [0, 5.6, 0], p1.lampAt(i), "gold", .03, A * .9, K(lt, 1.2))); T(g, [.6, 4.9, 0], "STEER THE GROUP", .19, "gold", A * K(lt - 1), { bg: true }); } });
  p1.fire([5, 7], { color: "gold", at: 2.2 });
  s.label({ text: "HIERARCHY MORE COHERENT THAN SAE BASELINES · NO NUMBERS IN ABSTRACT", pos: [.6, .5, 0], color: "muted", size: .15, at: 3 });

  s.beat("limit", "Tested on Qwen3-VL, Gemma-3 and LLaVA with visual datasets. The abstract gives no scores.");
  s.shot([.6, 2.7, 0], 17.5);
  s.fence({ pos: [.6, -.1, -.4], w: 14.4, h: 5.9, inside: "Qwen3-VL · Gemma-3 · LLaVA", outside: ["more than two levels", "text-only models"], at: .4 });
  s.try("Take a public SAE, train a tiny second SAE on its decoder matrix, and read the top level-1 features of each new latent.", "laptop · 2 hours");
});

/* Local–Global Sparse Autoencoders for Multiscale Interpretability in Vision Models */
RUSH.scene("151172", (s) => {
  s.at("residual");
  const body = (r, c) => Math.exp(-(((c - 4.5) / 2.4) ** 2 + ((r - 5) / 1.8) ** 2)), ear = (r, c) => Math.exp(-(((c - 2) / .9) ** 2 + ((r - 1.6) / .9) ** 2));
  const h = s.heat({ rows: 9, cols: 9, cell: .33, pos: [-4.6, 2.8, 0], picture: (r, c) => Math.max(body(r, c), ear(r, c)), label: "IMAGE PATCHES · TOY EXAMPLE" });
  const G = [1.6, 2.8, 0], N = [["fur", -1.5, 1.35], ["ear", -1.5, .45], ["paw", -1.5, -.45], ["grass", -1.5, -1.35], ["dog", 1.7, .5], ["outdoor", 1.7, -1]];
  const gr = s.graph({ pos: G, flat: true, edges: [], nodes: N.map(([label, x, y]) => ({ label, pos: [x, y, 0] })) });
  s.label({ text: "PATCH-LEVEL SAE", pos: [G[0] - 1.5, 5, 0], color: "muted", size: .16 }); s.label({ text: "IMAGE-LEVEL SAE", pos: [G[0] + 1.7, 5, 0], color: "muted", size: .16 });
  s.shot([-1.2, 2.8, 0], 13, { dur: 0 });

  s.beat("case", "A patch-level SAE finds “fur”. An image-level SAE finds “dog”. Nothing links the two scales.");
  s.label({ text: "?", pos: [G[0] + .1, 2.9, 0], color: "pink", size: .6, font: "display", at: 2 }).hide({ at: 5.6 });

  s.beat("experiment", "Decompose patch and image embeddings together, with a learned sparse bridge between the levels.", 6.5);
  s.shot([-.8, 2.8, 0], 13, { yaw: 6 });
  const E = [[0, 4], [1, 4], [2, 4], [3, 5]];
  s.custom({ at: .6, draw: (g, lt, A) => { E.forEach(([a, b], i) => g.line(gr.nodeAt(a), RUSH.util.mix3(gr.nodeAt(a), gr.nodeAt(b), EASE.out(K(lt - i * .4, .9))), i < 3 ? "mint" : "glass", .035, A * .9)); T(g, [G[0] + .1, .75, 0], "COMPOSITIONAL BRIDGE", .17, "mint", A * K(lt - 1.6)); } });

  s.beat("result", "Each global concept rests on a few located parts. The explanation points at the right patches.", 6.5);
  s.shot([-1.2, 2.8, 0], 13);
  gr.select([0, 1, 2, 4], { color: "mint", at: .4 });
  h.map(ear, { color: "mint", label: "WHERE “ear” IS", at: 1.2 });
  h.map((r, c) => body(r, c) * .7, { color: "mint", label: "WHERE “fur” IS", at: 3.4 });
  s.label({ text: "DOWNSTREAM ACCURACY KEPT · NO NUMBERS IN ABSTRACT", pos: [G[0] + .1, .25, 0], color: "muted", size: .15, at: 2.4 });

  s.beat("limit", "The abstract names no vision models and gives no numbers. Explanations were checked in a user study.");
  s.shot([-1.2, 2.7, 0], 16.5);
  s.fence({ pos: [-1.2, -.2, -.4], w: 12.6, h: 6, inside: "vision models · patch + image embeddings", outside: ["which models, how accurate", "video or language"], at: .4 });
  s.try("Train one SAE on CLIP patch tokens and one on the CLS token. Regress each CLS latent on mean patch latents with an L1 penalty.", "1 GPU · 1 day");
});

/* Hierarchical Concept Geometry in Language Representations Emerges from Word Co-occurrence */
RUSH.scene("151722", (s) => {
  s.at("embed");
  const tr = s.graph({ pos: [-4.3, 2.9, 0], flat: true, label: "IS-A TREE · TOY EXAMPLE", labelY: 2, edges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]], nodes: [
    { label: "thing", pos: [0, 1.4, 0] }, { label: "animal", pos: [-1.2, .3, 0] }, { label: "plant", pos: [1.2, .3, 0] }, { label: "dog", pos: [-1.8, -.9, 0] }, { label: "cat", pos: [-.6, -.9, 0] }, { label: "tree", pos: [.6, -.9, 0] }, { label: "rose", pos: [1.8, -.9, 0] }] });
  s.shot([-4.3, 3, 0], 8.5, { dur: 0 });

  s.beat("case", "Words that are close in the is-a tree occur together in text more often than distant ones.");
  tr.pulse([3, 1, 4], { color: "gold", loop: true, at: .8 });
  s.label({ text: "near in tree → often together", pos: [-4.3, 5, 0], color: "gold", size: .19, at: 1.6 });

  s.beat("experiment", "Model co-occurrence as a function of tree distance. Then take eigenvectors of the embedding Gram matrix.", 6);
  s.shot([-.6, 2.8, 0], 13.5);
  const c = s.cloud({ pos: [2.4, 2.8, 0], spin: 0, scale: 1.15, label: "WORD EMBEDDINGS", labelY: 2.1, at: .6, groups: [
    { n: 40, spread: .7, color: "violet", label: "" }, { n: 40, spread: .7, color: "#b79cff" }, { n: 40, spread: .7, color: "blue" }, { n: 40, spread: .7, color: "#9fd0ff" }] });

  s.beat("result", "The top eigenvector splits the broad branches. The next ones split the sub-branches, as proved.", 7);
  s.shot([-.4, 2.8, 0], 14, { yaw: -4 });
  c.arrange([{ at: [-1.1, 0, 0], spread: .4 }, { at: [-1.1, 0, 0], spread: .4 }, { at: [1.1, 0, 0], spread: .4 }, { at: [1.1, 0, 0], spread: .4 }], { at: .5, dur: 1.6 });
  c.axis({ dir: [1, 0, 0], len: 1.9, both: true, color: "mint", label: "eigenvector 1: animal | plant", at: .6 });
  c.arrange([{ at: [-1.1, .75, 0], spread: .25 }, { at: [-1.1, -.75, 0], spread: .25 }, { at: [1.1, .75, 0], spread: .25 }, { at: [1.1, -.75, 0], spread: .25 }], { at: 3, dur: 1.6 });
  c.axis({ dir: [0, 1, 0], len: 1.35, both: true, color: "gold", label: "next: dog | cat, tree | rose", at: 3.1 });

  s.beat("limit", "Confirmed in word2vec on WordNet subtrees and in Gemma 2B unembeddings. Only is-a is studied.");
  s.shot([-.6, 2.7, 0], 16.5);
  s.fence({ pos: [-.6, -.2, -.4], w: 12.8, h: 6.2, inside: "word2vec · Gemma 2B unembeddings · WordNet", outside: ["hidden layers of LLMs", "relations other than is-a"], at: .4 });
  s.try("Take Gemma 2B unembeddings for one WordNet subtree, compute the Gram matrix, and check which words each top eigenvector separates.", "laptop · 1 hour");
});

/* A General Concept-based Decomposition for Vision–Language Embeddings */
RUSH.scene("151861", (s) => {
  s.at("embed");
  const L = [[-1, .8, 0], [1.1, .5, 0], [0, -1, 0]], cols = ["violet", "blue", "#c9a0ff"];
  const mk = (x, label, at) => s.cloud({ pos: [x, 2.8, 0], spin: 0, label, labelY: 2.2, at, groups: L.map((p, i) => ({ n: 45, at: p, spread: .3, color: cols[i] })) });
  const a = mk(-3.6, "VLM EMBEDDING SPACE · 3 TOY IMAGE SETS"), b = mk(3.6, "CONCEPT SPACE");
  b.arrange([{ at: [.6, -.7, 0], spread: .55 }, { at: [-.5, -.3, 0], spread: .6 }, { at: [.2, .7, 0], spread: .55 }], { at: 0, dur: .1 });
  let tL = 1e9;
  s.custom((g, lt, A, self, t) => {
    g.arrow([-1.6, 2.8, 0], [1.6, 2.8, 0], "glass", .04, A * .7, K(lt - .5, 1)); T(g, [0, 3.15, 0], "decompose", .17, "muted", A * K(lt - 1));
    if (t >= tL) L.forEach((p, i) => g.curve([-3.6 + p[0], 2.8 + p[1], 0], [0, 5.4 - i * 1.6, 0], [3.6 + p[0], 2.8 + p[1], 0], "gold", .02, A * .7, K(t - tL - i * .3, 1)));
  });
  s.shot([0, 2.8, 0], 13.5, { dur: 0 });

  s.beat("case", "Earlier methods decompose each embedding alone. In concept space the relations between samples blur.");
  const tag = s.label({ text: "PER-INSTANCE FIT: RELATIONS LOST", pos: [3.6, 5.2, 0], color: "pink", size: .18, at: 2.2 });
  b.paint("all", "pink", { at: 2.2, hold: 2.6 });

  s.beat("experiment", "GRACE trains one decomposition for the whole space, so sample-to-sample geometry is preserved.", 6.5);
  s.shot([0, 2.9, 0], 13.5, { yaw: 5 });
  tL = s.T({ at: .5 });
  b.arrange(L.map((p) => ({ at: p, spread: .3 })), { at: 1.4, dur: 2 });
  tag.say("SAME GEOMETRY AS THE EMBEDDINGS", { color: "mint", at: 3 });

  s.beat("result", "The concept axes match how people describe the images. Most task performance is kept.", 6.5);
  s.shot([.6, 2.9, 0], 14.5);
  b.axis({ dir: [1, .3, 0], len: 1.9, color: "mint", label: "“striped” · TOY", at: .6 });
  b.axis({ dir: [-.3, 1, 0], len: 1.7, color: "mint", label: "“outdoor” · TOY", at: 1.2 });
  s.label({ text: "IMAGE + VIDEO BENCHMARKS · NO NUMBERS IN ABSTRACT", pos: [3.6, .15, 0], color: "muted", size: .15, at: 2.4 });

  s.beat("limit", "Performance is mostly preserved, not fully. The abstract names no models and gives no numbers.");
  s.shot([.3, 2.7, 0], 17.5);
  s.fence({ pos: [.3, -.3, -.4], w: 14.2, h: 6.4, inside: "image and video benchmarks", outside: ["how much performance is lost", "which VLMs"], at: .4 });
  s.try("Decompose CLIP image embeddings onto a text concept bank with and without a pairwise-distance loss. Compare neighbour overlap.", "1 GPU · an afternoon");
});

/* Localizing Concepts in Visual Autoregressive Models */
RUSH.scene("151958", (s) => {
  s.at("residual");
  const shape = (r, c, R, C) => { const u = C > 1 ? c / (C - 1) : .5, v = R > 1 ? r / (R - 1) : .5; return Math.exp(-(((u - .5) / .3) ** 2 + ((v - .55) / .28) ** 2)); };
  const sizes = [1, 2, 4, 8], X = [-5.2, -2.5, .2, 2.9];
  const hs = sizes.map((n, i) => s.heat({ rows: n, cols: n, cell: 2 / n, pos: [X[i], 2.8, 0], picture: shape, label: "SCALE " + (i + 1), at: .3 + i * .7 }));
  s.label({ text: "NEXT-SCALE GENERATION · COARSE → FINE · TOY EXAMPLE", pos: [-1.15, 4.9, 0], color: "muted", size: .17 });
  s.shot([-1.15, 2.8, 0], 13, { dur: 0 });

  s.beat("case", "A visual autoregressive model draws coarse to fine. At which step does a concept enter the image?");
  s.custom({ at: .8, draw: (g, lt, A) => { for (let i = 0; i < 3; i++) g.arrow([X[i] + 1.15, 2.8, 0], [X[i + 1] - 1.15, 2.8, 0], "glass", .03, A * .7, K(lt - i * .7, .5)); } });

  s.beat("experiment", "Probe every layer, scale and position, on LoCoBench: 10 categories built to avoid context bias.", 6.5);
  s.shot([-.5, 2.8, 0], 14, { yaw: 5, pitch: 7 });
  hs.forEach((h, i) => { h.map("flat", { color: "gold", at: .5 + i * .9, dur: .5 }); h.map("none", { color: "gold", at: 1.3 + i * .9, dur: .5 }); });
  const lay = s.custom({ at: .4, draw: (g, lt, A, self, t) => {
    for (let l = 0; l < 6; l++) { const on = Math.floor(lt * 2.2) % 6 === l && lt < 5; g.poly([[4.6, 1.6 + l * .42, 0], [5.6, 1.6 + l * .42, 0], [5.6, 1.9 + l * .42, 0], [4.6, 1.9 + l * .42, 0]], rgba(on || (lt >= 5.6 && l === 3) ? (lt >= 5.6 ? "mint" : "gold") : "glass", on || (lt >= 5.6 && l === 3) ? .7 : .1), rgba("glass", .5), A); }
    T(g, [5.1, 4.4, 0], "LAYER", .17, "muted", A);
  } });

  s.beat("result", "A concept emerges at specific layers, scales and positions. Editing only there erases or injects it.", 6.5);
  s.shot([-.6, 2.8, 0], 14);
  hs[1].map((r, c) => (r === 1 && c === 0) ? .9 : 0, { color: "mint", label: "CONCEPT ENTERS HERE · TOY", at: .4 });
  hs[1].remove(1, { at: 2.6 });
  hs[2].fadeTo(.3, { at: 3.2 }); hs[3].fadeTo(.3, { at: 3.4 });
  s.label({ text: "ERASE AT ONE SITE → CONCEPT GONE DOWNSTREAM", pos: [.2, .85, 0], color: "gold", size: .18, at: 3.4, bg: true });

  s.beat("limit", "Tested on Infinity, HunyuanImage-3.0 and InfinityStar. The abstract gives no numbers.");
  s.shot([-.4, 2.7, 0], 17);
  s.fence({ pos: [-.4, -.1, -.4], w: 13.6, h: 5.9, inside: "3 next-scale AR models · LoCoBench", outside: ["diffusion models", "concepts outside the 10 categories"], at: .4 });
  s.try("In a small open VAR model, fit a linear probe for one class at every scale and layer, then plot where accuracy first rises.", "1 GPU · 1 day");
});

/* Same Concept, Different Directions: Cross-Modal Feature Heterogeneity in Sparse Autoencoders */
RUSH.scene("153223", (s) => {
  s.at("embed");
  const sae = s.prism({ pos: [2.4, 2.8, 0], scale: .78, features: 10, name: "ONE SHARED SAE ON A JOINT EMBEDDING" });
  const inp = s.label({ text: "image of a dog · TOY", pos: [.4, 3.25, 0], color: "violet", size: .17, bg: true, at: .4 });
  s.shot([2.6, 2.8, 0], 10, { dur: 0 });

  s.beat("case", "One concept, shown as an image and as text, activates different latents of the same SAE.", 6);
  sae.fire([7], { color: "violet", labels: { 7: "image" }, at: 1 });
  inp.say("the word “dog” · TOY", { color: "blue", at: 3 });
  sae.fire([2], { color: "blue", labels: { 2: "text" }, at: 3.4 });
  const split = s.label({ text: "MODALITY SPLIT", pos: [6.3, 2.8, 0], color: "pink", size: .2, at: 4.4 });

  s.beat("experiment", "Compare feature directions by modality. For the same concept, image and text directions differ.", 6.5);
  s.shot([.2, 2.8, 0], 15.5);
  const O = [-6, 1.5, 0];
  s.label({ text: "JOINT EMBEDDING SPACE", pos: [-4.4, 4.9, 0], color: "muted", size: .17, at: .4 });
  s.arrow({ from: O, to: [-4.6, 4.2, 0], color: "violet", label: "“dog” in images", labelAt: 1.08, at: .8 });
  s.arrow({ from: O, to: [-3, 2.5, 0], color: "blue", label: "“dog” in text", labelAt: 1.05, labelOff: [.2, -.3, 0], at: 1.4 });
  s.custom({ at: 2.4, draw: (g, lt, A) => { const pts = []; for (let i = 0; i <= 12; i++) { const th = lerp(.33, 1.08, i / 12); pts.push([O[0] + Math.cos(th) * 1.5, O[1] + Math.sin(th) * 1.5, 0]); } g.path(pts, "pink", .04, A, K(lt, .8)); T(g, [O[0] + 2.3, O[1] + 1.75, 0], "not parallel", .18, "pink", A * K(lt - .6), { bg: true }); } });

  s.beat("result", "Train one SAE per modality so each keeps its own geometry. Match the features after training.", 6.5);
  s.shot([.6, 2.8, 0], 15.5, { yaw: -4 });
  split.hide();
  s.label({ text: "PROPOSED: ONE SAE PER MODALITY · DRAWN AS ONE PRISM", pos: [2.6, 5, 0], color: "mint", size: .17, at: .4 });
  s.custom({ at: .6, draw: (g, lt, A) => { g.curve(sae.lampAt(7), [7, 2.8, 0], sae.lampAt(2), "gold", .04, A, K(lt, 1.2)); T(g, [6.9, 2.8, 0], "matched\npost hoc", .17, "gold", A * K(lt - 1), { bg: true }); } });
  sae.fire([2, 7], { color: "mint", at: 2 });
  s.label({ text: "RECONSTRUCTION, RETRIEVAL, STEERING IMPROVE · NO NUMBERS IN ABSTRACT", pos: [.4, .2, 0], color: "muted", size: .15, at: 3 });

  s.beat("limit", "Shown for image-text joint embeddings. The abstract names no models and gives no numbers.");
  s.shot([.4, 2.6, 0], 18.5);
  s.fence({ pos: [.4, -.3, -.4], w: 15.6, h: 6.2, inside: "vision-language joint embeddings", outside: ["which models, how large the gain", "audio or video"], at: .4 });
  s.try("Train an SAE on CLIP image and text embeddings of the same captions. Count concepts whose top latent differs by modality.", "1 GPU · an afternoon");
});

})();
