"use strict";
/* Group 5 scenes: neural signals, interpretable representations, learning dynamics. */

/* helpers for the bespoke drawings in this file */
const G5 = (() => {
  const { clamp, lerp, EASE, hash, rgba } = RUSH.util;
  /* eased 0..1 progress of something that starts at absolute time t0 */
  const k = (t, t0, dur = 1) => EASE.io(clamp((t - t0) / dur));
  /* s.beat wrapper that remembers when each beat starts, for custom drawings */
  const clock = (s) => { const T = {}; return { T, beat: (kind, say, dur) => { s.beat(kind, say, dur); T[kind] = s.now; } }; };
  /* a grid of cells centred on c. fn(row, col) -> [color, alpha] */
  const cells = (g, c, R, C, cell, fn, A, gapk = .46) => {
    const h = cell * gapk;
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) {
      const x = c[0] + (q - (C - 1) / 2) * cell, y = c[1] + ((R - 1) / 2 - r) * cell, v = fn(r, q);
      g.poly([[x - h, y - h, c[2]], [x + h, y - h, c[2]], [x + h, y + h, c[2]], [x - h, y + h, c[2]]], rgba(v[0], clamp(v[1])), rgba("glass", .14), A);
    }
  };
  /* y = f(u), u in 0..1, drawn inside the box with bottom-left o */
  const fn = (g, o, w, h, f, color, width, A, kk = 1, n = 56) => {
    const pts = []; for (let i = 0; i <= n; i++) pts.push([o[0] + i / n * w, o[1] + f(i / n) * h, o[2] || 0]);
    g.path(pts, color, width, A, kk);
  };
  const panel = (g, o, w, h, A, pad = .22) => g.poly([[o[0] - pad, o[1] - pad, -.03], [o[0] + w + pad, o[1] - pad, -.03], [o[0] + w + pad, o[1] + h + pad, -.03], [o[0] - pad, o[1] + h + pad, -.03]], "rgba(13,11,22,.6)", rgba("glass", .22), A);
  const rect = (g, o, w, h, color, width, A, kk = 1, glow = true) => {
    const c = [[o[0], o[1], o[2] || 0], [o[0] + w, o[1], o[2] || 0], [o[0] + w, o[1] + h, o[2] || 0], [o[0], o[1] + h, o[2] || 0], [o[0], o[1], o[2] || 0]];
    g.path(c, color, width, A, kk, glow);
  };
  /* a schematic bar with words instead of a number */
  const pillar = (g, base, w, h, color, A, text, label, size = .2) => {
    g.box(base, w, Math.max(.02, h), w, color, A);
    if (text) g.text([base[0], base[1] + Math.max(.02, h) + .28, base[2]], text, size, { color, weight: 700, alpha: A });
    if (label) g.text([base[0], base[1] - .3, base[2] + w * .6], label, .16, { font: "mono", weight: 700, color: "text", alpha: A * .9 });
  };
  const mono = (color, alpha, align) => ({ font: "mono", weight: 700, color, alpha, align });
  return { k, clock, cells, fn, panel, rect, pillar, mono, clamp, lerp, hash };
})();

/* MindVLM: Neural-Grounded Visual Captioning via Subject-Aware Semantic Evidence Selection */
RUSH.scene("154514", (s) => {
  s.at("brain");
  const c = G5.clock(s);
  const img = s.heat({ pos: [-5.4, 2.7, 0], rows: 7, cols: 9, cell: .32, picture: "blob", pictureOpt: { cx: .35, cy: .55, s: .3 }, label: "FULL SCENE · CAPTIONED", caption: "TOY PICTURE" });
  const sig = s.signal({ pos: [.3, 2.7, 0], channels: 6, w: 3, label: "fMRI RESPONSE" });
  s.shot([-2.5, 2.6, 0], 9.6, { dur: 0 });

  c.beat("case", "The subject saw only a crop. The caption used for training describes the full scene.");
  const crop = s.custom((g, lt, A) => {
    G5.rect(g, [-6.2, 2.06, .06], 1.6, 1.28, "gold", .035, A, G5.k(lt, .8, 1.2));
    g.text([-5.4, 3.56, .06], "SUBJECT SAW THIS CROP", .15, { ...G5.mono("gold", A * G5.k(lt, 1.6, .6)), bg: true });
  });
  sig.burst({ from: .38, to: .62, color: "gold", label: "response to the crop", at: 2.2 });

  c.beat("experiment", "MindVLM turns fMRI into visual tokens, keeps the relevant ones, and a frozen VLM writes.", 6);
  s.shot([2.2, 2.5, 0], 10.4, { yaw: -6 });
  const m = s.tower({ layers: 5, tokens: ["v1", "v2", "v3"], pos: [5, 0, 0], label: "FROZEN VLM", at: .3 });
  img.fadeTo(.3); crop.fadeTo(.3);
  sig.clear({ type: "burst", at: .2 });
  sig.pick([1, 3, 4], { color: "mint", at: .8 });
  s.label({ text: "KEEP THE RELEVANT EVIDENCE", pos: [.3, 4.45, 0], color: "mint", size: .18, at: 1 });
  [1, 3, 4].forEach((ch, i) => s.orb({ from: [1.9, sig.cy(ch) + 2.7, 0], to: m.at(i, -.6), color: "mint", at: 1.8 + i * .3, dur: 1.1, r: .1 }).hide({ at: 3.3 + i * .3 }));
  m.flow({ col: "all", color: "mint", at: 3 });
  m.out("a caption", { at: 4.5, color: "mint", size: .34 });

  c.beat("result", "Captions improve on all three tested VLM backbones, with no text supervision in training.");
  s.shot([.1, 2.6, 0], 13.6);
  img.hide(); crop.hide();
  ["LLaVA-v1.5", "Qwen2.5-VL", "Gemma3"].forEach((n, i) => {
    s.label({ text: n, pos: [-6.6, 3.7 - i * .75, 0], align: "left", size: .26, color: "text", at: .8 + i * .5 });
    s.arrow({ from: [-3.6, 3.48 - i * .75, 0], to: [-3.6, 3.98 - i * .75, 0], color: "mint", at: 1 + i * .5, dur: .5 });
  });
  s.label({ text: "CAPTION QUALITY UP · 3 OF 3", pos: [-6.6, 4.5, 0], align: "left", color: "mint", size: .19, at: 2.4 });

  c.beat("limit", "Tested on one dataset. Against supervised methods it is competitive, not ahead.");
  s.shot([0, 2.4, 0], 15.2);
  s.fence({ pos: [0, -.1, -.4], w: 14.2, h: 5.5, inside: "Natural Scenes Dataset · 3 VLM backbones", outside: ["other fMRI datasets", "other recording types"], at: .4 });
  s.try("Feed a frozen open VLM only the top-k image tokens ranked by a relevance score and measure caption quality as k shrinks.", "1 GPU · an afternoon");
});

/* GramStatTexNet: Efficient, Interpretable, and Neuro-Inspired Texture Analysis-by-Synthesis */
RUSH.scene("155778", (s) => {
  s.at("explain");
  const tex = (r, q) => (q + 2 * r) % 4 === 0 ? 1 : (q + 2 * r) % 4 === 1 ? .55 : .05;
  const orig = s.heat({ pos: [-5.7, 2.6, 0], rows: 8, cols: 8, cell: .3, picture: tex, label: "ORIGINAL TEXTURE" });
  const gt = s.gate({ pos: [0, 2.6, 0], scale: .85, input: "Gabor bank", concepts: ["orient.", "scale", "x-scale", "phase"], values: [.9, .7, .85, .6], name: "NAMED STATISTIC FAMILIES · TOY NAMES", at: .6 });
  const syn = s.heat({ pos: [5.7, 2.6, 0], rows: 8, cols: 8, cell: .3, picture: tex, label: "SYNTHESIZED", at: 2.2 });
  s.shot([0, 2.6, 0], 14.4, { dur: 0 });

  s.beat("case", "A model rebuilds this texture from a few statistics. Which statistics did the work?");
  gt.out("match", { color: "mint", at: 2.8 });

  s.beat("experiment", "Every statistic belongs to a named Gabor filter family. Switch one family off, synthesize again.", 6);
  s.shot([1.7, 2.6, 0], 10.6, { yaw: -6 });
  orig.hide({ at: 0, dur: .4 });
  gt.intervene(2, 0, { label: "family off", at: 1 });
  syn.map("scatter", { color: "pink", label: "ERROR APPEARS", at: 2.2 });
  gt.out("worse", { color: "pink", at: 2.6 });

  s.beat("result", "Fidelity splits into one part per family. Another family costs much less when removed.", 6);
  gt.clear({ type: "hand", at: .3 }); gt.setc(2, .85, { at: .3 });
  gt.intervene(3, 0, { label: "family off", at: 1.4 });
  syn.map((r, q) => G5.hash(r * 9 + q) > .9 ? .5 : 0, { color: "pink", label: "SMALL ERROR", at: 2 });
  gt.out("close", { color: "mint", at: 2.6 });
  s.label({ text: "PER-FAMILY FIDELITY", pos: [0, 4.75, 0], color: "mint", size: .24, at: 3.2 });

  s.beat("limit", "Synthesis quality is reported as competitive with deep baselines. The abstract gives no numbers.");
  gt.clear({ type: "hand", at: .2 }); orig.reveal({ at: .6 });
  s.shot([0, 2.4, 0], 15.2);
  s.fence({ pos: [0, .5, -.4], w: 14.6, h: 4.7, inside: "texture categories · perceptual metrics", outside: ["images that are not textures"], at: .4 });
  s.try("Synthesize textures from VGG Gram matrices, drop one layer's Gram term at a time, and score each loss with LPIPS.", "1 GPU · an afternoon");
});

/* Learning interpretable Schur forms of recurrent weight matrices */
RUSH.scene("155071", (s) => {
  s.at("explain");
  const c = G5.clock(s), N = 7, C0 = [-2.7, 2.7, 0];
  s.custom((g, lt, A, self, t) => {
    const k = G5.k(t, c.T.experiment + 1.2, 3), kr = G5.k(t, c.T.result + .3, 1);
    G5.cells(g, C0, N, N, .56, (r, q) => {
      const dense = .25 + .7 * G5.hash(r * 17 + q * 5 + 3), chain = q === r + 1, tri = q >= r;
      const target = chain ? 1 : tri ? .1 + .16 * G5.hash(r + q * 7) : .015;
      return [chain && kr > 0 ? RUSH.util.mixColor("#af98ff", "#58f2cd", kr) : "violet", G5.lerp(dense, target, k)];
    }, A);
    g.text([C0[0], C0[1] + 2.3, 0], k < .5 ? "W · RECURRENT WEIGHTS" : "SCHUR FORM  QᵀWQ", .2, G5.mono(k < .5 ? "muted" : "mint", A));
    if (k > 0 && k < 1) { const a = k * 6.283; g.arrow([C0[0] + Math.cos(a) * 2.5, C0[1] + Math.sin(a) * 2.5, .1], [C0[0] + Math.cos(a + .5) * 2.5, C0[1] + Math.sin(a + .5) * 2.5, .1], "gold", .06, A); }
  });
  s.shot([-2.7, 2.7, 0], 9.5, { dur: 0 });

  c.beat("case", "The recurrent weight matrix of an RNN looks dense. No structure is visible.", 4.5);

  c.beat("experiment", "SchurMO rotates the basis by gradient descent over orthogonal matrices, toward a target motif.", 6);
  s.label({ text: "ROTATE THE BASIS", pos: [-2.7, .25, 0], color: "gold", size: .2, at: 1 });

  c.beat("result", "A chain appears above the diagonal: each mode feeds the next. Recovery beat a greedy baseline.", 6);
  s.shot([.6, 2.7, 0], 12);
  const gr = s.graph({ pos: [3.9, 2.9, 0], flat: true, nodes: [0, 1, 2, 3, 4].map((i) => ({ label: "mode " + (i + 1), pos: [-1.9 + i * .95, 0, 0] })), edges: [[0, 1], [1, 2], [2, 3], [3, 4]], label: "LATENT FEEDFORWARD CHAIN", labelY: .8, at: .8 });
  gr.select([0, 1, 2, 3, 4], { color: "mint", at: 1.6 });
  gr.pulse([0, 1, 2, 3, 4], { color: "gold", at: 2.4, dur: 2, loop: true });

  c.beat("limit", "Checked on planted motifs in noisy matrices and on nonlinear RNNs. The abstract gives no numbers.");
  s.shot([.6, 2.4, 0], 13.4);
  s.fence({ pos: [.6, -.1, -.4], w: 12.4, h: 5.5, inside: "planted chain, band, modular motifs", outside: ["large task-trained networks", "biological connectivity data"], at: .4 });
  s.try("Plant a chain in a random orthogonal basis, add noise, and test if scipy.linalg.schur with reordering finds it.", "laptop · 1 hour");
});

