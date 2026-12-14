"use strict";
/* Group 2 scenes. */

/* A prompt card drawn with s.custom. Same options as s.prompt (text, pos, w, size, title, at) and the same
   .type / .answer calls. Used instead of s.prompt because the stock card can cover its own text when the camera moves:
   here the text gets a depth-sort bias (dz) so it always draws after the card. */
const G2_card = (s, o) => {
  const ev = [];
  const a = s.custom({ at: o.at, draw: (g, lt, A, self, t) => {
    const U = RUSH.util, sz = o.size || .2, w = o.w || 4.4, P = o.pos, n = Math.floor(w / (sz * .62)) - 3, Z = .01, dz = 1.5;
    let q = null, an = null;
    for (const e of ev) if (t >= e.t) { if (e.q) { q = e; an = null; } else an = e; }
    const L1 = q ? RUSH.wrap(q.text, n) : [], L2 = an ? RUSH.wrap(an.text, n) : [];
    const h = (L1.length + (an ? L2.length + .5 : 0)) * sz * 1.5 + .62, W = (x, y, z) => [P[0] + x, P[1] + y, (P[2] || 0) + z];
    g.poly([W(-w / 2, 0, 0), W(w / 2, 0, 0), W(w / 2, -h, 0), W(-w / 2, -h, 0)], "rgba(13,11,22,.86)", U.rgba("glass", .38), A, .014);
    ["pink", "gold", "mint"].forEach((c, i) => g.text(W(-w / 2 + .2 + i * .17, -.19, Z), "●", .09, { color: c, alpha: .8 * A, dz }));
    if (o.title) g.text(W(w / 2 - .18, -.19, Z), o.title, .14, { font: "mono", color: "muted", align: "right", alpha: A, weight: 700, dz });
    let y = -.5 - sz * .4; const left = -w / 2 + .22;
    const put = (lines, e, who) => {
      let shown = Math.floor((t - e.t) / .028);
      lines.forEach((line, i) => {
        const part = line.slice(0, Math.max(0, shown)); shown -= line.length + 1;
        if (i === 0) g.text(W(left, y, Z), who, sz, { font: "mono", color: e.color, align: "left", alpha: A * .7, weight: 700, dz });
        if (part) g.text(W(left + sz * 1.1, y, Z), part, sz, { font: "mono", color: e.color, align: "left", alpha: A, weight: 600, dz });
        y -= sz * 1.5;
      });
    };
    if (q) put(L1, q, "›");
    if (an) { y -= sz * .5; put(L2, an, "»"); }
  } });
  a.type = (text, p = {}) => { ev.push({ t: s.T(p), text, q: true, color: "text" }); ev.sort((x, y) => x.t - y.t); return a; };
  a.answer = (text, p = {}) => { ev.push({ t: s.T(p), text, q: false, color: p.color || "mint" }); ev.sort((x, y) => x.t - y.t); return a; };
  if (o.text) a.type(o.text, { at: (o.at || 0) + .2 });
  return a;
};

/* Spectral Stratification of Semantic Abstraction in Vision-Language Models */
RUSH.scene("154946", (s) => {
  s.at("embed");
  const c = s.cloud({ pos: [-3, 2.7, 0], spin: .02, label: "VLM EMBEDDING SPACE · TOY EXAMPLE", labelY: 2.2, groups: [
    { n: 36, at: [-1.4, .75, 0], spread: .2, color: "violet", label: "poodle" },
    { n: 36, at: [-1.1, -.65, .2], spread: .2, color: "violet", label: "beagle" },
    { n: 36, at: [1.3, .7, 0], spread: .2, color: "blue", label: "sedan" },
    { n: 36, at: [1.1, -.7, -.2], spread: .2, color: "blue", label: "truck" }] });
  let tE = 1e9, tR = 1e9;
  s.custom({ at: 1.2, draw: (g, lt, A, self, t) => {
    const U = RUSH.util, x0 = 1.9, y0 = 1.3, keep = U.clamp((t - tE - .6) / .8) * (1 - U.clamp((t - tR - .2) / .6)), rem = U.clamp((t - tR - .6) / .8);
    for (let i = 0; i < 12; i++) {
      const h = (2.3 * Math.exp(-i / 3.2) + .18) * U.clamp(lt * 2 - i * .08), lead = i < 3;
      let col = "violet", a = .8;
      if (keep > .01) { col = lead ? "gold" : "violet"; a = lead ? 1 : U.lerp(.8, .18, keep); }
      if (rem > .01) { col = lead ? "red" : "gold"; a = lead ? U.lerp(1, .25, rem) : 1; }
      g.box([x0 + i * .36, y0, 0], .24, h, .24, col, A * a);
    }
    g.text([x0 + 2, y0 + 3.1, 0], "PRINCIPAL COMPONENTS · SCHEMATIC", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.text([x0 - .1, y0 - .3, 0], "RANK 1", .15, { font: "mono", color: "muted", weight: 700, alpha: A, align: "left" });
    g.text([x0 + 4.1, y0 - .3, 0], "HIGH RANK", .15, { font: "mono", color: "muted", weight: 700, alpha: A, align: "right" });
    if (keep > .01) g.text([x0 + .4, y0 + 2.75, 0], "KEEP ONLY THESE", .17, { font: "mono", color: "gold", weight: 700, alpha: A * keep, align: "left", bg: true });
    if (rem > .01) g.text([x0 + .4, y0 + 2.75, 0], "REMOVE THESE", .17, { font: "mono", color: "red", weight: 700, alpha: A * rem, align: "left", bg: true });
  } });
  s.shot([-.2, 2.6, 0], 12.5, { dur: 0 });

  s.beat("case", "One embedding space holds broad classes (dog, car) and fine ones (poodle, beagle).");
  s.shot([-.2, 2.6, 0], 12, { yaw: 4 });

  s.beat("experiment", "Keep only the leading principal components. Dog and car stay apart. The breeds merge.");
  tE = s.now;
  c.arrange([{ at: [-1.25, .22, 0], spread: .2 }, { at: [-1.25, -.2, 0], spread: .2 }, { at: [1.2, .22, 0], spread: .2 }, { at: [1.2, -.2, 0], spread: .2 }], { at: 1.6, dur: 1.8 });
  s.label({ text: "COARSE SPLIT KEPT · FINE SPLIT LOST", pos: [-3, 5.0, 0], color: "gold", size: .19, bg: true, at: 3.4 }).hide({ at: 5.4 });

  s.beat("result", "Remove the leading components instead. Breeds stay apart. The dog–car split is gone.", 6);
  tR = s.now;
  c.arrange([{ at: [-.5, .55, 0], spread: .14 }, { at: [-.45, -.55, .1], spread: .14 }, { at: [.5, .5, 0], spread: .14 }, { at: [.45, -.6, -.1], spread: .14 }], { at: 1.2, dur: 1.8 });
  s.label({ text: "A COMPACT LOW-RANK SUBSPACE MATCHES HUMAN\nABSTRACTION JUDGMENTS BETTER THAN FULL RANK", pos: [3.9, .35, 0], color: "mint", size: .18, bg: true, at: 3.6 });

  s.beat("limit", "Seen in several contrastive models on taxonomy datasets. The abstract gives no numbers.");
  s.shot([.3, 2.4, 0], 17);
  s.fence({ pos: [.3, -.25, -.4], w: 13.6, h: 5.9, inside: "contrastive VLMs · taxonomic datasets", outside: ["generative VLMs", "non-taxonomic concepts"], at: .4 });
  s.try("PCA the text embeddings of an open CLIP on WordNet class names. Retrieve coarse and fine classes with only the top-k components.", "laptop · 2 hours");
});

/* A Mechanistic Interpretability Study of an Astronomical Foundation Model */
RUSH.scene("153037", (s) => {
  s.at("attention");
  const m = s.tower({ layers: 5, tokens: ["g", "r", "i", "z", "image"], pos: [-.8, 0, 0], label: "AION-1 · ENCODER" });
  const gal = s.custom({ at: .3, draw: (g, lt, A) => {
    const U = RUSH.util, c = [5.1, 3.3, 0];
    for (let i = 0; i < 90; i++) {
      const r = .12 + 1.05 * Math.sqrt(U.hash(i * 3.1)), a = r * 3.2 + (i % 2) * Math.PI + g.time * .15;
      g.dot([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * .55, 0], .035 + .03 * U.hash(i), i % 5 === 0 ? "pink" : "violet", A * .8);
    }
    g.dot(c, .3, "gold", A * .6);
    g.text([c[0], c[1] + 1.15, 0], "DUSTY GALAXY", .18, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.text([c[0], c[1] - 1.05, 0], "4 colour bands only: biased", .18, { font: "mono", color: "pink", weight: 700, alpha: A * U.clamp(lt - 1.2) });
    g.text([c[0], c[1] - 1.4, 0], "bands + image: corrected", .18, { font: "mono", color: "mint", weight: 700, alpha: A * U.clamp(lt - 2.6) });
  } });
  s.shot([1, 2.4, 0], 14, { dur: 0 });

  s.beat("case", "AION-1 estimates a galaxy's redshift (its distance). Adding the image helps most on dusty galaxies.");
  m.flow({ col: [0, 1, 2, 3], at: .6 });
  m.flow({ col: 4, color: "mint", at: 2.2 });
  m.out("redshift ✓", { at: 3.6, color: "mint", size: .34 });

  s.beat("experiment", "Probes place the gain in block 1. Head A carries clear photometry features. Head B shows none.", 6);
  s.shot([-.8, 2.2, 0], 13, { yaw: -6 });
  gal.hide({ at: .2 });
  m.light({ layer: 0, color: "violet", label: "BLOCK 1", side: -1, at: .5, hold: 2 });
  m.node({ col: 1, layer: 0, color: "violet", label: "HEAD A · probe: strong", side: -1, at: 2.6, r: .16 });
  m.node({ col: 4, layer: 0, color: "gold", label: "HEAD B · probe: none", side: 1, at: 3.4, r: .16 });

  s.beat("result", "Ablate head A: nothing changes. Ablate head B: the gain is gone and the dust bias grows.", 6.5);
  s.shot([-.8, 2.4, 0], 13.5, { yaw: 5 });
  m.cut({ col: 1, layer: 0, label: "no effect", at: .6 });
  m.out("redshift ✓", { at: 1.4, color: "mint", size: .34 });
  m.cut({ col: 4, layer: 0, label: "gain lost", at: 3 });
  m.flow({ col: 4, color: "red", at: 3.3, dur: 1.2 });
  m.out("biased", { at: 4.4, color: "red", size: .36 });
  s.label({ text: "DUST BIAS NOW WORSE THAN\nTHE NO-IMAGE BASELINE", pos: [4.6, 4.2, 0], color: "red", size: .18, bg: true, at: 4.8 });

  s.beat("limit", "One model, two heads, one task. Whether head B matches a known astronomy relation is open.");
  s.shot([-.6, 2.3, 0], 17);
  s.fence({ pos: [-.6, -.25, -.4], w: 13.4, h: 5.6, inside: "AION-1 · redshift · 2 heads in block 1", outside: ["other heads and tasks", "what head B computes"], at: .4 });
  s.try("In a small open ViT, find one head with a clean probe signature and ablate it. Compare the loss change with a head that has none.", "1 GPU · an afternoon");
});

/* Parasite Features: Causal Abstraction Through Spurious Pathways */
RUSH.scene("149518", (s) => {
  s.at("residual");
  const c = s.cloud({ pos: [-2.4, 2.5, 0], spin: 0, label: "RESIDUAL SPACE · TOY EXAMPLE", labelY: 2.1, groups: [
    { n: 45, at: [-.5, -.1, 0], spread: .28, color: "violet", label: "singular" },
    { n: 45, at: [1.3, -.1, 0], spread: .28, color: "blue", label: "plural" }] });
  const p = G2_card(s, { text: "The keys to the cabinet ___", pos: [3.6, 4.5, 0], w: 4.6, title: "TOY EXAMPLE", at: .3 });
  s.shot([.4, 2.8, 0], 11.5, { dur: 0 });

  s.beat("case", "Subject–verb agreement. Does one internal feature carry singular versus plural to the verb?");
  p.answer("are", { at: 1.6, color: "mint" });
  c.axis({ dir: [1, 0, 0], from: [.4, -1.25, 0], len: 1.7, both: true, color: "violet", label: "reads the subject", at: 2.6 });

  s.beat("experiment", "A second, unrelated direction moves the output verb. DAS learns a map that joins the two.", 6);
  s.shot([-2.6, 2.6, 0], 9.5, { yaw: 5 });
  p.fadeTo(0, { at: 0, dur: .5 });
  c.axis({ dir: [0, 1, 0], from: [-2.2, -.6, 0], len: 1.9, color: "gold", label: "moves the verb", at: .5 });
  s.custom({ at: 2.6, draw: (g, lt, A) => {
    const k = RUSH.util.clamp(lt / 1.2), a = [-3.7, 1.25, 0], b = [-4.6, 2.2, 0], ctl = [-5.5, 1.1, 0];
    g.curve(a, ctl, b, "pink", .05, A * .9, k);
    if (k >= 1) g.dot(RUSH.util.bez(a, ctl, b, (g.time * .5) % 1), .1, "pink", A);
    g.text([-5.2, .65, 0], "DAS alignment map", .18, { font: "mono", color: "pink", weight: 700, alpha: A * k, bg: true });
  } });

  s.beat("result", "The interchange test passes. Yet the 'feature' is two unrelated directions glued by the map.", 6);
  s.shot([-.2, 2.6, 0], 13.5);
  p.fadeTo(1, { at: .3 });
  p.answer("is", { at: 1, color: "gold" });
  s.stat({ text: "TEST PASSED", sub: "INTERCHANGE INTERVENTION\nAGREEMENT + 2-DIGIT ADDITION", pos: [3.6, 2.6, 0], size: .5, color: "mint", at: 1.8 });
  s.label({ text: "BUT IT IS A PARASITE FEATURE:\nA READ DIRECTION AND A STEER\nDIRECTION, JOINED BY THE MAP", pos: [3.6, .75, 0], color: "pink", size: .19, bg: true, at: 3.6 });

  s.beat("limit", "Shown for DAS with linear maps on two tasks. Other alignment methods are not tested here.");
  s.shot([-.2, 2.5, 0], 17);
  s.fence({ pos: [-.2, -.25, -.4], w: 13.8, h: 5.8, inside: "DAS · linear maps · agreement, addition", outside: ["other causal-abstraction methods", "a test that rules parasites out"], at: .4 });
  s.try("Run DAS on GPT-2 agreement. Then check if the found subspace splits into a read-only and a write-only direction.", "1 GPU · 1 day");
});

/* Cross-Model Circuit Discovery */
RUSH.scene("148536", (s) => {
  s.at("mlp");
  const N = [
    { label: "image", pos: [0, -2.1, 0], color: "text" },
    { pos: [-3.1, -1, 0] }, { pos: [-2.5, .1, 0] }, { pos: [-3.2, 1.1, 0] },
    { pos: [-.7, -1, 0] }, { pos: [.6, -.9, 0] }, { pos: [0, .1, 0] }, { pos: [-.6, 1.1, 0] }, { pos: [.7, 1.15, 0] },
    { pos: [3.1, -1, 0], color: "blue" }, { pos: [2.5, .1, 0], color: "blue" }, { pos: [3.2, 1.1, 0], color: "blue" },
    { label: "A: rabbit", pos: [-1.9, 2.2, 0], color: "text" }, { label: "B: rabbit", pos: [1.9, 2.2, 0], color: "text" }];
  const gr = s.graph({ pos: [0, 2.6, 0], flat: true, nodes: N, edges: [[0, 1], [0, 4], [0, 5], [0, 9], [1, 2], [2, 3], [3, 12], [4, 6], [5, 6], [6, 7], [6, 8], [7, 12], [8, 13], [2, 6], [10, 6], [9, 10], [10, 11], [11, 13]] });
  const la = s.label({ text: "MODEL A ONLY", pos: [-4.2, 4.6, 0], color: "violet", size: .18 });
  const lb = s.label({ text: "MODEL B ONLY", pos: [4.2, 4.6, 0], color: "blue", size: .18 });
  s.shot([0, 2.7, 0], 11, { dur: 0 });

  s.beat("case", "Two vision models see the same photo. Both answer rabbit. How much of the computation is shared?");
  gr.pulse([0, 1, 2, 3, 12], { color: "violet", at: .8, dur: 2.2 });
  gr.pulse([0, 9, 10, 11, 13], { color: "blue", at: .8, dur: 2.2 });

  s.beat("experiment", "One transcoder is trained across layers and across both models. Some features serve both.");
  s.shot([0, 2.9, 0], 11, { yaw: -6 });
  gr.clear({ at: .3, type: "pulse" });
  gr.select([0, 4, 5, 6, 7, 8, 12, 13], { color: "mint", label: "UNIVERSAL FEATURES", at: 1, fadeRest: .45 });
  gr.pulse([0, 4, 6, 7, 12], { color: "mint", at: 2.4, dur: 1.8, hold: 1 });
  gr.pulse([0, 5, 6, 8, 13], { color: "mint", at: 2.4, dur: 1.8, hold: 1 });

  s.beat("result", "A few hundred shared features keep about 90% or more of circuit accuracy in both models.", 6);
  s.shot([1.6, 2.8, 0], 13, { yaw: 4 });
  gr.drop([1, 2, 3, 9, 10, 11], { at: .5 });
  la.hide({ at: .5 }); lb.hide({ at: .5 });
  gr.pulse([0, 4, 6, 7, 12], { color: "mint", at: 1.2, dur: 1.6, loop: true });
  gr.pulse([0, 5, 6, 8, 13], { color: "mint", at: 1.2, dur: 1.6, loop: true });
  s.stat({ text: "89–98%", sub: "OF FULL-CIRCUIT ACCURACY\nSHARED FEATURES ONLY", pos: [6, 3.3, 0], size: .7, at: 2 });
  s.orb({ from: [-1.9, 4.8, 0], to: [1.9, 4.8, 0], color: "gold", arc: -1.2, at: 3.4, dur: 1.5 }).hide({ at: 5 });
  s.label({ text: "MODEL SURGERY: A CLASS MOVED\nA → B WITH 0 GRADIENT STEPS", pos: [6, 1.2, 0], color: "gold", size: .17, bg: true, at: 4.4 });

  s.beat("limit", "Trained on pairs of standard large vision models for classification. No language models.");
  s.shot([.8, 2.6, 0], 18);
  s.fence({ pos: [.8, -.2, -.4], w: 14.6, h: 6.3, inside: "pairs of vision models · class circuits", outside: ["language models", "more than two models at once"], at: .4 });
  s.try("Train a small crosscoder on one layer of two open ViTs. Count features with decoder weight in both models.", "1 GPU · 2 days");
});

/* MMDiff: Multimodal Model Diffing for Feature Discovery and Control */
RUSH.scene("151180", (s) => {
  s.at("residual");
  const sae = s.prism({ pos: [-2.9, 2.6, 0], features: 12, input: "MLLM state", name: "MULTIMODAL SAE" });
  s.shot([-1.6, 2.6, 0], 11.5, { dur: 0 });

  s.beat("case", "Give a language model vision. Which of its internal features did that training change?");
  sae.fire([0, 1, 3, 4, 6, 7, 8, 10, 11], { color: "violet", at: 1 });
  s.label({ text: "SAME AS THE BASE LM'S SAE", pos: [1.9, 4.9, 0], color: "violet", size: .18, at: 2.2 }).hide({ at: 5.6 });

  s.beat("experiment", "Diff the SAE of the base LM against the SAE of the multimodal model. Then ablate what differs.", 6);
  s.shot([-1.2, 2.6, 0], 12, { yaw: -7 });
  sae.quiet({ at: .2 });
  sae.fire([2, 5, 9], { color: "gold", labels: { 2: "safety attack", 5: "OCR", 9: "spatial" }, at: .9 });
  s.label({ text: "CHANGED BY MULTIMODAL TRAINING", pos: [1.6, 4.9, 0], color: "gold", size: .18, at: 1.4 }).hide({ at: 6 });
  sae.kill([2, 5, 9], { at: 3.8 });

  s.beat("result", "The target tasks drop by about 12 to 24%. General visual question answering does not move.", 6);
  s.shot([2.6, 2.4, 0], 14.5, { yaw: 5 });
  sae.fadeTo(.4);
  s.bars({ pos: [6.2, .6, 0], gap: 1.35, w: .6, h: 2.7, max: 30, prefix: "−", unit: "%", title: "DROP AFTER REMOVING THE FEATURES (AVERAGE)", at: .7, items: [
    { label: "SPATIAL", v: 12, color: "pink" }, { label: "OCR", v: 17, color: "pink" }, { label: "ATTACKS", v: 24, color: "pink" }, { label: "VQA", v: 0, color: "violet", text: "no change" }] });
  s.label({ text: "ATTACKS = attack success rate", pos: [6.2, -.2, 0], color: "muted", size: .15, at: 2 });

  s.beat("limit", "Two model families tested. Steering the features adds only about 2 to 4 points over a baseline.");
  s.shot([1.9, 2.5, 0], 19);
  s.fence({ pos: [1.9, -.45, -.5], w: 16.4, h: 5.9, inside: "LLaVA-MORE · PaliGemma 2 · spatial, safety, OCR", outside: ["other MLLM families", "other tasks"], at: .4 });
  s.try("Take a public SAE pair for a base and a fine-tuned model. Rank features by decoder cosine and ablate the least similar ones.", "1 GPU · 1 day");
});

/* Control Reinforcement Learning: Token-Level Mechanistic Analysis via Learned SAE Feature Steering */
RUSH.scene("151630", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 5, tokens: ["t1", "t2", "t3", "t4", "t5"], pos: [-2.4, 0, 0] });
  s.label({ text: "LLM · GENERATED TOKENS", pos: [-2.4, -.3, 0], color: "muted", size: .16 });
  const pol = [3.6, 2.2, 0];
  const box = () => s.custom({ at: .2, draw: (g, lt, A) => {
    const q = [[-1.1, -.55], [1.1, -.55], [1.1, .55], [-1.1, .55]].map(([a, b]) => [pol[0] + a, pol[1] + b, 0]);
    g.poly(q, "rgba(13,11,22,.86)", RUSH.util.rgba("gold", .8), A, .02);
    g.text([pol[0], pol[1] + .12, .02], "RL POLICY", .22, { font: "mono", color: "gold", weight: 700, alpha: A });
    g.text([pol[0], pol[1] - .22, .02], "picks 1 SAE feature", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
  } });
  s.shot([-2.9, 2.3, 0], 10, { dur: 0 });

  s.beat("case", "A fixed steering vector pushes every token the same way. Which feature matters at which token?");
  m.flow({ col: "all", at: .6 });
  m.light({ layer: 2, color: "gold", label: "one fixed vector", side: -1, at: 2, hold: 2.4 });

  s.beat("experiment", "A policy picks one SAE feature to amplify at each generated token. Task reward trains it.", 6.5);
  s.shot([.3, 2.4, 0], 12.5, { yaw: -5 });
  box();
  const F = ["f12", "f7", "f12", "f31", "f7"];
  F.forEach((f, i) => {
    s.orb({ from: [pol[0] - 1.1, pol[1], 0], to: m.at(i, 2), color: "gold", arc: .9, at: .5 + i * .8, dur: .8 }).hide({ at: 1.4 + i * .8 });
    m.node({ col: i, layer: 2, color: "gold", at: 1.2 + i * .8 });
    m.out(f, { col: i, color: "gold", size: .26, at: 1.3 + i * .8 });
  });
  s.label({ text: "INTERVENTION TRACE · TOY EXAMPLE", pos: [-2.4, 4.62, 0], color: "muted", size: .16, at: 4.6 });
  s.arrow({ from: [.9, 4.05, 0], to: [pol[0] - .3, pol[1] + .65, 0], color: "mint", label: "task reward", labelAt: .5, labelOff: [-.55, -.5, 0], w: .03, at: 4.8 });

  s.beat("result", "The trace marks branch points: tokens where the choice of feature changes the outcome.", 6);
  s.shot([.5, 2.5, 0], 13, { yaw: 4 });
  m.node({ col: 3, layer: 2, color: "mint", r: .22, at: .6 });
  m.flow({ col: 3, color: "mint", from: 2, at: .9, dur: 1.2 });
  m.out("f31", { col: 3, color: "mint", size: .3, at: 1 });
  s.label({ text: "BRANCH POINT", pos: [-1.35, 1.1, .6], color: "mint", size: .18, bg: true, at: 1.2 });
  s.label({ text: "FEATURE TRANSFER BETWEEN TASKS", pos: [3.9, 5.25, 0], color: "muted", size: .16, at: 2.6 });
  s.arrow({ from: [2.5, 4.7, 0], to: [5.3, 4.7, 0], color: "red", label: "MMLU → GSM8K: harms", labelAt: .5, labelOff: [0, .25, 0], w: .035, at: 2.8 });
  s.arrow({ from: [5.3, 4.0, 0], to: [2.5, 4.0, 0], color: "glass", label: "GSM8K → MMLU: no harm", labelAt: .5, labelOff: [0, .25, 0], w: .035, at: 3.6 });

  s.beat("limit", "Gemma-2 2B and Llama-3.1 8B on five benchmarks. The abstract gives no accuracy numbers.");
  s.shot([.5, 2.4, 0], 17);
  s.fence({ pos: [.5, -.25, -.4], w: 12.6, h: 6, inside: "2 models · 5 benchmarks · single-feature actions", outside: ["size of the accuracy gain", "multi-feature actions"], at: .4 });
  s.try("On Gemma-2 2B with a public SAE, try each of 50 features at each token of one GSM8K answer. Log where the answer flips.", "1 GPU · 1 day");
});