/* Probing for Representation Manifolds in Superposition */
RUSH.scene("151114", (s) => {
  s.at("residual");
  const cl = s.cloud({ pos: [-2.6, 2.6, 0], groups: [{ n: 150, spread: .8, color: "violet" }], label: "LLAMA 2-7B · ACTIVATIONS FOR YEARS", labelY: 2.2, spin: .1 });
  const p = s.prompt({ text: "The film was released in the year", pos: [3.6, 4, 0], w: 4.6, title: "TOY EXAMPLE", at: .3 });
  s.shot([.6, 2.6, 0], 11.6, { dur: 0 });

  s.beat("case", "A regression probe finds one direction for time. A concept can occupy more than one.", 5);
  p.answer("1997", { at: 1.4, color: "text" });
  cl.axis({ dir: [1, .25, 0], len: 2, both: true, color: "violet", label: "one probe direction", at: 1.6 });

  s.beat("experiment", "The Manifold Probe learns every feature of the concept that is linearly readable, then its directions.", 6);
  s.shot([-2.6, 2.6, 0], 9.4, { yaw: 10 });
  p.hide({ at: 0, dur: .3 });
  cl.clear({ type: "axis", at: .2 });
  cl.shape("helix", { r: 1.1, at: .8, dur: 2.2 });
  cl.paint("all", "mint", { at: 2.2 });
  s.label({ text: "TIME MANIFOLD · SCHEMATIC SHAPE", pos: [-2.6, 4.75, 0], color: "mint", size: .19, at: 2.6 });

  s.beat("result", "Steering along the manifold moves the year the model gives for songs, films and books.", 6);
  s.shot([.6, 2.6, 0], 11.6);
  p.reveal({ at: 1.2 });
  const tr = []; for (let i = 20; i <= 62; i++) { const a = i / 100 * 12.566; tr.push([Math.cos(a) * 1.1, G5.lerp(-1.3, 1.3, i / 100), Math.sin(a) * 1.1]); }
  cl.trail(tr, { color: "gold", label: "steer", at: .8, dur: 2.6 });
  p.answer("1997 → an earlier year", { at: 2.6, color: "gold" });
  s.label({ text: "COMPLETION FOLLOWS THE STEER", pos: [3.6, 1.6, 0], color: "mint", size: .2, at: 3.6 });

  s.beat("limit", "Manifolds were found for time and space in one model. Steering was shown for time only.");
  s.shot([.6, 2.4, 0], 13.4);
  s.fence({ pos: [.6, -.1, -.4], w: 12.4, h: 5.6, inside: "Llama 2-7b · time and space", outside: ["other models", "other concepts"], at: .4 });
  s.try("Fit a multi-output linear probe for year features (sin, cos, decade) on a small open LLM and steer in that subspace.", "1 GPU · 1 day");
});

/* What Arranges Features in Activation Space? Non-Classical Predictive Geometry in Next-Token Predictors */
RUSH.scene("148855", (s) => {
  s.at("residual");
  const mk = (x, at, spin) => s.cloud({ pos: [x, 2.7, 0], groups: [{ n: 120, spread: .75, color: "violet", alpha: .45 }], spin, at });
  const a = mk(0, 0, 0);
  const tri = [[-1.35, -1, 0], [1.35, -1, 0], [0, 1.25, 0]];
  const cap = s.label({ text: "ACTIVATIONS · TRAINED ON A HIDDEN MARKOV PROCESS", pos: [0, .55, 0], color: "muted", size: .18 });
  s.shot([0, 2.6, 0], 8.4, { dur: 0 });

  s.beat("case", "A network learns to predict tokens from a hidden Markov process. Its activations form a cloud.", 4.5);

  s.beat("experiment", "One affine map decodes the network's belief about the hidden state. The beliefs fill a simplex.", 6);
  s.label({ text: "AFFINE MAP", pos: [0, 4.75, 0], color: "gold", size: .22, at: .5 }).hide({ at: 6 });
  a.push(a.last().map((_, j) => { let u = G5.hash(j * 3.3), v = G5.hash(j * 7.1 + 2); if (u + v > 1) { u = 1 - u; v = 1 - v; } return [0, 1, 2].map((i) => tri[0][i] + u * (tri[1][i] - tri[0][i]) + v * (tri[2][i] - tri[0][i])); }), { at: 1, dur: 2.2 });
  a.paint("all", "mint", { at: 2 });
  a.trail([...tri, tri[0]], { color: "glass", at: 2.6, dur: 1.4 });
  cap.say("CLASSICAL HMM → BELIEF SIMPLEX", { at: 3, color: "mint" });

  s.beat("result", "Change the generator and the decoded geometry changes with it. Markov baselines fit far worse.", 6.5);
  s.shot([0, 2.6, 0], 14.2);
  a.move([-4.6, 2.7, 0], { at: .2 }); cap.move([-4.6, .55, 0], { at: .2 });
  const b = mk(0, 1.2, .22), d = mk(4.6, 2.2, 0);
  b.shape("sphere", { r: 1.25, at: 1.6, dur: 1.6 }); b.paint("all", "mint", { at: 2.4 });
  s.label({ text: "QUANTUM PROCESS → BLOCH SPHERE", pos: [0, .55, 0], color: "mint", size: .18, at: 2.2 });
  d.push(d.last().map((_, j) => { const u = G5.hash(j * 4.7) * 2 - 1, v = G5.hash(j * 9.3) * 2 - 1; return [(u - v) * .65, (u + v) * .65, 0]; }), { at: 2.6, dur: 1.6 });
  d.paint("all", "mint", { at: 3.4 });
  d.trail([[1.3, 0, 0], [0, 1.3, 0], [-1.3, 0, 0], [0, -1.3, 0], [1.3, 0, 0]], { color: "glass", at: 3.8, dur: 1.2 });
  s.label({ text: "GENERALIZED → PREDICTIVE VECTOR", pos: [4.6, .55, 0], color: "mint", size: .18, at: 3.2 });
  s.label({ text: "SAME AFFINE READOUT · 4 ARCHITECTURES · SHAPES SCHEMATIC", pos: [0, 5, 0], color: "muted", size: .18, at: 4 });

  s.beat("limit", "All three generators are synthetic, with the geometry known in advance.");
  s.shot([0, 2.4, 0], 15.4);
  s.fence({ pos: [0, .1, -.4], w: 14.4, h: 5.3, inside: "3 synthetic processes · transformer, LSTM, GRU, RNN", outside: ["natural language data", "large pretrained models"], at: .4 });
  s.try("Train a tiny transformer on a 3-state HMM and regress residual activations onto the Bayesian belief state.", "laptop · 2 hours");
});

/* JEPAWG: Interpretable Hypernetworks for Weight-Space Physics */
RUSH.scene("150014", (s) => {
  s.at("explain");
  const c = G5.clock(s), L0 = [-4.6, 2.9, 0];
  s.custom((g, lt, A, self, t) => {
    const kap = .5 + .5 * Math.sin(t * .9 - 1.2);   /* the coupling sweeps back and forth */
    G5.cells(g, L0, 6, 6, .42, (r, q) => { const up = G5.hash(r * 7 + q * 13 + Math.floor(t * 2) * (1 - kap) * 3) < .5 + .48 * kap; return [up ? "glass" : "violet", up ? .75 : .18]; }, A);
    g.text([L0[0], L0[1] + 1.65, 0], "LATTICE FIELD · 6×6", .18, G5.mono("muted", A));
    g.line([L0[0] - 1.2, 1.1, 0], [L0[0] + 1.2, 1.1, 0], "glass", .03, A * .5, false);
    g.ball([L0[0] - 1.2 + 2.4 * kap, 1.1, 0], .12, "gold", A);
    g.text([L0[0], .72, 0], "COUPLING", .17, G5.mono("gold", A));
  });
  const cl = s.cloud({ pos: [2.6, 2.8, 0], groups: [{ n: 80, at: [-.5, 0, 0], spread: .7, color: "violet" }, { n: 80, at: [.5, 0, 0], spread: .7, color: "violet" }], spin: 0, yaw: .45, label: "FLOW WEIGHTS, ONE POINT PER COUPLING", labelY: 2.1 });
  s.shot([-1, 2.6, 0], 11.4, { dur: 0 });

  c.beat("case", "A normalizing flow samples a lattice field theory. What its weights learned is hard to read.", 5);
  s.arrow({ from: [-3, 2.9, 0], to: [.4, 2.9, 0], color: "glass", label: "train a flow per coupling", labelAt: .5, labelOff: [0, .3, 0], at: .8 });

  c.beat("experiment", "JEPAWG embeds couplings and flow weights in one latent space, then predicts weights from couplings.", 6);
  s.shot([-.8, 2.7, 0], 11, { yaw: -7 });
  cl.shape("grid", { group: 0, r: .85, center: [-.95, 0, 0], at: .8, dur: 2 });
  cl.shape("grid", { group: 1, r: .85, center: [.95, 0, 0], at: .8, dur: 2 });
  s.label({ text: "JEPAWG LATENT SPACE", pos: [2.6, 4.85, 0], color: "mint", size: .2, at: 1.6 });

  c.beat("result", "The latent space alone shows where the phase transition is, and the Ising finite-size shift.", 6);
  s.shot([.6, 2.7, 0], 13.6);
  cl.paint(1, "blue", { at: .4 });
  cl.plane({ normal: [1, 0, 0], size: 1.25, color: "gold", label: "phase transition region", at: 1 });
  s.stat({ text: "ν ≈ 1", sub: "FINITE-SIZE SHIFT ALIGNED WITH\nTHE 2D ISING EXPONENT", pos: [6.6, 3.2, 0], size: .62, at: 2.6 });

  c.beat("limit", "One scalar theory at two small lattice sizes. Larger lattices are not in the abstract.");
  s.shot([1.3, 2.4, 0], 16.4);
  s.fence({ pos: [1.3, -.1, -.4], w: 15.6, h: 5.7, inside: "scalar theory · lattice sizes 6² and 8²", outside: ["larger lattices", "gauge theories"], at: .4 });
  s.try("Train small MLPs on a task with one swept parameter, embed their weights with PCA, and look for the sweep axis.", "1 GPU · an afternoon");
});

/* Revisiting Incremental Learning: A Three-Interface Diagnosis of Stability and Plasticity */
RUSH.scene("150119", (s) => {
  s.at("unembed");
  const c = G5.clock(s);
  const m = s.tower({ layers: 5, tokens: ["task1", "task2", "task3"], cw: 1.25, pos: [-3.6, 0, 0] });
  s.label({ text: "BACKBONE · TASKS LEARNED IN ORDER", pos: [-3.6, -.35, 0], color: "muted", size: .17 });
  s.shot([-3.6, 2.1, 0], 9.4, { dur: 0 });

  c.beat("case", "After three tasks in sequence, accuracy on the first task falls. Did the backbone forget it?", 5);
  [0, 1, 2].forEach((i) => m.flow({ col: i, at: .5 + i * .8, dur: 1 }));
  m.out("task 1 ✗", { at: 3.2, color: "red", size: .32 });

  c.beat("experiment", "Read the same backbone three ways: the trained head, a fresh probe, label-free clustering.", 6);
  s.shot([-.2, 2.5, 0], 12.4);
  const X = [1.2, 3.2, 5.2], names = ["TRAINED\nHEAD", "FRESH\nPROBE", "CLUSTER\nTEST"], cols = ["pink", "mint", "violet"];
  s.custom({ at: .4, draw: (g, lt, A) => g.path([[-1.5, 3.25, 0], [-.3, 3.25, 0], [-.3, 4.3, 0], [5.2, 4.3, 0]], "glass", .03, A * .7, G5.k(lt, 0, 1.2)) });
  X.forEach((x, i) => s.arrow({ from: [x, 4.3, 0], to: [x, 3.75, 0], color: cols[i], w: .04, at: 1.2 + i * .4, dur: .5 }));
  s.custom({ at: .6, draw: (g, lt, A, self, t) => {
    const k = G5.k(t, c.T.result + .5, 1.4), kj = G5.k(t, c.T.result + 3.6, 1.2), H = [2.7 - 1.7 * kj, .35, 1.4], T = [kj > .5 ? "RE-TUNED" : "SEVERE", "NEAR ZERO", "MEDIUM"];
    X.forEach((x, i) => G5.pillar(g, [x, .7, 0], .7, H[i] * k, kj > .5 && i === 0 ? "gold" : cols[i], A, k > .6 ? T[i] : "", names[i]));
    if (k > 0) g.text([3.2, 4.8, 0], "FORGETTING REPORTED · SCHEMATIC HEIGHTS", .17, G5.mono("muted", A * k));
  } });

  c.beat("result", "The head reports severe forgetting. The probe reports almost none. Re-tuning only the head recovers most.", 7);
  s.label({ text: "HEAD-ONLY TUNING", pos: [1.2, 2.6, 0], color: "gold", size: .17, bg: true, at: 3.8 });

  c.beat("limit", "Language backbones in class-incremental learning. The abstract reports the pattern without numbers.");
  s.shot([-.2, 2.3, 0], 13.6);
  s.fence({ pos: [-.2, -.7, -.4], w: 12.8, h: 6.1, inside: "encoder + decoder language backbones", outside: ["vision backbones", "size of the gap"], at: .4 });
  s.try("Fine-tune a small LM on 3 tasks in sequence, then refit only the head on all tasks and compare with the live head.", "1 GPU · 1 day");
});

/* A method to automatically discover symbolic local learning rules */
RUSH.scene("150193", (s) => {
  s.at("training");
  const m = s.tower({ layers: 4, tokens: ["x₁", "x₂", "x₃"], pos: [-3.8, 0, 0], gap: .8 });
  s.label({ text: "SMALL MULTILAYER NET", pos: [-3.8, -.3, 0], color: "muted", size: .17 });
  s.shot([-3.4, 2.2, 0], 9, { dur: 0 });

  s.beat("case", "Backpropagation sends one global error down through every layer.", 4.5);
  m.flow({ col: "all", at: .4, dur: 1.2 });
  m.out("global loss", { at: 1.6, color: "pink", size: .3 });
  m.flow({ col: "all", color: "pink", from: 3.5, to: -.5, at: 2.2, dur: 1.6 });

  s.beat("experiment", "Instead, give each layer its own loss: a sparse polynomial of local tensors, fit by regression.", 6.5);
  s.shot([.6, 2.5, 0], 13.4);
  m.clear({ type: "flow", at: .2 }); m.clear({ type: "out", at: .2 });
  [0, 1, 2, 3].forEach((l) => m.node({ col: 2, layer: l, color: "mint", label: "local loss " + (l + 1), side: 1, at: .6 + l * .35 }));
  const d = s.prism({ pos: [3.9, 2.4, 0], features: 12, input: "one local loss", name: "DICTIONARY OF MONOMIALS", at: 1.6 });
  d.fire([2, 6, 9], { color: "mint", at: 3.2 });
  s.label({ text: "FEW TERMS KEPT", pos: [6.6, 4.7, 0], color: "mint", size: .18, at: 3.8 });

  s.beat("result", "The local rules lower the global loss. Classification accuracy is comparable to backpropagation.", 6);
  m.flow({ col: "all", color: "mint", at: .5, dur: 1.4 });
  m.out("≈ backprop accuracy", { at: 2, color: "mint", size: .3 });
  s.label({ text: "NO BACKWARD PASS", pos: [-3.8, -.75, 0], color: "mint", size: .2, at: 2.6 });

  s.beat("limit", "Tested with small multilayer networks on minimal datasets only.");
  s.shot([.9, 2.2, 0], 15.6);
  s.fence({ pos: [.9, -1.1, -.4], w: 14.6, h: 6.4, inside: "small MLPs · reconstruction, classification, SSL", outside: ["deep or large networks", "standard benchmarks"], at: .4 });
  s.try("Train a 3-layer MLP on MNIST with a hand-written local loss per layer and compare with backprop accuracy.", "laptop · 2 hours");
});

/* Lost or Hidden? A Concept-Level Forgetting in Supervised Continual Learning */
RUSH.scene("151099", (s) => {
  s.at("residual");
  const sae = s.prism({ pos: [-2.6, 2.6, 0], features: 10, input: "vision model", name: "SAE FIT ON TASK 1 · TOY LABELS", labels: { 2: "concept A", 5: "concept B", 8: "concept C" } });
  const tk = s.label({ text: "AFTER TASK 1", pos: [-4.9, 3.6, 0], color: "muted", size: .2 });
  s.shot([-1.9, 2.6, 0], 9.6, { dur: 0 });

  s.beat("case", "A vision model learns new tasks. SAE latents for the old task's concepts stop firing.", 5.5);
  sae.fire([2, 5, 8], { color: "violet", at: .6 });
  tk.say("AFTER TASK 4", { at: 2.6, color: "pink" });
  sae.quiet({ at: 2.6 }); sae.dead([2, 5, 8], { at: 3 });
  s.label({ text: "CONCEPTS DELETED?", pos: [.6, 4.7, 0], color: "pink", size: .2, at: 3.6 }).hide({ at: 5.6 });

  s.beat("experiment", "Fit a linear map from the new activations back to the old latent space. Then look again.", 6);
  s.shot([-1.9, 2.6, 0], 9.6, { yaw: 8 });
  s.custom({ at: .6, draw: (g, lt, A) => { g.ball([-4.4, 2.6, .05], .2, "gold", A); g.text([-4.4, 2.05, .05], "LINEAR MAP", .17, { ...G5.mono("gold", A), bg: true }); } });
  sae.clear({ type: "dead", at: 2 }); sae.dead([8], { at: 2.1 });
  sae.fire([2, 5], { color: "mint", at: 2.2 });

  s.beat("result", "Much of the lost concept information comes back. Direct decodability falls as tasks are added.", 6.5);
  s.shot([1.8, 2.6, 0], 14.4);
  const pl = s.plot({ pos: [4.4, 1.3, 0], w: 3.2, h: 2.6, x: "TASKS LEARNED", y: "OLD CONCEPTS", title: "SCHEMATIC", noTicks: true, at: .6, series: [
    { fn: (x) => .93 - .17 * x, color: "mint", label: "linear map" }, { fn: (x) => .9 - .68 * x * (1.5 - .5 * x), color: "pink", label: "direct" }] });

  s.beat("limit", "Recovery assumes a linear map. The abstract gives no numbers.");
  s.shot([1.9, 2.4, 0], 16.4);
  s.fence({ pos: [1.9, -.1, -.4], w: 15.6, h: 5.4, inside: "supervised continual learning · vision", outside: ["nonlinear recovery", "language models"], at: .4 });
  s.try("Fine-tune a small ViT on a second task, then test if a linear map restores an SAE's old feature activations.", "1 GPU · 1 day");
});

/* Is a Linear Probe Evidence of a Linear Representation? */
RUSH.scene("151738", (s) => {
  s.at("residual");
  const c = G5.clock(s);
  const cl = s.cloud({ pos: [-2.4, 2.6, 0], scale: 1.2, groups: [{ n: 90, color: "violet" }, { n: 90, color: "blue" }], spin: 0, yaw: .45, label: "TOY PICTURE · VIOLET = CONCEPT ON, BLUE = OFF", labelY: 1.5 });
  cl.push(cl.last().map((_, j) => [RUSH.util.gauss(j * 1.7) * 1.9, (j < 90 ? .3 : -.3) + RUSH.util.gauss(j * 2.9) * .09, RUSH.util.gauss(j * 4.3) * 1.1]), { at: 0, dur: .01 });
  s.shot([-2.4, 2.6, 0], 8.4, { dur: 0 });

  c.beat("case", "A linear probe separates the concept almost perfectly. Is it one of the model's main directions?", 5);
  cl.plane({ normal: [0, 1, 0], size: 1.9, color: "gold", at: .8 });
  s.label({ text: "PROBE ACCURACY: HIGH", pos: [-2.4, 4.6, 0], color: "gold", size: .2, at: 1.6 }).hide({ at: 5.2 });

  c.beat("experiment", "Three stricter tests: predict activations back from the concept, check its variance, shift the data.", 6.5);
  s.shot([.6, 2.6, 0], 13.2);
  cl.clear({ type: "plane", at: .3 });
  cl.axis({ dir: [1, 0, 0], len: 2.6, both: true, color: "violet", label: "top variance", at: .8 });
  cl.axis({ dir: [0, 1, 0], len: .9, color: "mint", label: "concept direction", at: 1.4 });
  ["1  REVERSE PREDICTIVITY", "2  SPECTRAL CONCENTRATION", "3  OUT-OF-DISTRIBUTION TRANSFER"].forEach((t, i) => s.label({ text: t, pos: [2.5, 3.9 - i * .6, 0], align: "left", color: "text", size: .2, at: 2 + i * .6 }).hide({ at: 6.2 }));

  c.beat("result", "The concept is readable, but it is a small part of the structure. The probe overstated it.", 6);
  s.custom({ at: .3, draw: (g, lt, A, self, t) => {
    const k = G5.k(t, c.T.result + .6, 1.4);
    G5.pillar(g, [3.4, .9, 0], .8, 2.9 * k, "violet", A, k > .6 ? "HIGH" : "", "FORWARD\nPROBE");
    G5.pillar(g, [5.6, .9, 0], .8, .7 * k, "mint", A, k > .6 ? "LOWER" : "", "STRICT\nTESTS");
    g.text([4.5, 4.7, 0], "HOW LINEAR THE CONCEPT LOOKS · SCHEMATIC", .17, G5.mono("muted", A));
  } });

  c.beat("limit", "Shown in a simulation and for pretrained vision encoders on the authors' SVG-World benchmark.");
  s.shot([.6, 2.3, 0], 14.2);
  s.fence({ pos: [.6, -.1, -.4], w: 13.2, h: 5.6, inside: "simulation · vision encoders on SVG-World", outside: ["language models", "SAE features"], at: .4 });
  s.try("For a probed concept in a small ViT, compare the probe direction with the top PCA directions and regress back.", "1 GPU · an afternoon");
});

/* Beyond the Grid: Continuous Dictionary Pursuit for Interpretable Signal Decomposition */
RUSH.scene("151808", (s) => {
  s.at("data");
  const c = G5.clock(s), o = [-4.5, 1, 0], w = 9, h = 2.7, uT = .565;
  s.custom((g, lt, A, self, t) => {
    const ke = G5.k(t, c.T.experiment + 1, 3), kr = G5.k(t, c.T.result + .3, 1), xT = o[0] + uT * w;
    G5.panel(g, o, w, h, A);
    g.line(o, [o[0] + w, o[1], 0], "muted", .02, A, false);
    g.text([o[0] + w / 2, o[1] - .55, 0], "FREQUENCY · TICKS ARE THE FIXED DICTIONARY ATOMS", .17, G5.mono("muted", A));
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, x = o[0] + u * w, leak = Math.min(.95, .1 / (Math.abs(u - uT) + .03)), kin = G5.k(t, c.T.case + 1.2 + Math.abs(i - 5.65) * .3, .6), hg = leak * h * .85 * kin * (1 - ke);
      g.line([x, o[1] - .1, 0], [x, o[1] + .1, 0], "glass", .03, A * .8, false);
      if (hg > .03) { g.line([x, o[1], .02], [x, o[1] + hg, .02], "pink", .07, A * .9); g.dot([x, o[1] + hg, .02], .1, "pink", A); }
    }
    g.line([xT, o[1], 0], [xT, o[1] + h, 0], "glass", .02, A * .6, false, [.1, .1]);
    g.text([xT, o[1] + h + .28, 0], "true frequency", .17, { ...G5.mono("text", A), bg: true });
    g.text([o[0] + 1.5, o[1] + h - .35, 0], "LEAKAGE", .2, G5.mono("pink", A * G5.k(t, c.T.case + 2.6, .6) * (1 - ke)));
    if (ke > 0) {
      const x = o[0] + G5.lerp(.5, uT, ke) * w, top = o[1] + h * .85 * (.4 + .6 * ke), col = kr > .5 ? "mint" : "gold";
      g.line([x, o[1], .04], [x, top, .04], col, .09, A); g.ball([x, top, .04], .13, col, A);
      g.text([x + (kr > .5 ? 1.5 : -1.3), top - .1, .04], kr > .5 ? "1 atom, exact" : "atom slides", .19, G5.mono(col, A));
    }
    G5.fn(g, [o[0], 4.45, 0], w, .55, (u) => .5 + .5 * Math.sin(u * 6.283 * 5.65 - t * 1.5), "violet", .03, A * .9);
    if (kr > 0) G5.fn(g, [o[0], 4.45, .03], w, .55, (u) => .5 + .5 * Math.sin(u * 6.283 * 5.65 - t * 1.5), "mint", .05, A, kr);
    g.text([o[0], 5.3, 0], kr > .5 ? "SIGNAL · RECONSTRUCTION ON TOP" : "SIGNAL · TOY EXAMPLE", .17, G5.mono(kr > .5 ? "mint" : "muted", A, "left"));
  });
  s.shot([0, 2.7, 0], 10.2, { dur: 0 });

  c.beat("case", "A tone sits between two atoms of a fixed dictionary. Matching pursuit spreads it over many atoms.", 5.5);

  c.beat("experiment", "CDP treats the atom's frequency as a continuous parameter and moves it by gradient descent.", 6);
  s.shot([0, 2.6, 0], 9.6, { yaw: 6 });

  c.beat("result", "One atom lands on the true frequency. The leakage is gone and the component is recovered exactly.", 5.5);
  s.shot([0, 2.7, 0], 10.2);

  c.beat("limit", "Leakage is resolved only for the atom families in the library. The abstract gives no numbers.");
  s.shot([0, 2.5, 0], 11.4);
  s.fence({ pos: [0, -.1, -.4], w: 10.4, h: 5.7, inside: "synthetic + real signals · parametric atoms", outside: ["signals outside the atom library"], at: .4 });
  s.try("Fit one sine atom to an off-grid tone by gradient descent on frequency and compare the residual with FFT-bin matching pursuit.", "laptop · 1 hour");
});

/* Learnable Spectral Activations */
RUSH.scene("151899", (s) => {
  s.at("mlp");
  const c = G5.clock(s), o = [-5.6, 1.5, 0], w = 4.6, h = 2.8, amp = [.55, .4, .15, .3];
  s.custom((g, lt, A, self, t) => {
    const k = G5.k(t, c.T.experiment + 1, 3);
    G5.panel(g, o, w, h, A);
    g.line([o[0], o[1] + h / 2, 0], [o[0] + w, o[1] + h / 2, 0], "muted", .015, A * .6, false);
    g.text([o[0] + w / 2, o[1] - .5, 0], "PRE-ACTIVATION", .17, G5.mono("muted", A));
    g.text([o[0], o[1] + h + .45, 0], k > .5 ? "LEARNED ACTIVATION OF ONE NEURON" : "FIXED ACTIVATION OF ONE NEURON", .17, G5.mono(k > .5 ? "mint" : "muted", A, "left"));
    const f = (kk) => (u) => { const z = (u - .5) * 9; return .5 + (Math.sin(z) + kk * (amp[0] * Math.sin(2 * z + .6) + amp[1] * Math.sin(3 * z + 1.4) + amp[2] * Math.sin(4 * z) + amp[3] * Math.sin(5 * z + 2))) / 4.6; };
    if (k > 0) G5.fn(g, o, w, h, f(0), "violet", .025, A * .45);
    G5.fn(g, o, w, h, f(k), k > .5 ? "mint" : "violet", .05, A, 1, 90);
    if (k > 0) {
      amp.forEach((a, i) => G5.pillar(g, [.6 + i * .95, 1.5, 0], .5, a * 3.6 * k, "gold", A, "", "a" + "₂₃₄₅"[i]));
      g.text([2, 4.2, 0], "HARMONIC AMPLITUDES\nLEARNED · TOY VALUES", .17, G5.mono("gold", A * k));
    }
  });
  s.shot([-3.3, 2.9, 0], 8, { dur: 0 });

  c.beat("case", "A network that fits a signal uses one fixed activation shape in every neuron.", 4.5);

  c.beat("experiment", "LSA adds a short Fourier series to each activation and learns its harmonic amplitudes.", 6);
  s.shot([-1.3, 2.7, 0], 9.6);

  c.beat("result", "More of the target's energy falls on the leading kernel eigenmodes. Reconstruction improves.", 6);
  s.shot([1.6, 2.7, 0], 14.6);
  s.plot({ pos: [5, 1.5, 0], w: 3.4, h: 2.8, x: "NTK EIGENMODE (LEADING FIRST)", y: "TARGET ENERGY CAPTURED", title: "SCHEMATIC", noTicks: true, at: .6, series: [
    { fn: (x) => 1 - Math.exp(-2.2 * x), color: "violet", label: "fixed" }, { fn: (x) => 1 - Math.exp(-6 * x), color: "mint", label: "LSA", labelDy: .25 }] });

  c.beat("limit", "LSA does not enlarge the function class. The abstract reports gains without numbers.");
  s.shot([1.8, 2.5, 0], 15.8);
  s.fence({ pos: [1.8, -.1, -.4], w: 15.2, h: 5.6, inside: "audio · images · radiance fields · acoustic fields", outside: ["tasks other than signal fitting"], at: .4 });
  s.try("Fit one image with a small SIREN, then add learnable sin(kz) terms to each activation and compare PSNR per step.", "1 GPU · 1 hour");
});