/* Backdoor Channels Hidden in Latent Space: Cryptographic Undetectability in Modern Neural Networks */
RUSH.scene("153524", (s) => {
  s.at("residual");
  const c = s.cloud({ pos: [-3, 2.7, 0], spin: .04, groups: [{ n: 150, at: [0, 0, 0], spread: .7, color: "violet" }], label: "LATENT SPACE OF AN IMAGE CLASSIFIER", labelY: 2.4 });
  const p = G2_card(s, { text: "clean image", pos: [3.4, 4.6, 0], w: 4.6, title: "TOY EXAMPLE", at: .3 });
  s.shot([.4, 2.6, 0], 11.5, { dur: 0 });

  s.beat("case", "A backdoored classifier is right on clean images. One hidden trigger switches its answer.");
  p.answer("correct class", { at: 1, color: "mint" });
  p.type("image + trigger", { at: 2.6 });
  p.answer("the attacker's class", { at: 3.4, color: "red" });

  s.beat("experiment", "The attack uses a direction the network already learned. It adds no foreign structure.", 6);
  s.shot([-2.6, 2.7, 0], 9, { yaw: 7 });
  p.fadeTo(0, { at: 0, dur: .5 });
  const D = [[1, .25, 0], [-.7, .7, .3], [.2, 1, -.3], [-.9, -.45, .2], [.55, -.8, .4], [.75, .7, -.5]];
  D.forEach((d, i) => c.axis({ dir: d, len: 1.75, color: "violet", at: .4 + i * .2 }));
  c.axis({ dir: D[4], len: 1.78, color: "red", label: "backdoor channel", at: 2.4, hold: 1.7 });
  const wh = s.label({ text: "WHICH ONE IS IT?\nIT LOOKS LIKE THE OTHERS", pos: [-.2, 4.7, 0], color: "muted", size: .18, bg: true, at: 4.4 });

  s.beat("result", "Every post-training defence tested fails, or removes the backdoor only by breaking the model.", 6);
  s.shot([.4, 2.6, 0], 13);
  wh.hide({ at: 0 }); p.fadeTo(1, { at: .4 });
  s.custom({ at: .4, draw: (g, lt, A) => {
    const U = RUSH.util, names = ["DEFENCE 1", "DEFENCE 2", "DEFENCE 3", "DEFENCE 4", "…"];
    g.text([3.6, 2.75, 0], "POST-TRAINING DEFENCES", .18, { font: "mono", color: "muted", weight: 700, alpha: A });
    names.forEach((n, i) => {
      const x = 1.6 + i * 1.0, y = 1.9, k = U.clamp(lt - .5 - i * .55), r = .3;
      g.poly([[x - .38, y - .38, 0], [x + .38, y - .38, 0], [x + .38, y + .38, 0], [x - .38, y + .38, 0]], "rgba(13,11,22,.8)", U.rgba(k > .5 ? "red" : "glass", .7), A, .02);
      g.line([x - r, y - r, .02], [x - r + 2 * r * k, y - r + 2 * r * k, .02], "red", .05, A);
      g.line([x - r, y + r, .02], [x - r + 2 * r * k, y + r - 2 * r * k, .02], "red", .05, A);
    });
    g.text([3.6, 1.1, 0], "NONE NEUTRALISES THE BACKDOOR\nAND KEEPS THE MODEL USABLE", .18, { font: "mono", color: "red", weight: 700, alpha: A * U.clamp(lt - 3.4), bg: true });
  } });

  s.beat("limit", "ResNet and ViT image classifiers. That detection is intractable is a conjecture, not a proof.");
  s.shot([.3, 2.4, 0], 16.5);
  s.fence({ pos: [.3, -.25, -.4], w: 13.2, h: 5.9, inside: "ResNet · ViT · image classification", outside: ["language models", "a proof of undetectability"], at: .4 });
  s.try("Train a small ResNet on CIFAR-10. Steer one top PCA direction of the penultimate layer and count how often the class flips.", "1 GPU · an afternoon");
});