/* SMILE: Bridging Continuous Optimization and Discrete Symbolic Recovery */
RUSH.scene("152682", (s) => {
  s.at("explain");
  const c = G5.clock(s), o = [2.4, 1.3, 0], w = 3.8, h = 2.4;
  const f = (u) => .5 + .32 * Math.sin(u * 5.5) + .12 * u;
  s.custom((g, lt, A, self, t) => {
    const kr = G5.k(t, c.T.result + 2.4, 1.4);
    G5.panel(g, o, w, h, A);
    for (let i = 0; i < 42; i++) { const u = (i + .5) / 42; g.dot([o[0] + u * w, o[1] + (f(u) + (G5.hash(i * 3.7) - .5) * .22) * h, 0], .05, "violet", A * G5.k(lt, .3 + i * .03, .3)); }
    if (kr > 0) G5.fn(g, [o[0], o[1], .03], w, h, f, "mint", .05, A, kr);
    g.text([o[0] + w / 2, o[1] - .5, 0], "NOISY DATA · TOY EXAMPLE", .17, G5.mono("muted", A));
  });
  const eq = s.label({ text: "y = ?", pos: [4.3, 4.55, 0], size: .34, color: "text", font: "display", at: 1.6 });
  s.shot([4.3, 2.8, 0], 8, { dur: 0 });

  c.beat("case", "Symbolic regression looks for the formula behind noisy data. The search space is combinatorial.", 4.5);

  c.beat("experiment", "SMILE reads the data's compositional structure, then trains a net of sin, ×, id, log, exp units.", 6);
  s.shot([.6, 2.7, 0], 12);
  const H = ["sin", "×", "id", "log", "exp"];
  const gr = s.graph({ pos: [-2.9, 2.7, 0], flat: true, nodeR: .14, at: .6, label: "NET WITH READABLE ACTIVATIONS", labelY: 2.5,
    nodes: [{ label: "x₁", pos: [-2.1, .8, 0] }, { label: "x₂", pos: [-2.1, -.8, 0] }, ...H.map((n, i) => ({ label: n, pos: [0, 1.7 - i * .85, 0] })), { label: "y", pos: [2.1, 0, 0] }],
    edges: [...H.flatMap((_, i) => [[0, i + 2], [1, i + 2], [i + 2, 7]])] });
  gr.pulse([0, 2, 7], { color: "gold", at: 2, dur: 1.2, hold: .4 }); gr.pulse([1, 5, 7], { color: "gold", at: 3.2, dur: 1.2, hold: .4 });

  c.beat("result", "Pruning and rounding leave a short exact formula. At the highest noise it had the best recovery rate.", 6.5);
  gr.drop([4, 5, 6], { at: .5 });
  gr.select([0, 1, 2, 3, 7], { color: "mint", at: 1.2 });
  s.label({ text: "0.4998 → ½", pos: [4.3, 5.2, 0], color: "gold", size: .2, bg: true, at: 2 });
  eq.say("y = ½·sin(x₁) + x₁·x₂", { at: 2.8, color: "mint" });

  c.beat("limit", "Evaluated on the SRBench benchmark. The abstract gives no recovery numbers.");
  s.shot([.6, 2.3, 0], 13.4);
  s.fence({ pos: [.6, -.3, -.4], w: 12.6, h: 6, inside: "SRBench · ground-truth + black-box sets", outside: ["formulas outside sin, ×, id, log, exp"], at: .4 });
  s.try("Train a tiny net with sin and product units on y = sin(x₁) + x₁·x₂ plus noise, prune small weights, and read off the formula.", "laptop · 1 hour");
});

/* SLOT-IR: Learning Disentangled Slot Representations for Infrared Spectral Unmixing */
RUSH.scene("153515", (s) => {
  s.at("embed");
  const c = G5.clock(s);
  const pk = (u, m, sd) => Math.exp(-((u - m) ** 2) / (2 * sd * sd));
  const comp = [(u) => .9 * pk(u, .2, .035) + .5 * pk(u, .55, .05), (u) => .7 * pk(u, .36, .04) + .8 * pk(u, .82, .035), (u) => .85 * pk(u, .68, .05)];
  const mixf = (u) => .55 * (comp[0](u + .012) + comp[1](u) + comp[2](u - .015)) + .05, cols = ["mint", "blue", "glass"];
  const M = [-6.2, 1.6, 0], Y = [3.75, 2.55, 1.35];
  s.custom((g, lt, A, self, t) => {
    const ke = G5.k(t, c.T.experiment + .6, 1), kr = G5.k(t, c.T.result + .8, 1);
    G5.panel(g, M, 3.8, 2.2, A); G5.fn(g, M, 3.8, 2.2, mixf, "violet", .045, A, G5.k(lt, .4, 1.6), 80);
    g.text([M[0] + 1.9, M[1] - .5, 0], "WAVENUMBER", .16, G5.mono("muted", A));
    g.text([M[0], M[1] + 2.65, 0], "MIXTURE SPECTRUM · TOY EXAMPLE", .17, G5.mono("muted", A, "left"));
    if (ke <= 0) return;
    Y.forEach((y, i) => {
      const kk = G5.k(t, c.T.experiment + .8 + i * .5, 1.2), a = A * kk;
      g.curve([M[0] + 4.05, M[1] + 1.1, 0], [-1.6, y + .4, 0], [-1.05, y + .4, 0], cols[i], .03, a * .8, kk);
      G5.rect(g, [-1, y + .1, 0], 1.3, .6, cols[i], .03, a); g.text([-.35, y + .4, 0], "slot " + (i + 1), .18, G5.mono(cols[i], a));
      g.arrow([.35, y + .4, 0], [1.25, y + .4, 0], cols[i], .03, a, kk);
      G5.panel(g, [1.5, y, 0], 3.4, .8, a, .1); G5.fn(g, [1.5, y, 0], 3.4, .8, comp[i], cols[i], .04, a, G5.k(t, c.T.experiment + 2 + i * .5, 1.2), 80);
      if (kr > 0 && i < 2) { const m = [.2, .82][i]; g.text([1.5 + m * 3.4 + .75, y + .62, .03], ["C=O", "O–H"][i], .16, { ...G5.mono("gold", A * kr), bg: true }); }
    });
    if (kr > 0) g.text([3.2, .78, 0], "SAE FEATURES ↔ FUNCTIONAL GROUPS · TOY LABELS", .15, G5.mono("gold", A * kr));
  });
  s.shot([-4.3, 2.7, 0], 6.4, { dur: 0 });

  c.beat("case", "The infrared spectrum of a liquid mixture. Its components do not add up linearly.", 4.5);

  c.beat("experiment", "SLOT-IR gives each component its own slot and decodes each slot into a separate spectrum.", 6);
  s.shot([-.6, 2.7, 0], 11.6);

  c.beat("result", "It beat all baselines on mixtures of two and three. SAE features on the slots match chemical groups.", 6.5);
  s.label({ text: "BINARY + TERNARY MIXTURES: BEST OF ALL BASELINES", pos: [-.6, 5.05, 0], color: "mint", size: .19, at: 2 });

  c.beat("limit", "One benchmark of annotated spectra. The abstract reports the win without numbers.");
  s.shot([-.6, 2.5, 0], 13);
  s.fence({ pos: [-.6, .2, -.4], w: 12.4, h: 5.3, inside: "annotated IR benchmark · 2 and 3 components", outside: ["mixtures of four or more"], at: .4 });
  s.try("Mix synthetic peak spectra with a nonlinear shift, train a 3-slot autoencoder, and check each slot decodes one component.", "1 GPU · an afternoon");
});

/* MOSAIC: Module Discovery via Sparse Additive Identifiable Causal Learning for Scientific Time Series */
RUSH.scene("153679", (s) => {
  s.at("data");
  const c = G5.clock(s), sp = [1.8, 2.7, 0];
  const sig = s.signal({ pos: sp, channels: 8, w: 4.6, gap: .46, head: false, names: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"], label: "8 NAMED SENSORS · TOY EXAMPLE" });
  const sets = [[0, 1, 2], [3, 4], [5, 6, 7]], cols = ["mint", "blue", "glass"], zy = [3.9, 2.7, 1.5];
  s.shot([1.9, 2.6, 0], 7.4, { dur: 0 });

  c.beat("case", "Eight sensors record one process. Which of them report the same hidden cause?", 4.5);

  c.beat("experiment", "MOSAIC is a sparse temporal VAE. Each latent may explain only a few sensors, as regimes change.", 6.5);
  s.shot([-.2, 2.6, 0], 10.6);
  sig.burst({ from: .55, to: .8, color: "gold", label: "regime change", at: .6, hold: 3.6 });
  s.custom({ at: 1.2, draw: (g, lt, A, self, t) => {
    zy.forEach((y, i) => {
      const kk = G5.k(lt, i * .5, 1), kc = G5.k(t, c.T.result + .4 + i * .5, .8), col = kc > .3 ? cols[i] : "violet";
      g.ball([-3.6, y, 0], .2, col, A * kk); g.text([-4.25, y, 0], "z" + "₁₂₃"[i], .26, { color: col, alpha: A * kk, weight: 700 });
      sets[i].forEach((ch) => g.curve([-3.4, y, 0], [-2, y, 0], [sp[0] - 2.35, sp[1] + sig.cy(ch), 0], col, .025 + .02 * kc, A * (.45 + .5 * kc), G5.k(lt, 1 + i * .5, 1.2)));
    });
    g.text([-3.6, 4.75, 0], "LATENT CAUSES", .17, G5.mono("muted", A));
  } });

  c.beat("result", "Each latent ends with a small group of sensors. The groups match domain knowledge in five datasets.", 6.5);
  sets.forEach((st, i) => sig.pick(st, { color: cols[i], at: .4 + i * .5 }));
  s.label({ text: "5 DATASETS: RNA DYNAMICS · SOLAR WIND · ENSO\nTENNESSEE EASTMAN · SYNTHETIC TOKAMAK", pos: [-.2, 5.25, 0], color: "mint", size: .17, at: 2.4 });

  c.beat("limit", "The match with domain knowledge is described, not scored, in the abstract.");
  s.shot([-.2, 2.6, 0], 11.8);
  s.fence({ pos: [-.2, .1, -.4], w: 10.8, h: 5.7, inside: "5 scientific time-series datasets", outside: ["a quantitative match score", "real tokamak data"], at: .4 });
  s.try("Simulate 3 latent AR processes driving 8 sensors, fit a VAE with an L1-masked additive decoder, and compare the masks.", "laptop · an afternoon");
});

/* STEP: Learning STructured Embeddings for Progressive Time Series */
RUSH.scene("155052", (s) => {
  s.at("embed");
  const c = G5.clock(s), { bez, mixColor } = RUSH.util;
  const P0 = [-4.6, 1.5, 0], E = [[4.2, 4.2, 0], [4.4, 1.1, 0]], K = [[-1.5, 5, 0], [0, .2, 0]];
  s.custom((g, lt, A, self, t) => {
    const k = G5.k(t, c.T.experiment + 1, 3), kr = G5.k(t, c.T.result + .5, 1);
    for (let j = 0; j < 70; j++) {
      const p = j % 2, u = G5.hash(j * 2.3), on = bez(P0, K[p], E[p], u), rnd = [(G5.hash(j * 5.1) - .5) * 9.5, .8 + G5.hash(j * 7.7) * 3.8, 0];
      const q = [G5.lerp(rnd[0], on[0] + (G5.hash(j) - .5) * .25, k), G5.lerp(rnd[1], on[1] + (G5.hash(j + 9) - .5) * .25, k), 0];
      g.dot(q, .06, k > .5 ? mixColor("#af98ff", "#58f2cd", u) : "violet", A * .85);
    }
    if (k > 0) [[P0, "START"], [E[0], "END STATE A"], [E[1], "END STATE B"]].forEach(([p, n], i) => { g.ball(p, .17, "gold", A * k); g.text([p[0], p[1] + (i === 2 ? -.42 : .42), 0], n, .17, { ...G5.mono("gold", A * k), bg: true }); });
    if (kr > 0) {
      const u = (t - c.T.result) * .16 % 1, pts = []; for (let i = 0; i <= 30; i++) pts.push(bez(P0, K[0], E[0], i / 30));
      g.path(pts, "mint", .035, A * kr * .8, u, false); g.ball(bez(P0, K[0], E[0], u), .15, "mint", A * kr);
      G5.rect(g, [-1.5, .35, 0], 3, .26, "glass", .02, A * kr * .7); g.poly([[-1.5, .35, 0], [-1.5 + 3 * u, .35, 0], [-1.5 + 3 * u, .61, 0], [-1.5, .61, 0]], RUSH.util.rgba("mint", .8), null, A * kr);
      g.text([0, .05, 0], "PROGRESS INDICATOR", .16, G5.mono("mint", A * kr));
    }
    g.text([0, 5.35, 0], k > .5 ? "LATENT SPACE · PROTOTYPES ARE FIXED · TOY EXAMPLE" : "LATENT SPACE · ONE POINT PER TIME WINDOW", .17, G5.mono("muted", A));
  });
  s.shot([0, 2.7, 0], 10.6, { dur: 0 });

  c.beat("case", "A process that only moves forward, such as wear in a machine. Its embedding shows no order.", 4.5);

  c.beat("experiment", "STEP trains a contrastive embedding where progress runs along paths between fixed prototypes.", 6);
  s.shot([0, 2.7, 0], 10.2, { yaw: -6 });

  c.beat("result", "Position on a path is a readable progress indicator. A linear model on it competes with deep nets.", 6);
  s.shot([0, 2.6, 0], 10.6);

  c.beat("limit", "Built for processes that never go back. The abstract gives no scores.");
  s.shot([0, 2.5, 0], 11.8);
  s.fence({ pos: [0, -.25, -.4], w: 10.8, h: 5.9, inside: "industrial wear · robot tasks · neural activity", outside: ["processes that can reverse"], at: .4 });
  s.try("Embed run-to-failure sensor windows with a contrastive loss and two fixed anchors, then regress remaining life linearly.", "1 GPU · an afternoon");
});

/* Complete or Sparse: A Tale of Two Identifiabilities */
RUSH.scene("155305", (s) => {
  s.at("residual");
  const c = G5.clock(s), C0 = [-2.9, 2.7, 0], R = 1.55, { mixColor } = RUSH.util;
  const maps = [(x, y) => [x + .38 * Math.sin(2.4 * y) + .15 * y * y, y + .34 * Math.sin(2.6 * x) - .2 * x * x], (x, y) => [.82 * x - .55 * y, .5 * x + .75 * y], (x, y) => [x, y]];
  s.custom((g, lt, A, self, t) => {
    const k1 = G5.k(t, c.T.experiment + 1, 2.4), k2 = G5.k(t, c.T.result + 1, 2.4);
    const f = (x, y) => { const a = maps[0](x, y), b = maps[1](x, y), d = maps[2](x, y), m = [G5.lerp(a[0], b[0], k1), G5.lerp(a[1], b[1], k1)]; return [C0[0] + G5.lerp(m[0], d[0], k2) * R, C0[1] + G5.lerp(m[1], d[1], k2) * R, 0]; };
    const col = mixColor(mixColor("#ff5a82", "#af98ff", k1), "#58f2cd", k2);
    for (let i = 0; i <= 6; i++) { const v = -1 + i / 3, a = [], b = []; for (let j = 0; j <= 24; j++) { const u = -1 + j / 12; a.push(f(u, v)); b.push(f(v, u)); } g.path(a, col, .028, A * .85, 1, false); g.path(b, col, .028, A * .85, 1, false); }
    g.arrow(f(0, 0), f(1.25, 0), "text", .05, A); g.arrow(f(0, 0), f(0, 1.25), "text", .05, A);
    const p1 = f(1.25, 0), p2 = f(0, 1.25); g.text([p1[0] + .3, p1[1], .02], "z₁", .24, { color: "text", alpha: A, weight: 700 }); g.text([p2[0], p2[1] + .3, .02], "z₂", .24, { color: "text", alpha: A, weight: 700 });
    g.text([C0[0], .3, 0], "TRUE LATENT GRID, AS THE ENCODER MAPS IT · TOY PICTURE", .16, G5.mono("muted", A));
  });
  const rows = [["TOO FEW DIMENSIONS", "nonlinear encoder", "pink"], ["DIMENSIONS ≥ LATENTS", "linear encoder", "violet"], ["+ NON-NEGATIVE OR SPARSE", "one latent per unit", "mint"]];
  const row = (i, at) => { s.label({ text: rows[i][0], pos: [1.2, 4.1 - i * 1.15, 0], align: "left", color: "muted", size: .18, at }); s.label({ text: rows[i][1], pos: [1.2, 3.72 - i * 1.15, 0], align: "left", color: rows[i][2], size: .28, font: "display", at: at + .2 }); };
  s.shot([.3, 2.6, 0], 11.4, { dur: 0 });

  c.beat("case", "With fewer dimensions than latents, the optimal encoder bends the true latent grid.", 5);
  row(0, 1);

  c.beat("experiment", "Give the representation at least as many dimensions as latents. The optimal encoder is linear.", 6);
  s.shot([.3, 2.6, 0], 11, { yaw: 5 });
  row(1, 1.6);

  c.beat("result", "Add non-negative activations or sparsity, and each unit encodes exactly one latent.", 6);
  s.shot([.3, 2.6, 0], 11.4);
  row(2, 1.6);

  c.beat("limit", "These are proofs under stated assumptions, checked on synthetic data and on real activations.");
  s.shot([.3, 2.4, 0], 12.8);
  s.fence({ pos: [.3, -.1, -.4], w: 11.8, h: 5.5, inside: "theory · synthetic · vision, LLM, macaque IT", outside: ["networks that break the assumptions"], at: .4 });
  s.try("Train an MLP to regress labels from 3 mixed latents with a 2-d and a 3-d bottleneck. Test if the code is linear in the latents.", "laptop · 1 hour");
});

/* Projected Neural Additive Models as Universal Approximators */
RUSH.scene("155364", (s) => {
  s.at("mlp");
  const nam = s.gate({ pos: [0, 2.9, 0], input: "x₁ , x₂", concepts: ["f₁(x₁)", "f₂(x₂)"], values: [.8, .8], name: "NEURAL ADDITIVE MODEL", outputLabel: "TARGET: x₁·x₂" });
  s.shot([0, 2.8, 0], 9.6, { dur: 0 });

  s.beat("case", "A neural additive model sums one function per input. It cannot represent the product x₁·x₂.", 5);
  nam.out("✗", { color: "red", at: 2.2 });
  s.label({ text: "f₁(x₁) + f₂(x₂) HAS NO CROSS TERM", pos: [0, 1.3, 0], color: "pink", size: .19, at: 2.8 }).hide({ at: 5 });

  s.beat("experiment", "Put a learned linear projection T in front. Each function now sees a mix of the inputs.", 6);
  s.shot([0, 2.8, 0], 9.2, { yaw: 6 });
  nam.hide({ at: .3 });
  const pn = s.gate({ pos: [0, 2.9, 0], input: "x₁ , x₂", concepts: ["f₁(x₁+x₂)", "f₂(x₁−x₂)"], values: [.8, .8], name: "PROJECTED NAM", outputLabel: "TARGET: x₁·x₂", at: .7 });
  s.custom({ at: 1.4, draw: (g, lt, A) => { g.ball([-2.2, 2.9, .3], .2, "gold", A); g.text([-2.2, 3.75, .3], "T · LEARNED\nPROJECTION", .16, { ...G5.mono("gold", A), bg: true }); } });

  s.beat("result", "The product becomes exact: ¼(x₁+x₂)² − ¼(x₁−x₂)². PNAMs are proven universal approximators.", 6.5);
  s.shot([0, 2.5, 0], 9.8);
  pn.out("✓", { color: "mint", at: .6 });
  s.stat({ text: "O(M^(−s/(N−1)))", sub: "APPROXIMATION RATE · M PROJECTIONS, N INPUTS", pos: [0, 1.05, 0], size: .46, at: 2 });

  s.beat("limit", "Tested on knot invariants, MNIST and fracture mechanics, where it matches or exceeds MLPs.");
  s.shot([0, 2.3, 0], 11.4);
  s.fence({ pos: [0, -.1, -.4], w: 10.4, h: 5.2, inside: "knot invariants · MNIST · phase-field fracture", outside: ["large-scale tabular or language tasks"], at: .4 });
  s.try("Fit y = x₁·x₂ with a plain additive model and with one that has a 2×2 learned projection first. Compare the errors.", "laptop · 30 min");
});

/* Characterizing Learning in Deep Neural Networks using a Tractable Algorithmic Complexity Estimator */
RUSH.scene("148219", (s) => {
  s.at("training");
  const c = G5.clock(s), A0 = [-4.4, 2.8, 0], B0 = [0, 2.8, 0], N = 8;
  const lev = (v) => Math.min(3, Math.floor(v * 4)) / 3;
  s.custom((g, lt, A, self, t) => {
    const k = G5.k(t, c.T.result + .6, 3.6), kb = G5.k(t, c.T.case + 1.6, 1) * (1 - G5.k(t, c.T.experiment, .6)), ke = G5.k(t, c.T.experiment + .6, 2);
    const val = (r, q) => G5.hash(r * 5 + q * 11) < k ? (((r >> 1) + (q >> 1)) % 4) / 3 : lev(G5.hash(r * 13 + q * 7 + 1));
    G5.cells(g, A0, N, N, .42, (r, q) => ["violet", .1 + .82 * val(r, q)], A);
    g.text([A0[0], A0[1] + 2.05, 0], "WEIGHT MATRIX · 4 LEVELS · TOY EXAMPLE", .17, G5.mono("muted", A));
    if (kb > 0) {
      g.arrow([A0[0] + 1.9, 2.8, 0], [B0[0] - 1.9, 2.8, 0], "pink", .04, A * kb, kb);
      G5.cells(g, B0, N, N, .42, (r, q) => ["pink", val(r, q) > .5 ? .8 : .06], A * kb);
      g.text([B0[0], B0[1] + 2.05, 0], "BINARIZED: DETAIL LOST", .17, G5.mono("pink", A * kb));
    }
    if (ke > 0) {
      for (let b = 0; b < 16; b++) { const kk = G5.clamp(ke * 16 - b); if (kk > 0) G5.rect(g, [A0[0] - 1.68 + (b % 4) * .84, A0[1] + 1.68 - (Math.floor(b / 4) + 1) * .84, .03], .84, .84, "gold", .03, A * kk * .75, 1, false); }
      g.text([A0[0], A0[1] - 2.05, 0], "QuBD SCORES EACH k-ARY BLOCK", .17, G5.mono("gold", A * ke));
    }
  });
  s.shot([-2.2, 2.8, 0], 8.6, { dur: 0 });

  c.beat("case", "Kolmogorov complexity estimators for 2D objects need binary input. Weights are not binary.", 5);

  c.beat("experiment", "QuBD estimates complexity on k-ary blocks directly. Apply it to the weights during training.", 5.5);
  s.shot([-3.6, 2.8, 0], 8.2, { yaw: 8 });

  c.beat("result", "Estimated complexity of the weights falls as the model learns, and it tracks generalization.", 6.5);
  s.shot([-.6, 2.8, 0], 11.6);
  s.plot({ pos: [.4, 1.5, 0], w: 3.8, h: 2.6, x: "TRAINING STEP", y: "NORMALIZED VALUE", title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => .9 - .68 * (1 - Math.exp(-3 * x)), color: "mint", label: "complexity" }, { fn: (x) => .12 + .78 * (1 - Math.exp(-3.4 * x)), color: "violet", label: "test acc." }] });

  c.beat("limit", "Kolmogorov complexity is uncomputable, so this is an estimate. The abstract gives no numbers.");
  s.shot([-.5, 2.6, 0], 13.8);
  s.fence({ pos: [-.5, .1, -.4], w: 13.2, h: 5.3, inside: "weights of deep nets tracked through training", outside: ["how close the estimate is to true complexity"], at: .4 });
  s.try("Quantize a small MLP's weights to 4 levels each epoch and track their gzip-compressed size against test accuracy.", "laptop · 1 hour");
});

/* Saddle-to-Saddle Dynamics in Self-Supervised Shortcut Learning */
RUSH.scene("150687", (s) => {
  s.at("training");
  const c = G5.clock(s);
  const pic = (r, q) => Math.max(Math.exp(-(((q / 8 - .42) ** 2 + (r / 8 - .58) ** 2) / .07)), r < 2 && q > 6 ? .9 : 0);
  const im = s.heat({ pos: [-5, 2.8, 0], rows: 9, cols: 9, cell: .34, picture: pic, label: "TOY IMAGE: OBJECT + CORNER PATCH" });
  s.shot([-5, 2.9, 0], 7.4, { dur: 0 });

  c.beat("case", "Every training image has an object and a small bright patch. Which one is learned first?", 4.5);
  im.map((r, q) => r < 2 && q > 6 ? .45 : 0, { color: "gold", at: 1.4, dur: .8 });

  c.beat("experiment", "In linear SSL theory, each feature has an eigenvalue of the cross-correlation matrix.", 6);
  s.shot([-2.6, 2.7, 0], 9.6);
  s.custom({ at: .4, draw: (g, lt, A) => {
    const k = G5.k(lt, .4, 1.4);
    G5.pillar(g, [-1.6, 1.2, 0], .7, 2.7 * k, "gold", A, k > .6 ? "LARGE" : "", "PATCH");
    G5.pillar(g, [-.1, 1.2, 0], .7, 1.1 * k, "violet", A, k > .6 ? "SMALLER" : "", "OBJECT");
    g.text([-.85, 4.9, 0], "EIGENVALUE · SCHEMATIC", .17, G5.mono("muted", A));
    g.text([-.85, .3, 0], "SET BY EXTENT AND AMPLITUDE", .16, G5.mono("muted", A * k));
  } });

  c.beat("result", "The larger eigenvalue leaves its saddle first. Extent and amplitude set the order, not meaning.", 6.5);
  s.shot([-.6, 2.7, 0], 13.8);
  const pl = s.plot({ pos: [1.8, 1.4, 0], w: 4, h: 2.7, x: "TRAINING TIME", y: "SSL LOSS", title: "SCHEMATIC", noTicks: true, manual: true, at: .4, series: [
    { fn: (x) => .9 - .32 / (1 + Math.exp(-(x - .25) * 40)) - .38 / (1 + Math.exp(-(x - .68) * 40)), color: "violet" }] });
  pl.line(0, { at: 1, dur: 3.2 });
  pl.mark({ x: .25, label: "patch", color: "gold", at: 2 }); pl.mark({ x: .68, label: "object", color: "violet", at: 3.6 });

  c.beat("limit", "The analysis is for linear networks. The abstract reports no experiments on deep encoders.");
  s.shot([-.5, 2.5, 0], 15);
  s.fence({ pos: [-.5, -.1, -.4], w: 14.2, h: 5.6, inside: "theory · linear SSL · extent and amplitude bias", outside: ["deep nonlinear encoders"], at: .4 });
  s.try("Train a linear SimCLR-style model on images with a pasted patch. Vary patch size and brightness, log which feature is learned first.", "1 GPU · an afternoon");
});