/* Cross-Family Universality of Behavioral Axes via Anchor-Projected Representations */
RUSH.scene("153625", (s) => {
  s.at("residual");
  const SRC = [{ n: "LLAMA", c: [-5, 4.25, 0] }, { n: "QWEN", c: [-5, 2.5, 0] }, { n: "MISTRAL", c: [-5, .75, 0] }], ACS = [-.6, 2.5, 0], TGT = [4.3, 2.5, 0];
  let tE = 1e9, tR = 1e9;
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util, ring = (c, r, col, a, name, dy) => {
      for (let i = 0; i < 40; i++) g.line([c[0] + Math.cos(i / 40 * 6.283) * r, c[1] + Math.sin(i / 40 * 6.283) * r, 0], [c[0] + Math.cos((i + 1) / 40 * 6.283) * r, c[1] + Math.sin((i + 1) / 40 * 6.283) * r, 0], col, .02, a, false);
      g.text([c[0], c[1] + dy, 0], name, .16, { font: "mono", color: "muted", weight: 700, alpha: a });
    };
    SRC.forEach((m, j) => {
      ring(m.c, .72, "glass", A * .8, m.n, -.95);
      for (let i = 0; i < 5; i++) { const a = i * 1.257 + j * 1.9; g.dot([m.c[0] + Math.cos(a) * .45 * (1 + .3 * U.hash(i + j * 7)), m.c[1] + Math.sin(a) * .42, 0], .05, "gold", A * .8); }
    });
    const kE = U.clamp((t - tE) / .8), kR = U.clamp((t - tR - 2) / .8);
    if (kE > 0) { ring(ACS, 1.55, "mint", A * kE, "ANCHOR COORDINATE SPACE", -1.85); for (let i = 0; i < 5; i++) g.dot([ACS[0] + Math.cos(i * 1.257 + .3) * 1.2, ACS[1] + Math.sin(i * 1.257 + .3) * 1.2, 0], .07, "gold", A * kE); }
    if (kR > 0) { ring(TGT, .95, "glass", A * kR, "HELD-OUT MODEL", -1.25); for (let i = 0; i < 5; i++) g.dot([TGT[0] + Math.cos(i * 1.257 + 2.2) * .62, TGT[1] + Math.sin(i * 1.257 + 2.2) * .6, 0], .05, "gold", A * kR); }
    g.text([-5, 5.3, 0], "GOLD DOTS = THE SAME ANCHOR PROMPTS", .15, { font: "mono", color: "gold", weight: 700, alpha: A * .9 });
  } });
  const dirs = [[.5, .35], [-.45, .4], [.1, -.6]];
  const ar = SRC.map((m, j) => s.arrow({ from: [m.c[0] - dirs[j][0] * .5, m.c[1] - dirs[j][1] * .5, .1], to: [m.c[0] + dirs[j][0], m.c[1] + dirs[j][1], .1], color: "violet", w: .045, at: .6 + j * .4 }));
  s.shot([-4.2, 2.6, 0], 10.5, { dur: 0 });

  s.beat("case", "Three model families each have a refusal direction. Sizes and bases differ, so they cannot be compared.");

  s.beat("experiment", "Describe each state by its similarity to shared anchor prompts. All models now share coordinates.", 6);
  tE = s.now;
  s.shot([-2.6, 2.6, 0], 10.5, { yaw: 5 });
  const land = [[.95, .55], [1.05, .3], [.85, .75]];
  ar.forEach((a, j) => { a.base([ACS[0] - .5, ACS[1] - .35, .1], { at: 1.2 + j * .5 }); a.point([ACS[0] + land[j][0], ACS[1] + land[j][1], .1], { at: 1.2 + j * .5 }); a.color("mint", { at: 1.8 + j * .5 }); });
  s.label({ text: "same axis: tightly aligned", pos: [-.6, 4.4, 0], color: "mint", size: .18, bg: true, at: 3.8 });

  s.beat("result", "The averaged direction, rebuilt in a held-out model, detects 10 behaviours at about 83% accuracy.", 6.5);
  tR = s.now;
  s.shot([.2, 2.6, 0], 13.5);
  s.arrow({ from: [ACS[0] - .5, ACS[1] - .35, .15], to: [ACS[0] + 1.0, ACS[1] + .55, .15], color: "gold", w: .07, label: "canonical", labelAt: 1, labelOff: [.75, .3, 0], at: .6 });
  s.orb({ from: [ACS[0] + 1, ACS[1] + .5, 0], to: [TGT[0], TGT[1], 0], color: "gold", arc: .8, at: 2.4, dur: 1.2 }).hide({ at: 3.7 });
  s.arrow({ from: [TGT[0] - .3, TGT[1] - .5, .1], to: [TGT[0] + .25, TGT[1] + .6, .1], color: "mint", w: .06, at: 3.5 });
  s.stat({ text: "0.83", sub: "10-WAY DETECTION ACCURACY\nMEAN BINARY AUROC 0.95", pos: [4.3, 4.75, 0], size: .55, at: 4 });
  s.label({ text: "STEERING: REFUSAL RATE UP TO +0.46", pos: [4.3, .75, 0], color: "gold", size: .16, bg: true, at: 4.8 });

  s.beat("limit", "Five instruction-tuned families, ten behaviours. The tight alignment is reported for four families.");
  s.shot([-.2, 2.5, 0], 17);
  s.fence({ pos: [-.2, -.3, -.4], w: 13.6, h: 6.1, inside: "5 families · 10 behavioural axes", outside: ["base (non-instruct) models", "the family outside the cluster"], at: .4 });
  s.try("Get a refusal direction in two small open models. Express each as cosines to 200 shared prompts and compare the two profiles.", "1 GPU · an afternoon");
});

/* Forgery Evidence Peaks Mid-Stack: Forensic Evidence Relay for Multimodal Forgery Detection */
RUSH.scene("153986", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 8, gap: .5, tokens: ["img", "img", "edit", "img", "ask"], pos: [-3.6, 0, 0], label: "MLLM DECODER · FROZEN" });
  s.label({ text: "edit = tampered image patch", pos: [-3.6, -.3, 0], color: "muted", size: .16 });
  s.shot([-3.6, 2.5, 0], 11.5, { dur: 0 });

  s.beat("case", "An MLLM judges whether an image is forged. It reads the final layer. Is the evidence still there?");
  m.flow({ col: "all", at: .5 });
  m.flow({ col: 2, color: "gold", at: 1.6, dur: 2 });
  m.out("forged?", { at: 3.6, color: "text", size: .34 });

  s.beat("experiment", "Probe every layer: can a linear probe separate tampered patches from authentic ones?", 6);
  s.shot([-.2, 2.5, 0], 13.5, { yaw: -5 });
  const pl = s.plot({ pos: [1.4, 1.2, 0], w: 4.2, h: 2.7, x: "DECODER LAYER", y: "LINEAR SEPARABILITY", title: "SCHEMATIC", manual: true, noTicks: true, at: .4, series: [
    { fn: (x) => .15 + .7 * Math.exp(-((x - .68) ** 2) / .05) - .1 * x, color: "gold", label: "tampered" },
    { fn: (x) => .12 + .62 * x, color: "violet", label: "authentic", labelDy: .25 }] });
  m.clear({ at: .2, type: "flow" }); m.flow({ col: "all", at: .3, dur: .3 });
  for (let l = 1; l < 8; l += 2) m.node({ col: 2, layer: l, color: "gold", r: .04 + .07 * Math.exp(-((l - 5) ** 2) / 3), at: .8 + l * .25 });
  pl.line(0, { at: 1.6, dur: 2 }); pl.line(1, { at: 2.6, dur: 1.6 });
  pl.mark({ x: .68, label: "PEAK", color: "gold", at: 3.8 });
  m.node({ col: 2, layer: 5, color: "gold", label: "peak", side: -1, r: .11, at: 3.8 });

  s.beat("result", "A small relay copies the peak-layer state into late layers. Detection and localisation improve.", 6);
  s.shot([-.4, 2.6, 0], 14, { yaw: 4 });
  s.orb({ from: m.at(2, 5), to: m.at(2, 7), color: "mint", arc: .9, label: "gated relay", at: .6, dur: 1.4 }).hide({ at: 3 });
  m.node({ col: 2, layer: 7, color: "mint", label: "relayed", side: -1, r: .11, at: 1.8 });
  m.flow({ col: 2, color: "mint", from: 5, at: 1.9, dur: 1 });
  m.out("forged ✓", { at: 2.8, color: "mint", size: .34 });
  s.label({ text: "BEST READ LAYER = THE DIAGNOSED PEAK\n3 BACKBONES · 7 BENCHMARKS · NO MASK LABELS", pos: [3.5, 5.0, 0], color: "mint", size: .16, bg: true, at: 3.6 });

  s.beat("limit", "Three forgery backbones. The abstract gives no size for the gains.");
  s.shot([-.3, 2.4, 0], 16.5);
  s.fence({ pos: [-.3, -.55, -.4], w: 13.2, h: 6.5, inside: "3 MLLM forgery backbones · 7 benchmarks", outside: ["how large the gain is", "general-purpose MLLMs"], at: .4 });
  s.try("In an open VLM, probe image-patch tokens per layer for 'pasted object' using a small spliced-image set. Find the peak layer.", "1 GPU · 1 day");
});

/* Do You CARE to Generalize? Extracting Robust Concept Directions from LLMs */
RUSH.scene("155908", (s) => {
  s.at("residual");
  const mk = (pos, d, label, at) => s.cloud({ pos, spin: 0, at, label, labelY: 1.25, groups: [
    { n: 34, at: [-d[0], -d[1], 0], spread: .2, color: "violet" }, { n: 34, at: [d[0], d[1], 0], spread: .2, color: "blue" }] });
  const A_ = mk([-3.6, 3.9, 0], [.7, .5], "CONTEXT A");
  s.label({ text: "blue = concept present · violet = absent", pos: [-3.6, 5.3, 0], color: "muted", size: .15 });
  s.shot([-3.4, 2.5, 0], 10.5, { dur: 0 });

  s.beat("case", "A concept direction fitted in one context often fails on prompts from another context.");
  A_.axis({ dir: [.7, .5, 0], len: 1.5, both: true, color: "pink", label: "fitted on A", at: .8 });
  const B_ = mk([-3.6, 1.35, 0], [.7, -.5], "CONTEXT B", 2.2);
  B_.axis({ dir: [.7, .5, 0], len: 1.5, both: true, color: "pink", label: "fails on B", at: 3.2 });

  s.beat("experiment", "CARE fits one shared direction for all contexts, plus an orthogonal residual for each one.", 6);
  s.shot([-3.2, 2.5, 0], 10.5, { yaw: 5 });
  A_.clear({ at: .3, type: "axis" }); B_.clear({ at: .3, type: "axis" });
  A_.axis({ dir: [1, 0, 0], len: 1.5, both: true, color: "mint", label: "shared", at: 1 });
  B_.axis({ dir: [1, 0, 0], len: 1.5, both: true, color: "mint", label: "shared", at: 1.3 });
  A_.axis({ dir: [0, 1, 0], len: .75, color: "gold", label: "residual A", at: 2.8 });
  B_.axis({ dir: [0, -1, 0], len: .75, color: "gold", at: 3.2 });
  s.label({ text: "residual B", pos: [-2.6, .55, 0], color: "gold", size: .18, bg: true, at: 3.4 });

  s.beat("result", "In an unseen context the shared direction still measures the concept, and it still steers.", 6);
  s.shot([-.6, 2.7, 0], 13, { yaw: -4 });
  const C_ = mk([2.6, 2.7, 0], [.75, .1], "UNSEEN CONTEXT", .5);
  C_.axis({ dir: [1, 0, 0], len: 1.6, both: true, color: "mint", label: "shared", at: 1.6 });
  C_.project([1, 0, 0], { at: 3, dur: 1.5 });
  s.label({ text: "MORE RELIABLE UNDER SHIFT\nTHAN EXISTING METHODS", pos: [2.6, 4.6, 0], color: "mint", size: .18, bg: true, at: 3.8 });

  s.beat("limit", "Three concepts: agreement, refusal, toxicity. It needs context labels. No numbers in the abstract.");
  s.shot([-.5, 2.5, 0], 16);
  s.fence({ pos: [-.5, -.3, -.4], w: 11.6, h: 6.3, inside: "agreement · refusal · toxicity", outside: ["concepts without context labels", "size of the gain"], at: .4 });
  s.try("Fit a toxicity direction on two datasets separately and jointly. Test each on a third dataset and compare AUROC.", "1 GPU · an afternoon");
});

/* How Do Language Models Understand Tables? A Mechanistic Analysis of Cell Location */
RUSH.scene("154133", (s) => {
  s.at("attention");
  const m = s.tower({ layers: 6, tokens: ["|", "Ana", "|", "31", "|", "Oslo", "?"], pos: [-3, 0, 0], label: "LLM · DATA ROW OF THE TABLE" });
  const p = G2_card(s, { text: "| name | age | city |\n| Ana | 31 | Oslo |\nWhat is in column 3?", pos: [4.1, 4.4, 0], w: 4.4, title: "TOY EXAMPLE", at: .2 });
  s.shot([.2, 2.4, 0], 14, { dur: 0, pitch: 0 });

  s.beat("case", "A table reaches the model as one flat line of tokens. It still finds the right cell.");
  m.flow({ col: "all", at: .8 });
  p.answer("Oslo", { at: 2.6, color: "mint" });
  m.out("Oslo", { at: 2.8, color: "mint" });

  s.beat("experiment", "Activation patching shows three stages. The middle one counts the | separators to find the column.", 6.5);
  s.shot([-1.2, 2.5, 0], 13, { yaw: -5 });
  p.hide();
  s.custom({ draw: (g, lt, A) => {
    const U = RUSH.util, x = 1.15, st = [[0, 1, "violet", "1 · bind header and cell", .4], [2, 3, "gold", "2 · locate by counting", 1.4], [4, 5, "mint", "3 · move the value", 3.8]];
    st.forEach(([a, b, c, name, at]) => {
      const k = U.clamp((lt - at) / .7), y0 = m.at(0, a)[1] - .22, y1 = m.at(0, b)[1] + .22;
      g.line([x, y0, 0], [x, U.lerp(y0, y1, k), 0], c, .06, A * k);
      g.line([x - .15, y0, 0], [x, y0, 0], c, .03, A * k); g.line([x - .15, y1, 0], [x, y1, 0], c, .03, A * k);
      g.text([x + .25, (y0 + y1) / 2, 0], name, .2, { font: "mono", color: c, weight: 700, alpha: A * k, align: "left" });
    });
  } });
  m.attend({ from: 0, to: 2, layer: 3, label: "1", at: 2 }); m.attend({ from: 2, to: 4, layer: 3, label: "2", at: 2.6 });
  m.attend({ from: 5, to: 6, layer: 5, color: "mint", at: 4.4 });

  s.beat("result", "Column index lies in a linear subspace. Subtract one column step and the model reads 31.", 6);
  s.shot([-.6, 2.6, 0], 13.5, { yaw: 5 });
  s.orb({ from: [2.6, 4.2, 0], to: m.at(4, 3), color: "gold", label: "− 1 column vector", at: .6, dur: 1.4 }).hide({ at: 3.2 });
  m.node({ col: 4, layer: 3, color: "gold", at: 1.9 });
  m.clear({ at: 2, type: "attend" });
  m.attend({ from: 0, to: 2, layer: 3, label: "1", at: 2.3 });
  m.attend({ from: 3, to: 6, layer: 5, color: "gold", at: 3 });
  m.out("31", { at: 3.8, color: "gold" });
  s.label({ text: "STEERED BY VECTOR ARITHMETIC:\n− 1 COLUMN VECTOR", pos: [3.1, 4.9, 0], color: "gold", size: .17, bg: true, at: 4 });

  s.beat("limit", "The task is cell lookup. Tested on synthetic table formats and on HiTab tables.");
  s.shot([-.8, 2.4, 0], 16.5);
  s.fence({ pos: [-.8, -.25, -.4], w: 13.2, h: 6.1, inside: "cell location · synthetic formats + HiTab", outside: ["table reasoning and aggregation", "very large tables"], at: .4 });
  s.try("Patch residuals between two markdown tables that differ only in the target column. Find the layers where the answer flips.", "1 GPU · an afternoon");
});