/* From Density Matrices to Phase Transitions in Deep Learning: Spectral Early Warnings and Interpretability */
RUSH.scene("150936", (s) => {
  s.at("training");
  const c = G5.clock(s);
  const loss = (x) => x < .76 ? .84 - .08 * x : .779 - .58 * (1 - Math.exp(-(x - .76) * 18));
  const pl = s.plot({ pos: [-.4, 1.4, 0], w: 5, h: 2.8, x: "TRAINING STEP", y: "", title: "SCHEMATIC", noTicks: true, manual: true, series: [
    { fn: loss, color: "violet", label: "loss" }, { fn: (x) => .06 + .8 * Math.exp(-(((x - .43) / .075) ** 2)), color: "mint", label: "heat capacity", labelDy: -.3 }] });
  s.shot([2.3, 2.7, 0], 8, { dur: 0 });

  c.beat("case", "The loss sits on a plateau, then drops suddenly. A new capability has formed.", 4.5);
  pl.line(0, { at: .5, dur: 2.6 });
  pl.mark({ x: .76, label: "loss drops", color: "violet", at: 2.6 });

  c.beat("experiment", "Take two training examples, build a reduced density matrix from them, and follow its spectrum.", 6);
  s.shot([.4, 2.7, 0], 12);
  s.custom({ at: .5, draw: (g, lt, A, self, t) => {
    const M = [-4.4, 2.6, 0];
    [[-5.2, "x₁"], [-3.6, "x₂"]].forEach(([x, n], i) => { g.ball([x, 4.6, 0], .16, "gold", A); g.text([x, 5, 0], n, .22, { color: "gold", alpha: A, weight: 700 }); g.line([x, 4.45, 0], [M[0] + (i ? .4 : -.4), M[1] + 1.05, 0], "gold", .025, A * G5.k(lt, .3, .8)); });
    G5.cells(g, M, 4, 4, .46, (r, q) => ["violet", (r === q ? .5 : .15) + .3 * Math.sin(t * 2 + r * 2 + q) ** 2], A * G5.k(lt, .8, .8));
    g.text([M[0], M[1] - 1.3, 0], "2-DATAPOINT REDUCED\nDENSITY MATRIX", .16, G5.mono("muted", A));
    g.arrow([M[0] + 1.1, M[1], 0], [-1.3, M[1], 0], "mint", .04, A, G5.k(lt, 1.8, 1));
    g.text([-2.2, M[1] + .3, 0], "spectrum", .17, G5.mono("mint", A * G5.k(lt, 2, .8)));
  } });

  c.beat("result", "Its spectral heat capacity peaks before the loss drops. That is an early warning.", 6);
  pl.line(1, { at: .5, dur: 2.6 });
  pl.mark({ x: .43, label: "early warning", color: "gold", at: 2.4 });
  s.label({ text: "PARTICIPATION RATIO: HOW MANY DIRECTIONS REORGANIZE", pos: [2.1, .35, 0], color: "mint", size: .16, at: 3.6 });

  c.beat("limit", "Validated in four settings. The abstract does not say how early the warning comes.");
  s.shot([.5, 2.5, 0], 13.6);
  s.fence({ pos: [.5, -.1, -.4], w: 12.8, h: 5.7, inside: "deep linear nets · induction heads · grokking · emergent misalignment", outside: ["lead time of the warning", "large-scale training runs"], at: .4 });
  s.try("Train modular addition until it groks. At each checkpoint, form a 2-example gradient Gram matrix and track its eigenvalue entropy.", "1 GPU · an afternoon");
});

/* Memorization Is Folding: Topological Signatures of Noisy-Label Learning */
RUSH.scene("151437", (s) => {
  s.at("residual");
  const cl = s.cloud({ pos: [-4, 2.8, 0], groups: [{ n: 40, color: "violet" }, { n: 40, color: "violet" }, { n: 40, color: "violet" }], spin: 0, label: "CLEAN LABELS", labelY: 2 });
  const nz = s.cloud({ pos: [.2, 2.8, 0], groups: [{ n: 120, color: "violet" }], spin: 0, label: "SOME LABELS WRONG", labelY: 2 });
  const loopAt = (x, t0, t1) => s.custom({ draw: (g, lt, A, self, t) => {
    const k = G5.k(t, t0, 1.6), a = A * (1 - G5.k(t, t1, .8)), pts = []; if (t < t0 || a <= .01) return;
    for (let i = 0; i <= 28; i++) { const an = i / 28 * 6.283; pts.push([x + Math.cos(an) * 1.25, 2.8 + Math.sin(an) * 1, Math.sin(an) * .75 + .05]); }
    g.path(pts, "gold", .05, a * .9, k, false);
    g.text([x, 2.8, .05], "1 loop", .2, { ...G5.mono("gold", a * k), bg: true });
  } });
  cl.shape("ring", { r: 1.25, jitter: .13, at: 0, dur: .01 }); nz.shape("ring", { r: 1.25, jitter: .13, at: 0, dur: .01 });
  s.shot([-1.9, 2.7, 0], 8.6, { dur: 0 });

  s.beat("case", "Train one network twice: once on clean labels, once with some labels wrong.", 4.5);
  s.label({ text: "PENULTIMATE LAYER · SCHEMATIC SHAPES", pos: [-1.9, 5.05, 0], color: "muted", size: .17, at: .4 });

  s.beat("experiment", "Persistent homology counts loops (H1) in each point cloud at every stage of training.", 5.5);
  s.shot([-1.9, 2.7, 0], 8.2, { yaw: 8 });
  loopAt(-4, s.now + .8, s.now + 5.7); loopAt(.2, s.now + 1.4, 1e9);

  s.beat("result", "The clean run loses its loops. The noisy run keeps them. Topology predicts the noise level.", 6.5);
  s.shot([.4, 2.7, 0], 13);
  cl.arrange([{ at: [-.9, .6, 0], spread: .22 }, { at: [.9, .5, 0], spread: .22 }, { at: [0, -.8, 0], spread: .22 }], { at: .5, dur: 2 });
  cl.paint("all", "mint", { at: 1.4 }); nz.paint("all", "pink", { at: 1.4 });
  s.stat({ text: "R² ≥ 0.94", sub: "NOISE LEVEL PREDICTED\n6 CONFIGURATIONS, AFTER CALIBRATION", pos: [4.8, 3.2, 0], size: .6, at: 3 });

  s.beat("limit", "The noise estimate needs calibration for each pipeline. Activation variance is stronger on average.");
  s.shot([.6, 2.5, 0], 14.6);
  s.fence({ pos: [.6, -.1, -.4], w: 13.8, h: 5.7, inside: "8 datasets · 8 architectures", outside: ["use without per-pipeline calibration"], at: .4 });
  s.try("Train a small CNN on CIFAR-10 with 0% and 40% label noise. Run ripser on penultimate activations each epoch and compare H1.", "1 GPU · an afternoon");
});

/* Deep Learning as Neural Low-Degree Filtering: A Spectral Theory of Hierarchical Feature Learning */
RUSH.scene("151589", (s) => {
  s.at("training");
  const m = s.tower({ layers: 4, tokens: ["x₁", "x₂", "x₃", "x₄"], pos: [-3.8, 0, 0], gap: .8 });
  s.label({ text: "DEEP NETWORK", pos: [-3.8, -.3, 0], color: "muted", size: .17 });
  s.shot([-3.4, 2.2, 0], 9, { dur: 0 });

  s.beat("case", "Gradient descent builds features in every layer at once. The layers are coupled.", 4.5);
  m.flow({ col: "all", at: .4, dur: 1.4 });
  m.flow({ col: "all", color: "violet", at: 1.8, dur: 1.2 });
  s.label({ text: "ALL LAYERS UPDATE TOGETHER", pos: [-3.8, 4.5, 0], color: "violet", size: .2, at: 2.2 }).hide({ at: 4.6 });

  s.beat("experiment", "In a stylized limit the layers decouple. Each picks the directions most correlated with the label.", 6.5);
  s.shot([-2.6, 2.2, 0], 10);
  m.clear({ type: "flow", at: .3 });
  [0, 1, 2, 3].forEach((l) => { m.light({ layer: l, color: "mint", at: .8 + l * 1.1, hold: .5 }); m.node({ col: 3, layer: l, color: "mint", label: "spectral step " + (l + 1), side: 1, at: 1.2 + l * 1.1 }); });

  s.beat("result", "The filters are structured, and they align with the features early gradient descent finds.", 6.5);
  s.shot([.5, 2.3, 0], 14.6);
  s.heat({ pos: [2.4, 3.1, 0], rows: 7, cols: 7, cell: .3, map: "edge", color: "mint", label: "A RECOVERED FILTER · SCHEMATIC", at: .5 });
  const O = [5.3, 1.5, 0];
  s.arrow({ from: O, to: [6.6, 3.9, 0], color: "mint", label: "Neural LoFi", labelAt: .55, labelOff: [-1.05, .15, 0], at: 1.4 });
  const gd = s.arrow({ from: O, to: [7.7, 2, 0], color: "violet", label: "early GD", labelAt: .5, labelOff: [.9, -.25, 0], at: 1.8 });
  gd.point([6.95, 3.75, 0], { at: 3, dur: 1.8 });
  s.label({ text: "DIRECTIONS ALIGN", pos: [6.5, .9, 0], color: "mint", size: .18, at: 4.6 });

  s.beat("limit", "A stylized limit of training. It beats random features, not full training, in the abstract.");
  s.shot([.6, 2.2, 0], 15.8);
  s.fence({ pos: [.6, -.6, -.4], w: 15, h: 6, inside: "fully connected + convolutional nets", outside: ["transformers", "late-training features"], at: .4 });
  s.try("For a 2-layer MLP on MNIST, compare the top eigenvectors of the label-weighted input covariance with first-layer weights after 100 steps.", "laptop · 1 hour");
});

/* Generalization in Neural Networks Through the Lens of Magnitude Potential */
RUSH.scene("152152", (s) => {
  s.at("output");
  const c = G5.clock(s), C0 = [-2.8, 2.7, 0], S = 1.3;
  const cl = s.cloud({ pos: C0, scale: S, groups: [{ n: 80, at: [-1.15, 0, 0], spread: .5, color: "violet", label: "class A", alpha: .4 }, { n: 80, at: [1.15, 0, 0], spread: .5, color: "blue", label: "class B", alpha: .4 }], spin: 0, label: "LOGIT SPACE · TOY PICTURE", labelY: 1.5 });
  const P1 = [C0[0] - 1.25 * S, C0[1] + .15, .3], P2 = [C0[0] + 1.05 * S, C0[1] - .3, .3], cA = [C0[0] - 1.15 * S, C0[1] - .1, .3];
  s.custom((g, lt, A, self, t) => {
    const k0 = G5.k(t, c.T.case + 1.2, .8), k = G5.k(t, c.T.experiment + .8, 1.4);
    g.ball(P1, .13, "mint", A * k0); g.ball(P2, .13, "pink", A * k0);
    g.text([P1[0], P1[1] - .42, .3], "a class A point", .16, { ...G5.mono("mint", A * k0), bg: true });
    g.text([P2[0], P2[1] - .42, .3], "also labelled A", .16, { ...G5.mono("pink", A * k0), bg: true });
    if (k > 0) {
      g.line(P2, [G5.lerp(P2[0], cA[0], k), G5.lerp(P2[1], cA[1] + .5, k), .3], "pink", .03, A, true, [.12, .1]);
      g.text([C0[0], C0[1] + .55, .3], "far from its own class", .16, { ...G5.mono("pink", A * k * (1 - G5.k(t, c.T.result + 1.6, .6))), bg: true });
    }
  });
  s.shot([-2.8, 2.7, 0], 8, { dur: 0 });

  c.beat("case", "At the logit layer most training points sit with their class. A few sit inside another class.", 5);

  c.beat("experiment", "Magnitude potential scores how well a set represents a point. Take own class over all data.", 6);
  s.shot([.2, 2.7, 0], 12.6);
  s.label({ text: "RATIO  =", pos: [2.2, 3.5, 0], align: "left", color: "muted", size: .2, at: 1 });
  s.label({ text: "potential w.r.t. own class", pos: [3.6, 3.75, 0], align: "left", color: "mint", size: .19, at: 1.3 });
  s.custom({ at: 1.5, draw: (g, lt, A) => g.line([3.6, 3.5, 0], [6.9, 3.5, 0], "muted", .02, A, false) });
  s.label({ text: "potential w.r.t. all data", pos: [3.6, 3.25, 0], align: "left", color: "text", size: .19, at: 1.7 });

  c.beat("result", "The per-point ratio correlates with Feldman memorization scores. Its aggregate marks grokking.", 6.5);
  ["↔ FELDMAN MEMORIZATION SCORES", "→ DECISION BOUNDARY CHANGES", "→ GROKKING INDICATOR"].forEach((tx, i) => s.label({ text: tx, pos: [2.2, 2.3 - i * .55, 0], align: "left", color: "mint", size: .19, at: .8 + i * .7 }));
  cl.plane({ normal: [1, 0, 0], size: 1.15, color: "gold", at: 2.2 });
  cl.arrange([{ at: [-1.5, 0, 0], spread: .3 }, { at: [1.5, 0, 0], spread: .3 }], { at: 2.6, dur: 2 });

  c.beat("limit", "Grokking was shown on modular arithmetic. The abstract gives no correlation values.");
  s.shot([.5, 2.5, 0], 14.6);
  s.fence({ pos: [.5, .1, -.4], w: 13.8, h: 5.2, inside: "logit layer · modular arithmetic for grokking", outside: ["hidden layers", "size of the correlation"], at: .4 });
  s.try("Compute a kernel-density ratio (own class over all data) at the logits of a CIFAR model and correlate it with public Feldman scores.", "1 GPU · an afternoon");
});

/* Learning Reveals Invisible Structure in Low-Rank RNNs */
RUSH.scene("152289", (s) => {
  s.at("training");
  const mk = (x, seed, name) => s.graph({ pos: [x, 2.9, 0], nodes: 10, seed, r: 1.25, label: name, labelY: 1.75 });
  const a = mk(-5, 2, "NETWORK A"), b = mk(-1.6, 7, "NETWORK B");
  s.shot([-3.3, 2.7, 0], 9, { dur: 0 });

  s.beat("case", "Two recurrent networks give the same output and the same loss. Their connectivity differs.", 5);
  a.pulse([0, 1, 3, 4], { color: "glass", at: .6, dur: 1.4, hold: .6 }); b.pulse([0, 2, 5, 6], { color: "glass", at: .6, dur: 1.4, hold: .6 });
  s.label({ text: "SAME OUTPUT · SAME LOSS", pos: [-3.3, 4.8, 0], color: "mint", size: .2, at: 2.2 });

  s.beat("experiment", "The theory splits connectivity overlaps in two kinds: those the loss sees and those it cannot.", 6.5);
  s.shot([-3.3, 2.7, 0], 8.8, { yaw: 6 });
  a.select([0, 1, 2], { color: "mint", label: "loss-visible", fadeRest: .5, at: .8 }); b.select([0, 1, 2], { color: "mint", label: "loss-visible", fadeRest: .5, at: .8 });
  a.select([6, 8], { color: "gold", fadeRest: .5, at: 2.4 }); b.select([5, 7, 9], { color: "gold", fadeRest: .5, at: 2.4 });
  s.label({ text: "GOLD = LOSS-INVISIBLE OVERLAPS · THEY DIFFER", pos: [-3.3, .6, 0], color: "gold", size: .17, at: 2.8 });

  s.beat("result", "Train both on a new task and their loss curves split. Learning exposes the hidden difference.", 6.5);
  s.shot([-.2, 2.7, 0], 13.6);
  s.plot({ pos: [1.6, 1.5, 0], w: 3.8, h: 2.7, x: "TRAINING STEPS ON A NEW TASK", y: "LOSS", title: "SCHEMATIC", noTicks: true, at: .6, series: [
    { fn: (x) => .85 - .62 * (1 - Math.exp(-5 * x)), color: "mint", label: "A" }, { fn: (x) => .85 - .62 * (1 - Math.exp(-1.5 * x * x * 4)) * (x < 1 ? .75 + .25 * x : 1), color: "violet", label: "B", labelDy: .25 }] });
  s.label({ text: "SAME START, DIFFERENT PATH", pos: [3.5, .35, 0], color: "mint", size: .17, at: 3.4 });

  s.beat("limit", "Exact for linear RNNs, asymptotic for nonlinear ones. The biology predictions are not yet tested.");
  s.shot([-.1, 2.5, 0], 14.6);
  s.fence({ pos: [-.1, -.1, -.4], w: 13.8, h: 5.7, inside: "low-rank RNN theory · large-N Gaussian limit", outside: ["biological learning experiments", "full-rank networks"], at: .4 });
  s.try("Build two rank-1 RNNs with identical output but different loss-invisible vector overlaps. Fine-tune both and compare loss curves.", "laptop · 2 hours");
});

/* The Weight Gram Matrix Captures Sequential Feature Linearization in Deep Networks */
RUSH.scene("152900", (s) => {
  s.at("training");
  const c = G5.clock(s), bend = [.85, .55, .25, 0], X = (i) => -6.1 + i * 3.25, y0 = 2, w = 2.3, h = 2.3;
  s.custom((g, lt, A, self, t) => {
    const ke = G5.k(t, c.T.experiment + .6, 1.2);
    g.text([0, 5.25, 0], "EACH LAYER'S FEATURES (UP) AGAINST THE TARGET (RIGHT) · SCHEMATIC", .16, G5.mono("muted", A));
    for (let i = 0; i < 4; i++) {
      const k = G5.k(t, c.T.result + .5 + i * .5, 2.2), b = G5.lerp(1, bend[i], k), lin = 1 - b, o = [X(i), y0, 0];
      G5.panel(g, o, w, h, A, .12);
      for (let j = 0; j < 26; j++) { const u = (j + .5) / 26, v = u + b * (.34 * Math.sin(u * 6.283) + (G5.hash(j * 3.1 + i * 17) - .5) * .5); g.dot([o[0] + u * w, o[1] + G5.clamp(v, .02, .98) * h, .02], .055, lin > .7 ? "mint" : "violet", A * .9); }
      if (k > 0) g.line([o[0], o[1], .01], [o[0] + w, o[1] + h, .01], "mint", .02, A * k * lin * .8, false);
      g.text([o[0] + w / 2, o[1] - .42, 0], "LAYER " + (i + 1), .18, G5.mono("text", A));
      if (k > 0) { G5.rect(g, [o[0], o[1] - 1.05, 0], w, .22, "glass", .02, A * k * .7, 1, false); g.poly([[o[0], o[1] - 1.05, 0], [o[0] + w * lin * k, o[1] - 1.05, 0], [o[0] + w * lin * k, o[1] - .83, 0], [o[0], o[1] - .83, 0]], RUSH.util.rgba("mint", .8), null, A * k); }
      if (i < 3 && ke > 0) { const m = [X(i) + w + .475, y0 + h / 2, 0]; G5.cells(g, m, 3, 3, .2, (r, q) => ["gold", r === q ? .9 : .3 + .3 * G5.hash(r * 3 + q + i)], A * ke); g.text([m[0], m[1] + .62, 0], "WᵀW", .16, G5.mono("gold", A * ke)); }
    }
    const kr = G5.k(t, c.T.result + 1, 1); if (kr > 0) g.text([0, .55, 0], "TARGET LINEARITY", .17, G5.mono("mint", A * kr));
  });
  s.shot([0, 2.6, 0], 13.4, { dur: 0 });

  c.beat("case", "At the start of training, no layer's features are a simple function of the target.", 4.5);

  c.beat("experiment", "One identity links weight updates to feature change. The weight Gram matrix WᵀW carries it.", 6);
  s.shot([0, 2.6, 0], 13, { yaw: 5 });

  c.beat("result", "Layer by layer, features become linear in the target. Deeper layers are straighter.", 6.5);
  s.shot([0, 2.6, 0], 13.4);

  c.beat("limit", "The links to neural collapse and to linear interpolation are interpretations. No numbers given.");
  s.shot([0, 2.4, 0], 14.6);
  s.fence({ pos: [0, .2, -.4], w: 13.6, h: 5.4, inside: "feature-centric analysis of deep nets in training", outside: ["which architectures: not in the abstract"], at: .4 });
  s.try("Train a 4-layer MLP on a regression task and track, per layer, the R² of a linear fit from features to the target.", "laptop · 1 hour");
});

/* Fisher information and the geometry of memorization in neural networks */
RUSH.scene("153128", (s) => {
  s.at("training");
  const m = s.tower({ layers: 5, tokens: ["clean", "clean", "noisy"], cw: 1.3, pos: [-3.8, 0, 0] });
  s.label({ text: "VISION MODEL · CIFAR-10 · SOME LABELS WRONG", pos: [-3.8, -.32, 0], color: "muted", size: .17 });
  s.shot([-3.8, 2.2, 0], 9, { dur: 0 });

  s.beat("case", "A vision model trained with some wrong labels fits all of them, the wrong ones included.", 5);
  m.flow({ col: [0, 1], color: "violet", at: .5 }); m.flow({ col: 2, color: "pink", at: 1 });
  m.out("noise memorized", { color: "pink", size: .28, at: 2.6, col: 2 });

  s.beat("experiment", "Project the weights onto the top eigenvectors of the Fisher information matrix. Drop the rest.", 6.5);
  s.shot([.2, 2.4, 0], 13.6);
  const O = [1.6, 1.3, 0], P = [4.8, 2.1, 0], W = [4.3, 4.1, 0];
  s.arrow({ from: [.9, 1.125, 0], to: [6.6, 2.55, 0], color: "gold", w: .03, label: "top Fisher directions", labelAt: .5, labelOff: [.7, -.75, 0], at: .6 });
  s.arrow({ from: O, to: W, color: "violet", label: "weights", labelAt: 1.1, at: 1.2 });
  s.arrow({ from: O, to: P, color: "mint", w: .07, label: "kept", labelAt: .6, labelOff: [-.1, .36, 0], at: 2.6 });
  s.custom({ at: 3.2, draw: (g, lt, A) => { g.line(P, W, "pink", .035, A * .9, true, [.12, .1]); g.text([5.75, 3.2, 0], "dropped", .19, G5.mono("pink", A)); } });

  s.beat("result", "Task accuracy stays, the memorized noise is gone. The two split apart at one identifiable layer.", 6.5);
  m.clear({ type: "flow", at: .3 }); m.clear({ type: "out", at: .3 });
  m.flow({ col: [0, 1], color: "mint", at: .8 });
  m.flow({ col: 2, color: "pink", to: 2.5, at: .8 });
  m.cut({ col: 2, layer: 3, label: "noise removed", at: 2 });
  m.light({ layer: 3, color: "mint", label: "split", side: -1, at: 2.4, hold: 1.2 });
  m.out("task accuracy kept", { color: "mint", size: .28, at: 3, col: 0 });
  s.label({ text: "LAYER POSITION SCHEMATIC", pos: [-3.8, -.7, 0], color: "muted", size: .15, at: 2.4 });

  s.beat("limit", "CIFAR-10 with controlled label noise, small in-context transformers and a solvable linear model.");
  s.shot([.3, 2.2, 0], 14.8);
  s.fence({ pos: [.3, -1, -.4], w: 14, h: 6.4, inside: "CIFAR-10 vision models · small ICL transformers · linear model", outside: ["natural label noise", "large language models"], at: .4 });
  s.try("Train a small CNN on CIFAR-10 with 10% flipped labels, project weights onto top diagonal-Fisher directions, and re-test both sets.", "1 GPU · an afternoon");
});

/* Rank Is Not Capacity: Spectral Occupancy for Latent Graph Models */
RUSH.scene("153250", (s) => {
  s.at("training");
  const c = G5.clock(s), p0 = [.62, .25, .06, .03, .02, .01, .005, .005], p1 = [.24, .2, .17, .14, .11, .08, .04, .02];
  s.custom((g, lt, A, self, t) => {
    const k = G5.k(t, c.T.result + 1, 3), ke = G5.k(t, c.T.experiment + 1, 1.2), kin = G5.k(lt, .3, 1.2);
    const p = p0.map((v, i) => G5.lerp(v, p1[i], k)), er = Math.exp(-p.reduce((a, v) => a + v * Math.log(v), 0));
    p.forEach((v, i) => G5.pillar(g, [-4.6 + i * .95, 1.1, 0], .6, v * 5 * kin, v > .09 ? "violet" : "dim", A, "", "λ" + "₁₂₃₄₅₆₇₈"[i]));
    g.text([-1.3, 4.9, 0], "KERNEL EIGENVALUES, NORMALIZED · TOY SPECTRUM", .17, G5.mono("muted", A));
    g.text([-1.3, .25, 0], "NOMINAL RANK 8", .2, G5.mono("text", A));
    if (ke > 0) {
      const x0 = -4.6 - .4, x1 = x0 + er * .95;
      g.path([[x0, 4.05, 0], [x0, 4.25, 0], [x1, 4.25, 0], [x1, 4.05, 0]], "mint", .035, A * ke, 1, false);
      g.text([4.6, 3.5, 0], er.toFixed(1), .8, { color: "mint", weight: 700, alpha: A * ke, glow: true });
      g.text([4.6, 2.85, 0], "SHANNON EFFECTIVE RANK\nOF THIS TOY SPECTRUM", .17, G5.mono("muted", A * ke));
    }
    const kr = G5.k(t, c.T.result + .4, .8);
    if (kr > 0) { g.line([3.4, 1.5, 0], [5.8, 1.5, 0], "glass", .03, A * kr * .5, false); g.ball([3.4 + 2.4 * (.15 + .7 * k), 1.5, 0], .14, "gold", A * kr); g.text([4.6, 1.05, 0], "ONE SCALAR SETS IT", .17, G5.mono("gold", A * kr)); }
  });
  s.shot([-1.3, 2.7, 0], 9, { dur: 0 });

  c.beat("case", "A latent graph model can have rank 8 and still put nearly all its spectral weight on two modes.", 5);

  c.beat("experiment", "Spectra normalizes the kernel eigenvalues to a distribution and reads its Shannon effective rank.", 6);
  s.shot([.2, 2.7, 0], 12.4);

  c.beat("result", "One scalar shapes this realized dimension during training. Bisection hits any target below the cap.", 6.5);

  c.beat("limit", "Link prediction is competitive with strong baselines, not ahead. The abstract gives no numbers.");
  s.shot([.2, 2.5, 0], 13.6);
  s.fence({ pos: [.2, -.2, -.4], w: 12.8, h: 5.6, inside: "collaboration · social · biological · infrastructure graphs", outside: ["models that are not latent graph models"], at: .4 });
  s.try("Fit a rank-16 link-prediction embedding on Cora and compute the Shannon effective rank of its normalized Gram spectrum.", "laptop · 1 hour");
});