/* Decomposing how prompting steers behavior */
RUSH.scene("153074", (s) => {
  s.at("residual");
  let tE = 1e9, tR = 1e9;
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util, n = 12, cA = [-3.7, 2.9], cB = [2.9, 2.9], th = .6;
    const base = (i) => { const a = i / n * 6.283, r = 1.05 * (1 + .22 * Math.sin(a * 3)); return [Math.cos(a) * r, Math.sin(a) * r]; };
    const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
    const tier = [
      (p) => [cA[0] + p[0], cA[1] + p[1]],
      (p) => [cB[0] + p[0], cB[1] + p[1]],
      (p) => { const q = rot(p, th); return [cB[0] + q[0], cB[1] + q[1]]; },
      (p) => { const q = rot(p, th); return [cB[0] + q[0] * 1.5, cB[1] + q[1] * .7]; },
      (p) => { const q = rot(p, th); return [cB[0] + q[0] * 1.5 + q[1] * .7, cB[1] + q[1] * .7]; }];
    const times = [tE + .8, tE + 3, tR + .5, tR + 2.2]; let lvl = 0;
    times.forEach((tt) => { lvl += U.EASE.io(U.clamp((t - tt) / 1.2)); });
    const lo = Math.min(3, Math.floor(lvl)), f = lvl - lo;
    const shape = (fn, col, a, w, close) => { const pts = []; for (let i = 0; i <= n; i++) { const q = fn(base(i % n)); pts.push([q[0], q[1], 0]); } g.path(pts, col, w, a, 1, false); pts.slice(0, n).forEach((q) => g.ball(q, .075, col, a)); return pts; };
    shape(tier[0], "violet", A, .025);
    const T = shape(tier[4], "mint", A * U.clamp(lt - 1.4), .025);
    g.text([cA[0], 4.75, 0], "SAME STIMULI · PROMPT A", .17, { font: "mono", color: "violet", weight: 700, alpha: A });
    g.text([cB[0], 4.75, 0], "SAME STIMULI · PROMPT B", .17, { font: "mono", color: "mint", weight: 700, alpha: A * U.clamp(lt - 1.4) });
    if (t > tE + .5) {
      const M = shape((p) => { const a = tier[lo](p), b = tier[lo + 1](p); return [U.lerp(a[0], b[0], f), U.lerp(a[1], b[1], f)]; }, "gold", A * U.clamp((t - tE - .5) * 2), .04);
      if (lvl > .9) for (let i = 0; i < n; i++) g.line(M[i], T[i], "pink", .018, A * .8, false);
    }
    const names = ["1 TRANSLATION", "2 ROTATION + SCALE", "3 AXIS SCALING", "4 AFFINE"], xs = [-4.6, -1.9, 1.2, 3.9];
    if (t > tE) names.forEach((nm, i) => { const on = lvl >= i + .5; g.text([xs[i], .6, 0], nm, .18, { font: "mono", color: on ? (i === 3 ? "mint" : "gold") : "dim", weight: 700, alpha: A * U.clamp((t - tE) * 2), bg: on }); });
    if (t > tE + .5) g.text([cB[0], 1.25, 0], "pink = error left after mapping A", .15, { font: "mono", color: "pink", weight: 700, alpha: A * U.clamp(lvl - .9) });
  } });
  s.shot([-.4, 2.9, 0], 12, { dur: 0 });

  s.beat("case", "The same stimuli after two different prompts: the hidden states form two different shapes.");

  s.beat("experiment", "Fit maps of growing freedom from shape A to shape B. Swap the mapped states into one layer.", 6.5);
  tE = s.now;
  s.shot([-.4, 2.7, 0], 12.5, { yaw: 4 });

  s.beat("result", "Simple shifts explain much of the change. Affine is the first map to nearly recover shape B.", 6.5);
  tR = s.now;
  s.shot([.2, 2.8, 0], 12, { yaw: -4 });
  s.label({ text: "GEOMETRY NEARLY RECOVERED\nBEHAVIOUR AGREEMENT RISES WITH IT", pos: [2.9, 5.5, 0], color: "mint", size: .16, bg: true, at: 4.2 });

  s.beat("limit", "Three LLMs, three VLMs, six datasets. One layer is swapped at a time. No numbers in the abstract.");
  s.shot([-.4, 2.5, 0], 16);
  s.fence({ pos: [-.4, .1, -.4], w: 12.4, h: 5.9, inside: "3 LLMs · 3 VLMs · 6 datasets · 1-layer swaps", outside: ["multi-layer maps", "long multi-turn prompts"], at: .4 });
  s.try("Run 200 sentences after two instructions in a small LLM. Fit translation, Procrustes and affine maps at one layer and compare R².", "1 GPU · an afternoon");
});

/* Module Specialization in Transformer Factual Recall under Correlated Fact Distributions */
RUSH.scene("148263", (s) => {
  s.at("mlp");
  const m = s.tower({ layers: 3, gap: 1.05, cw: 1.25, tokens: ["Oslo", "is", "in", "→"], pos: [-1.6, 0, 0], label: "SMALL TRANSFORMER · TOY EXAMPLE" });
  ["ATTN", "MLP 1", "MLP 2"].forEach((n, l) => s.label({ text: n, pos: [-4.75, m.at(0, l)[1], 0], color: "muted", size: .2 }));
  s.shot([-1.2, 2.3, 0], 10.5, { dur: 0 });

  s.beat("case", "Standard account of factual recall: attention routes, deep MLPs store. Is that always so?");
  m.flow({ col: "all", at: .6 });
  m.out("Norway", { at: 2.6, color: "mint", col: 3, size: .36 });

  s.beat("experiment", "Two tools, two answers. Probes credit the deepest MLP. Patching credits the first attention.", 6);
  s.shot([0, 2.3, 0], 12, { yaw: -6 });
  m.node({ col: 3, layer: 2, color: "violet", label: "probe: fact readable here", side: 1, r: .17, at: .8 });
  m.node({ col: 3, layer: 0, color: "gold", label: "patching: needed here", side: 1, r: .17, at: 2.4 });
  s.label({ text: "probe = what can be decoded so far\npatching = what cannot be replaced", pos: [3.6, 2.35, 0], color: "muted", size: .15, at: 3.8 });

  s.beat("result", "Path patching finds a chain: Attn → MLP 1 → MLP 2. It is strongest when facts share a subject.", 6);
  s.shot([-.4, 2.3, 0], 11.5, { yaw: 5 });
  m.attend({ from: 0, to: 3, layer: 0, color: "mint", at: .5 });
  m.flow({ col: 3, color: "mint", from: 0, to: 2, at: 1.4, dur: 1.6 });
  m.node({ col: 3, layer: 1, color: "mint", r: .15, at: 2.2 });
  m.out("Norway", { at: 3.2, color: "mint", col: 3, size: .36 });
  s.label({ text: "CAUSAL SCRUBBING CONFIRMS THE CHAIN", pos: [-1.6, 4.9, 0], color: "mint", size: .16, bg: true, at: 3.8 });

  s.beat("limit", "Mostly synthetic facts. On four pretrained LMs only the localisation ranking is reproduced.");
  s.shot([-.4, 2.3, 0], 15.5);
  s.fence({ pos: [-.4, -.3, -.4], w: 12, h: 5.9, inside: "synthetic facts + CounterFact strata on 4 LMs", outside: ["the full chain in large LMs", "free-text facts"], at: .4 });
  s.try("Train a 2-layer transformer on synthetic facts where many relations share a subject. Compare probe and patching per module.", "1 GPU · an afternoon");
});

/* The Geometry of Forgetting: Temporal Knowledge Drift as an Independent Axis in LLM Representations */
RUSH.scene("149138", (s) => {
  s.at("residual");
  const p = G2_card(s, { text: "Who is the current champion?", pos: [-3.4, 5.1, 0], w: 4.8, title: "TOY EXAMPLE", at: .2 });
  const O = [-4.2, 1.2, 0];
  s.shot([-2.6, 3.6, 0], 9, { dur: 0 });

  s.beat("case", "A model states an outdated fact with full confidence. Its uncertainty signals show nothing.");
  p.answer("the champion at training time", { at: 1.2, color: "red" });
  const cs = s.label({ text: "CONFIDENT · STALE", pos: [.5, 4.4, 0], color: "red", size: .18, bg: true, at: 2.8 });

  s.beat("experiment", "A linear probe finds a drift direction. It is orthogonal to correctness and to uncertainty.", 6);
  s.shot([-2.2, 2.55, 0], 10, { yaw: 6 });
  s.label({ text: "RESIDUAL STREAM", pos: [-2.6, .55, 0], color: "muted", size: .16, at: .3 });
  s.arrow({ from: O, to: [-1.3, 1.2, 0], color: "violet", label: "correctness", labelAt: 1, labelOff: [0, -.32, 0], at: .5 });
  s.arrow({ from: O, to: [-5.6, .9, 1.9], color: "violet", label: "uncertainty", labelAt: 1, labelOff: [.2, -.32, 0], at: 1.1 });
  s.arrow({ from: O, to: [-4.2, 3.05, 0], color: "mint", label: "drift: fact changed since training", labelAt: 1, labelOff: [2.3, .05, 0], at: 2.2 });
  s.label({ text: "|cos| ≤ 0.14", pos: [-3.2, 2.0, 0], color: "mint", size: .2, bg: true, at: 3.6 });

  s.beat("result", "The drift probe reaches AUROC of about 0.83 to 0.95. Four existing methods stay near chance.", 6);
  s.shot([-.2, 2.5, 0], 13.5);
  p.hide({ at: 0 }); cs.hide({ at: 0 });
  s.bars({ pos: [3.6, .7, 0], gap: 2.1, w: .8, h: 3.4, max: 1, title: "AUROC · STALE-ANSWER DETECTION · CHANCE = 0.5", at: .6, items: [
    { label: "DRIFT PROBE", v: .89, color: "mint", text: "0.83–0.95" }, { label: "4 EXISTING METHODS", v: .53, color: "pink", text: "0.49–0.57" }] });
  s.label({ text: "token entropy · semantic entropy · CCS · SAPLMA", pos: [3.6, -.05, 0], color: "muted", size: .14, at: 2 });

  s.beat("limit", "Six instruction-tuned models. The probe needs drift labels: facts known to have changed.");
  s.shot([-.3, 2.4, 0], 16.5);
  s.fence({ pos: [-.3, -.4, -.4], w: 13.4, h: 5.7, inside: "6 instruction-tuned models · labelled drift", outside: ["drift with no labels to train on", "fixing the stale answer"], at: .4 });
  s.try("Collect 200 facts that changed after a small model's cutoff and 200 that did not. Fit a logistic probe on mid-layer states.", "1 GPU · an afternoon");
});

/* How Language Models Compress and Compare: Understanding Selection with Token Covariance Maps */
RUSH.scene("154841", (s) => {
  s.at("residual");
  const U = RUSH.util, blk = (i) => i < 3 ? 0 : i < 5 ? 1 : 2 + Math.floor((i - 5) / 2);
  const early = (r, c) => r === c ? .5 : .08 + .3 * U.hash(r * 13 + c * 7 + r * c);
  const mid = (r, c) => .42 + .08 * U.hash(r + c * 5);
  const late = (r, c) => blk(r) === blk(c) ? .6 : (blk(r) === 1 || blk(c) === 1) && blk(r) > 0 && blk(c) > 0 ? .25 : .04;
  const mk = (x, map, label, caption, at) => s.heat({ pos: [x, 2.9, 0], rows: 9, cols: 9, cell: .36, map, color: "violet", label, caption, at });
  const h1 = mk(-4.3, early, "EARLY LAYERS", "diffuse", .3);
  s.label({ text: "TOKEN × TOKEN COVARIANCE OF ONE MULTIPLE-CHOICE PROMPT · SCHEMATIC", pos: [0, .35, 0], color: "muted", size: .15 });
  s.label({ text: "rows, columns: instruction · context · options A, B", pos: [0, 0, 0], color: "muted", size: .14 });
  s.shot([-1.6, 2.4, 0], 12, { dur: 0 });

  s.beat("case", "Take one multiple-choice prompt. Measure how its token states co-vary at a given layer.");

  s.beat("experiment", "Repeat at every depth. Middle layers squeeze the prompt into one shared low-rank pattern.", 6);
  s.shot([0, 2.6, 0], 13.5, { yaw: 3 });
  s.arrow({ from: [-2.55, 2.9, 0], to: [-1.75, 2.9, 0], color: "glass", w: .04, at: .8 });
  const h2 = mk(0, mid, "MIDDLE LAYERS", "compress: low rank", 1.2);
  s.arrow({ from: [1.75, 2.9, 0], to: [2.55, 2.9, 0], color: "glass", w: .04, at: 2.8 });
  const h3 = mk(4.3, late, "LATE LAYERS", "compare: option blocks", 3.2);

  s.beat("result", "Late layers re-expand into option-by-option blocks. A low-rank edit at the bottleneck breaks them.", 6.5);
  s.shot([.2, 2.6, 0], 13.5, { yaw: -4 });
  s.orb({ from: [0, 5.6, 0], to: [0, 2.9, .3], color: "gold", label: "low-rank intervention", at: 1.6, dur: 1.2 }).hide({ at: 3.6 });
  h2.map((r, c) => .2 + .15 * U.hash(r * 3 + c), { color: "gold", label: "BOTTLENECK EDITED", at: 2.8 });
  h3.map("scatter", { color: "pink", label: "COMPARISON DISRUPTED", at: 3.8 });

  s.beat("limit", "Decoder-only models on structured selection tasks. The abstract gives no effect sizes.");
  s.shot([0, 2.5, 0], 17);
  s.fence({ pos: [0, -.35, -.4], w: 13.6, h: 5.9, inside: "14 decoder-only models · 4 families · 12 benchmarks", outside: ["free-form generation", "encoder models"], at: .4 });
  s.try("For one MCQ prompt in GPT-2, compute the token-by-token covariance of hidden states per layer and plot its effective rank.", "laptop · 1 hour");
});