/* Two Speeds of Learning: A Representation-Readout Decomposition of Grokking and Double Descent */
RUSH.scene("153791", (s) => {
  s.at("unembed");
  const sg = (x, m, w) => 1 / (1 + Math.exp(-(x - m) / w));
  const pl = s.plot({ pos: [.2, 1.4, 0], w: 4.6, h: 2.8, x: "TRAINING STEPS", y: "ACCURACY", title: "SCHEMATIC", noTicks: true, manual: true, series: [
    { fn: (x) => .1 + .85 * sg(x, .08, .02), color: "violet", label: "train" }, { fn: (x) => .1 + .82 * sg(x, .72, .03), color: "pink", label: "test", labelDy: -.3 },
    { fn: (x) => .12 + .76 * (1 - Math.exp(-2.6 * x)), color: "mint", label: "probe on features", labelDy: -.75 }] });
  s.shot([2.8, 2.7, 0], 8.6, { dur: 0 });

  s.beat("case", "Grokking: train accuracy is perfect early. Test accuracy jumps only much later.", 5);
  pl.line(0, { at: .5, dur: 1.4 }); pl.line(1, { at: 1.6, dur: 2.6 });

  s.beat("experiment", "Split the network in two: probe the encoder's features, and test the final classifier alone.", 6);
  s.shot([.2, 2.6, 0], 13.4);
  const m = s.tower({ layers: 5, tokens: ["x₁", "x₂", "x₃"], pos: [-4.6, 0, 0], at: .4 });
  [0, 1, 2, 3].forEach((l) => m.node({ col: 2, layer: l, color: "mint", label: l === 2 ? "encoder" : undefined, side: 1, at: 1.2 + l * .25 }));
  m.node({ col: 2, layer: 4, color: "pink", label: "readout", side: 1, at: 2.6 });

  s.beat("result", "The features improve gradually the whole time. Before the jump, the readout is biased to train data.", 6.5);
  pl.line(2, { at: .5, dur: 2.6 });
  pl.mark({ x: .72, label: "grokking", color: "gold", at: 2.6 });
  s.label({ text: "REPRESENTATION: GRADUAL · READOUT: LATE", pos: [2.5, .3, 0], color: "mint", size: .17, at: 3.6 });

  s.beat("limit", "Curves here are schematic. The abstract gives no numbers. One MNIST case was a training artifact.");
  s.shot([.5, 2.3, 0], 15);
  s.fence({ pos: [.5, -.2, -.4], w: 14.2, h: 5.7, inside: "grokking + epoch-wise double descent · several tasks", outside: ["LLM-scale training"], at: .4 });
  s.try("Train modular addition to grokking. At each checkpoint fit a fresh linear probe on the penultimate layer and plot its test accuracy.", "1 GPU · an afternoon");
});

/* Estimating Implicit Regularization in Deep Learning */
RUSH.scene("155112", (s) => {
  s.at("training");
  const M = [-1.6, 3.9, 0], W = [-3.4, 1.9, 0], O = [-5.9, 1.1, 0];
  s.custom((g, lt, A) => {
    for (let r = 1; r <= 4; r++) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; pts.push([M[0] + Math.cos(a) * r * .95 + Math.sin(a) * r * .25, M[1] + Math.sin(a) * r * .6, -.05]); } g.path(pts, "glass", .014, A * (.5 - r * .08), G5.k(lt, r * .15, 1), false); }
    g.ball(M, .08, "glass", A * .8); g.text([M[0], M[1] + .32, 0], "loss minimum", .16, G5.mono("muted", A));
    g.ball(O, .08, "glass", A * .8); g.text([O[0], O[1] - .32, 0], "w = 0", .16, G5.mono("muted", A));
    g.ball(W, .12, "text", A); g.text([W[0] - .1, W[1] - .38, 0], "weights now", .16, G5.mono("text", A));
    g.text([-3.4, 5.2, 0], "WEIGHT SPACE · TOY PICTURE", .17, G5.mono("muted", A));
  });
  s.shot([-3.4, 2.9, 0], 8.6, { dur: 0 });

  s.beat("case", "With dropout or early stopping, a weight update is not just the negative loss gradient.", 5);
  s.arrow({ from: W, to: [-2.35, 3.05, 0], color: "violet", label: "−∇loss", labelAt: 1.2, at: .8 });
  s.arrow({ from: W, to: [-3.1, 2.85, 0], color: "gold", label: "observed step", labelAt: 1.25, labelOff: [-.7, 0, 0], at: 2 });

  s.beat("experiment", "Gradient matching: fit a penalty R whose gradient explains the gap between the two arrows.", 6);
  s.shot([-3.4, 2.7, 0], 9, { yaw: -6 });
  s.arrow({ from: [-2.35, 3.05, 0], to: [-3.1, 2.85, 0], color: "mint", w: .04, at: .8, dur: 1.2 });
  s.arrow({ from: W, to: [-4.3, 1.62, 0], color: "mint", label: "−∇R", labelAt: 1.55, at: 2.2 });
  s.label({ text: "PULLS TOWARD w = 0: AN ℓ2-LIKE PENALTY", pos: [-3.4, .4, 0], color: "mint", size: .17, at: 3.2 });

  s.beat("result", "It recovers explicit ℓ1 and ℓ2 penalties and early stopping's known effect. Dropout acts like ℓ2.", 6.5);
  s.shot([-.4, 2.8, 0], 13.6);
  [["explicit ℓ1", "recovered"], ["explicit ℓ2", "recovered"], ["early stopping", "quadratic penalty, as theory says"], ["dropout", "implicit ℓ2 effect"]].forEach(([a, b], i) => {
    s.label({ text: "✓ " + a, pos: [1.2, 4.3 - i * .85, 0], align: "left", color: "mint", size: .26, font: "display", at: .6 + i * .6 });
    s.label({ text: b, pos: [1.62, 3.95 - i * .85, 0], align: "left", color: "muted", size: .17, at: .8 + i * .6 });
  });

  s.beat("limit", "Shown for these cases. The abstract gives no error measure for the estimated penalties.");
  s.shot([-.3, 2.6, 0], 14.6);
  s.fence({ pos: [-.3, -.1, -.4], w: 13.8, h: 5.8, inside: "ℓ1 · ℓ2 · early stopping · dropout", outside: ["minibatch noise", "optimizers such as Adam"], at: .4 });
  s.try("Train a linear model with weight decay, log updates and loss gradients, and regress the difference on w and sign(w).", "laptop · 1 hour");
});

/* How are linear representations learned? Exact solutions to the dynamics of abstraction */
RUSH.scene("155691", (s) => {
  s.at("residual");
  const c = G5.clock(s), off = [-1, -.6, -.2, .2, .6, 1];
  const fan = (g, o, spread, color, A, t) => off.forEach((f, i) => { const a = Math.PI / 2 + f * spread + .03 * Math.sin(t * 1.3 + i); g.arrow(o, [o[0] + Math.cos(a) * 2.7, o[1] + Math.sin(a) * 2.7, 0], color, .04, A * .9); });
  s.custom((g, lt, A, self, t) => {
    const k = G5.k(t, c.T.experiment + 1, 3.2), kr = G5.k(t, c.T.result + .5, 1.4), col = RUSH.util.mixColor("#af98ff", "#58f2cd", k);
    fan(g, [-3.6, 1.2, 0], G5.lerp(1.15, .07, k), col, A, t);
    g.text([-3.6, .75, 0], kr > .5 ? "PREACTIVATIONS" : "ONE CONCEPT · ITS DIRECTION IN 6 CONTEXTS", .17, G5.mono(kr > .5 ? "mint" : "muted", A));
    g.text([-3.6, 4.75, 0], k > .5 ? "ALIGNED = ABSTRACTION" : "TOY PICTURE", .18, G5.mono(k > .5 ? "mint" : "muted", A));
    if (kr > 0) {
      fan(g, [.8, 1.2, 0], G5.lerp(.07, .42, kr), "violet", A * kr, t + 4);
      g.text([.8, .75, 0], "ACTIVATIONS", .17, G5.mono("violet", A * kr)); g.text([.8, 4.75, 0], "LESS ALIGNED", .18, G5.mono("violet", A * kr));
      g.arrow([-2.1, 2.6, 0], [-.5, 2.6, 0], "gold", .04, A * kr, kr); g.text([-1.3, 2.95, 0], "ReLU / erf", .16, G5.mono("gold", A * kr));
    }
  });
  s.shot([-3.6, 2.7, 0], 8, { dur: 0 });

  c.beat("case", "Before training, the same concept points in a different direction in every context.", 4.5);

  c.beat("experiment", "In deep linear networks, the alignment of these directions over training is solved exactly.", 6.5);
  s.shot([-.6, 2.7, 0], 12.6);
  ["ENDPOINT: DATA + TARGET GEOMETRY", "DEPTH: MORE ABSTRACTION", "INIT SCALE: SETS THE PEAK"].forEach((tx, i) => s.label({ text: tx, pos: [-.6, 3.6 - i * .6, 0], align: "left", color: "text", size: .19, at: 2.4 + i * .7 }).hide({ at: 6.2 }));

  c.beat("result", "A nonlinearity weakens abstraction: activations are less aligned than preactivations.", 6.5);
  s.stat({ text: "attenuation law", sub: "PROVEN FOR ReLU AND erf\nEVIDENCE IN DINOv3 AND GEMMA 4", pos: [4.6, 3.1, 0], size: .34, at: 2.6 });

  c.beat("limit", "Exact solutions hold for linear networks. For open models the abstract reports evidence only.");
  s.shot([.6, 2.5, 0], 13.8);
  s.fence({ pos: [.6, .1, -.4], w: 13, h: 5.3, inside: "linear theory · ReLU, erf · DINOv3, Gemma 4", outside: ["attention layers", "size of the effect"], at: .4 });
  s.try("In a small open LLM, compare the cosine spread of a concept's difference vectors before and after an MLP nonlinearity.", "1 GPU · an afternoon");
});

/* The Sign Code: The Hidden Binary Nature of Deep Networks */
RUSH.scene("155585", (s) => {
  s.at("mlp");
  const c = G5.clock(s), R = 6, C = 12, C0 = [-2.2, 2.8, 0], cell = .52;
  s.custom((g, lt, A, self, t) => {
    const ke = G5.k(t, c.T.experiment + .8, .8), kr = G5.k(t, c.T.result + 1.4, 1);
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) {
      const j = r * C + q, pos = G5.hash(j * 3.7) > .5, flip = G5.hash(j * 9.1 + 5) < .2, f = flip ? kr : 0;
      const mag0 = .25 + .7 * G5.hash(j * 1.3), mag = G5.lerp(mag0, .25 + .7 * G5.hash(j * 2.9 + Math.floor(t * 3)), ke);
      const x = C0[0] + (q - (C - 1) / 2) * cell, y = C0[1] + ((R - 1) / 2 - r) * cell, col = f > .5 ? "pink" : pos ? "mint" : "violet", h = cell * .45;
      g.poly([[x - h, y - h, 0], [x + h, y - h, 0], [x + h, y + h, 0], [x - h, y + h, 0]], RUSH.util.rgba(col, .12 + .6 * mag), RUSH.util.rgba(f > .5 ? "pink" : "glass", f > .5 ? .9 : .15), A);
      g.text([x, y, .02], (pos ? 1 : -1) * (f > .5 ? -1 : 1) > 0 ? "+" : "−", .24, { color: "text", alpha: A * .9, weight: 700, font: "mono" });
    }
    g.text([C0[0], C0[1] + 2, 0], ke > .5 ? "SIGNS KEPT · MAGNITUDES NOW RANDOM NOISE" : "NEURON OUTPUTS · SIGN (COLOUR) AND MAGNITUDE (BRIGHTNESS)", .17, G5.mono(ke > .5 ? "gold" : "muted", A));
    g.text([C0[0], C0[1] - 2, 0], kr > .5 ? "PINK = FLIPPED SIGN" : "TOY PICTURE", .17, G5.mono(kr > .5 ? "pink" : "muted", A));
  });
  const out = s.label({ text: "accuracy: full", pos: [3.9, 2.8, 0], color: "text", size: .3, font: "display", bg: true, at: 1.2 });
  s.shot([-.2, 2.8, 0], 11.6, { dur: 0 });

  c.beat("case", "Each neuron's output has a sign and a magnitude. Which of them carries the classification?", 5);

  c.beat("experiment", "Replace every magnitude with random noise and keep the signs. Then flip some signs instead.", 6);
  s.shot([-.2, 2.8, 0], 11.6, { yaw: 4 });
  out.say("accuracy: about the same", { at: 2.4, color: "mint" });

  c.beat("result", "Signs alone match the full model. Flipping 20% of the signs drops accuracy to chance.", 6.5);
  s.shot([.2, 2.7, 0], 12.6);
  out.hide({ at: 1.2 });
  s.stat({ text: "20%", sub: "OF SIGNS FLIPPED\nACCURACY AT CHANCE", pos: [4.4, 3.1, 0], size: .8, color: "pink", at: 2.2 });

  c.beat("limit", "Shown for overparameterized vision classifiers with sign-preserving activations.");
  s.shot([.3, 2.5, 0], 13.6);
  s.fence({ pos: [.3, .1, -.4], w: 12.8, h: 5.3, inside: "vision classifiers · several architectures, datasets", outside: ["language models", "small or underparameterized nets"], at: .4 });
  s.try("Take a trained ResNet on CIFAR-10, keep each activation's sign but replace its magnitude with noise, and measure test accuracy.", "1 GPU · 1 hour");
});