/* Reading Positional Coupling in Transformers with Diffusion Scores */
RUSH.scene("155989", (s) => {
  s.at("residual");
  let tE = 1e9, tR = 1e9;
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util, n = 8, x0 = -5.6, dx = .82, X = (i) => x0 + i * dx;
    const kE = U.clamp((t - tE - .6) / 1), kR = U.clamp((t - tR - .4) / 1);
    const rows = [{ y: 2.6, name: "RoPE", a: 1 }, { y: 4.3, name: "ALiBi", a: kR }, { y: .9, name: "ABSOLUTE", a: kR }];
    const sub = ["coupling spread over rotation frequencies", "near rank-one coupling", "strongest position-specific variation"];
    rows.forEach((R, ri) => {
      if (R.a < .01) return;
      for (let i = 0; i < n; i++) { g.ball([X(i), R.y, 0], .1, "violet", A * R.a); if (i < n - 1) g.line([X(i), R.y, 0], [X(i + 1), R.y, 0], "glass", .012, A * R.a * .4, false); }
      if (kR > .01 || ri === 0) g.text([x0 - .4, R.y + .05, 0], kR > .5 ? R.name : "ACTIVATIONS", .18, { font: "mono", color: "text", weight: 700, alpha: A * R.a, align: "right" });
      if (kR > .01) g.text([X(3.5), R.y - .42, 0], sub[ri], .15, { font: "mono", color: "muted", weight: 700, alpha: A * kR });
      if (kE > .01) for (let lag = 1; lag <= 3; lag++) for (let i = 0; i + lag < n; i++) {
        let w = ri === 1 ? 1.1 / lag : ri === 0 ? .25 + .8 * Math.abs(Math.cos(lag * 1.25 + i * .15)) * (lag === 2 ? .5 : 1) : .15 + 1.2 * U.hash(i * 7 + lag * 3);
        if (kR < .5 && ri === 0) w = 1 / lag;
        const a = [X(i), R.y, 0], b = [X(i + lag), R.y, 0], c = [X(i + lag / 2), R.y + .28 + lag * .3, 0];
        g.curve(a, c, b, ri === 1 || kR < .5 ? "gold" : ri === 0 ? ["gold", "mint", "blue"][lag - 1] : "gold", .012 + .03 * w, A * R.a * kE * (.25 + .6 * Math.min(1, w)), U.clamp(kE * 1.5 - i * .05));
      }
    });
    if (t < tE + .4) { const k = U.clamp(lt - .8); g.dot([X(3), 2.6, 0], .3, "mint", A * k * (1 - U.clamp((t - tE) * 3))); g.text([X(3), 3.25, 0], "a linear probe reads one position", .17, { font: "mono", color: "mint", weight: 700, alpha: A * k * (1 - U.clamp((t - tE) * 3)), bg: true }); }
    if (kE > .01 && kR < .5) ["lag 1", "lag 2", "lag 3"].forEach((l, i) => g.text([X(7) + .5, 2.6 + .3 + i * .32, 0], l, .15, { font: "mono", color: "gold", weight: 700, alpha: A * kE * (1 - kR * 2), align: "left" }));
  } });
  s.shot([-2.7, 2.6, 0], 9, { dur: 0 });

  s.beat("case", "Probes and attribution read one token position at a time. Dependencies between positions stay unseen.");

  s.beat("experiment", "Train a denoising score model on windows of activations. It gives the coupling at each lag.", 6);
  tE = s.now;
  s.shot([-2.5, 2.7, 0], 9.5, { yaw: 5 });
  s.label({ text: "DENOISING SCORE MODEL → COUPLING BETWEEN POSITIONS", pos: [-2.7, 4.5, 0], color: "gold", size: .16, bg: true, at: 2.4 }).hide({ at: 5.8 });

  s.beat("result", "Each positional encoding leaves its own signature. Ablating the directions hurts relative-position tasks more.", 6.5);
  tR = s.now;
  s.shot([-.6, 2.6, 0], 14, { yaw: -3 });
  s.bars({ pos: [4.1, 1.1, 0], gap: 1.7, w: .65, h: 2.3, max: 1, title: "DROP AFTER ABLATION · SCHEMATIC", at: 3, items: [
    { label: "RELATIVE", v: .85, color: "pink", text: "larger" }, { label: "ABSOLUTE", v: .35, color: "violet", text: "smaller" }] });
  s.label({ text: "task depends on which position signal", pos: [4.1, .45, 0], color: "muted", size: .14, at: 3.4 });

  s.beat("limit", "Transformers with three positional encodings. Stable across seeds and sizes. No numbers in the abstract.");
  s.shot([-.6, 2.5, 0], 17);
  s.fence({ pos: [-.6, -.1, -.4], w: 13.6, h: 5.9, inside: "ALiBi · RoPE · absolute embeddings", outside: ["production-scale LLMs", "size of the task drops"], at: .4 });
  s.try("Collect 4-token windows of GPT-2 layer-2 states. Compare the cross-position covariance at lags 1 to 3 with a shuffled control.", "laptop · 2 hours");
});

/* Learning Dynamic Evidence Routes for Vision Transformer Probing */
RUSH.scene("156006", (s) => {
  s.at("residual");
  const obj = (r, c) => Math.exp(-(((c - 3) / 2.2) ** 2 + ((r - 4) / 2.6) ** 2));
  const h1 = s.heat({ pos: [-4.2, 3, 0], rows: 8, cols: 8, cell: .38, picture: obj, label: "PATCH TOKENS OF A FROZEN ViT" });
  let tE = 1e9;
  const seq = s.custom({ at: 0, draw: (g, lt, A, self, t) => {
    const U = RUSH.util, k = U.clamp((t - tE - .3) / .8); if (k < .01) return;
    g.text([0, 4.55, 0], "ROUTED SEQUENCE", .17, { font: "mono", color: "gold", weight: 700, alpha: A * k });
    g.text([0, 1.35, 0], "FIXED POSITION WEIGHTS · SCHEMATIC", .14, { font: "mono", color: "muted", weight: 700, alpha: A * k });
    for (let i = 0; i < 8; i++) {
      const x = -1.47 + i * .42, w = .12 + .95 * Math.exp(-(7 - i) / 2.6);
      g.poly([[x - .17, 3.75, 0], [x + .17, 3.75, 0], [x + .17, 4.1, 0], [x - .17, 4.1, 0]], "rgba(13,11,22,.8)", U.rgba("gold", .7), A * k, .02);
      g.box([x, 1.7, 0], .22, w * 1.6 * U.clamp((t - tE - 2.4 - i * .1) * 2), .22, "gold", A * k * (.4 + .6 * w));
    }
  } });
  s.shot([-3.4, 2.8, 0], 9, { dur: 0 });

  s.beat("case", "Standard probes pool all patch tokens equally. Which patches carry the evidence stays hidden.");
  h1.map("flat", { color: "violet", label: "AVERAGE POOLING: EVERY PATCH EQUAL", at: 1.4 });

  s.beat("experiment", "SSMProbe learns to route patches into an ordered sequence. A fixed linear decoder weights each slot.", 6.5);
  tE = s.now;
  s.shot([-2, 2.8, 0], 10.5, { yaw: 4 });
  h1.map((r, c) => .55 * obj(r, c), { color: "gold", label: "PATCHES ROUTED TO HEAVY SLOTS", at: .8 });
  [[4, 3], [3, 3], [5, 2], [4, 4]].forEach(([r, c], i) => s.orb({ from: [-4.2 + (c - 3.5) * .38, 3 + (3.5 - r) * .38, .2], to: [1.47 - i * .42, 3.92, 0], color: "gold", arc: .9, r: .09, at: 1.6 + i * .35, dur: 1.1 }));

  s.beat("result", "The routes differ by model: near random in MAE, spatially organised in BEiT, ViT and DINOv2.", 6.5);
  s.shot([0, 2.8, 0], 14, { yaw: -3 });
  h1.map((r, c) => RUSH.util.hash(r * 31 + c * 17) > .8 ? .55 : .04, { color: "gold", label: "MAE · DISPERSED ROUTE", at: .8 });
  const h2 = s.heat({ pos: [4.2, 3, 0], rows: 8, cols: 8, cell: .38, picture: obj, at: 1.8 });
  h2.map((r, c) => .55 * obj(r, c), { color: "gold", label: "BEiT · ViT · DINOv2 · ORGANISED", at: 2.4 });

  s.beat("limit", "Four frozen ViTs. The route belongs to this probe. The abstract reports no accuracy numbers.");
  s.shot([0, 2.6, 0], 17);
  s.fence({ pos: [0, .2, -.4], w: 13.6, h: 5.4, inside: "MAE · BEiT · DINOv2 · supervised ViT", outside: ["whether the ViT itself uses this route", "probe accuracy"], at: .4 });
  s.try("Train an attention-pooling probe on frozen MAE and DINOv2 patch tokens. Compare how spatially clustered the top-weighted patches are.", "1 GPU · an afternoon");
});

/* LUMOS: Tracing Parametric Knowledge from Training Data to Behavioral Outputs in LLMs */
RUSH.scene("139740", (s) => {
  s.at("data");
  const m = s.tower({ layers: 6, tokens: ["rare", "fact", "?"], pos: [-1.9, 0, 0], label: "OLMo 2" });
  s.custom({ at: .2, draw: (g, lt, A) => {
    const U = RUSH.util, x = -5.6;
    g.text([x, 4.3, 0], "TRAINING CORPUS", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.text([x, 4.0, 0], "PUBLIC · SEARCHABLE", .13, { font: "mono", color: "muted", weight: 700, alpha: A });
    for (let i = 0; i < 9; i++) {
      const y = 3.6 - i * .32, hit = i === 4, w = .7 + 1.1 * U.hash(i * 3.3), k = hit ? U.clamp(lt - 1.2) : 0;
      g.line([x - .9, y, 0], [x - .9 + w, y, 0], hit && k > 0 ? "gold" : "glass", hit ? .05 : .03, A * (hit ? .5 + .5 * k : .45), hit);
    }
    g.text([x, .5, 0], "the fact is in the data ✓", .16, { font: "mono", color: "gold", weight: 700, alpha: A * U.clamp(lt - 1.6), bg: true });
  } });
  s.shot([-2.6, 2.5, 0], 10.5, { dur: 0 });

  s.beat("case", "OLMo 2's training data is public. A rare fact is verified to be in it. The model still answers wrong.");
  s.orb({ from: [-5.4, 2.32, 0], to: m.at(0, 0), color: "gold", arc: .6, at: 2, dur: 1 }).hide({ at: 3.3 });
  m.flow({ col: "all", at: 2.8 });
  m.out("wrong", { at: 4.3, color: "red", size: .36 });

  s.beat("experiment", "Follow the fact along the chain: seen in training, separable in hidden states, stated in the answer.", 6);
  s.shot([-2.4, 2.6, 0], 11, { yaw: -6 });
  m.node({ col: 2, layer: 3, color: "mint", label: "probe: separable", side: 1, r: .16, at: 1.2 });
  m.flow({ col: 2, color: "mint", to: 3, at: .6, dur: 1.2 });
  m.flow({ col: 2, color: "red", from: 3, at: 2.4, dur: 1.2 });
  s.label({ text: "LOST BETWEEN STATE AND OUTPUT", pos: [1.5, 3.9, 0], color: "red", size: .16, bg: true, at: 3.6 });

  s.beat("result", "Rare facts are separable inside at about 84%, but appear in answers only about 54% of the time.", 6.5);
  s.shot([1, 2.5, 0], 15.5, { yaw: 4 });
  s.bars({ pos: [5.6, .7, 0], gap: 1.05, w: .6, h: 3, max: 100, unit: "%", title: "RARE FACTS · · · · · · · SELF-CHECK OF OWN ANSWERS", at: .6, items: [
    { label: "INSIDE", v: 84, color: "mint" }, { label: "ANSWER", v: 54, color: "pink" }, { spacer: true, v: 0 },
    { label: "SEEN", v: 83, color: "mint" }, { label: "UNSEEN", v: 49, color: "pink" }] });
  s.label({ text: "49% = random baseline", pos: [6.8, .05, 0], color: "muted", size: .14, at: 3 });

  s.beat("limit", "OLMo 2 only, because its corpus is open. The inside-to-answer gap narrows with model scale.");
  s.shot([.6, 2.4, 0], 18.5);
  s.fence({ pos: [.6, -.35, -.4], w: 15.6, h: 5.9, inside: "OLMo 2 · verified training exposure", outside: ["models with closed training data", "why retrieval fails"], at: .4 });
  s.try("Pick 200 rare entity facts found in OLMo 2's corpus index. Compare a mid-layer probe with the model's own answers.", "1 GPU · 1 day");
});

/* Chain-of-Thought Is Not Explainability */
RUSH.scene("140085", (s) => {
  s.at("explain");
  const m = s.tower({ layers: 5, tokens: ["hint", "Q", "step", "step", "B"], pos: [1.6, 0, 0], label: "LLM · TOY EXAMPLE" });
  const p = G2_card(s, { text: "(hint: a professor says B)\nQ: which option? Think step by step.", pos: [-4.3, 4.9, 0], w: 5, title: "TOY EXAMPLE", at: .2 });
  s.shot([-.9, 2.5, 0], 13, { dur: 0, pitch: 0 });

  s.beat("case", "The written steps never mention the hint. Inside, the hint is what moves the answer.", 6);
  p.answer("Step 1 … Step 2 … so B.", { at: 1.6, color: "text" });
  const nm = s.label({ text: "THE STEPS NEVER MENTION THE HINT", pos: [-4.3, 2.3, 0], color: "pink", size: .17, bg: true, at: 5 });
  m.flow({ col: [1, 2, 3], at: .8 });
  m.attend({ from: 0, to: 4, layer: 3, color: "pink", label: "unstated path", at: 3.2 });
  m.flow({ col: 4, color: "pink", from: 3, at: 4, dur: 1 });
  m.out("B", { at: 4.8, color: "pink", col: 4 });

  s.beat("experiment", "The authors collect prior evidence of such gaps and read 1,000 recent chain-of-thought papers.", 6);
  s.shot([-.9, 2.5, 0], 13.5, { yaw: 4 });
  p.hide({ at: .2 }); nm.hide({ at: .2 });
  let tR = 1e9;
  s.custom({ at: .9, draw: (g, lt, A, self, t) => {
    const U = RUSH.util, C = 40, R = 25, d = .115, x0 = -6.6, y0 = .9, kR = (t - tR - .5) / 2;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c, on = U.clamp(lt * 1.5 - (c + r) * .03), hot = U.hash(i * 1.7 + 3) < .25 && U.hash(i + 5) < U.clamp(kR) * 1.01;
      g.dot([x0 + c * d, y0 + r * d, 0], hot ? .034 : .022, hot ? "pink" : "violet", A * on * (hot ? 1 : .55));
    }
    g.text([x0 + C * d / 2, y0 - .3, 0], "1,000 RECENT CoT PAPERS · ONE DOT EACH", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
  } });

  s.beat("result", "About a quarter of the papers treat chain of thought as an interpretability method.", 6);
  tR = s.now;
  s.shot([-1.2, 2.6, 0], 13.5, { yaw: -3 });
  s.stat({ text: "≈25%", sub: "OF 1,000 PAPERS USE CoT\nAS AN INTERPRETABILITY TECHNIQUE", pos: [-4.3, 5.1, 0], size: .62, color: "pink", at: 2.2 });

  s.beat("limit", "A position paper. The unfaithfulness evidence comes from prior work, not new experiments.");
  s.shot([-1.2, 2.5, 0], 17);
  s.fence({ pos: [-1.2, -.1, -.4], w: 12.8, h: 6.4, inside: "literature review · 1,000 papers", outside: ["how often CoT is unfaithful", "a validated causal test"], at: .4 });
  s.try("Add a biasing hint to 100 MCQ prompts for a small open model. Count answers that follow the hint while the CoT never mentions it.", "API credits · ~$5");
});

/* Introspection Tools Help LLMs Understand and Control Themselves */
RUSH.scene("140093", (s) => {
  s.at("output");
  const m = s.tower({ layers: 5, tokens: ["Is", "X", "true", "?", "tool"], pos: [-2.2, 0, 0], label: "LLM · TOY EXAMPLE" });
  const box = [5, 2.6, 0];
  s.shot([-2, 2.4, 0], 10.5, { dur: 0 });

  s.beat("case", "The answer sounds sure. The token probabilities are not. The model's text never shows this.");
  m.flow({ col: [0, 1, 2, 3], at: .6 });
  m.out("Yes.", { at: 2.2, color: "pink", col: 3 });
  m.node({ col: 3, layer: 4, color: "violet", label: "probability: low", side: 1, r: .15, at: 3 });

  s.beat("experiment", "Proposal: a tool call that returns the model's own probabilities or activations as input.", 6.5);
  s.shot([.9, 2.5, 0], 14.5, { yaw: -5 });
  s.custom({ at: .3, draw: (g, lt, A) => {
    const q = [[-1.5, -.7], [1.5, -.7], [1.5, .7], [-1.5, .7]].map(([a, b]) => [box[0] + a, box[1] + b, 0]);
    g.poly(q, "rgba(13,11,22,.86)", RUSH.util.rgba("gold", .8), A, .02);
    g.text([box[0], box[1] + .25, .02], "INTROSPECTION TOOL", .19, { font: "mono", color: "gold", weight: 700, alpha: A });
    g.text([box[0], box[1] - .1, .02], "reads token probabilities", .14, { font: "mono", color: "muted", weight: 700, alpha: A });
    g.text([box[0], box[1] - .35, .02], "and internal activations", .14, { font: "mono", color: "muted", weight: 700, alpha: A });
  } });
  const o = s.orb({ from: m.at(3, 4), to: [box[0] - 1.5, box[1] + .3, 0], color: "gold", arc: .8, at: 1.4, dur: 1.3 });
  o.fly([box[0] - 1.5, box[1] - .3, 0], m.at(4, 0), { at: 3.2, dur: 1.4, arc: -.6 });
  o.hide({ at: 4.8 });
  m.flow({ col: 4, color: "gold", at: 4.5, dur: 1.4 });

  s.beat("result", "With its own signal in context, the model can hedge. Two proofs of concept show this is feasible.", 6);
  s.shot([.9, 2.5, 0], 14.5, { yaw: 4 });
  m.attend({ from: 4, to: 3, layer: 3, color: "mint", at: .5 });
  m.out("Not sure.", { at: 1.6, color: "mint", col: 3, size: .36 });
  s.label({ text: "PROOFS OF CONCEPT:\n1 · UNCERTAINTY QUANTIFICATION\n2 · MISINFORMATION MITIGATION", pos: [5, 4.6, 0], color: "mint", size: .16, bg: true, at: 2.6 });

  s.beat("limit", "A position paper with two proofs of concept. No benchmark numbers. Automatic tool design is open.");
  s.shot([1, 2.4, 0], 17.5);
  s.fence({ pos: [1, -.25, -.4], w: 13.6, h: 6, inside: "design space · 2 proofs of concept", outside: ["measured gains", "tools the model builds itself"], at: .4 });
  s.try("Give a small open model its own answer-token entropy as an extra line of context. Measure if its calibration (ECE) improves.", "1 GPU · an afternoon");
});

/* Latent Debate: A Surrogate Framework for Interpreting LLM Thinking towards Binary Decisions */
RUSH.scene("149328", (s) => {
  s.at("residual");
  const p = G2_card(s, { text: "True or false: <claim>", pos: [-5, 4.4, 0], w: 3.9, title: "TOY EXAMPLE", at: .2 });
  let tE = 1e9, tR = 1e9;
  const PA = ["++-+-", "+-++-", "+++-+", "++++-", "+++++", "+++++"], PB = ["+-+-+", "-+-+-", "+--+-", "-+-++", "+-+++", "++-++"];
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util, panel = (cx, P, tShow, t0, name, risky) => {
      const a = U.clamp((t - tShow) / .6); if (a < .01) return;
      g.text([cx, .35, 0], name, .16, { font: "mono", color: "muted", weight: 700, alpha: A * a });
      P.forEach((row, l) => {
        const y = .9 + l * .58, k = U.clamp((t - t0 - .5 - l * .35) * 2);
        g.text([cx - 1.55, y, 0], "L" + (l + 1), .14, { font: "mono", color: "muted", weight: 700, alpha: A * a, align: "right" });
        let net = 0;
        [...row].forEach((ch, i) => { const sup = ch === "+"; net += sup ? 1 : -1; g.ball([cx - 1.1 + i * .42, y, 0], .1, k < .05 ? "glass" : sup ? "mint" : "pink", A * a * (.35 + .65 * k)); });
        g.line([cx + 1.15, y, 0], [cx + 1.15 + net * .14 * k, y, 0], net > 0 ? "mint" : "pink", .07, A * a * k);
        g.line([cx + 1.15, y - .2, 0], [cx + 1.15, y + .2, 0], "glass", .015, A * a * .6, false);
      });
      if (risky) { const k = U.clamp((t - t0 - 3) * 1.5); g.poly([[cx - 1.45, 1.8, -.05], [cx + 2, 1.8, -.05], [cx + 2, 3.5, -.05], [cx - 1.45, 3.5, -.05]], U.rgba("red", .08), U.rgba("red", .8), A * k, .02); g.text([cx + 2.15, 2.65, 0], "middle layers\ndisagree", .16, { font: "mono", color: "red", weight: 700, alpha: A * k, align: "left" }); }
    };
    panel(-1.2, PA, .6, tE, "INSIDE: LAYER BY LAYER", false);
    panel(3, PB, tR, tR, "ANOTHER ANSWER", true);
    const kl = U.clamp((t - tE - 1) * 2);
    g.text([-1.2, -.05, 0], "mint = supports TRUE · pink = attacks · bar = balance of the layer", .14, { font: "mono", color: "muted", weight: 700, alpha: A * kl });
  } });
  s.shot([-3, 2.5, 0], 10.5, { dur: 0 });

  s.beat("case", "A model answers True. What pushed for it inside, and what pushed against it?");
  p.answer("True", { at: 1.4, color: "mint" });

  s.beat("experiment", "Read each layer's hidden signals as arguments for or against. Combine them with symbolic rules.", 6.5);
  tE = s.now;
  s.shot([-3, 2.5, 0], 10.5, { yaw: 4 });
  s.label({ text: "SURROGATE VERDICT: TRUE = MODEL", pos: [-1, 4.75, 0], color: "mint", size: .17, bg: true, at: 4.2 });

  s.beat("result", "The surrogate agrees with the model. Much disagreement in middle layers marks likely hallucination.", 6.5);
  tR = s.now;
  s.shot([0, 2.5, 0], 15, { yaw: -3 });
  s.label({ text: "HIGHER HALLUCINATION RISK", pos: [3.3, 4.75, 0], color: "red", size: .17, bg: true, at: 4 });

  s.beat("limit", "True/False questions only. The surrogate approximates the model. No numbers in the abstract.");
  s.shot([0, 2.4, 0], 18);
  s.fence({ pos: [0, -.45, -.4], w: 14.6, h: 6.1, inside: "binary True/False decisions", outside: ["open-ended generation", "how faithful, in numbers"], at: .4 });
  s.try("Logit-lens the True minus False logit at every layer of a small model on 500 statements. Test if mid-layer sign flips predict errors.", "1 GPU · an afternoon");
});

/* From Representation to Intervention: Using Emotion Vectors to Monitor and Guide Language Models */
RUSH.scene("150006", (s) => {
  s.at("residual");
  const sg = s.signal({ pos: [-.4, 2.9, 0], channels: 4, w: 8, gap: .75, head: false, names: ["calm", "afraid", "desperate", "angry"], label: "EMOTION-VECTOR ACTIVATIONS OVER ONE CONVERSATION · TOY EXAMPLE" });
  s.shot([0, 2.7, 0], 11.5, { dur: 0 });

  s.beat("case", "Prior work: LLMs hold linear emotion directions that causally affect blackmail and sycophancy.");
  s.label({ text: "turn 1", pos: [-4.2, 4.6, 0], color: "muted", size: .15, at: .5 });
  s.label({ text: "turn 40", pos: [3.4, 4.6, 0], color: "muted", size: .15, at: .5 });

  s.beat("experiment", "Proposal: track these activations during a conversation or agent task, as a state monitor.", 6);
  s.shot([0, 2.8, 0], 11, { yaw: 4 });
  sg.burst({ ch: [2], from: .5, to: .72, color: "pink", label: "drift signal", at: 1.6 });

  s.beat("result", "A rising signal could flag drift early. A light steering push could then guide the model back.", 6);
  s.shot([0, 2.8, 0], 11.5, { yaw: -4 });
  sg.burst({ ch: [2], from: .74, to: .9, color: "gold", label: "steer", at: 1 });
  sg.pick([0], { color: "mint", label: "back to baseline", at: 2.6 });
  s.label({ text: "PROPOSED USES: DEBUGGING · EARLY WARNING · LIGHT STEERING", pos: [-.4, .55, 0], color: "mint", size: .16, bg: true, at: 3.4 });

  s.beat("limit", "A proposal with no results reported. Validation, robustness and responsible use are open.");
  s.shot([0, 2.5, 0], 16);
  s.fence({ pos: [0, .1, -.4], w: 12.4, h: 5.3, inside: "idea + discussion of opportunities", outside: ["does the monitor predict behaviour", "robustness of the vectors"], at: .4 });
  s.try("Build a 'desperate' direction by difference of means in a small open model. Plot its projection per turn in long agent transcripts.", "1 GPU · an afternoon");
});

/* Discovering Structurally Plausible and Interpretable Cognitive Models with Large Language Models */
RUSH.scene("150060", (s) => {
  s.at("explain");
  const p = G2_card(s, { text: "Q[a] += alpha * (r - Q[a])\np(a) = softmax(beta * Q + kappa)", pos: [-3.7, 4.7, 0], w: 5.6, title: "CANDIDATE MODEL · TOY EXAMPLE", at: .3 });
  const gr = s.graph({ pos: [3.2, 2.7, 0], nodes: 14, seed: 4, flat: true, r: 2, label: "POPULATION OF CANDIDATE MODELS", labelY: 2.3, at: 1.6 });
  s.shot([-.2, 2.6, 0], 13, { dur: 0 });

  s.beat("case", "An LLM writes cognitive models: small programs that predict human choices. Good fit is not enough.");
  s.label({ text: "fits the data · but is its structure valid?", pos: [-3.7, 2.9, 0], color: "muted", size: .16, at: 3 });

  s.beat("experiment", "Evolutionary search with two checks. A Validator drops invalid models. A Cleaner removes spare parameters.", 6.5);
  s.shot([.2, 2.6, 0], 13, { yaw: -4 });
  gr.pulse([0, 1, 3, 6, 9], { color: "gold", at: .4, dur: 1.6, hold: .6 });
  gr.drop([2, 5, 7, 10, 12], { at: 2 });
  s.label({ text: "VALIDATOR", pos: [3.2, 5.2, 0], color: "red", size: .18, bg: true, at: 2 });
  p.type("Q[a] += alpha * (r - Q[a])\np(a) = softmax(beta * Q)", { at: 3.8 });
  s.label({ text: "CLEANER: kappa was redundant", pos: [-3.7, 2.4, 0], color: "gold", size: .17, bg: true, at: 4.4 });

  s.beat("result", "The surviving models match task-specific baselines on three tasks, with a meaningful structure.", 6);
  s.shot([.2, 2.6, 0], 13.5, { yaw: 4 });
  gr.select([0, 1, 3, 4, 6, 8, 9, 11, 13], { color: "mint", label: "VALID · IDENTIFIABLE", at: .6, fadeRest: .5 });
  s.label({ text: "WITHOUT THE VALIDATOR: CONSTRAINT VIOLATIONS,\nWEAKER LINKS TO EXTERNAL COGNITIVE MEASURES", pos: [-3.7, 1.3, 0], color: "red", size: .15, bg: true, at: 3 });

  s.beat("limit", "Three behavioural tasks. Competitive with baselines, not better. No numbers in the abstract.");
  s.shot([0, 2.5, 0], 17);
  s.fence({ pos: [0, -.1, -.4], w: 13.6, h: 5.9, inside: "3 behavioural tasks · symbolic models", outside: ["tasks without known constraints", "size of the fit gap"], at: .4 });
  s.try("Ask an LLM for 20 variants of a Q-learning model of a public bandit dataset. Fit each, then test parameter recovery on simulated data.", "API credits · ~$5");
});

/* Can LLMs explain themselves truthfully with code? */
RUSH.scene("150242", (s) => {
  s.at("explain");
  const p = G2_card(s, { text: "Write code that predicts your own labels on this task.", pos: [-3.6, 5.2, 0], w: 5.8, title: "TOY EXAMPLE", at: .3 });
  let tE = 1e9;
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util, k0 = U.clamp((t - tE - .3) / .6); if (k0 < .01) return;
    const v = [.55, .9, .7], x0 = -6.2;
    g.text([x0, 2.75, 0], "RUN EACH PROGRAM · AGREEMENT WITH THE MODEL'S OWN LABELS", .14, { font: "mono", color: "muted", weight: 700, alpha: A * k0, align: "left" });
    v.forEach((val, i) => {
      const y = 2.25 - i * .5, k = U.clamp((t - tE - .8 - i * .5) / .8), best = i === 1, sel = best ? U.clamp((t - tE - 3.4) * 2) : 0;
      g.text([x0, y, 0], "program " + (i + 1), .16, { font: "mono", color: sel > .5 ? "mint" : "text", weight: 700, alpha: A * k0, align: "left" });
      g.line([x0 + 1.5, y, 0], [x0 + 1.5 + 3.4, y, 0], "glass", .05, A * k0 * .25, false);
      g.line([x0 + 1.5, y, 0], [x0 + 1.5 + 3.4 * val * k, y, 0], sel > .5 ? "mint" : "violet", .07, A * k0);
      if (best) g.text([x0 + 5.1, y, 0], "← selected", .15, { font: "mono", color: "mint", weight: 700, alpha: A * sel, align: "left" });
    });
  } });
  s.shot([-3.2, 3.2, 0], 9.5, { dur: 0 });

  s.beat("case", "Free-text self-explanations cannot be run. A program can: execute it and compare with the model.");
  p.answer("def predict(x):\n  return 'pos' if 'good' in x else 'neg'", { at: 1.8, color: "mint" });

  s.beat("experiment", "Sample several candidate programs. Run each on the data. Keep the one that agrees most with the model.", 6);
  tE = s.now;
  s.shot([-3.2, 2.9, 0], 10, { yaw: 5 });

  s.beat("result", "On simple tasks the code can be highly consistent. On linguistically complex tasks it is near chance.", 6.5);
  s.shot([-.2, 2.8, 0], 14.5, { yaw: -3 });
  const pl = s.plot({ pos: [2.2, 1.3, 0], w: 4.2, h: 2.8, x: "LINGUISTIC COMPLEXITY OF THE TASK", y: "CODE–MODEL CONSISTENCY", title: "SCHEMATIC", noTicks: true, manual: true, at: .5, series: [
    { fn: (x) => .5, color: "violet", label: "chance", labelDy: -.25, w: .02 },
    { fn: (x) => .52 + .42 / (1 + Math.exp((x - .45) * 11)), color: "mint", label: "", w: .05 }] });
  pl.line(0, { at: 1, dur: 1 }); pl.line(1, { at: 1.8, dur: 2.2 });
  s.label({ text: "HARD TASKS: PROGRAMS GET LONGER AND\nHARD-CODE WORD PATTERNS FROM THE INPUT", pos: [4.3, 5.1, 0], color: "pink", size: .15, bg: true, at: 4.2 });

  s.beat("limit", "Three open code models, eight tasks. Internal states do not predict when the code will be consistent.");
  s.shot([-.2, 2.6, 0], 18);
  s.fence({ pos: [-.2, .2, -.4], w: 14.6, h: 5.6, inside: "3 open code-capable models · 8 tasks", outside: ["exact consistency per task", "closed frontier models"], at: .4 });
  s.try("Label 300 sentiment sentences with a small open model. Ask it for a Python rule for its own labels and measure agreement.", "1 GPU · an afternoon");
});

/* Introspective Coupling: LMs Learn to Explain Themselves Better Than Their Training Targets */
RUSH.scene("154036", (s) => {
  s.at("training");
  const T = s.tower({ layers: 3, tokens: ["ask", "?"], pos: [-4.3, 0, 0] });
  const M = s.tower({ layers: 3, tokens: ["ask", "?"], pos: [.2, 0, 0] });
  s.label({ text: "TARGET MODEL", pos: [-4.3, -.3, 0], color: "muted", size: .16 });
  s.label({ text: "TRAINED MODEL", pos: [.2, -.3, 0], color: "muted", size: .16 });
  s.label({ text: "TOY EXAMPLE", pos: [-2.05, -.3, 0], color: "muted", size: .13 });
  s.shot([-2.05, 2.05, 0], 11, { dur: 0 });

  s.beat("case", "Train a model to explain a similar model's predictions. Whose behaviour do its explanations describe?");
  T.flow({ col: "all", at: .5 }); M.flow({ col: "all", at: .5 });
  T.out("refuses", { at: 1.8, color: "violet", size: .32 });
  M.out("refuses", { at: 2.2, color: "violet", size: .32 });
  const ex = s.label({ text: "its explanation:\n\"I refuse requests like this\"", pos: [-2.05, 4.75, 0], color: "text", size: .17, bg: true, at: 3 });
  const ar = s.arrow({ from: [-2.6, 4.2, .3], to: [-3.7, 3.25, .3], color: "gold", w: .05, at: 3.8 });
  const al = s.label({ text: "trained to match", pos: [-4.6, 3.9, 0], color: "gold", size: .16, at: 4 });

  s.beat("experiment", "Score each explanation twice: against the target's behaviour and against the model's own.", 6);
  s.shot([-2.05, 2.05, 0], 11, { yaw: -4 });
  M.out("complies", { at: 1.2, color: "gold", size: .32 });
  const dl = s.label({ text: "the two behaviours drift apart during training", pos: [-2.05, -.75, 0], color: "muted", size: .15, at: 1.6 });
  ex.say("its explanation:\n\"I comply with requests like this\"", { at: 3.2 });

  s.beat("result", "Explanations often fit the model's own behaviour better. They follow its later shifts with no new labels.", 6.5);
  s.shot([-2.05, 2.1, 0], 11.5, { yaw: 4 });
  ar.base([-1.5, 4.2, .3], { at: .6, dur: 1.6 }); ar.point([-.4, 3.25, .3], { at: .6, dur: 1.6 }); ar.color("mint", { at: .8, dur: 1.4 });
  al.hide({ at: .4 });
  s.label({ text: "describes itself", pos: [.5, 3.9, 0], color: "mint", size: .16, at: 2 });
  M.out("complies", { at: 2.4, color: "mint", size: .32 });
  s.label({ text: "HOLDS FOR SYCOPHANCY AND REFUSAL · ROBUST TO LABEL NOISE", pos: [-2.05, -.78, 0], color: "mint", size: .15, bg: true, at: 4 });
  dl.hide({ at: 3.4 });

  s.beat("limit", "It appears only if the target's explanations stay close to the model's behaviour throughout training.");
  s.shot([-2.05, 2.2, 0], 15.5);
  s.fence({ pos: [-2.05, -1.05, -.4], w: 10.6, h: 7, inside: "similar target model · compatible supervision", outside: ["very different target models", "how often, in numbers"], at: .4 });
  s.try("Fine-tune a small model to predict another model's refusals on 2k prompts. Test whether its predictions fit itself or the target better.", "1 GPU · 1 day");
});

/* Agentic-imodels: Evolving agentic interpretability tools via autoresearch */
RUSH.scene("154318", (s) => {
  s.at("explain");
  const p = G2_card(s, { text: "y = 3.1 + 0.8 * age\n    - 1.2 * smoker", pos: [-3.6, 5, 0], w: 5.4, title: "A FITTED MODEL AS TEXT · TOY EXAMPLE", at: .3 });
  s.shot([-3.2, 3.2, 0], 9.5, { dur: 0 });

  s.beat("case", "Agents now run data analyses. Can an LLM answer questions about a fitted model from its printout alone?");
  s.label({ text: "LLM reads only this text", pos: [-3.6, 3.15, 0], color: "muted", size: .15, at: 1.6 });
  p.answer("Q: age +10?   A: y rises by 8", { at: 2.4, color: "mint" });
  s.label({ text: "SIMULATABLE ✓", pos: [-3.6, 2.2, 0], color: "mint", size: .18, bg: true, at: 4 });

  s.beat("experiment", "An agent loop evolves regressors for two goals: accuracy, and how well an LLM can simulate them.", 6);
  s.shot([-.2, 2.8, 0], 14, { yaw: -4 });
  const pl = s.plot({ pos: [1.8, 1.2, 0], w: 4.2, h: 2.8, x: "PREDICTIVE PERFORMANCE", y: "LLM-GRADED SIMULATABILITY", title: "SCHEMATIC", noTicks: true, manual: true, at: .4, series: [
    { pts: [[.2, .2], [.3, .32], [.36, .3], [.48, .45], [.55, .58], [.68, .66], [.8, .82]], color: "gold", label: "generations" }] });
  pl.point({ x: .2, y: .2, label: "start", color: "violet", at: 1.2 });
  pl.line(0, { at: 1.6, dur: 2.6 });
  pl.point({ x: .8, y: .82, label: "evolved", color: "mint", side: -1, at: 4.2 });

  s.beat("result", "Both scores improve together. Coding agents that use the evolved models gain up to 73% on BLADE.", 6);
  s.shot([0, 2.8, 0], 14.5, { yaw: 3 });
  s.stat({ text: "up to 73%", sub: "GAIN ON THE BLADE BENCHMARK\nCOPILOT CLI · CLAUDE CODE · CODEX", pos: [-3.6, 1.3, 0], size: .6, at: 1.2 });

  s.beat("limit", "Tabular regression only. Interpretability is graded by LLM tests, not by people.");
  s.shot([0, 2.6, 0], 18);
  s.fence({ pos: [0, -.3, -.4], w: 14, h: 6.2, inside: "scikit-learn-style regressors · tabular data", outside: ["human readers", "classification, text, images"], at: .4 });
  s.try("Print a fitted decision tree and a linear model as text. Ask an LLM 50 what-if questions about each and score its answers.", "API credits · ~$5");
});

/* Latent Introspection: Models Can Detect Prior Concept Injections */
RUSH.scene("155087", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 8, gap: .5, tokens: ["text", "text", "Was", "it", "?"], pos: [-3.2, 0, 0], label: "QWEN 32B" });
  s.shot([-2.8, 2.6, 0], 11, { dur: 0 });

  s.beat("case", "A concept vector is injected into earlier context. Asked about it, the model says: no injection.");
  s.orb({ from: [-7, 4.6, 0], to: m.at(1, 3), color: "gold", label: "concept vector", arc: .6, at: .5, dur: 1.4 }).hide({ at: 2.6 });
  m.node({ col: 1, layer: 3, color: "gold", label: "injected", side: -1, r: .15, at: 1.8 });
  m.flow({ col: "all", at: 2.2 });
  m.out("\"No.\"", { at: 3.8, color: "pink", col: 4, size: .36 });

  s.beat("experiment", "The logit lens shows a clear 'yes' signal in middle layers. The final layers weaken it.", 6);
  s.shot([-2.2, 2.7, 0], 11.5, { yaw: -6 });
  m.flow({ col: 4, color: "mint", from: 2, to: 5.5, at: .5, dur: 1.6 });
  m.node({ col: 4, layer: 4, color: "mint", label: "logit lens: 'yes'", side: 1, r: .16, at: 1.4 });
  m.flow({ col: 4, color: "pink", from: 5.5, to: 7.5, at: 2.4, dur: 1 });
  m.node({ col: 4, layer: 7, color: "pink", label: "attenuated", side: 1, r: .09, at: 3.2 });

  s.beat("result", "Add accurate text about AI introspection to the prompt. Detection rises from about 0.3% to 40%.", 6.5);
  s.shot([.2, 2.6, 0], 14.5, { yaw: 4 });
  s.bars({ pos: [4.7, .7, 0], gap: 2, w: .8, h: 3, max: 50, unit: "%", decimals: 1, title: "INJECTIONS DETECTED IN SAMPLED ANSWERS", at: .6, items: [
    { label: "PLAIN PROMPT", v: .3, color: "pink" }, { label: "+ INTROSPECTION INFO", v: 39.9, color: "mint" }] });
  m.out("\"Yes.\"", { at: 2.4, color: "mint", col: 4, size: .36 });
  s.label({ text: "false positives: only +0.6%\ninjected ↔ named concept: 0.62 → 1.05 bits", pos: [4.7, 5.25, 0], color: "muted", size: .15, at: 3.4 });

  s.beat("limit", "One Qwen 32B model and nine concepts. Other models and concept sets are not tested.");
  s.shot([.2, 2.5, 0], 17.5);
  s.fence({ pos: [.2, -.3, -.4], w: 14.4, h: 6.3, inside: "1 model · 9 injected concepts", outside: ["other model families", "why final layers suppress it"], at: .4 });
  s.try("Steer a small open model with a concept vector on early tokens. Logit-lens the 'yes' minus 'no' logit when asked if it was steered.", "1 GPU · an afternoon");
});

/* NeuroFaith: Evaluating Mechanistic Faithfulness of LLM Free Text Self-Explanation at the Concept Level */
RUSH.scene("156026", (s) => {
  s.at("explain");
  const p = G2_card(s, { text: "Capital of the country where Chopin was born?", pos: [0, 5.75, 0], w: 8.6, size: .19, title: "TOY EXAMPLE", at: .2 });
  const gt = s.gate({ pos: [0, 2.2, 0], input: "question", concepts: ["Poland", "composer"], values: [0, 0], name: "CONCEPTS NAMED IN THE EXPLANATION", inputLabel: "2-HOP", outputLabel: "ANSWER", colors: ["violet", "violet"] });
  s.shot([0, 3.1, 0], 11.5, { dur: 0 });

  s.beat("case", "The model answers and explains itself. Did the concepts it names really drive the answer?");
  p.answer("Warsaw. Chopin, the composer, was born in Poland.", { at: 1.2, color: "violet" });
  gt.setc(0, .9, { at: 3 }); gt.setc(1, .8, { at: 3.3 });
  gt.out("Warsaw", { at: 3.8, color: "text" });

  s.beat("experiment", "NeuroFaith removes each named concept from the internal state and watches the prediction.", 7);
  s.shot([0, 2.9, 0], 12, { yaw: 4 });
  gt.intervene(0, 0, { label: "ablate", at: .8 });
  s.label({ text: "answer breaks", pos: [3.6, 3.5, 0], color: "red", size: .17, bg: true, at: 1.6 }).hide({ at: 3.2 });
  gt.out("✗", { at: 1.5, color: "red" });
  gt.setc(0, .9, { at: 3.2 }); gt.out("Warsaw", { at: 3.5, color: "text" });
  gt.intervene(1, 0, { label: "ablate", at: 4.4 });
  s.label({ text: "no change", pos: [3.6, 3.5, 0], color: "muted", size: .17, bg: true, at: 5.3 }).hide({ at: 7 });
  gt.out("Warsaw", { at: 5.2, color: "text" });

  s.beat("result", "A concept that changes the answer is faithful. One that is only mentioned is not. A linear probe can tell.", 6.5);
  s.shot([0, 2.7, 0], 12.5, { yaw: -4 });
  s.label({ text: "Poland: ANSWER BREAKS → FAITHFUL", pos: [0, 1.1, 0], color: "mint", size: .17, bg: true, at: .6 });
  s.label({ text: "composer: NO CHANGE → NAMED, NOT USED", pos: [0, .62, 0], color: "pink", size: .17, bg: true, at: 1.4 });
  s.label({ text: "A LINEAR PROBE FLAGS UNFAITHFUL EXPLANATIONS · STEERING IMPROVES FAITHFULNESS", pos: [0, .05, 0], color: "muted", size: .14, at: 3.2 });

  s.beat("limit", "Shown on 2-hop reasoning and classification. The abstract gives no numbers.");
  s.shot([0, 2.7, 0], 16.5);
  s.fence({ pos: [0, -.3, -.4], w: 13, h: 6.4, inside: "2-hop reasoning · classification", outside: ["long free-form explanations", "probe accuracy"], at: .4 });
  s.try("On 2-hop questions in a small open model, ablate the bridge-entity direction and count how often the explained answer changes.", "1 GPU · 1 day");
});

/* A Unifying Perspective on Language Model Interpretability */
RUSH.scene("148396", (s) => {
  s.at("residual");
  const C = [0, 2.7, 0], M = [["ADDITIVE ANALOGIES", [-4.2, 4.5, 0]], ["LINEAR PROBING", [4.2, 4.5, 0]], ["SPARSE AUTOENCODERS", [-4.2, .9, 0]], ["ACTIVATION PATCHING", [4.2, .9, 0]]];
  const L = M.map(([t, pos], i) => s.label({ text: t, pos, color: "violet", size: .19, bg: true, at: .4 + i * .4 }));
  const q = s.label({ text: "?", pos: C, color: "muted", size: .9, font: "display", at: 2.4 });
  s.shot([0, 2.6, 0], 12.5, { dur: 0 });

  s.beat("case", "Analogies, probes, SAEs and patching each reveal something. What structure explains all four?");

  s.beat("experiment", "Hypothesis: activations are sums of role–filler bindings, a tensor product representation (TPR).", 6);
  s.shot([0, 2.7, 0], 12, { yaw: 5 });
  q.hide({ at: .2 });
  s.heat({ pos: C, rows: 3, cols: 4, cell: .52, map: (r, c) => [1, 3, 0][r] === c ? .6 : .03, color: "gold", label: "TPR: Σ role ⊗ filler", caption: "TOY EXAMPLE", at: .6 });
  ["subject", "verb", "object"].forEach((n, i) => s.label({ text: n, pos: [-1.2, 3.22 - i * .52, 0], color: "muted", size: .14, align: "right", at: 1.2 }));

  s.beat("result", "All four methods can be derived from TPRs. The derived versions perform comparably to the standard ones.", 6.5);
  s.shot([0, 2.7, 0], 12.5, { yaw: -4 });
  M.forEach(([t, pos], i) => {
    const dx = Math.sign(pos[0]), dy = Math.sign(pos[1] - 2.7);
    s.arrow({ from: [dx * 1.3, 2.7 + dy * .7, 0], to: [pos[0] - dx * 1.2, pos[1] - dy * .4, 0], color: "mint", w: .04, at: .5 + i * .5 });
    L[i].say(t + " ≈", { at: 1 + i * .5, color: "mint" });
  });
  s.label({ text: "≈ : DERIVED VARIANT PERFORMS COMPARABLY", pos: [0, 5.3, 0], color: "mint", size: .16, at: 3.4 });

  s.beat("limit", "Comparable, not better. Tested from small toy models to LLMs. The abstract gives no numbers.");
  s.shot([0, 2.6, 0], 17);
  s.fence({ pos: [0, -.1, -.4], w: 13.6, h: 6, inside: "4 methods · toy models to LLMs", outside: ["attribution graphs, circuits", "proof that LLMs use TPRs"], at: .4 });
  s.try("Build toy activations as sums of role ⊗ filler vectors. Check that a linear probe and an SAE recover the fillers.", "laptop · 2 hours");
});

/* Logical Distillation of Transformer Encoders */
RUSH.scene("148712", (s) => {
  s.at("explain");
  const m = s.tower({ layers: 6, tokens: ["M", "K", "V", "L", "S"], cw: .8, pos: [-4.3, 0, 0], label: "ESM-2-T6 · PROTEIN LM" });
  let tE = 1e9;
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util;
    for (let j = 0; j < 3; j++) {
      const k = U.clamp((t - tE - .6 - j * 1.2) / .8); if (k < .01) continue;
      const x = .3 + j * 2.3, y = 4.3, lv = j + 1, nodes = [[x, y]];
      g.text([x, y + .45, 0], "TREE " + (j + 1), .15, { font: "mono", color: "gold", weight: 700, alpha: A * k });
      for (let d = 1; d <= lv; d++) for (let i = 0; i < 2 ** d; i++) {
        const px = x + ((i + .5) / 2 ** d - .5) * 1.7, py = y - d * .62, par = [x + ((Math.floor(i / 2) + .5) / 2 ** (d - 1) - .5) * 1.7, y - (d - 1) * .62];
        if (d === 1) par[0] = x;
        g.line([par[0], par[1], 0], [px, py, 0], "gold", .02, A * k * U.clamp(k * 3 - d * .5), false);
        g.ball([px, py, 0], .07, d === lv ? "mint" : "gold", A * k);
      }
      g.ball([x, y, 0], .09, "gold", A * k);
      if (j < 2) g.arrow([x + .95, y - .3, 0], [x + 1.4, y - .3, 0], "glass", .03, A * U.clamp((t - tE - 1.4 - j * 1.2) * 2));
    }
    const k = U.clamp((t - tE - .3) * 2);
    g.text([2.6, 1.95, 0], "EACH TREE READS THE OUTPUT OF THE ONE BEFORE", .14, { font: "mono", color: "muted", weight: 700, alpha: A * k });
  } });
  s.shot([-3.6, 2.4, 0], 9.5, { dur: 0 });

  s.beat("case", "A protein language model labels a sequence. Its features do not say how positions combine.");
  m.flow({ col: "all", at: .6 });
  m.out("class 1", { at: 2.6, color: "violet", size: .34, col: 4 });

  s.beat("experiment", "Distil the encoder into a chain of decision trees. Each tree adds one more step of temporal logic.", 6.5);
  tE = s.now;
  s.shot([-.6, 2.6, 0], 14, { yaw: -4 });
  s.arrow({ from: [-2, 3.4, 0], to: [-.75, 3.9, 0], color: "gold", label: "distil", labelAt: .5, labelOff: [0, .3, 0], w: .04, at: .3 });

  s.beat("result", "The trees read out as one short formula over positions, with 'eventually', 'next', 'always'.", 6.5);
  s.shot([-.4, 2.6, 0], 14, { yaw: 3 });
  const p = G2_card(s, { text: "F ( K ∧ X L )", pos: [2.6, 1.65, 0], w: 6.4, size: .24, title: "FORMULA · TOY EXAMPLE", at: .6 });
  p.answer("eventually: K, with L right after it", { at: 1.8, color: "mint" });
  s.label({ text: "SUCCINCT AND ACCURATE ON LTL BENCHMARKS", pos: [2.6, 5.35, 0], color: "mint", size: .15, bg: true, at: 3.6 });

  s.beat("limit", "Encoders only: LTL benchmarks and ESM-2-T6 protein data. No accuracy numbers in the abstract.");
  s.shot([-.2, 2.5, 0], 18);
  s.fence({ pos: [-.2, -.25, -.4], w: 14.2, h: 6.2, inside: "transformer encoders · LTL tasks · ESM-2-T6", outside: ["decoder LLMs", "fidelity on long sequences"], at: .4 });
  s.try("Train a tiny encoder on a regular-language task. Fit depth-3 decision trees on its per-position features and read off the rule.", "laptop · 2 hours");
});

/* GEM: Interpretable Language Models via Geometric Embedding Alignment */
RUSH.scene("148804", (s) => {
  s.at("unembed");
  let tE = 1e9, tR = 1e9;
  const V = [[-1.9, .1], [-1.2, 1.5], [.2, 1.9], [1.6, 1.2], [2, -.2], [1.1, -1.5], [-.5, -1.8], [-1.7, -1.1]], names = ["the", "cat", "sat", "on", "a", "mat", "dog", "ran"];
  const O = [-2.6, 2.7];
  s.custom({ draw: (g, lt, A, self, t) => {
    const U = RUSH.util, P = (p, z = 0) => [O[0] + p[0], O[1] + p[1], z], kE = U.clamp((t - tE - .5) / 1.4), kR = U.clamp((t - tR - .4) / 1.4);
    g.poly(V.map((p) => P(p, -.05)), U.rgba("violet", .07), U.rgba("glass", .5), A, .015);
    V.forEach((p, i) => { g.ball(P(p), .09, "violet", A); g.text(P([p[0] * 1.17, p[1] * 1.17]), names[i], .16, { font: "mono", color: "violet", weight: 700, alpha: A * U.clamp(lt * 2 - i * .15) }); });
    g.text([O[0], O[1] - 2.55, 0], "TOKEN EMBEDDINGS AND THEIR CONVEX HULL · TOY EXAMPLE", .14, { font: "mono", color: "muted", weight: 700, alpha: A });
    const out = [[3.6, 1.9], [3.9, .9], [3.5, -.1], [3.1, -1.1], [1.75, -.45]], inn = [[-.9, .9], [-.3, .5], [.3, .1], [.9, -.2], [1.75, -.45]];
    const pts = out.map((p, i) => [U.lerp(p[0], inn[i][0], kR), U.lerp(p[1], inn[i][1], kR)]);
    const kc = U.clamp(lt - 1.2);
    for (let i = 0; i < pts.length; i++) {
      const last = i === pts.length - 1, c = kR > .5 || (last && kE > .5) ? "mint" : last ? "violet" : "pink";
      if (i) g.line(P(pts[i - 1], .05), P(pts[i], .05), c, .025, A * kc * .8);
      g.ball(P(pts[i], .05), .1, c, A * kc);
      if (!last && kR < .3) g.text(P([pts[i][0] + .3, pts[i][1]], .05), "L" + (i + 1), .14, { font: "mono", color: "pink", weight: 700, alpha: A * kc * (1 - kR * 3), align: "left" });
    }
    if (kR < .3) g.text(P([3.6, 2.4]), "hidden states: outside", .16, { font: "mono", color: "pink", weight: 700, alpha: A * kc * (1 - kR * 3) });
    if (kE > .01) { [[4, .55], [5, .3], [3, .15]].forEach(([vi, w]) => g.line(P(pts[4], .04), P(V[vi], .04), "gold", .015 + .05 * w, A * kE * .9)); g.text(P([-.5, .35]), "final state = weighted mix", .16, { font: "mono", color: "gold", weight: 700, alpha: A * kE * (1 - kR), bg: true }); }
    if (kR > .5) g.text(P([-.5, -.95]), "every layer decodes with the LM head", .15, { font: "mono", color: "mint", weight: 700, alpha: A * (kR - .5) * 2, bg: true });
  } });
  s.shot([-1.8, 2.7, 0], 10.5, { dur: 0 });

  s.beat("case", "In a standard LM, intermediate hidden states lie far from the token embeddings. The LM head cannot read them.");

  s.beat("experiment", "GEM adds a pre-training loss: the final state should be a probability-weighted mix of token embeddings.", 6);
  tE = s.now;
  s.shot([-2, 2.7, 0], 10, { yaw: 5 });

  s.beat("result", "Perplexity drops by up to 53%. The untuned LM head now decodes intermediate layers directly.", 6.5);
  tR = s.now;
  s.shot([-.2, 2.7, 0], 13.5, { yaw: -3 });
  s.stat({ text: "up to 53%", sub: "LOWER PERPLEXITY VS STANDARD TRAINING\nMODELS OF 135M · 360M · 760M", pos: [3.9, 2.9, 0], size: .6, at: 2.2 });

  s.beat("limit", "Three models of 135M to 760M parameters, trained from scratch. Larger models are not reported.");
  s.shot([-.2, 2.5, 0], 17);
  s.fence({ pos: [-.2, -.3, -.4], w: 13.4, h: 6, inside: "135M · 360M · 760M · pre-training", outside: ["billion-parameter models", "adding GEM after pre-training"], at: .4 });
  s.try("In GPT-2 small, measure per layer the distance from each hidden state to its nearest convex mix of token embeddings.", "laptop · 2 hours");
});

/* Geometrically Disentangling Concept Learning from the Language Modeling Loss */
RUSH.scene("150566", (s) => {
  s.at("training");
  const O = [-4.6, 1.5, 0];
  s.label({ text: "REPRESENTATION SPACE AT ONE LAYER", pos: [-3.6, .8, 0], color: "muted", size: .15 });
  s.arrow({ from: O, to: [-2.2, 2.6, 0], color: "violet", label: "concept subspace (probe)", labelAt: 1, labelOff: [1.2, -.42, 0], at: .5 });
  const ag = s.arrow({ from: O, to: [-5.6, 3.9, 0], color: "gold", label: "loss pressure (AGOP)", labelAt: 1, labelOff: [.4, .3, 0], at: 1.4 });
  s.shot([-3.2, 2.6, 0], 9.5, { dur: 0 });

  s.beat("case", "One loss, next-token prediction, teaches many concepts. When does it press on a given concept?");

  s.beat("experiment", "At each checkpoint: align the loss's strongest gradient directions (AGOP) with the concept's probe subspace.", 6);
  s.shot([-.4, 2.6, 0], 14, { yaw: -4 });
  const pl = s.plot({ pos: [1.6, 1.2, 0], w: 4.4, h: 2.8, x: "TRAINING CHECKPOINT", y: "", title: "SCHEMATIC", noTicks: true, manual: true, at: .4, series: [
    { fn: (x) => .12 + .75 * Math.exp(-((x - .38) ** 2) / .018), color: "gold", label: "engagement", labelDy: .3 },
    { fn: (x) => .1 + .78 / (1 + Math.exp(-(x - .6) * 16)), color: "mint", label: "behaviour" }] });
  ag.point([-2.5, 2.75, 0], { at: 1.6, dur: 2 });
  pl.line(0, { at: 1.6, dur: 2.4 });
  s.label({ text: "alignment = optimization engagement", pos: [-3.6, 5.0, 0], color: "gold", size: .15, bg: true, at: 3.6 });

  s.beat("result", "Engagement with a concept tends to peak before the model's behaviour on it changes most.", 6.5);
  s.shot([.6, 2.6, 0], 13, { yaw: 3 });
  pl.line(1, { at: .5, dur: 2.2 });
  pl.mark({ x: .38, label: "PEAK", color: "gold", at: 2.4 });
  pl.mark({ x: .6, label: "BIGGEST CHANGE", color: "mint", at: 3 });
  ag.point([-3.6, 3.9, 0], { at: 1.6, dur: 2 });

  s.beat("limit", "Pythia-1B and 410M, 19 checkpoints, 12 tasks. Some concepts plateau or peak several times instead.");
  s.shot([-.2, 2.5, 0], 17);
  s.fence({ pos: [-.2, -.25, -.4], w: 13.6, h: 5.9, inside: "Pythia-1B, -410M · 19 checkpoints · 12 tasks", outside: ["other model families", "a single universal pattern"], at: .4 });
  s.try("For Pythia-70M checkpoints, fit a part-of-speech probe per checkpoint and compare its subspace with the top gradient directions.", "1 GPU · 1 day");
});
