"use strict";
/* Group 8: graph interpretability, interpretable models, model explanations. */
(() => {
const U = RUSH.util;
const TAU = Math.PI * 2;
const ring = (n, cx, cy, r, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + i * TAU / n) * r, cy + Math.sin(a0 + i * TAU / n) * r, 0]);
const ringEdges = (n, off = 0) => Array.from({ length: n }, (_, i) => [off + i, off + (i + 1) % n]);
/* a small molecule-like graph: a six-ring (nodes 0-5) and a tail (6-11) */
const mol = () => ({
  nodes: [...ring(6, -.7, .1, .85), [.95, .55, 0], [1.75, 1.2, 0], [1.8, -.05, 0], [.75, -1.0, 0], [1.7, -1.15, 0], [-1.95, 1.35, 0]].map((pos) => ({ pos })),
  edges: [...ringEdges(6), [0, 6], [6, 7], [6, 8], [5, 9], [9, 10], [8, 10], [2, 11]]
});
const fadeIn = (lt, d = .6) => U.clamp(lt / d);

/* A Generalized Tikhonov Layer for Interpretable-by-design Graph Neural Networks */
RUSH.scene("148963", (s) => {
  s.at("explain");
  const M = mol();
  const g = s.graph({ ...M, flat: true, pos: [-3.3, 2.7, 0], label: "INPUT GRAPH", labelY: 1.9 });
  s.shot([-1.2, 2.6, 0], 11, { dur: 0 });

  s.beat("case", "A standard GNN labels this graph. Its weights do not say which nodes or edges it used.");
  g.pulse([11, 2, 1, 0, 6, 7], { at: .6, hold: .6 }); g.pulse([10, 9, 5, 0, 6, 8], { at: 1.4, hold: .6 });
  const out = s.label({ text: "OPAQUE GNN  →  class 1", pos: [1.3, 3.3, 0], size: .26, at: 2.6, bg: true });
  const why = s.label({ text: "which nodes?  which edges?", pos: [1.3, 2.55, 0], color: "pink", at: 3.4 });

  s.beat("experiment", "The Tikhonov layer is one closed formula: a score q for each node and a polynomial p of the Laplacian.");
  s.shot([-.7, 2.7, 0], 12.5);
  out.hide(); why.hide();
  s.label({ text: "R = (p(L) + Q)⁻¹ Q", pos: [2.3, 4.55, 0], size: .36, color: "mint", font: "display", at: .5 });
  const q = [1, .2, .25, .9, .2, .25, .2, 1, .25, .2, .25, .85];
  s.custom({ at: 1.2, draw: (G, lt, A) => {
    M.nodes.forEach((n, i) => { const k = U.EASE.out(U.clamp(lt - i * .1)); if (q[i] > .6) { G.dot(g.nodeAt(i), .55 * k, "mint", A * .6 * k); G.ball(g.nodeAt(i), .17 * k, "mint", A); } });
    M.edges.forEach(([a, b], i) => { if (q[a] < .6 || q[b] < .6) G.line(g.nodeAt(a), g.nodeAt(b), "gold", .035, A * .8 * U.clamp(lt - 1.4 - i * .08)); });
  } });
  const l1 = s.label({ text: "● large q: the node's own features", pos: [2.3, 3.3, 0], color: "mint", at: 1.6 });
  const l2 = s.label({ text: "━ small q: its neighbourhood", pos: [2.3, 2.75, 0], color: "gold", at: 2.9 });

  s.beat("result", "The learned p shows which graph frequencies are used. Accuracy matches opaque baselines.");
  s.shot([-.3, 2.6, 0], 13.5);
  l1.hide(); l2.hide();
  s.plot({ pos: [.7, .95, 0], w: 3.6, h: 2.3, x: "GRAPH FREQUENCY λ", y: "RESPONSE OF R", xr: [0, 2], yr: [0, 1], title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => .92 / (1 + 2.2 * x), color: "mint", label: "homophily", labelDy: -.1 },
    { fn: (x) => .08 + .42 * x, color: "violet", label: "heterophily" },
    { fn: (x) => .1 + .75 * Math.exp(-((x - 1) ** 2) / .08), color: "blue", w: .03 }] });
  s.label({ text: "band-pass", pos: [2.5, 3.0, 0], color: "blue", size: .17, at: 2.8 });

  s.beat("limit", "Tested on graph classification benchmarks. The network that outputs q is still a deep network.");
  s.shot([-.3, 2.5, 0], 14.6);
  s.fence({ pos: [-.3, -.1, -.4], w: 13, h: 5.5, inside: "graph classification benchmarks", outside: ["node-level tasks"], at: .4 });
  s.try("Train a 1-layer GNN with R = (p(L)+Q)^-1 Q on MUTAG and plot the learned q per atom and p(λ).", "laptop · an afternoon");
});

/* NORMA: Norm-Guided Explanation Subgraph Discovery */
RUSH.scene("151056", (s) => {
  s.at("explain");
  const M = mol();
  const g = s.graph({ ...M, flat: true, pos: [-3.6, 2.6, 0], label: "INPUT GRAPH", labelY: 1.9 });
  const o = [1.0, 1.2, 0];
  const el = s.label({ text: "GRAPH EMBEDDING  h", pos: [2.2, .75, 0], color: "muted" });
  s.shot([-.6, 2.5, 0], 12, { dur: 0 });

  s.beat("case", "Feed two subgraphs to a GNN. The one the model relies on gives the longer embedding vector.");
  g.select([6, 7, 8, 9, 10], { color: "violet", at: .5, hold: 1.6, label: "subgraph A" });
  const a1 = s.arrow({ from: o, to: [2.2, 1.75, 0], color: "violet", label: "‖h‖ small", labelAt: 1, labelOff: [.95, 0, 0], at: 1.1 });
  g.select([0, 1, 2, 3, 4, 5], { color: "mint", at: 3, label: "subgraph B" });
  const a2 = s.arrow({ from: o, to: [3.0, 4.1, 0], color: "mint", label: "‖h‖ large", labelAt: 1, labelOff: [.2, .3, 0], at: 3.5 });

  s.beat("experiment", "NORMA trains the edge mask to raise this ℓ2 norm. Other explainers maximize mutual information.");
  s.shot([-.6, 2.5, 0], 11.5, { yaw: 5 });
  a1.hide(); g.clear({ at: .2 });
  g.select([1, 2, 11, 0, 6], { color: "gold", at: .4, hold: 1.2, label: "mask, step 1" });
  a2.point([2.0, 2.4, 0], { at: .4, dur: .8 }); a2.color("gold", { at: .4 });
  g.select([0, 1, 2, 3, 4, 5], { color: "mint", at: 2.6, label: "mask, converged" });
  a2.point([3.0, 4.1, 0], { at: 2.6, dur: 1.2 }); a2.color("mint", { at: 2.6 });

  s.beat("result", "The norm is a smoother training signal than mutual information. Explanations improve on 6 datasets.");
  s.shot([.5, 2.5, 0], 13.5);
  a2.hide(); el.hide();
  s.plot({ pos: [.1, 1.0, 0], w: 3.8, h: 2.4, x: "MASK PARAMETERS", y: "OBJECTIVE", title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => .3 + .3 * x + .11 * Math.sin(23 * x) + .08 * Math.sin(57 * x + 1), color: "pink", label: "mutual info", w: .03 },
    { fn: (x) => .1 + .8 * Math.pow(x, .75), color: "mint", label: "ℓ2 norm" }] });
  s.stat({ text: "6", sub: "BENCHMARK DATASETS\nBETTER EXPLANATIONS", pos: [5.6, 4.6, 0], size: .6, at: 2.6 });

  s.beat("limit", "Six benchmark datasets. The norm effect is an observed tendency, not a guarantee for every GNN.");
  s.shot([.5, 2.6, 0], 15);
  s.fence({ pos: [.5, -.1, -.4], w: 13.6, h: 5.9, inside: "6 benchmark datasets", outside: ["GNNs where the norm does not track use"], at: .4 });
  s.try("Train a GCN on BA-2motifs. Compare embedding norms of the motif subgraph and random subgraphs of equal size.", "laptop · 2 hours");
});

/* The Graph Concept Bottleneck: Decoding Combinatorial Reasoning in GNNs for Interpretability */
RUSH.scene("151859", (s) => {
  s.at("explain");
  const nodes = [...ring(5, -1.1, .7, .62), [1.0, .7, 0], [1.0, 1.45, 0], [1.75, .7, 0], [.3, .7, 0], [1.0, -.05, 0], [-.9, -1.1, 0], [-.1, -1.3, 0], [.7, -1.1, 0]].map((pos) => ({ pos }));
  const edges = [...ringEdges(5), [5, 6], [5, 7], [5, 8], [5, 9], [10, 11], [11, 12], [0, 8], [3, 10], [12, 9]];
  const g = s.graph({ nodes, edges, flat: true, pos: [-4.2, 2.8, 0], label: "INPUT GRAPH", labelY: 2.0 });
  const rule = s.prompt({ text: "ring AND star", answer: "class 1", title: "TOY EXAMPLE · HARD RULE", pos: [1.6, 3.9, 0], w: 4.4, color: "violet", at: 1.6 });
  s.shot([-1.3, 2.6, 0], 12, { dur: 0 });

  s.beat("case", "A post-hoc explainer returns a hard rule: ring AND star. It gives no weight to either motif.");
  g.select([0, 1, 2, 3, 4], { color: "violet", at: .5, label: "ring" });
  g.select([5, 6, 7, 8, 9], { color: "violet", at: 1, label: "star" });

  s.beat("experiment", "Here motifs are graph words. A language model embeds each word in the context of the others.");
  s.shot([-.9, 2.5, 0], 12.5, { yaw: -6 });
  rule.hide(); g.clear({ at: .2 });
  const m = s.tower({ layers: 4, tokens: ["ring", "star", "chain"], cw: 1.25, pos: [1.6, .75, 0], scale: 1.1, at: .3 });
  s.label({ text: "LANGUAGE MODEL READS THE GRAPH SENTENCE", pos: [1.6, .45, 0], color: "muted", size: .16, at: .6 });
  [[0, [-5.3, 3.5, 0]], [1, [-3.2, 3.5, 0]], [2, [-4.3, 1.6, 0]]].forEach(([c, from], i) => s.orb({ from, to: m.at(c, -.6), color: "gold", at: 1 + i * .45, dur: 1.2 }).hide({ at: 2.4 + i * .45 }));
  g.select([0, 1, 2, 3, 4], { color: "gold", at: .8, hold: 1.2, fadeRest: .5 }); g.select([5, 6, 7, 8, 9], { color: "gold", at: 1.25, hold: 1.2, fadeRest: .5 }); g.select([10, 11, 12], { color: "gold", at: 1.7, hold: 1.2, fadeRest: .5 });
  m.flow({ col: "all", at: 2.6 });
  m.attend({ from: 0, to: 1, layer: 1, at: 3.3 }); m.attend({ from: 2, to: 1, layer: 2, at: 3.7, label: "context" });

  s.beat("result", "The prediction is now a soft rule. Each concept has a measured contribution to the class.");
  s.shot([-.3, 2.5, 0], 13.5);
  m.out("class 1", { color: "mint", at: .5, size: .36 });
  const w = [1, .55, .12], nm = ["ring", "star", "chain"];
  s.custom({ at: .9, draw: (G, lt, A) => {
    G.text([5.3, 3.55, 0], "CONTRIBUTION · TOY EXAMPLE", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    nm.forEach((n, i) => { const y = 2.95 - i * .6, k = U.EASE.out(U.clamp(lt - .3 - i * .35));
      G.text([4.75, y, 0], n, .2, { font: "mono", weight: 700, align: "right", color: "mint", alpha: A });
      const x1 = 4.95 + 1.6 * w[i] * k + .02; G.poly([[4.95, y - .11, 0], [x1, y - .11, 0], [x1, y + .11, 0], [4.95, y + .11, 0]], U.rgba("mint", .8), U.rgba("mint", 1), A); });
  } });

  s.beat("limit", "The abstract claims state of the art on multiple datasets but gives no numbers.");
  s.shot([-.1, 2.5, 0], 15.2);
  s.fence({ pos: [-.1, -.1, -.4], w: 13.8, h: 5.4, inside: "graph classification · multiple datasets", outside: ["concepts that are not motifs"], at: .4 });
  s.try("Count ring and star motifs in MUTAG graphs, fit a logistic model on the counts, and compare with a GIN.", "laptop · 2 hours");
});

/* SSDGExplainer: Structure-Semantic Dual-Guided Explainer for Graph Neural Networks */
RUSH.scene("152672", (s) => {
  s.at("explain");
  const M = mol();
  const g = s.graph({ ...M, flat: true, pos: [-3.5, 2.8, 0] });
  s.label({ text: "ORIGINAL GRAPH", pos: [-3.5, 4.75, 0], color: "muted", size: .18 });
  s.shot([-3.2, 2.6, 0], 8.5, { dur: 0 });

  s.beat("case", "An explainer cuts a subgraph out and asks the GNN about it. The GNN never trained on fragments.");
  g.select([0, 1, 2, 3, 4, 5], { color: "mint", at: .5, label: "explanation" });
  g.drop([6, 7, 8, 9, 10, 11], { at: 2 });
  const bad = s.label({ text: "GNN on the fragment: off distribution", pos: [-3.5, .75, 0], color: "pink", at: 3, bg: true });

  s.beat("experiment", "SSDGExplainer generates a new background that fits the subgraph, then repairs the boundary edges.");
  s.shot([-.4, 2.6, 0], 13, { yaw: 4 });
  const N2 = [...ring(6, -.7, .1, .85), [1.0, .9, 0], [1.8, .3, 0], [.9, -.8, 0], [1.75, -1.0, 0], [-1.9, 1.3, 0], [-2.1, -.6, 0]].map((pos, i) => ({ pos, color: i < 6 ? "mint" : "gold" }));
  const E2 = [...ringEdges(6), [0, 6], [6, 7], [5, 8], [8, 9], [7, 9], [2, 10], [3, 11]];
  const p = s.graph({ nodes: N2, edges: E2, flat: true, pos: [2.9, 2.8, 0], at: 1.6 });
  s.label({ text: "PROXY GRAPH", pos: [2.9, 4.75, 0], color: "muted", size: .18, at: 1.6 });
  s.orb({ from: [-4.2, 2.9, 0], to: [2.2, 2.9, 0], color: "mint", label: "condition on subgraph", at: .5, dur: 1.4 }).hide({ at: 2.2 });
  const BD = [[0, 6], [5, 8], [2, 10], [3, 11]];
  s.custom({ at: 2.8, draw: (G, lt, A) => BD.forEach(([a, b], i) => { const k = U.clamp(lt - i * .25); if (k <= 0) return; const m = U.mix3(p.nodeAt(a), p.nodeAt(b), .5); G.dot(m, .22 + .05 * Math.sin(G.time * 4 + i), "gold", A * .8 * k); }) });
  s.label({ text: "generated background · boundary repaired", pos: [2.9, .75, 0], color: "gold", at: 3.2, size: .19 });

  s.beat("result", "The GNN now scores a whole, plausible graph. Explanation fidelity improves on the benchmarks.");
  s.shot([-.3, 2.6, 0], 13.5);
  bad.say("fragment: off distribution  ✗", { at: .3 });
  s.label({ text: "proxy: in distribution  ✓", pos: [2.9, .25, 0], color: "mint", at: .8, bg: true, size: .24 });
  p.pulse([10, 2, 1, 0, 6, 7, 9, 8, 5, 4, 3, 11], { color: "mint", at: 1, dur: 3, loop: true });

  s.beat("limit", "Synthetic and real benchmarks. The abstract gives no numbers and does not name the GNNs.");
  s.shot([-.3, 2.5, 0], 14.8);
  s.fence({ pos: [-.3, -.2, -.4], w: 13.4, h: 5.7, inside: "synthetic + real-world benchmarks", outside: ["how real the generated background is"], at: .4 });
  s.try("On BA-2motifs, compare a GCN's confidence on cut-out motifs against the same motifs in a random background.", "laptop · 2 hours");
});

/* Binary Regression: Universal Ising Model, Binary Expansion and Beyond */
RUSH.scene("155424", (s) => {
  s.at("explain");
  const P = [[-4.4, 3.9, 0], [-1.4, 3.9, 0], [-2.9, 1.3, 0]], C = [-2.9, 3.05, 0], nm = ["A1", "A2", "A3"];
  const spin = (G, p, up, c, A, r = .22) => { G.ball(p, r, c, A); G.arrow([p[0], p[1] - up * .42, .05], [p[0], p[1] + up * .42, .05], "text", .035, A); };
  s.custom((G, lt, A) => P.forEach((p, i) => { spin(G, p, [1, -1, 1][i], "violet", A); G.text([p[0] + (i === 1 ? .55 : -.55), p[1] + (i === 2 ? -.1 : .1), 0], nm[i], .24, { font: "mono", weight: 700, alpha: A }); }));
  s.label({ text: "TOY EXAMPLE · OBSERVED BITS", pos: [-2.9, 4.85, 0], color: "muted", size: .17 });
  s.shot([-2.2, 2.7, 0], 9.5, { dur: 0 });

  s.beat("case", "A binary response depends on three bits jointly. No single bit and no pair explains it.");
  const tri = s.custom({ at: .9, draw: (G, lt, A) => { const k = fadeIn(lt, .8); G.poly(P, U.rgba("pink", .22 * k), U.rgba("pink", .9 * k), A, .03, true); G.text([-2.9, 3.05, .1], "3-body term\nA1 · A2 · A3", .21, { font: "mono", weight: 700, color: "pink", alpha: A * k, bg: true }); } });

  s.beat("experiment", "T-LUBE adds auxiliary bits. Each high-order term becomes pairwise couplings in an Ising model.");
  s.shot([-1.9, 2.7, 0], 10.5, { yaw: -5 });
  tri.hide({ at: .2 });
  s.custom({ at: 1, draw: (G, lt, A) => {
    P.forEach((p, i) => G.line(p, U.mix3(p, C, U.EASE.out(U.clamp(lt - .4 - i * .25))), "mint", .05, A));
    P.forEach((p, i) => G.line(p, P[(i + 1) % 3], "glass", .02, A * .5 * fadeIn(lt - 1.2)));
    spin(G, C, Math.sin(G.time * 1.5) > 0 ? 1 : -1, "mint", A * fadeIn(lt), .2);
    G.text([C[0] + 1.45, C[1] + .1, 0], "auxiliary bit", .19, { font: "mono", weight: 700, color: "mint", alpha: A * fadeIn(lt - .5), bg: true });
    G.text([-2.9, .55, 0], "TWO-BODY COUPLINGS ONLY", .18, { font: "mono", weight: 700, color: "mint", alpha: A * fadeIn(lt - 1.6) });
  } });

  s.beat("result", "The lowest-energy state of the pairwise graph encodes the predictor. No product features are listed.");
  s.shot([-.3, 2.7, 0], 12.5);
  const L = [1.5, 2.2, 3.0, 3.9];
  s.custom({ at: .5, draw: (G, lt, A) => {
    G.arrow([1.5, 1.1, 0], [1.5, 4.5, 0], "muted", .025, A, fadeIn(lt, 1)); G.text([1.5, 4.75, 0], "ENERGY", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    L.forEach((y, i) => G.line([2.0, y, 0], [4.3, y, 0], i ? "glass" : "mint", i ? .025 : .06, A * (i ? .5 : 1) * fadeIn(lt - .3 - i * .15)));
    const k = U.EASE.io(U.clamp((lt - 1.3) / 1.8)), y = U.lerp(3.9, 1.5, k);
    G.ball([3.15, y + .16, .05], .14, k >= 1 ? "mint" : "gold", A * fadeIn(lt - 1));
    G.text([3.15, .95, 0], "ground state  =  E[B | A]", .21, { font: "mono", weight: 700, color: "mint", alpha: A * fadeIn(lt - 3), bg: true });
  } });

  s.beat("limit", "This is a construction with proofs. The experiments are proof of concept only.");
  s.shot([-.3, 2.6, 0], 15);
  s.fence({ pos: [-.3, 0, -.4], w: 11.4, h: 5.3, inside: "theory · proof-of-concept experiments", outside: ["large real datasets"], at: .4 });
  s.try("Encode 3-bit parity as a pairwise Ising model with one or two auxiliary spins and brute-force its ground states.", "laptop · 1 hour");
});

/* Robust Surrogate Modeling for Explainable Graph Neural Networks */
RUSH.scene("155571", (s) => {
  s.at("training");
  const M = mol();
  const g = s.graph({ ...M, flat: true, pos: [-4.1, 2.7, 0], scale: .9 });
  const wt = M.edges.map((e, i) => U.hash(i * 3.3 + 2));
  const mask = s.custom({ at: .6, draw: (G, lt, A) => { M.edges.forEach(([a, b], i) => G.line(g.nodeAt(a), g.nodeAt(b), "gold", .015 + .075 * wt[i], A * (.35 + .6 * wt[i]) * fadeIn(lt - i * .08))); G.text([-4.1, .8, 0], "SOFT MASK: FRACTIONAL EDGE WEIGHTS", .17, { font: "mono", color: "gold", weight: 700, alpha: A }); } });
  const c = s.cloud({ pos: [2.4, 2.4, 0], scale: 1.25, spin: .08, label: "GRAPHS AS THE GNN SEES THEM", labelY: 1.5, groups: [
    { n: 110, at: [-.8, 0, 0], spread: .42, color: "violet" }, { n: 36, at: [1.5, .3, 0], spread: .2, color: "pink" }] });
  s.label({ text: "● training graphs: unweighted", pos: [2.4, 4.75, 0], color: "violet", size: .19 });
  const ml = s.label({ text: "● soft-masked graphs: outside", pos: [2.4, 4.3, 0], color: "pink", size: .19, at: 1.2 });
  s.shot([-.8, 2.6, 0], 13, { dur: 0 });

  s.beat("case", "Explainers put fractional weights on edges. The GNN was trained on unweighted graphs only.");
  s.orb({ from: [-2.4, 3.2, 0], to: [4.3, 2.8, 0], color: "pink", at: 2.2, dur: 1.5 }).hide({ at: 4 });

  s.beat("experiment", "Train a surrogate GNN in a loop: find the explanation subgraph, then adapt to the weighted graphs.");
  s.shot([-.5, 2.6, 0], 12.5, { yaw: 6 });
  c.arrange([{ at: [-.4, 0, 0], spread: .6 }, { at: [1.3, .3, 0], spread: .25 }], { at: 1.9, dur: 1.2 });
  s.orb({ from: [-2.4, 3.3, 0], to: [.9, 3.3, 0], color: "gold", at: .4, dur: 1.2, arc: .6 }).fly([.9, 1.8, 0], [-2.4, 1.8, 0], { at: 1.8, arc: -.6 }).fly([-2.4, 3.3, 0], [.9, 3.3, 0], { at: 3.2, arc: .6 }).fly([.9, 1.8, 0], [-2.4, 1.8, 0], { at: 4.5, arc: -.6 }).hide({ at: 5.3 });
  c.arrange([{ at: [.2, 0, 0], spread: .8 }, { at: [1.0, .2, 0], spread: .35 }], { at: 4.3, dur: 1.2 });
  const st1 = s.label({ text: "1 · find subgraph  →", pos: [-.75, 4.3, 0], color: "gold", size: .18, at: .4, bg: true }), st2 = s.label({ text: "←  2 · adapt surrogate", pos: [-.75, .95, 0], color: "gold", size: .18, at: 1.8, bg: true });

  s.beat("result", "For the surrogate, masked graphs are in distribution. Explanations improve across backbones.");
  s.shot([-.8, 2.6, 0], 13);
  c.paint(1, "mint", { at: .4 }); st1.hide(); st2.hide();
  ml.say("● soft-masked graphs: now inside  ✓", { at: .5, color: "mint" });
  mask.hide({ at: .6 });
  g.select([0, 1, 2, 3, 4, 5], { color: "mint", at: .9, label: "sparse explanation" });

  s.beat("limit", "The explanation is of the surrogate. It serves as a proxy for the original GNN.");
  s.shot([-.8, 2.5, 0], 14.6);
  s.fence({ pos: [-.8, -.1, -.4], w: 13, h: 5.7, inside: "several datasets · GNN backbones · explainers", outside: ["gap between surrogate and original"], at: .4 });
  s.try("Run GNNExplainer on a GCN, then fine-tune the GCN on its own soft-masked graphs and compare fidelity.", "1 GPU · an afternoon");
});

/* MatchEx: Model-Level GNN Explanations with Multi-Granular Insights */
RUSH.scene("156763", (s) => {
  s.at("explain");
  const mk = (pts, edges, x) => s.graph({ nodes: pts.map((pos) => ({ pos })), edges, flat: true, pos: [x, 2.5, 0], scale: .88, nodeR: .13 });
  const A = mk([...ring(6, -.2, 0, .8), [1.2, .8, 0], [1.25, -.6, 0]], [...ringEdges(6), [0, 6], [0, 7]], -4.9);
  const B = mk([...ring(5, 0, -.1, .75, .3), [-1.2, .9, 0], [1.25, .7, 0], [.1, 1.35, 0]], [...ringEdges(5), [2, 5], [0, 6], [1, 7]], -1.65);
  const C = mk([[0, 0, 0], ...ring(5, 0, 0, .95, .2), [1.35, 1.1, 0]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6]], 1.65);
  const D = mk([[0, 0, 0], ...ring(4, 0, 0, .95, .7), [1.3, -1.0, 0], [-1.3, .9, 0]], [[0, 1], [0, 2], [0, 3], [0, 4], [4, 5], [2, 6]], 4.95);
  s.custom((G, lt, A2) => [-4.95, -1.65, 1.65, 4.95].forEach((x) => G.poly([[x - 1.5, 1.15, -.1], [x + 1.5, 1.15, -.1], [x + 1.5, 3.85, -.1], [x - 1.5, 3.85, -.1]], U.rgba("glass", .03), U.rgba("glass", .22), A2)));
  const fl = s.label({ text: "FOUR GRAPHS · ONE PREDICTED CLASS", pos: [0, .7, 0], color: "muted", size: .2 });
  const gen = s.graph({ nodes: [[-.6, 0, 0], [0, .35, 0], [.6, 0, 0], [0, -.35, 0], [1.2, .3, 0]].map((pos) => ({ pos, color: "pink" })), edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [2, 4]], flat: true, pos: [-.2, 5.0, 0], scale: 1, at: 1 });
  const gl = s.label({ text: "generated class motif: matches none", pos: [0, 4.25, 0], color: "pink", size: .2, at: 1.8, bg: true });
  s.shot([0, 2.8, 0], 14, { dur: 0 });

  s.beat("case", "Four graphs of one class. A generated class motif often looks like none of them.");

  s.beat("experiment", "MatchEx searches the real graphs for motifs that match approximately, not only exact copies.");
  s.shot([-3.3, 2.7, 0], 8.6);
  gen.hide(); gl.hide(); fl.hide(); C.fadeTo(.15); D.fadeTo(.15);
  A.select([0, 1, 2, 3, 4, 5], { color: "mint", at: .8, label: "6-ring" }); B.select([0, 1, 2, 3, 4], { color: "mint", at: 1.4, label: "5-ring" });
  A.pulse([0, 1, 2, 3, 4, 5, 0], { color: "mint", at: 2, loop: true, dur: 2 }); B.pulse([0, 1, 2, 3, 4, 0], { color: "mint", at: 2, loop: true, dur: 2 });
  const sim = s.label({ text: "similar, not isomorphic: one motif", pos: [-3.3, 4.55, 0], color: "mint", at: 2.6, bg: true });

  s.beat("result", "One motif cannot explain all four. The class splits into subgroups, each with its own motif.");
  s.shot([0, 2.6, 0], 14);
  sim.hide(); C.fadeTo(1); D.fadeTo(1);
  C.select([0, 1, 2, 3, 4, 5], { color: "blue", at: .8, label: "star" }); D.select([0, 1, 2, 3, 4], { color: "blue", at: 1.2, label: "star" });
  s.custom({ at: 1.6, draw: (G, lt, A2) => { const k = fadeIn(lt);
    [[-3.3, "mint", "SUBGROUP 1"], [3.3, "blue", "SUBGROUP 2"]].forEach(([x, c, t]) => { G.line([x - 3, .75, 0], [x - 3 + 6 * k, .75, 0], c, .04, A2); G.text([x, .42, 0], t, .22, { font: "mono", weight: 700, color: c, alpha: A2 * k }); }); } });
  s.stat({ text: "6", sub: "DATASETS · BEATS BASELINES", pos: [0, 5.1, 0], size: .55, at: 2.4 });

  s.beat("limit", "Six real and synthetic datasets. The abstract gives no numbers for the gain.");
  s.shot([0, 2.7, 0], 15.2);
  s.fence({ pos: [0, -.1, -.4], w: 13.6, h: 5.9, inside: "6 real + synthetic datasets", outside: ["classes with many rare motifs"], at: .4 });
  s.try("Collect GNNExplainer subgraphs for one MUTAG class and cluster them with a graph edit distance.", "laptop · an afternoon");
});

/* The Confusion is Real: GRAPHIC - A Network Science Approach to Confusion Matrices in Deep Learning */
RUSH.scene("156795", (s) => {
  s.at("residual");
  const hot = { "1,4": 1, "4,1": .55, "0,2": .45, "2,0": .3, "3,5": .5, "5,3": .2, "0,1": .2 };
  const h = s.heat({ rows: 6, cols: 6, cell: .52, pos: [-3.6, 2.6, 0], label: "CONFUSIONS OF A LINEAR PROBE ON ONE LAYER", map: (r, c) => hot[r + "," + c] || 0 });
  s.custom((G, lt, A) => {
    G.text([-5.3, 2.6 + 1.5 * .52, 0], "flatfish", .19, { font: "mono", weight: 700, align: "right", alpha: A });
    G.text([-3.6 + 1.5 * .52, .75, 0], "man", .19, { font: "mono", weight: 700, alpha: A });
    G.text([-5.3, 2.6 - 2.2 * .52, 0], "TRUE ↓", .14, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A });
    G.text([-3.6 - 1.5 * .52, .75, 0], "PREDICTED →", .14, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([-4, 2.6, 0], 7.5, { dur: 0 });

  s.beat("case", "A linear probe on a middle layer confuses the class flatfish with the class man.");

  s.beat("experiment", "Read the confusion matrix as a directed graph: one node per class, one edge per confusion.");
  s.shot([-.6, 2.6, 0], 13, { yaw: 4 });
  const NP = ring(6, 0, 0, 1.55, TAU / 3), names = ["", "flatfish", "", "", "man", ""];
  const g = s.graph({ nodes: NP.map((pos, i) => ({ pos, label: names[i] })), edges: [], flat: true, pos: [2.9, 2.6, 0], nodeR: .14, at: .5 });
  const ED = Object.keys(hot).map((k) => [...k.split(",").map(Number), hot[k]]);
  const arcs = s.custom({ at: 1.2, draw: (G, lt, A) => ED.forEach(([a, b, w], i) => { const k = U.EASE.out(U.clamp((lt - i * .3) / .9)); if (k <= 0) return; const p = g.nodeAt(a), q = g.nodeAt(b), d = U.sub(q, p), n = U.norm([-d[1], d[0], 0]);
    const p2 = U.add(U.add(p, U.mul(U.norm(d), .22)), U.mul(n, .09)), q2 = U.add(U.sub(q, U.mul(U.norm(d), .26)), U.mul(n, .09)); G.arrow(p2, q2, w > .9 ? "pink" : "violet", .02 + .045 * w, A * (.5 + .5 * w), k); }) });
  s.orb({ from: [-2.8, 3.4, 0], to: [2.2, 3.6, 0], color: "pink", at: .6, dur: 1.3 }).hide({ at: 2.2 });

  s.beat("result", "Network tools then follow the graph over epochs and layers. Communities of confused classes appear.");
  s.shot([-.3, 2.6, 0], 13.5);
  arcs.hide({ at: .2 });
  s.custom({ at: .2, draw: (G, lt, A) => { const e = U.clamp((lt - 1) / 3);
    ED.forEach(([a, b, w]) => { const p = g.nodeAt(a), q = g.nodeAt(b), d = U.sub(q, p), n = U.norm([-d[1], d[0], 0]), keep = w > .5 && (a === 1 || a === 4) ? 1 : 1 - .9 * e;
      G.arrow(U.add(U.add(p, U.mul(U.norm(d), .22)), U.mul(n, .09)), U.add(U.sub(q, U.mul(U.norm(d), .26)), U.mul(n, .09)), keep === 1 ? "pink" : "violet", .02 + .045 * w, A * (.5 + .5 * w) * keep); });
    G.line([1.5, .55, 0], [4.3, .55, 0], "glass", .02, A * .5); G.ball([1.5 + 2.8 * e, .55, 0], .1, "gold", A);
    G.text([2.9, .2, 0], "TRAINING EPOCH →  · SCHEMATIC", .15, { font: "mono", color: "muted", weight: 700, alpha: A }); } });
  g.select([1, 4], { color: "pink", at: 3.6, label: "stays confused: a community", fadeRest: .6 });

  s.beat("limit", "Some confusions were label ambiguities, checked with humans. The abstract gives no numbers.");
  s.shot([-.3, 2.5, 0], 14.8);
  s.fence({ pos: [-.3, -.2, -.4], w: 13.4, h: 5.8, inside: "class-level view · any architecture", outside: ["which features cause a confusion"], at: .4 });
  s.try("Fit linear probes on each ResNet-18 block for CIFAR-100, then run community detection on the confusion graph.", "1 GPU · an afternoon");
});

/* ===================== interpretable models ===================== */

/* Neural Structural Reasoner: A Brain-inspired Architecture for Reasoning over Structured Knowledge */
RUSH.scene("149065", (s) => {
  s.at("explain");
  const N = [["Ana", [-2.3, 0, 0]], ["Lyon", [0, 1.15, 0]], ["France", [2.3, .9, 0]], ["Lab", [0, -1.05, 0]], ["Spain", [2.3, -1.25, 0]]];
  const E = [[0, 1, "born_in"], [1, 2, "city_of"], [0, 3, "works_at"], [3, 4, "based_in"]];
  const g = s.graph({ nodes: N.map(([label, pos]) => ({ label, pos })), edges: E.map((e) => [e[0], e[1]]), flat: true, pos: [-2.6, 2.6, 0], nodeR: .15, label: "TOY EXAMPLE · KNOWLEDGE GRAPH", labelY: 1.95 });
  s.custom((G, lt, A) => E.forEach(([a, b, r]) => { const m = U.mix3(g.nodeAt(a), g.nodeAt(b), .5); G.text([m[0], m[1] - .24, 0], r, .15, { font: "mono", color: "muted", weight: 700, alpha: A }); }));
  const q = s.prompt({ text: "(Ana, citizen_of, ?)", title: "QUERY", pos: [3.4, 3.6, 0], w: 3.9, at: .4 });
  s.shot([.2, 2.6, 0], 12.5, { dur: 0 });

  s.beat("case", "A link query on a knowledge graph. Embedding models answer it from flat vectors, with no trace.");
  s.label({ text: "citizen_of ?", pos: [-2.6, 4.75, 0], color: "pink", size: .19, at: 2.4 }).hide({ at: 5.3 });

  s.beat("experiment", "NSR keeps the graph in its wiring. Activity runs along every candidate path at the same time.");
  s.shot([-.4, 2.6, 0], 11.5, { yaw: -6 });
  g.pulse([0, 1, 2], { color: "mint", at: .8, dur: 1.6 }); g.pulse([0, 3, 4], { color: "violet", at: .8, dur: 1.6 });
  g.pulse([0, 1, 2], { color: "mint", at: 3.2, dur: 1.6, loop: true }); g.pulse([0, 3, 4], { color: "violet", at: 3.2, dur: 1.6, loop: true });

  s.beat("result", "Paths are weighted by confidence. The active units spell out the rule. Accuracy matches baselines.");
  s.shot([.2, 2.6, 0], 12.5);
  g.select([0, 1, 2], { color: "mint", at: .5, label: "high confidence", fadeRest: .45 });
  q.answer("France", { at: 1.4, color: "mint" });
  s.label({ text: "born_in → city_of  ⇒  citizen_of", pos: [3.4, 1.75, 0], color: "mint", size: .19, at: 2.2, bg: true });
  s.label({ text: "RULE READ FROM UNIT ACTIVATIONS", pos: [3.4, 1.3, 0], color: "muted", size: .15, at: 2.4 });

  s.beat("limit", "It matches strong baselines on standard benchmarks and trains faster. It does not beat them.");
  s.shot([.2, 2.5, 0], 14.4);
  s.fence({ pos: [.2, -.1, -.4], w: 12.6, h: 5.5, inside: "standard knowledge-graph benchmarks · link prediction", outside: ["reasoning over free text"], at: .4 });
  s.try("Mine 2-hop rules on a small knowledge graph (Kinship or UMLS) and compare path voting against TransE on link prediction.", "laptop · an afternoon");
});

/* Matching-Based Few-Shot Semantic Segmentation Models Are Interpretable by Design */
RUSH.scene("150223", (s) => {
  s.at("attention");
  const R = 7, cell = .44, blob = (cx, cy, sd) => (r, c) => Math.exp(-(((c / 6 - cx) ** 2 + (r / 6 - cy) ** 2) / (2 * sd * sd)));
  const sup = s.heat({ rows: R, cols: R, cell, pos: [-3.3, 2.7, 0], picture: (r, c) => .5 * blob(.35, .55, .2)(r, c), label: "SUPPORT IMAGE + MASK", map: "none" });
  const qry = s.heat({ rows: R, cols: R, cell, pos: [2.3, 2.7, 0], picture: (r, c) => .5 * blob(.62, .4, .22)(r, c), label: "QUERY IMAGE", map: "none" });
  s.shot([-.5, 2.7, 0], 12, { dur: 0 });

  s.beat("case", "One labelled support image. The model segments the same class in a new query image.");
  sup.map((r, c) => blob(.35, .55, .15)(r, c) > .45 ? .55 : 0, { color: "gold", at: .5 });
  qry.map((r, c) => blob(.62, .4, .17)(r, c) > .4 ? .6 : 0, { color: "mint", at: 2.2, label: "PREDICTED MASK" });

  s.beat("experiment", "Inside, each query patch is scored against the support patches. AffEx reads these scores out.");
  s.shot([-.5, 2.7, 0], 11, { yaw: 5, pitch: 8 });
  const P = [[[2, 4], [3, 2]], [[3, 4], [4, 2]], [[2, 5], [4, 3]], [[3, 3], [3, 1]], [[1, 4], [2, 2]]];
  const arcs = s.custom({ at: .6, draw: (G, lt, A) => P.forEach(([[qr, qc], [sr, sc]], i) => { const a = U.add(qry.w(qry.xy(qr, qc), 0), [0, 0, .1]), b = U.add(sup.w(sup.xy(sr, sc), 0), [0, 0, .1]), c = [(a[0] + b[0]) / 2, 4.9 + i * .12, 1.2], k = U.EASE.io(U.clamp((lt - i * .35) / 1.2));
    G.curve(a, c, b, "gold", .018, A * .6, k); if (k >= 1) G.dot(U.bez(a, c, b, (G.time * .5 + i * .2) % 1), .07, "gold", A * .8); }) });
  const ml = s.label({ text: "matching scores", pos: [-.5, 5.35, 0], color: "gold", size: .19, at: 1.6, bg: true });

  s.beat("result", "Those scores are the attribution: which support patches drove the mask. It beats adapted baselines.");
  s.shot([-.5, 2.7, 0], 12);
  arcs.fadeTo(.25); ml.hide();
  sup.map((r, c) => .7 * U.hash(r * 31 + c * 17), { color: "pink", at: .3, label: "ADAPTED BASELINE · SCHEMATIC" });
  sup.map((r, c) => .75 * blob(.4, .5, .1)(r, c), { color: "mint", at: 2.9, label: "AFFEX ATTRIBUTION · SCHEMATIC" });

  s.beat("limit", "Only models that match support to query. The abstract gives no numbers for the gain.");
  s.shot([-.5, 2.6, 0], 13.6);
  s.fence({ pos: [-.5, .2, -.4], w: 11.6, h: 5.3, inside: "matching-based models · FSS benchmarks", outside: ["models without a matching step"], at: .4 });
  s.try("In a DINOv2 nearest-patch segmenter, show for each query patch its top support patch and delete it to test the mask.", "1 GPU · an afternoon");
});

/* Beyond Incremental Beam Search for Compositional Explanations of Neurons */
RUSH.scene("152763", (s) => {
  s.at("explain");
  const card = (G, p, txt, sc, c, A, w = 1.5) => {
    G.poly([[p[0] - w, p[1] - .34, 0], [p[0] + w, p[1] - .34, 0], [p[0] + w, p[1] + .34, 0], [p[0] - w, p[1] + .34, 0]], "rgba(13,11,22,.86)", U.rgba(c, .8), A, .018);
    G.text([p[0], p[1] + .08, .02], txt, .23, { font: "mono", weight: 700, color: "text", alpha: A });
    G.line([p[0] - w + .15, p[1] - .22, .02], [p[0] - w + .15 + (2 * w - .3) * sc, p[1] - .22, .02], c, .07, A);
  };
  const X = (G, p, A) => { G.line([p[0] - .2, p[1] - .2, .05], [p[0] + .2, p[1] + .2, .05], "red", .05, A); G.line([p[0] - .2, p[1] + .2, .05], [p[0] + .2, p[1] - .2, .05], "red", .05, A); };
  const a = [-3.4, 4.5, 0], b = [0, 4.5, 0], c = [3.4, 4.5, 0], ac = [-3.4, 2.9, 0], bn = [1.7, 2.9, 0], top = [-.85, .95, 0];
  s.label({ text: "TOY EXAMPLE · BAR = ALIGNMENT WITH THE NEURON", pos: [0, 5.3, 0], color: "muted", size: .16 });
  s.custom((G, lt, A) => { card(G, a, "A", .5, "violet", A, .8); card(G, b, "B", .3, "violet", A, .8); card(G, c, "C", .2, "violet", A, .8); });
  s.shot([0, 3.2, 0], 12, { dur: 0 });

  s.beat("case", "Beam search builds a neuron's formula one concept at a time. Weak partial formulas are dropped.");
  const drop = s.custom({ at: 1.2, draw: (G, lt, A) => { X(G, [b[0] + 1.1, b[1], 0], A * fadeIn(lt)); G.text([b[0], b[1] - .6, 0], "dropped", .16, { font: "mono", color: "red", weight: 700, alpha: A * fadeIn(lt) }); } });
  s.custom({ at: 2.4, draw: (G, lt, A) => { G.arrow([a[0], a[1] - .4, 0], [ac[0], ac[1] + .4, 0], "violet", .03, A, fadeIn(lt, .8)); card(G, ac, "A OR C", .58, "violet", A * fadeIn(lt - .6)); G.text([ac[0], ac[1] - .62, 0], "incremental: best found", .16, { font: "mono", color: "violet", weight: 700, alpha: A * fadeIn(lt - 1.2) }); } });

  s.beat("experiment", "The new search also joins whole formulas, and merges formulas that compute the same function.");
  s.shot([0, 3.0, 0], 12, { yaw: 4 });
  drop.hide({ at: .3 });
  s.custom({ at: .8, draw: (G, lt, A) => {
    G.arrow([b[0] + .3, b[1] - .4, 0], [bn[0] - .5, bn[1] + .4, 0], "gold", .03, A, fadeIn(lt, .8)); G.arrow([c[0] - .3, c[1] - .4, 0], [bn[0] + .5, bn[1] + .4, 0], "gold", .03, A, fadeIn(lt - .2, .8));
    card(G, bn, "B AND NOT C", .45, "gold", A * fadeIn(lt - .8));
    G.text([bn[0], bn[1] - .62, 0], "A OR C ≡ C OR A: one beam slot, not two", .16, { font: "mono", color: "gold", weight: 700, alpha: A * fadeIn(lt - 2.2) });
  } });

  s.beat("result", "It finds formulas with higher alignment at a similar runtime, and more of the optimal ones.");
  s.shot([0, 2.8, 0], 12.5);
  s.custom({ at: .5, draw: (G, lt, A) => {
    G.arrow([ac[0] + .6, ac[1] - .85, 0], [top[0] - .9, top[1] + .4, 0], "mint", .03, A, fadeIn(lt, .8)); G.arrow([bn[0] - .6, bn[1] - .85, 0], [top[0] + .9, top[1] + .4, 0], "mint", .03, A, fadeIn(lt, .8));
    card(G, top, "A OR (B AND NOT C)", U.lerp(0, .93, U.EASE.out(U.clamp(lt - 1))), "mint", A * fadeIn(lt - .7), 2.2);
    G.text([top[0] + 2.5, top[1], 0], "higher alignment", .19, { font: "mono", color: "mint", weight: 700, align: "left", alpha: A * fadeIn(lt - 2) });
  } });

  s.beat("limit", "Shown on language and vision tasks. The abstract gives no numbers for the gain.");
  s.shot([0, 2.8, 0], 14);
  s.fence({ pos: [0, .2, -.4], w: 12.4, h: 5.5, inside: "NLP + vision neurons · runtime comparable", outside: ["formulas too long to check for optimality"], at: .4 });
  s.try("For ResNet-18 units and Broden concept masks, compare incremental beam search with search that also joins beam pairs.", "1 GPU · 1 day");
});

/* Symb-xMIL: Symbolic Explanations for Multiple Instance Learning in Digital Pathology */
RUSH.scene("152976", (s) => {
  s.at("explain");
  const two = (r, c) => Math.max(Math.exp(-(((c / 8 - .28) ** 2 + (r / 8 - .3) ** 2) / .025)), .85 * Math.exp(-(((c / 8 - .72) ** 2 + (r / 8 - .68) ** 2) / .03)));
  const h = s.heat({ rows: 9, cols: 9, cell: .4, pos: [-3.3, 2.7, 0], picture: "scatter", label: "SLIDE = BAG OF TILES · ONE LABEL", map: "none" });
  s.shot([-3.3, 2.6, 0], 9, { dur: 0 });

  s.beat("case", "A heatmap shows where a tumour model looks on a slide. It does not show how regions combine.");
  h.map(two, { color: "pink", at: .6, label: "ATTRIBUTION HEATMAP" });
  s.label({ text: "A", pos: [-4.1, 3.45, .4], size: .34, at: 2.4, bg: true }); s.label({ text: "B", pos: [-2.5, 1.95, .4], size: .34, at: 2.7, bg: true });
  s.label({ text: "A and B?  A or B?  A without B?", pos: [-3.3, .5, 0], color: "pink", size: .21, at: 3.2 }).hide({ at: 5.4 });

  s.beat("experiment", "Symb-xMIL scores how closely the model's output follows each rule: AND, OR, NOT over features.");
  s.shot([-.3, 2.7, 0], 12.5, { yaw: -5 });
  const rules = ["A AND B", "A OR B", "A AND NOT B"], sc = [.35, .55, .92];
  const rl = s.custom({ at: .8, draw: (G, lt, A, self) => {
    G.text([2.9, 4.5, 0], "RULE ALIGNMENT · TOY EXAMPLE", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
    rules.forEach((r, i) => { const y = 3.7 - i * .95, k = U.EASE.out(U.clamp((lt - .5 - i * .6) / 1.2)), best = i === 2 && self.best ? U.clamp(lt - self.best) : 0, col = best > 0 ? "mint" : "violet";
      G.text([1.0, y + .2, 0], r, .23, { font: "mono", weight: 700, align: "left", color: col, alpha: A });
      const x1 = 1.0 + 3.8 * sc[i] * k + .02; G.poly([[1.0, y - .27, 0], [x1, y - .27, 0], [x1, y - .07, 0], [1.0, y - .07, 0]], U.rgba(col, .75), U.rgba(col, 1), A); });
  } });

  s.beat("result", "On synthetic bags it recovers the planted rule. On tumour slides the best rules expose model errors.");
  s.shot([-.3, 2.7, 0], 12.5);
  rl.best = 5.3;
  s.label({ text: "best-aligned rule: the model's logic", pos: [2.9, .75, 0], color: "mint", size: .19, at: 1.2, bg: true });

  s.beat("limit", "Clinical tests: one tumour detection task and one HPV task on a head and neck cancer cohort.");
  s.shot([-.3, 2.6, 0], 14.2);
  s.fence({ pos: [-.3, 0, -.4], w: 12.4, h: 5.5, inside: "synthetic MIL · tumour detection · HPV on TCGA-HNSCC", outside: ["other cohorts"], at: .4 });
  s.try("Build synthetic MNIST bags labelled by 'has a 3 AND NOT a 7', train attention-MIL, and score candidate rules against it.", "1 GPU · an afternoon");
});

/* From Post-Hoc to Ante-Hoc: Consistently Explainable Semi-Supervised Time Series Classification */
RUSH.scene("154078", (s) => {
  s.at("input");
  const W = 7, x0 = -1.2 - W / 2, win = [[.24, .4], [.62, .75]];
  const sg = s.signal({ channels: 4, w: W, head: false, pos: [-1.2, 3.0, 0], label: "INPUT TIME SERIES" });
  s.shot([-1.2, 2.8, 0], 10, { dur: 0 });

  s.beat("case", "A post-hoc map marks two windows as important. Nothing makes the classifier rely on them.");
  win.forEach(([a, b], i) => sg.burst({ from: a, to: b, color: "violet", at: .8 + i * .5, label: i ? "" : "post-hoc attribution" }));
  const cl = s.label({ text: "classifier still reads everything", pos: [-1.2, .95, 0], color: "pink", size: .19, at: 2.6 });

  s.beat("experiment", "A small gate learns these masks. A student model is distilled to predict from gated input only.");
  s.shot([-1.2, 2.8, 0], 10, { yaw: 6 });
  cl.hide(); sg.clear({ at: .4, type: "burst" });
  win.forEach(([a, b], i) => sg.burst({ from: a, to: b, color: "mint", at: .6, label: i ? "" : "gate: keep" }));
  const dark = [[0, .24], [.4, .62], [.75, 1]];
  s.custom({ at: 1.2, draw: (G, lt, A) => dark.forEach(([a, b], i) => { const k = U.EASE.out(U.clamp(lt - i * .3)); G.poly([[x0 + a * W, 1.85, .06], [x0 + (a + (b - a) * k) * W, 1.85, .06], [x0 + (a + (b - a) * k) * W, 4.4, .06], [x0 + a * W, 4.4, .06]], "rgba(7,6,11,.86)", U.rgba("red", .35), A); if (i === 1) G.text([x0 + (a + b) / 2 * W, 3.0, .1], "gated out", .17, { font: "mono", color: "muted", weight: 700, alpha: A * k }); }) });
  s.label({ text: "student = teacher's prediction", pos: [-1.2, .95, 0], color: "mint", size: .19, at: 3, bg: true });

  s.beat("result", "The student needs about 20 to 45% of the input features and stays competitive in accuracy.");
  s.shot([.6, 2.8, 0], 13);
  s.stat({ text: "20–45%", sub: "OF FEATURES KEPT\nACCURACY COMPETITIVE", pos: [5.0, 3.5, 0], size: .7, at: .8 });
  s.label({ text: "MIT-BIH ECG: 10–20% KEPT", pos: [5.0, 1.75, 0], color: "mint", size: .17, at: 2.4 });

  s.beat("limit", "Eight datasets. Agreement with expert-marked regions was checked on one ECG set only.");
  s.shot([.6, 2.6, 0], 14.6);
  s.fence({ pos: [.6, .2, -.4], w: 12.8, h: 5.2, inside: "8 datasets · 4 label ratios · 5 seeds", outside: ["expert saliency beyond MIT-BIH"], at: .4 });
  s.try("Take a trained 1D-CNN on ECG5000, keep only the top 20% of points by integrated gradients, and retrain a student on them.", "laptop · 2 hours");
});

/* Black-box model classification under the discriminative factorization */
RUSH.scene("154419", (s) => {
  s.at("output");
  const bx = [-4.6, 2.6, 0];
  const box = s.custom((G, lt, A) => { G.box([bx[0], 1.9, 0], 1.7, 1.4, .8, "dim", A); G.text([bx[0], 2.6, .5], "API", .3, { weight: 700, alpha: A }); G.text([bx[0], 3.65, 0], "WHICH KIND OF MODEL?", .16, { font: "mono", color: "muted", weight: 700, alpha: A }); });
  const c = s.cloud({ pos: [0, 2.6, 0], spin: 0, scale: 1.2, label: "ONE POINT = ONE MODEL, FROM ITS EMBEDDED ANSWERS", labelY: 1.5, at: 1.6, groups: [
    { n: 40, at: [-.2, 0, 0], spread: .55, color: "violet", label: "class A" }, { n: 40, at: [.2, .1, 0], spread: .55, color: "blue", label: "class B" }] });
  s.shot([-2.2, 2.6, 0], 10.5, { dur: 0 });

  s.beat("case", "Behind an API you see only answers. With a poor query set, two model classes look the same.");
  for (let i = 0; i < 3; i++) { s.orb({ from: [-7.2, 2.2 + i * .4, 0], to: [bx[0] - .9, 2.6, 0], color: "gold", at: .3 + i * .4, dur: .9, arc: .3 }).hide({ at: 1.3 + i * .4 }); s.orb({ from: [bx[0] + .9, 2.6, 0], to: [-.6, 2.4 + i * .3, 0], color: "violet", at: 1.3 + i * .4, dur: 1, arc: .4 }).hide({ at: 2.4 + i * .4 }); }
  const ql = s.label({ text: "queries", pos: [-6.6, 3.5, 0], color: "gold", size: .17, at: .3 });

  s.beat("experiment", "The discriminative factorization scores a query set by how far it pulls the classes apart.");
  s.shot([-1.6, 2.6, 0], 10.5, { yaw: 6 });
  c.arrange([{ at: [-1.1, 0, 0], spread: .42 }, { at: [1.1, .1, 0], spread: .42 }], { at: 1, dur: 2.4 });
  for (let i = 0; i < 5; i++) s.orb({ from: [-7.2, 2 + i * .3, 0], to: [bx[0] - .9, 2.6, 0], color: "gold", at: .4 + i * .35, dur: .9, arc: .3 }).hide({ at: 1.4 + i * .35 });
  s.label({ text: "good query set: classes separate", pos: [0, 4.6, 0], color: "mint", size: .19, at: 3.4, bg: true }).hide({ at: 5.4 });

  s.beat("result", "Failure probability falls exponentially with the query budget. On 3 tasks the fitted rate matches.");
  s.shot([1.9, 2.6, 0], 12.5);
  box.hide(); ql.hide();
  s.plot({ pos: [3.2, 1.2, 0], w: 3.6, h: 2.5, x: "QUERY BUDGET", y: "P(CHANCE-LEVEL RESULT)", title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => .95 * Math.exp(-1.2 * x), color: "pink", label: "weak set", w: .03 }, { fn: (x) => .95 * Math.exp(-5.5 * x), color: "mint", label: "good set", labelDy: -.1 }] });
  s.stat({ text: "3", sub: "AUDITING TASKS\nDECAY RATE PREDICTED", pos: [0, 5.2, 0], size: .5, at: 2.6 });

  s.beat("limit", "Three auditing tasks. The abstract does not name the models or give error rates.");
  s.shot([1.2, 2.7, 0], 15.4);
  s.fence({ pos: [1.2, .1, -.4], w: 13.6, h: 5.8, inside: "3 auditing tasks", outside: ["properties with no known classes"], at: .4 });
  s.try("Embed answers of 10 small open models to 50 prompts, then test how well subsets of prompts separate base from fine-tuned.", "1 GPU · an afternoon");
});

/* Interpreting Neural Combinatorial Optimization via Evolving Programmatic Bottlenecks */
RUSH.scene("155074", (s) => {
  s.at("explain");
  const gt = s.gate({ pos: [0, 2.6, 0], input: "route state", inputLabel: "ONE STEP OF A ROUTING PROBLEM", concepts: ["nearest", "savings", "sweep", "2-opt"], values: [0, 0, 0, 0], name: "PROGRAM BANK · TOY NAMES", output: "next city", outputLabel: "ACTION" });
  s.shot([0, 2.9, 0], 11.5, { dur: 0 });

  s.beat("case", "A neural solver picks the next city at each step. Its policy is a black box.");
  gt.leak({ label: " ", color: "violet", at: .8 });
  s.label({ text: "neural solver: no readable rule", pos: [0, 5.45, 0], color: "violet", size: .2, at: 1.4, bg: true }).hide({ at: 5.6 });

  s.beat("experiment", "An LLM evolves a bank of short programs. A router mixes their action proposals at each step.");
  s.shot([0, 2.8, 0], 11, { yaw: -5 });
  gt.clear({ at: .3, type: "leak" });
  [.7, .4, .2, .3].forEach((v, i) => gt.intervene(i, v, { at: 1 + i * .55, label: i === 0 ? "LLM writes" : "", hold: 1.5 }));
  gt.out("next city", { color: "mint", at: 3.6 });

  s.beat("result", "The program mix largely matches the solver. The mix shifts between early and late steps.");
  s.shot([0, 2.7, 0], 11.5);
  const st = s.label({ text: "EARLY IN THE SEARCH", pos: [0, .75, 0], color: "mint", size: .22, at: .3, bg: true });
  [.85, .3, .15, .1].forEach((v, i) => gt.setc(i, v, { at: .3 }));
  [.15, .25, .35, .9].forEach((v, i) => gt.setc(i, v, { at: 2.8, dur: 1.2 }));
  st.say("LATE IN THE SEARCH", { at: 2.8 });
  s.label({ text: "A MIX OF CLASSIC HEURISTIC VARIANTS", pos: [0, 4.75, 0], color: "muted", size: .16, at: 1 });

  s.beat("limit", "The portfolio approximates the solver's behaviour. The abstract gives no size for the gap.");
  s.shot([0, 2.6, 0], 13.6);
  s.fence({ pos: [0, .2, -.4], w: 11.8, h: 5, inside: "neural combinatorial optimization solvers", outside: ["the solver's internal mechanism"], at: .4 });
  s.try("Distil a pretrained attention TSP solver into a softmax mix of nearest-neighbour, farthest-insertion and 2-opt moves.", "1 GPU · 1 day");
});

/* CoLaX: Context-Aware Local Explanations for Time Series Classification */
RUSH.scene("155599", (s) => {
  s.at("explain");
  const W = 9, x0 = -W / 2, B = [[.14, .26], [.68, .8]], bx = B.map(([a, b]) => x0 + (a + b) / 2 * W);
  const sg = s.signal({ channels: 1, w: W, head: false, pos: [0, 3.7, 0], scale: 1, label: "TOY EXAMPLE · ONE TIME SERIES" });
  const bar = [0, 1].map((i) => s.bars({ pos: [bx[i], .7, 0], h: 1.5, w: .7, max: 1, items: [{ label: "IMPORTANCE", v: .6, color: "violet", text: " " }], at: 2.2 + i * .3 }));
  s.shot([0, 2.7, 0], 11.5, { dur: 0 });

  s.beat("case", "The same blip appears early and late in one series. A local explainer scores both the same.");
  B.forEach(([a, b], i) => sg.burst({ from: a, to: b, color: "violet", at: .7 + i * .5, label: i ? "same blip" : "blip" }));

  s.beat("experiment", "CoLaX conditions the score of each local pattern on the global context of the whole series.");
  s.shot([0, 2.8, 0], 11.5, { yaw: -5 });
  s.custom({ at: .6, draw: (G, lt, A) => { const k = U.EASE.io(U.clamp(lt / 1.4));
    G.curve([x0, 4.55, 0], [0, 5.5, 0], [x0 + W, 4.55, 0], "gold", .03, A, k); G.text([0, 5.25, 0], "global context", .19, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true });
    bx.forEach((x, i) => G.arrow([0, 2.6, 0], [x, 2.3, 0], "gold", .03, A, U.clamp(lt - 1.6 - i * .3))); G.dot([0, 2.6, 0], .12, "gold", A * U.clamp(lt - 1.4)); } }).hide({ at: 5.4 });

  s.beat("result", "The scores now differ with context. Explanations are more faithful and more stable than baselines.");
  s.shot([0, 2.7, 0], 11.5);
  bar[0].setv(0, .12, { at: .6, color: "dim", text: " " }); bar[1].setv(0, .95, { at: .6, color: "mint", text: " " });
  s.custom({ at: .7, draw: (G, lt, A) => { const k = fadeIn(lt), a = x0 + B[1][0] * W, b = x0 + B[1][1] * W; G.path([[a, 3.2, .05], [b, 3.2, .05], [b, 4.2, .05], [a, 4.2, .05], [a, 3.2, .05]], "mint", .045, A * k); G.text([bx[1], 2.75, 0], "matters here", .19, { font: "mono", color: "mint", weight: 700, alpha: A * k, bg: true }); G.text([bx[0], 2.75, 0], "not here", .19, { font: "mono", color: "muted", weight: 700, alpha: A * k, bg: true }); } });

  s.beat("limit", "The abstract names no datasets and gives no numbers for faithfulness or stability.");
  s.shot([0, 2.6, 0], 13.2);
  s.fence({ pos: [0, .1, -.4], w: 11.4, h: 5.6, inside: "time series classifiers · post-hoc", outside: ["other data types"], at: .4 });
  s.try("Plant the same spike at two positions in synthetic series where only the late one sets the label. Run occlusion and SHAP.", "laptop · 1 hour");
});

/* ===================== model explanations ===================== */

/* Explanation Multiplicity in SHAP: Characterization and Assessment */
RUSH.scene("139691", (s) => {
  s.at("explain");
  const V = [[.5, .9, .3, .75, .2], [.55, .6, .35, .92, .15], [.3, .8, .6, .7, .25], [.62, .55, .3, .85, .2]];
  const b = s.bars({ pos: [-3.3, 1.1, 0], gap: 1.0, w: .55, h: 2.5, max: 1, title: "SHAP VALUES · TOY EXAMPLE", items: V[0].map((v, i) => ({ label: "x" + (i + 1), v, color: "violet", text: " " })) });
  V[0].forEach((v, i) => b.setv(i, v, { at: 0, text: " " }));
  const run = s.label({ text: "RUN 1 · top feature: x2", pos: [-3.3, 5.15, 0], size: .21, bg: true, at: 1.2 });
  const go = (k, at, c) => V[k].forEach((v, i) => b.setv(i, v, { at, text: " ", color: c && i === V[k].indexOf(Math.max(...V[k])) ? c : "violet" }));
  s.shot([-3.3, 3.0, 0], 8.5, { dur: 0 });

  s.beat("case", "Run SHAP twice on the same model and the same input. The top-ranked feature changes.");
  go(1, 2.8, "pink"); run.say("RUN 2 · top feature: x4", { at: 2.8, color: "pink" });

  s.beat("experiment", "Two seeds are varied one at a time: the model's training seed and the explainer's sampling seed.");
  s.shot([-.8, 2.8, 0], 12, { yaw: -5 });
  const turn = [1, 3.2];
  s.custom({ at: .4, draw: (G, lt, A) => [["MODEL SEED", 3.7, 0], ["EXPLAINER SEED", 2.0, 1]].forEach(([nm, y, j]) => { const an = 1.2 + 2.2 * U.EASE.io(U.clamp((lt + .4 - turn[j]) / .8)), c = [1.4, y, 0], pts = [];
    for (let i = 0; i <= 28; i++) pts.push([c[0] + Math.cos(i / 28 * TAU) * .42, c[1] + Math.sin(i / 28 * TAU) * .42, 0]);
    G.path(pts, "gold", .035, A); G.line(c, [c[0] + Math.cos(an) * .36, c[1] + Math.sin(an) * .36, 0], "gold", .05, A); G.ball(c, .07, "gold", A);
    G.text([2.1, y, 0], nm, .2, { font: "mono", color: "gold", weight: 700, align: "left", alpha: A }); }) }).hide({ at: 5.5 });
  go(2, turn[0] + .3); run.say("new model seed", { at: turn[0] + .3, color: "gold" });
  go(3, turn[1] + .3); run.say("new explainer seed", { at: turn[1] + .3, color: "gold" });

  s.beat("result", "Small data: the model seed dominates. At scale: the explainer seed. ℓ2 distance misses the rank flips.");
  s.shot([-.9, 2.8, 0], 12);
  run.say("single run = one draw", { at: .3, color: "pink" });
  s.custom({ at: .5, draw: (G, lt, A) => { const x0 = .6, L = 3.6;
    G.text([x0 + L / 2, 4.6, 0], "SOURCE OF DISAGREEMENT · SCHEMATIC", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    [["SMALL DATA", 3.7, .72], ["AT SCALE", 2.5, .26]].forEach(([nm, y, f], j) => { const k = U.EASE.out(U.clamp(lt - .4 - j * .8)), m = x0 + L * f * k, e = x0 + L * k;
      G.text([x0, y + .38, 0], nm, .19, { font: "mono", weight: 700, align: "left", alpha: A });
      G.poly([[x0, y - .16, 0], [m, y - .16, 0], [m, y + .16, 0], [x0, y + .16, 0]], U.rgba("violet", .85), null, A); G.poly([[m, y - .16, 0], [e, y - .16, 0], [e, y + .16, 0], [m, y + .16, 0]], U.rgba("blue", .85), null, A); });
    G.text([x0, 1.75, 0], "■ model seed", .18, { font: "mono", color: "violet", weight: 700, align: "left", alpha: A }); G.text([x0 + 1.9, 1.75, 0], "■ explainer seed", .18, { font: "mono", color: "blue", weight: 700, align: "left", alpha: A });
  } });

  s.beat("limit", "Better samplers do not remove the rank flips. Deterministic variants estimate a different quantity.");
  s.shot([-.9, 2.9, 0], 13.2);
  s.fence({ pos: [-.9, .3, -.4], w: 11.6, h: 5.35, inside: "several datasets · model classes · samplers", outside: ["attribution methods other than SHAP"], at: .4 });
  s.try("Run KernelSHAP 20 times on one XGBoost prediction with different seeds. Count how often the top-3 features change.", "laptop · 1 hour");
});

/* CounterFlowNet: From Minimal Changes to Meaningful Counterfactual Explanations */
RUSH.scene("148627", (s) => {
  s.at("explain");
  const F = [["AGE", "41"], ["INCOME", "30k"], ["DEBT", "12k"], ["EDUCATION", "BSc"], ["JOB", "temp"]], cx = (i) => -4.4 + i * 2.2;
  s.label({ text: "TOY EXAMPLE · ONE LOAN APPLICANT", pos: [0, 5.0, 0], color: "muted", size: .17 });
  s.custom((G, lt, A, self, T) => {
    F.forEach(([nm, v], i) => { let val = v, c = "glass", note = "", nc = "gold";
      if (i === 0 && T > 1.6 && T < 5.7) { val = "33"; c = "pink"; note = "closest flip"; nc = "pink"; }
      if (i === 0 && T >= 6.3) { c = "gold"; note = "LOCKED"; }
      if (i === 1 && T >= 7.5) { val = "38k"; c = T >= 11.4 ? "mint" : "gold"; note = "step 1"; nc = c; }
      if (i === 2 && T >= 9.1) { val = "8k"; c = T >= 11.4 ? "mint" : "gold"; note = "step 2"; nc = c; }
      const x = cx(i), y = 3.6;
      G.poly([[x - .95, y - .55, 0], [x + .95, y - .55, 0], [x + .95, y + .55, 0], [x - .95, y + .55, 0]], "rgba(13,11,22,.86)", U.rgba(c, c === "glass" ? .4 : .95), A, c === "glass" ? .014 : .03);
      G.text([x, y + .3, .02], nm, .14, { font: "mono", color: "muted", weight: 700, alpha: A }); G.text([x, y - .1, .02], val, .3, { font: "mono", weight: 700, color: c === "glass" ? "text" : c, alpha: A });
      if (note) G.text([x, y - .85, 0], note, .17, { font: "mono", color: nc, weight: 700, alpha: A });
      G.line([x, y - (note ? 1.1 : .6), 0], [0, 1.95, 0], c === "glass" ? "glass" : c, .014, A * .35, false); });
    const ok = T >= 11.6, q = T > 2.4 && T < 5.7;
    G.text([0, 1.5, 0], ok ? "LOAN: APPROVED" : q ? "APPROVED, IF AGE = 33" : "LOAN: DENIED", .36, { weight: 700, color: ok ? "mint" : q ? "pink" : "red", alpha: A, bg: true, glow: true });
    if (q) G.text([0, .85, 0], "but nobody can lower their age", .19, { font: "mono", color: "pink", weight: 700, alpha: A });
  });
  s.shot([0, 2.9, 0], 12.5, { dur: 0 });

  s.beat("case", "The closest change that flips this loan decision lowers the age. Nobody can act on that.");

  s.beat("experiment", "CounterFlowNet edits one feature per step with a GFlowNet. An action mask enforces the constraints.");
  s.shot([0, 2.9, 0], 12, { yaw: 5 });
  s.orb({ from: [-6, 5, 0], to: [cx(1), 4.2, 0], color: "gold", at: 1.2, dur: .9 }).hide({ at: 2.2 });
  s.orb({ from: [cx(1), 4.2, 0], to: [cx(2), 4.2, 0], color: "gold", at: 2.8, dur: .9 }).hide({ at: 3.8 });

  s.beat("result", "It samples sparse, plausible counterfactuals. All constraints hold on the 8 datasets tested.");
  s.shot([0, 2.7, 0], 12.5);
  s.stat({ text: "8", sub: "DATASETS · 2 PROTOCOLS\nCONSTRAINTS FULLY SATISFIED", pos: [4.0, 1.6, 0], size: .55, at: 1.6 });
  s.label({ text: "2 of 5 features changed", pos: [-4.2, 1.5, 0], color: "mint", size: .19, at: 1.2 });

  s.beat("limit", "Tabular data only. The abstract reports better trade-offs than baselines, without numbers.");
  s.shot([0, 2.6, 0], 14);
  s.fence({ pos: [0, .3, -.4], w: 12.4, h: 5.2, inside: "8 tabular datasets · 2 evaluation protocols", outside: ["images, text"], at: .4 });
  s.try("On the Adult dataset, find the nearest counterfactual with DiCE, then forbid age and race edits and compare sparsity.", "laptop · 2 hours");
});

/* Amortized Linear-time Exact Shapley Value for Product-Kernel Methods */
RUSH.scene("149276", (s) => {
  s.at("explain");
  const n = 5, cx = (i) => -3.4 + i * 1.9;
  s.custom((G, lt, A, self, T) => {
    G.text([-5.3, 3.7, 0], "k(x, x′) =", .3, { font: "mono", weight: 700, alpha: A });
    for (let i = 0; i < n; i++) { const x = cx(i), off = i === 2 && T > 6.5, sweep = T > 11.5 ? U.clamp(1 - Math.abs(((T - 11.5) * 2.2) % (n + 2) - 1 - i)) : 0, c = off ? "gold" : sweep > .1 ? "mint" : "violet";
      G.poly([[x - .6, 3.15, 0], [x + .6, 3.15, 0], [x + .6, 4.25, 0], [x - .6, 4.25, 0]], U.rgba(c, .12 + .25 * sweep), U.rgba(c, .9), A, .025);
      G.text([x, 3.7, .02], off ? "1" : "k" + "₁₂₃₄₅"[i], .36, { font: "mono", weight: 700, color: off ? "gold" : "text", alpha: A });
      G.text([x, 4.55, 0], "FEATURE " + (i + 1), .14, { font: "mono", color: "muted", weight: 700, alpha: A });
      if (i < n - 1) G.text([x + .95, 3.7, 0], "×", .3, { font: "mono", color: "muted", weight: 700, alpha: A });
      if (off) G.text([x, 2.8, 0], "feature 3 removed", .18, { font: "mono", color: "gold", weight: 700, alpha: A * U.clamp(T - 6.5), bg: true }); }
  });
  s.label({ text: "A PRODUCT KERNEL: ONE FACTOR PER FEATURE", pos: [.4, 5.15, 0], color: "muted", size: .17 });
  const st = s.stat({ text: "2ᵈ", sub: "COALITIONS FOR EXACT SHAPLEY\nSO METHODS SAMPLE AND APPROXIMATE", pos: [.4, 1.7, 0], size: .7, color: "pink", at: 1.6 });
  s.shot([-.3, 2.9, 0], 13, { dur: 0 });

  s.beat("case", "Exact Shapley values need every coalition of features. Kernel explainers therefore approximate.");

  s.beat("experiment", "With a product kernel, removing a feature means setting its factor to 1. No sampling is needed.");
  s.shot([-.3, 3.0, 0], 12, { yaw: -5 });
  s.orb({ from: [cx(2), 5.6, 0], to: [cx(2), 4.3, 0], color: "gold", at: .4, dur: .7, arc: 0 }).hide({ at: 1.2 });
  st.fadeTo(.3, { at: .3 });

  s.beat("result", "Shared recursions reuse terms across features: exact values for all d features in quadratic time.");
  s.shot([-.3, 2.9, 0], 13);
  st.fadeTo(1, { at: .3 });
  st.change("O(d²)", { sub: "EXACT SHAPLEY · ALL d FEATURES\nAMORTIZED LINEAR TIME PER FEATURE", color: "mint", at: .6 });

  s.beat("limit", "Only for kernels that factorize over features. The abstract reports no timings or experiments.");
  s.shot([-.3, 2.8, 0], 14.2);
  s.fence({ pos: [-.3, .4, -.4], w: 12.4, h: 5.2, inside: "product kernels · also MMD and HSIC", outside: ["kernels that do not factorize"], at: .4 });
  s.try("For an RBF kernel ridge model with 10 features, compute Shapley values by brute force with the factor-to-1 removal rule.", "laptop · 1 hour");
});

/* Causal Concept Explanations for Deep Neural Models */
RUSH.scene("149967", (s) => {
  s.at("explain");
  const gt = s.gate({ pos: [0, 3.3, 0], input: "image", inputLabel: "TOY EXAMPLE", concepts: ["beak", "wing", "water"], values: [.7, .6, .9], name: "CONCEPTS", output: "gull", outputLabel: "OUTPUT" });
  s.shot([0, 3.1, 0], 11.5, { dur: 0 });

  s.beat("case", "The concept water fires whenever the model says gull. Change it by hand: the output stays.");
  gt.intervene(2, .08, { at: 2.4, label: "set to low", hold: 2.4 });
  gt.out("gull", { at: 3.2, color: "pink" });
  const c1 = s.label({ text: "fires with the output, does not drive it", pos: [0, 1.45, 0], color: "pink", size: .2, at: 3.6, bg: true });

  s.beat("experiment", "CCW-Net trains the concept embeddings with a mediation objective on counterfactual concept values.");
  s.shot([0, 3.0, 0], 11, { yaw: 5 });
  c1.hide(); gt.setc(2, .9, { at: .2 }); gt.out("gull", { at: .3 });
  gt.intervene(0, .1, { at: 1, label: "sampled by a flow", hold: 1.1 }); gt.out("tern", { at: 1.5, color: "gold" }); gt.setc(0, .7, { at: 2.6 }); gt.out("gull", { at: 2.8 });
  gt.intervene(1, .15, { at: 3.3, hold: 1.1 }); gt.out("tern", { at: 3.8, color: "gold" }); gt.setc(1, .6, { at: 4.8 }); gt.out("gull", { at: 5, color: "mint" });

  s.beat("result", "After training, each concept's credit is necessary, sufficient, and independent of the others.");
  s.shot([0, 2.7, 0], 12);
  gt.setc(2, .04, { at: .5, dur: 1.2 });
  [["NECESSARY", "irrelevant concept: zero effect"], ["SUFFICIENT", "relevant concepts rebuild the output"], ["INDEPENDENT", "the effects add up linearly"]].forEach(([a, b], i) => {
    s.label({ text: "✓ " + a, pos: [-2.2, 1.55 - i * .48, 0], color: "mint", size: .2, align: "right", at: 1 + i * .7 }); s.label({ text: b, pos: [-1.9, 1.55 - i * .48, 0], color: "muted", size: .18, align: "left", at: 1.1 + i * .7 }); });

  s.beat("limit", "Evaluated on aircraft control, driving and fine-grained images. The abstract gives no numbers.");
  s.shot([0, 2.6, 0], 13.6);
  s.fence({ pos: [0, .1, -.4], w: 11.8, h: 5.2, inside: "aircraft control · driving · fine-grained images", outside: ["concepts nobody labelled"], at: .4 });
  s.try("In a CUB concept bottleneck model, set each concept to its dataset mean and record how often the class changes.", "1 GPU · an afternoon");
});

/* Interpretability-by-Design with Accurate Locally Additive Models and Conditional Feature Effects */
RUSH.scene("150129", (s) => {
  s.at("explain");
  const pl = s.plot({ pos: [-5.2, 1.3, 0], w: 4.4, h: 2.8, x: "FEATURE x (TOY EXAMPLE)", y: "EFFECT ON PREDICTION", noTicks: true, manual: true, series: [
    { fn: (x) => .5 + .08 * Math.sin(3 * x), color: "violet", label: "one curve", w: .035 },
    { fn: (x) => .12 + .78 * x * x, color: "mint", label: "age ≤ 50" },
    { fn: (x) => .85 - .7 * Math.sqrt(x), color: "blue", label: "age > 50", labelDy: -.1 }] });
  s.shot([-2.6, 2.8, 0], 9.5, { dur: 0 });

  s.beat("case", "An additive model gives each feature one curve. If the effect depends on age, one curve underfits.");
  pl.line(0, { at: .8 });
  const c1 = s.label({ text: "GAM: the two groups cancel out", pos: [-3, .45, 0], color: "pink", size: .2, at: 2.8 });

  s.beat("experiment", "CALMs keep several curves per feature. A threshold on another feature decides which one applies.");
  s.shot([-1, 2.8, 0], 12.5, { yaw: -4 });
  c1.hide(); pl.clear({ at: .3, type: "draw" }); pl.line(1, { at: .8 }); pl.line(2, { at: 1.8 });
  s.custom({ at: 2.2, draw: (G, lt, A) => { const k = fadeIn(lt), c = [3.2, 3.9, 0];
    G.poly([[c[0] - 1.1, c[1], 0], [c[0], c[1] + .5, 0], [c[0] + 1.1, c[1], 0], [c[0], c[1] - .5, 0]], U.rgba("gold", .12), U.rgba("gold", .9), A * k, .025);
    G.text([c[0], c[1], .02], "age ≤ 50 ?", .2, { font: "mono", weight: 700, color: "gold", alpha: A * k });
    G.arrow([c[0] - .6, c[1] - .35, 0], [2.3, 2.65, 0], "mint", .03, A, U.clamp(lt - .8)); G.arrow([c[0] + .6, c[1] - .35, 0], [4.1, 2.65, 0], "blue", .03, A, U.clamp(lt - 1.1));
    G.text([2.3, 2.35, 0], "curve 1", .19, { font: "mono", weight: 700, color: "mint", alpha: A * U.clamp(lt - 1.2) }); G.text([4.1, 2.35, 0], "curve 2", .19, { font: "mono", weight: 700, color: "blue", alpha: A * U.clamp(lt - 1.5) });
  } });

  s.beat("result", "Accuracy is above GAMs and close to GA2Ms. Every effect is still a 1D curve that can be audited.");
  s.shot([-1, 2.6, 0], 12.5);
  s.custom({ at: .5, draw: (G, lt, A) => { const x0 = 1.2, x1 = 4.8, y = 1.2;
    G.arrow([x0, y, 0], [x1, y, 0], "muted", .025, A, fadeIn(lt, 1)); G.text([(x0 + x1) / 2, y - .42, 0], "ACCURACY → · SCHEMATIC, NO NUMBERS GIVEN", .14, { font: "mono", color: "muted", weight: 700, alpha: A });
    [["GAM", .15, "violet", 0], ["CALM", .74, "mint", 1], ["GA2M", .84, "blue", 0]].forEach(([nm, f, c, up], i) => { const k = U.EASE.back(U.clamp(lt - .8 - i * .5)), x = U.lerp(x0, x1, f); G.ball([x, y, .05], .12 * k, c, A); G.text([x, y + (up ? .62 : .32), 0], nm, .19, { font: "mono", weight: 700, color: c, alpha: A * U.clamp(k) }); });
  } });

  s.beat("limit", "The abstract says broadly comparable to GA2Ms, not better, and gives no numbers.");
  s.shot([-1, 2.6, 0], 14);
  s.fence({ pos: [-.9, .2, -.4], w: 12.2, h: 5.2, inside: "classification + regression tasks", outside: ["interactions that no threshold captures"], at: .4 });
  s.try("Fit an EBM without interactions on California Housing, then refit one feature's curve separately on two halves split by another feature.", "laptop · 1 hour");
});

/* Provable Explanations for Any-Order Neural Additive Models */
RUSH.scene("150538", (s) => {
  s.at("explain");
  const n = 6, cx = (i) => -4.5 + i * 1.8, keep = [1, 4], Y = 3.9, out = [0, 1.3, 0];
  s.custom((G, lt, A, self, T) => {
    const res = T >= 11.6;
    for (let i = 0; i < n; i++) { const x = cx(i), k = res && keep.includes(i), free = res && !k, c = k ? "mint" : "violet";
      const val = free ? String(Math.floor(U.hash(Math.floor(G.time * 3) * 7.3 + i) * 10)) : "37x152"[i] === "x" ? "4" : "37x152"[i];
      G.poly([[x - .55, Y - .5, 0], [x + .55, Y - .5, 0], [x + .55, Y + .5, 0], [x - .55, Y + .5, 0]], "rgba(13,11,22,.86)", U.rgba(c, k ? 1 : .5), A * (free ? .6 : 1), k ? .035 : .015);
      G.text([x, Y + .72, 0], "x" + (i + 1), .16, { font: "mono", color: "muted", weight: 700, alpha: A });
      G.text([x, Y, .02], val, .32, { font: "mono", weight: 700, color: k ? "mint" : free ? "muted" : "text", alpha: A });
      G.line([x, Y - .55, 0], [out[0] + (i - 2.5) * .25, out[1] + .45, 0], c, k ? .035 : .014, A * (k ? .9 : .3), k);
      if (res) G.text([x, Y - .78, 0], k ? "fixed" : "any value", .15, { font: "mono", color: k ? "mint" : "muted", weight: 700, alpha: A * U.clamp(T - 11.8), bg: true }); }
    G.text(out, "f(x) = class 1", .32, { weight: 700, color: res ? "mint" : "text", alpha: A, bg: true, glow: res });
    G.text([0, .65, 0], "TOY EXAMPLE · ADDITIVE MODEL WITH INTERACTIONS", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([0, 2.9, 0], 12.5, { dur: 0 });

  s.beat("case", "Which inputs are enough to fix this prediction? For a general network the smallest set is intractable.");
  const q = s.label({ text: "smallest sufficient subset = ?", pos: [0, 5.3, 0], color: "pink", size: .21, at: 1.6, bg: true });

  s.beat("experiment", "Two settings stay tractable: a sparse interaction graph, or sufficiency defined with interactions.");
  s.shot([0, 3.0, 0], 12, { yaw: 4 });
  q.hide();
  s.custom({ at: .6, draw: (G, lt, A) => { [[0, 1], [3, 4]].forEach(([a, b], i) => { const k = U.EASE.io(U.clamp((lt - i * .6) / 1)); G.curve([cx(a), Y + .95, 0], [(cx(a) + cx(b)) / 2, Y + 1.75, 0], [cx(b), Y + .95, 0], "gold", .035, A, k); });
    G.text([0, 5.75, 0], "few interactions", .19, { font: "mono", color: "gold", weight: 700, alpha: A * U.clamp(lt - 1.2), bg: true }); } });

  s.beat("result", "The algorithms return provably minimal sufficient sets, smaller and faster than standard methods.");
  s.shot([0, 2.9, 0], 12.5);
  s.label({ text: "PROVABLY MINIMAL · 2 OF 6", pos: [4.2, 1.3, 0], color: "mint", size: .18, at: 1.4 });

  s.beat("limit", "The worst case stays hard: even constant-order interactions make the problem Σ2P-hard.");
  s.shot([0, 2.9, 0], 14);
  s.stat({ text: "Σ₂ᴾ-hard", sub: "IN GENERAL", pos: [-4.4, 1.5, 0], size: .42, color: "pink", at: .6 });
  s.fence({ pos: [0, .2, -.4], w: 12.2, h: 5.9, inside: "sparse interactions · interaction-aware sufficiency", outside: ["dense interaction structure"], at: .4 });
  s.try("Train a NAM with a few pairwise terms on a tabular set and brute-force the smallest feature subset that fixes one prediction.", "laptop · an afternoon");
});

/* Learning Global Probabilistic Explanations */
RUSH.scene("151220", (s) => {
  s.at("explain");
  const n = 8, cx = (i) => -3.4 + i * .8, Y = [4.6, 3.7];
  s.custom((G, lt, A, self, T) => {
    const tick = Math.floor(G.time * 1.6), phase = T < 5.5 ? 0 : T < 11 ? 1 : 2;
    const Ks = [[0, 1], [3, 6], [1, 7], [2, 5]], K = phase === 0 ? Ks[0] : phase === 1 ? Ks[Math.min(3, Math.floor((T - 5.9) / 1.1) + (T < 5.9 ? -1 : 0) + 1)] || Ks[0] : Ks[3], good = K === Ks[3];
    const lab = [0, 1].map((r) => good ? 1 : U.hash(tick * 3.1 + r * 17) > .5 ? 1 : 0), same = lab[0] === lab[1];
    Y.forEach((y, r) => { for (let i = 0; i < n; i++) { const inK = K.includes(i), v = inK ? (i % 2 ? "b" : "a") : "abc"[Math.floor(U.hash(tick * 5.7 + i * 3 + r * 11) * 3)];
        G.poly([[cx(i) - .34, y - .34, 0], [cx(i) + .34, y - .34, 0], [cx(i) + .34, y + .34, 0], [cx(i) - .34, y + .34, 0]], inK ? U.rgba(good ? "mint" : "gold", .22) : "rgba(13,11,22,.86)", U.rgba(inK ? (good ? "mint" : "gold") : "glass", inK ? 1 : .3), A, inK ? .03 : .012);
        G.text([cx(i), y, .02], v, .26, { font: "mono", weight: 700, color: inK ? (good ? "mint" : "gold") : "muted", alpha: A }); }
      G.text([-4.1, y, 0], "x" + (r ? "′" : ""), .22, { font: "mono", weight: 700, align: "right", alpha: A });
      G.text([3.1, y, 0], "→ label " + lab[r], .22, { font: "mono", weight: 700, align: "left", color: same ? "mint" : "pink", alpha: A }); });
    G.text([-.6, 5.25, 0], "TOY EXAMPLE · TWO RANDOM INPUTS THAT AGREE ON K", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
    G.text([-.6, 3.05, 0], good ? "K found: labels agree almost always" : phase ? "searching K …" : "K = first two features: labels often differ", .18, { font: "mono", weight: 700, color: good ? "mint" : phase ? "gold" : "pink", alpha: A });
  });
  s.shot([-.1, 3.9, 0], 10.5, { dur: 0 });

  s.beat("case", "Two random inputs agree on a few features K. How often does the classifier give both the same label?");

  s.beat("experiment", "A spectral explainer queries the classifier and uses Fourier analysis to find the most relevant K.");
  s.shot([.2, 3.3, 0], 11, { yaw: 5 });
  s.custom({ at: .2, draw: (G, lt, A) => { G.box([4.1, 1.5, 0], 1.5, 1.1, .7, "dim", A); G.text([4.1, 2.05, .45], "f", .3, { weight: 700, alpha: A }); G.text([4.1, 1.2, 0], "CLASSIFIER · QUERIES ONLY", .14, { font: "mono", color: "muted", weight: 700, alpha: A }); } });
  for (let i = 0; i < 4; i++) s.orb({ from: [cx(i * 2), 3.3, 0], to: [4.1, 2.7, 0], color: "gold", at: .5 + i * 1.1, dur: .8, arc: -.3, r: .09 }).hide({ at: 1.4 + i * 1.1 });

  s.beat("result", "The sets come with a PAC guarantee. They beat greedy search more as the allowed set size grows.");
  s.shot([.2, 2.9, 0], 12);
  s.plot({ pos: [-3.2, .7, 0], w: 3.8, h: 1.4, x: "EXPLANATION SIZE k", y: "RELEVANCE", title: "SCHEMATIC", noTicks: true, at: .6, series: [
    { fn: (x) => .2 + .42 * Math.sqrt(x), color: "pink", label: "greedy", w: .03 }, { fn: (x) => .2 + .72 * Math.pow(x, .6), color: "mint", label: "spectral" }] });

  s.beat("limit", "The guarantee assumes independent discrete features. Cost grows quickly with the set size.");
  s.shot([.3, 2.8, 0], 13.2);
  s.fence({ pos: [.3, -.05, -.4], w: 11.4, h: 5.8, inside: "product distributions · discrete features", outside: ["correlated features"], at: .4 });
  s.try("For a random forest on binarized Adult, estimate label agreement for every feature pair by sampling and compare with greedy.", "laptop · 2 hours");
});

/* Multistage Defer Trees for Hybrid Interpretability: If at First You Can't Succeed, Tree Again */
RUSH.scene("151253", (s) => {
  s.at("explain");
  const tree = (G, p, c, A) => { const r = [p[0], p[1] + .75, 0], k = [[p[0] - .55, p[1] + .1, 0], [p[0] + .55, p[1] + .1, 0]], lv = [-.82, -.28, .28, .82].map((d) => [p[0] + d, p[1] - .55, 0]);
    k.forEach((q, i) => { G.line(r, q, c, .03, A); G.line(q, lv[i * 2], c, .03, A); G.line(q, lv[i * 2 + 1], c, .03, A); G.ball(q, .09, c, A); }); G.ball(r, .11, c, A); lv.forEach((q) => G.ball(q, .07, c, A)); };
  const X = [-3.6, 0, 3.6], Y = 3.5, N = 16;
  s.custom((G, lt, A, self, T) => {
    const st2 = U.clamp((T - 6) / .8), st3 = U.clamp((T - 7.4) / .8);
    tree(G, [X[0], Y, 0], "mint", A); G.text([X[0], Y + 1.25, 0], "SPARSE TREE 1", .17, { font: "mono", color: "mint", weight: 700, alpha: A });
    if (st2 > 0) { tree(G, [X[1], Y, 0], "mint", A * st2); G.text([X[1], Y + 1.25, 0], "SPARSE TREE 2", .17, { font: "mono", color: "mint", weight: 700, alpha: A * st2 }); }
    if (st3 > 0) { G.box([X[2], Y - .6, 0], 1.5, 1.4, .8, "dim", A * st3); G.text([X[2], Y + 1.25, 0], "BLACK BOX", .17, { font: "mono", color: "violet", weight: 700, alpha: A * st3 }); }
    for (let i = 0; i < N; i++) { const f = (G.time * .22 + i / N) % 1, h = U.hash(i * 9.7), stage = st2 <= 0 ? 0 : h < .72 ? 0 : h < .92 || st3 <= 0 ? 1 : 2, wrong = st2 <= 0 && h > .72;
      const tx = X[stage], u = f * (stage + 1.6), seg = Math.floor(u); let p, c = "glass";
      if (seg < stage + 1) { const a = seg === 0 ? -6.2 : X[seg - 1], b = X[seg]; p = [U.lerp(a, b, u - seg), Y + .1 + (seg > 0 ? .0 : 0), .3]; c = seg > 0 ? "gold" : "glass"; }
      else { const d = (u - seg) / .6; p = [tx + (h - .5) * 1.2, U.lerp(Y - .6, 1.5, d), .3]; c = stage === 2 ? "violet" : wrong ? "pink" : "mint"; }
      G.dot(p, .065, c, A * .8 * Math.sin(Math.min(1, f * 1.02) * Math.PI) ** .5); }
    G.text([X[0], 1.15, 0], st2 > 0 ? "most samples: predicted here" : "all samples: some wrong", .17, { font: "mono", weight: 700, color: st2 > 0 ? "mint" : "pink", alpha: A });
    if (st2 > 0) { G.text([(X[0] + X[1]) / 2, Y + .45, 0], "defer", .17, { font: "mono", weight: 700, color: "gold", alpha: A * st2, bg: true }); G.text([X[1], 1.15, 0], "a small part", .17, { font: "mono", weight: 700, color: "mint", alpha: A * st2 }); }
    if (st3 > 0) { G.text([(X[1] + X[2]) / 2, Y + .45, 0], "defer", .17, { font: "mono", weight: 700, color: "gold", alpha: A * st3, bg: true }); G.text([X[2], 1.15, 0], "the rest", .17, { font: "mono", weight: 700, color: "violet", alpha: A * st3 }); }
  });
  s.shot([-3.2, 3, 0], 9, { dur: 0 });

  s.beat("case", "One sparse decision tree is readable, but on hard data it is less accurate than a large ensemble.");

  s.beat("experiment", "Each tree predicts for most samples and defers a small part to the next tree, then to a black box.");
  s.shot([-.6, 3, 0], 13, { yaw: -4 });

  s.beat("result", "This matches complex tree ensembles, and most samples pass through only one or a few sparse trees.");
  s.shot([-.6, 2.9, 0], 13);
  s.label({ text: "ACCURACY = COMPLEX ENSEMBLE · MOST PREDICTIONS READABLE", pos: [-.6, .5, 0], color: "mint", size: .18, at: .8, bg: true });

  s.beat("limit", "The abstract gives no numbers: not the share that is deferred, not the datasets.");
  s.shot([-.6, 2.8, 0], 14);
  s.fence({ pos: [-.6, .1, -.4], w: 12.2, h: 5.6, inside: "tabular settings where one tree is not enough", outside: ["share deferred per dataset"], at: .4 });
  s.try("Fit a depth-4 tree, send its least confident 20% of samples to a second depth-4 tree and the rest to XGBoost. Compare accuracy.", "laptop · 1 hour");
});

/* Near-optimal Explainable k-means Clustering under lp Norm */
RUSH.scene("152118", (s) => {
  s.at("explain");
  const CT = [[-1, .9], [.95, .25], [-.25, -1.05]], Wc = (x, y) => [-2.8 + 1.25 * x, 2.7 + 1.25 * y, .05];
  const c = s.cloud({ pos: [-2.8, 2.7, 0], spin: 0, scale: 1.25, r: .04, label: "TOY EXAMPLE · k = 3 CLUSTERS", labelY: 1.6, groups: CT.map(([x, y], i) => ({ n: 26, at: [x, y, 0], spread: .3, color: ["violet", "blue", "glass"][i], alpha: .5 })) });
  const cc = (() => { const [[ax, ay], [bx, by], [qx, qy]] = CT, d = 2 * (ax * (by - qy) + bx * (qy - ay) + qx * (ay - by)); return [((ax * ax + ay * ay) * (by - qy) + (bx * bx + by * by) * (qy - ay) + (qx * qx + qy * qy) * (ay - by)) / d, ((ax * ax + ay * ay) * (qx - bx) + (bx * bx + by * by) * (ax - qx) + (qx * qx + qy * qy) * (bx - ax)) / d]; })();
  s.shot([-2.8, 2.7, 0], 8.5, { dur: 0 });

  s.beat("case", "k-means separates clusters with slanted borders. A slanted border is not a rule a person can read.");
  const sl = s.custom({ at: 1, draw: (G, lt, A) => { [[0, 1], [1, 2], [2, 0]].forEach(([i, j], n) => { const m = [(CT[i][0] + CT[j][0]) / 2, (CT[i][1] + CT[j][1]) / 2], d = U.norm([m[0] - cc[0], m[1] - cc[1], 0]), k = U.EASE.out(U.clamp(lt - n * .4)); G.line(Wc(cc[0], cc[1]), Wc(cc[0] + d[0] * 1.45 * k, cc[1] + d[1] * 1.45 * k), "pink", .04, A); }); } });
  const sll = s.label({ text: "slanted borders", pos: Wc(1.15, -1.25), color: "pink", size: .2, at: 2.2, bg: true });

  s.beat("experiment", "A threshold tree may only cut on one feature at a time. Each cluster becomes a short list of rules.");
  s.shot([-1.2, 2.7, 0], 11.5, { yaw: 3 });
  sl.fadeTo(.25, { at: .3 }); sll.hide();
  s.custom({ at: .8, draw: (G, lt, A) => { const k1 = U.EASE.out(U.clamp(lt)), k2 = U.EASE.out(U.clamp(lt - 1)); G.line(Wc(-1.8, -.42), Wc(-1.8 + 3.6 * k1, -.42), "mint", .05, A); if (k2 > 0) G.line(Wc(-.02, -.42), Wc(-.02, -.42 + 2.1 * k2), "mint", .05, A);
    G.text(Wc(-1.95, -.42), "a", .2, { font: "mono", weight: 700, color: "mint", alpha: A * k1, align: "right" }); G.text(Wc(-.02, 1.85), "b", .2, { font: "mono", weight: 700, color: "mint", alpha: A * k2 }); } });
  s.custom({ at: 1.6, draw: (G, lt, A) => { const p = [[2.4, 4.3], [1.5, 3.2], [3.3, 3.2], [2.6, 2.1], [4.0, 2.1]].map(([x, y]) => [x, y, 0]);
    [[0, 1], [0, 2], [2, 3], [2, 4]].forEach(([a, b], i) => G.line(p[a], p[b], "mint", .03, A * U.clamp(lt - i * .3)));
    G.text(p[0], "x₂ ≤ a ?", .19, { font: "mono", weight: 700, color: "mint", alpha: A, bg: true }); G.text(p[2], "x₁ ≤ b ?", .19, { font: "mono", weight: 700, color: "mint", alpha: A * U.clamp(lt - .6), bg: true });
    [[1, "cluster 3", "glass"], [3, "cluster 1", "violet"], [4, "cluster 2", "blue"]].forEach(([i, t, col2]) => G.text(p[i], t, .17, { font: "mono", weight: 700, color: col2, alpha: A * U.clamp(lt - 1), bg: true })); } });

  s.beat("result", "With exactly k leaves the clustering cost rises by a factor of about k at most, for p ≥ 2.");
  s.shot([-.6, 2.7, 0], 12.5);
  s.stat({ text: "Õ(k)", sub: "PRICE OF EXPLAINABILITY\nk LEAVES · ℓp NORM, p ≥ 2", pos: [3.2, .95, 0], size: .55, at: .8 });
  s.label({ text: "(1+δ)k leaves: Õ(1/δ · log^(2+2/p−2/p²) k)", pos: [-2.8, .15, 0], color: "mint", size: .17, at: 2.4 });

  s.beat("limit", "These are worst-case bounds with matching lower bounds. For p < 2 the ratio also grows with dimension d.");
  s.shot([-.6, 2.6, 0], 13.6);
  s.fence({ pos: [-.6, -.3, -.4], w: 11.8, h: 5.9, inside: "theory: upper + nearly matching lower bounds", outside: ["behaviour on real datasets"], at: .4 });
  s.try("Cluster a 2D mixture with k-means, fit a k-leaf threshold tree (IMM algorithm), and compare the two k-means costs.", "laptop · 1 hour");
});

/* Counterfactual Maps: What They Are and How to Find Them */
RUSH.scene("153015", (s) => {
  s.at("explain");
  const R = [[0, 0, 2.2, 1.6, 0], [2.2, 0, 6, 1.2, 1], [0, 1.6, 2.2, 3.8, 0], [2.2, 1.2, 3.6, 2.6, 0], [3.6, 1.2, 6, 2.6, 0], [2.2, 2.6, 4.2, 3.8, 1], [4.2, 2.6, 6, 3.8, 0]];
  const W = (x, y, z = 0) => [-5.4 + x, .9 + y, z], P = [2.9, 2.15], CF = [2.9, 2.6];
  s.custom((G, lt, A, self, T) => {
    const rad = T < 6.3 ? 9 : U.lerp(3.6, .45, U.EASE.io(U.clamp((T - 6.3) / 3.4)));
    R.forEach(([a, b, c, d, l], i) => { const dx = Math.max(a - P[0], 0, P[0] - c), dy = Math.max(b - P[1], 0, P[1] - d), far = l === 1 && Math.hypot(dx, dy) > rad, col2 = l ? "mint" : "pink", best = i === 5 && T > 9.6;
      G.poly([W(a + .04, b + .04), W(c - .04, b + .04), W(c - .04, d - .04), W(a + .04, d - .04)], U.rgba(col2, far ? .04 : best ? .4 : l ? .2 : .1), U.rgba(col2, far ? .2 : .75), A, best ? .035 : .016);
      if (far) G.text(W((a + c) / 2, (b + d) / 2, .02), "pruned", .15, { font: "mono", color: "muted", weight: 700, alpha: A }); });
    if (T > 6.3 && T < 11.2) { const pts = []; for (let i = 0; i <= 40; i++) pts.push(W(P[0] + Math.cos(i / 40 * TAU) * rad, P[1] + Math.sin(i / 40 * TAU) * rad, .05)); G.path(pts, "gold", .025, A * .8); }
    G.ball(W(P[0], P[1], .1), .12, "text", A); G.text(W(P[0] - .2, P[1] - .3, .1), "x: denied", .17, { font: "mono", weight: 700, alpha: A, align: "right" });
    if (T > 11.3) { const k = U.EASE.out(U.clamp(T - 11.3)); G.arrow(W(P[0], P[1], .1), W(CF[0], U.lerp(P[1], CF[1] + .12, k), .1), "gold", .05, A); G.text(W(CF[0] + .25, CF[1] + .45, .1), "nearest approved point", .17, { font: "mono", weight: 700, color: "mint", alpha: A * k, bg: true, align: "left" }); }
    G.text(W(3, -.3), "FEATURE 1 · TOY EXAMPLE", .15, { font: "mono", color: "muted", weight: 700, alpha: A }); G.text(W(0, 4.05), "■ denied", .16, { font: "mono", color: "pink", weight: 700, alpha: A, align: "left" }); G.text(W(1.5, 4.05), "■ approved", .16, { font: "mono", color: "mint", weight: 700, alpha: A, align: "left" });
  });
  s.shot([-2.4, 2.8, 0], 9, { dur: 0 });

  s.beat("case", "A tree ensemble is constant on boxes. A counterfactual is the nearest point in a box of the other label.");

  s.beat("experiment", "Compile the ensemble into labelled boxes once. Branch and bound on a KD-tree prunes far boxes.");
  s.shot([-2.4, 2.8, 0], 8.6, { yaw: -5 });

  s.beat("result", "Every answer is globally optimal with a certificate and takes milliseconds per query.");
  s.shot([-.7, 2.8, 0], 12);
  s.stat({ text: "~ms", sub: "PER QUERY · GLOBALLY OPTIMAL\nORDERS OF MAGNITUDE FASTER\nTHAN EXACT SOLVERS", pos: [3.3, 3.5, 0], size: .65, at: .9 });

  s.beat("limit", "Tree ensembles only. The one-time compile step comes first; the abstract does not give its cost.");
  s.shot([-.7, 2.7, 0], 13.6);
  s.fence({ pos: [-.7, .2, -.4], w: 11.8, h: 5.3, inside: "tree ensembles · several real datasets", outside: ["neural networks"], at: .4 });
  s.try("Extract the leaf boxes of a small random forest in 2D, plot them by label, and find the nearest opposite box by brute force.", "laptop · 1 hour");
});

/* Improving Causal Explanations */
RUSH.scene("153775", (s) => {
  s.at("explain");
  const lx = (j) => .6 + j * 1.15, rows = [["SHAP", 3.9], ["LIME", 3.0], ["counterfactual Shapley", 1.5]];
  s.custom((G, lt, A, self, T) => {
    const ex = U.clamp((T - 5.9) / .8), rs = U.clamp((T - 12.6) / .8), th = U.clamp((T - 11.3) / .8);
    /* the case: two methods, opposite credit */
    G.text([-4.3, 4.75, 0], "TOY EXAMPLE · CREDIT FOR ONE FEATURE", .14, { font: "mono", color: "muted", weight: 700, alpha: A });
    [["SHAP", 3.9, .9], ["LIME", 3.0, -.7]].forEach(([nm, y, v]) => { const k = U.EASE.out(U.clamp(T - .8)); G.line([-4.3, y - .3, 0], [-4.3, y + .3, 0], "muted", .02, A, false);
      G.poly([[-4.3, y - .15, 0], [-4.3 + v * 1.3 * k, y - .15, 0], [-4.3 + v * 1.3 * k, y + .15, 0], [-4.3, y + .15, 0]], U.rgba("violet", .85), null, A); G.text([-4.3 + (v > 0 ? -.2 : .2), y, 0], v > 0 ? "+" : "−", .26, { font: "mono", weight: 700, color: "violet", alpha: A, align: v > 0 ? "right" : "left" }); });
    rows.forEach(([nm, y], r) => { const a = r < 2 ? 1 : rs; if (a <= 0) return;
      G.text([r < 2 ? -1.9 : -.1, y, 0], nm, .22, { font: "mono", weight: 700, align: r < 2 ? "left" : "right", color: r < 2 ? "text" : "mint", alpha: A * a });
      for (let j = 0; j < 4; j++) { const k = r < 2 ? U.clamp(ex * 4 - j) : U.clamp(rs * 4 - j); if (r < 2) G.text([lx(j), y, 0], "?", .26, { font: "mono", weight: 700, color: "muted", alpha: A * k }); else { G.ball([lx(j), y, 0], .14 * k, "mint", A * a); G.dot([lx(j), y, 0], .3, "mint", A * k * .6); } } });
    for (let j = 0; j < 4; j++) G.text([lx(j), 4.6, 0], "D" + (j + 1), .2, { font: "mono", weight: 700, color: "gold", alpha: A * U.clamp(ex * 4 - j) });
    G.text([lx(1.5), 5.05, 0], "FOUR CAUSAL DESIDERATA", .15, { font: "mono", color: "gold", weight: 700, alpha: A * ex });
    [3.9, 3.0].forEach((y) => G.text([lx(3) + .45, y, 0], "not all four", .18, { font: "mono", weight: 700, color: "red", align: "left", alpha: A * U.clamp(ex * 2 - 1) }));
    G.text([1.2, 2.25, 0], "THEOREM: IMPOSSIBLE WITHOUT CAUSAL ASSUMPTIONS", .16, { font: "mono", weight: 700, color: "pink", alpha: A * th, bg: true });
    if (rs > 0) { const g0 = [-4.6, 1.5, 0], g1 = [-3.9, 1.95, 0], g2 = [-3.2, 1.5, 0]; G.arrow(g0, g1, "gold", .025, A * rs); G.arrow(g1, g2, "gold", .025, A * rs); G.arrow(g0, g2, "gold", .025, A * rs); [g0, g1, g2].forEach((p) => G.ball(p, .09, "gold", A * rs)); G.text([-3.9, 1.05, 0], "+ causal model", .16, { font: "mono", weight: 700, color: "gold", alpha: A * rs }); G.text([lx(3) + .45, 1.5, 0], "all four ✓", .18, { font: "mono", weight: 700, color: "mint", align: "left", alpha: A * rs }); }
  });
  s.shot([-2.6, 3.3, 0], 8.5, { dur: 0 });

  s.beat("case", "SHAP and LIME can give opposite credit to the same feature. Nothing says which one is right.");

  s.beat("experiment", "The authors state four causal desiderata for any method that assigns numeric credit, and test methods.");
  s.shot([-.6, 3.3, 0], 12, { yaw: 4 });

  s.beat("result", "No method can meet all four without causal assumptions. Counterfactual Shapley values meet all four.");
  s.shot([-.6, 3.0, 0], 12.5);

  s.beat("limit", "These values can be bounded from data, not always identified. The experiments only support the theory.");
  s.shot([-.6, 2.8, 0], 13.6);
  s.custom({ at: .6, draw: (G, lt, A) => { const k = U.EASE.out(U.clamp(lt)), y = .75, a = 1.2, b = 1.2 + 2.2 * k; G.line([.4, y, 0], [4.4, y, 0], "glass", .02, A * .6, false); G.line([a, y, 0], [b, y, 0], "mint", .08, A); G.line([a, y - .15, 0], [a, y + .15, 0], "mint", .04, A); G.line([b, y - .15, 0], [b, y + .15, 0], "mint", .04, A);
    G.text([.2, y, 0], "value lies in tight bounds", .16, { font: "mono", weight: 700, color: "mint", align: "right", alpha: A }); } });
  s.fence({ pos: [-.6, .25, -.4], w: 11.8, h: 5.3, inside: "theory · small experiments", outside: ["large real-world models"], at: .4 });
  s.try("Build a 3-variable structural causal model in numpy and compare SHAP, LIME and the true interventional effect of each input.", "laptop · 1 hour");
});

/* OperatorSHAP: Fast and Accurate Shapley Value Estimation for Neural Operators */
RUSH.scene("154322", (s) => {
  s.at("explain");
  const bump = (r, c, R, C) => .85 * Math.exp(-(((c + .5) / C - .62) ** 2) / .018), Wd = 7.2, x0 = -3.6;
  const f = (u) => .35 * Math.sin(u * 7) + .25 * Math.sin(u * 17 + 1) + .5 * Math.exp(-((u - .62) ** 2) / .01);
  s.custom((G, lt, A) => { const pts = []; for (let i = 0; i <= 70; i++) pts.push([x0 + i / 70 * Wd, 4.55 + .45 * f(i / 70), 0]); G.path(pts, "glass", .03, A * .9); G.text([x0 - .2, 4.6, 0], "INPUT FUNCTION", .15, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A }); });
  const co = s.heat({ rows: 1, cols: 8, cell: .9, pos: [0, 3.0, 0], label: "GRID OF 8 POINTS", map: "none" });
  const fi = s.heat({ rows: 1, cols: 24, cell: .3, pos: [0, 1.55, 0], label: "GRID OF 24 POINTS", map: "none" });
  s.shot([-.6, 3.1, 0], 11.5, { dur: 0 });

  s.beat("case", "A neural operator accepts a function on any grid. A FastSHAP explainer works for one input size only.");
  co.map(bump, { color: "violet", at: .8, label: "FASTSHAP, TRAINED ON 8 POINTS" });
  fi.map("none", { color: "pink", at: 2.6, label: "24 POINTS: EXPLAINER DOES NOT APPLY" });

  s.beat("experiment", "OperatorSHAP learns the attribution as a function on the domain, linked to Aumann–Shapley values.");
  s.shot([-.6, 3.1, 0], 11, { yaw: -5 });
  s.custom({ at: .8, draw: (G, lt, A) => { const pts = [], k = U.EASE.io(U.clamp(lt / 1.6)); for (let i = 0; i <= 70; i++) pts.push([x0 + i / 70 * Wd, 3.72 + .62 * Math.exp(-((i / 70 - .62) ** 2) / .018), .1]);
    G.path(pts, "mint", .045, A, k); G.text([x0 + .1, 4.02, .1], "attribution density", .17, { font: "mono", weight: 700, color: "mint", align: "left", alpha: A * k, bg: true }); } });
  co.map(bump, { color: "mint", at: 2.6, label: " " });
  s.label({ text: "8 POINTS", pos: [4.2, 3.0, 0], color: "mint", size: .16, align: "left", at: 2.6 });
  s.label({ text: "Shapley values for a continuum of players", pos: [0, .6, 0], color: "muted", size: .17, at: 2 }).hide({ at: 5.3 });

  s.beat("result", "Attributions agree with discrete Shapley estimates across resolutions and move between grids as is.");
  s.shot([-.6, 3.0, 0], 11.5);
  fi.map(bump, { color: "mint", at: .6, label: "24 POINTS: SAME EXPLAINER, NO RETRAINING" });

  s.beat("limit", "The abstract gives no numbers and does not name the operators or equations that were tested.");
  s.shot([-.6, 2.8, 0], 13);
  s.fence({ pos: [-.6, .35, -.4], w: 11.2, h: 5.2, inside: "neural operators · several resolutions", outside: ["how close to exact Shapley"], at: .4 });
  s.try("Train a small FNO on 1D Burgers, compute KernelSHAP over input segments at 32 and 64 points, and compare the two maps.", "1 GPU · an afternoon");
});

/* ESENSC: A Polynomial-Time Axiomatic Alternative to SHAP */
RUSH.scene("154335", (s) => {
  s.at("explain");
  const pl = s.plot({ pos: [-5.2, 1.2, 0], w: 4.2, h: 2.9, x: "NUMBER OF FEATURES", y: "COMPUTE COST", title: "SCHEMATIC", noTicks: true, manual: true, series: [
    { fn: (x) => Math.min(1.02, .02 * Math.pow(2, x * 5.7)), color: "pink", label: "exact SHAP" }, { fn: (x) => .03 + .22 * x, color: "mint", label: "ESENSC" }] });
  s.shot([-2.6, 2.8, 0], 9.5, { dur: 0 });

  s.beat("case", "The cost of exact SHAP doubles with every added feature. In practice people sample instead.");
  pl.line(0, { at: .8, dur: 2.2 });
  s.label({ text: "sampling: cheaper, but noisy rankings", pos: [-3.1, .35, 0], color: "pink", size: .19, at: 3 }).hide({ at: 5.4 });

  s.beat("experiment", "ESENSC is a closed-form attribution rule derived from axioms, with a fixed compute budget.");
  s.shot([-.8, 2.8, 0], 12.5, { yaw: -4 });
  const ax = ["efficiency", "null player", "restricted marginality"];
  s.custom({ at: .6, draw: (G, lt, A) => { ax.forEach((a, i) => { const y = 4.5 - i * .62, k = U.clamp(lt - i * .5); G.text([3.4, y, 0], a, .2, { font: "mono", weight: 700, color: "gold", alpha: A * k, bg: true }); });
    G.arrow([3.4, 2.9, 0], [3.4, 2.25, 0], "gold", .035, A, U.clamp(lt - 1.8)); G.text([3.4, 5.1, 0], "AXIOMS", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
    G.text([3.4, 1.85, 0], "closed form · deterministic", .2, { font: "mono", weight: 700, color: "mint", alpha: A * U.clamp(lt - 2.4), bg: true }); } });

  s.beat("result", "Cost grows linearly with the number of features. Rankings track exact SHAP better than sampling does.");
  s.shot([-.8, 2.7, 0], 12.5);
  pl.line(1, { at: .5, dur: 2 });
  s.label({ text: "LOWER DEVIATION · HIGHER RANK AGREEMENT", pos: [3.4, 1.2, 0], color: "mint", size: .16, at: 2.4 });

  s.beat("limit", "It is not SHAP: marginality holds only in a restricted form. Tested on neural networks and XGBoost.");
  s.shot([-.6, 2.6, 0], 14.4);
  s.fence({ pos: [-.6, .1, -.4], w: 12.8, h: 5.5, inside: "neural networks · XGBoost", outside: ["cases where the dropped axioms matter"], at: .4 });
  s.try("For an XGBoost model with 12 features, compute exact SHAP and KernelSHAP at several budgets and compare rank correlations.", "laptop · 1 hour");
});

/* PE-SHAP: Causally Interpretable Path-Wise Shapley Explanations */
RUSH.scene("155303", (s) => {
  s.at("explain");
  const N = [["cause X", [-2.7, 0, 0]], ["M1", [-.9, 1.15, 0]], ["M2", [.9, 1.15, 0]], ["M3", [0, -1.15, 0]], ["outcome Y", [2.7, 0, 0]]];
  const g = s.graph({ nodes: N.map(([label, pos]) => ({ label, pos })), edges: [[0, 1], [1, 2], [2, 4], [0, 3], [3, 4]], flat: true, pos: [-2.4, 3.0, 0], nodeR: .15, label: "TOY EXAMPLE · M = MEDIATOR, A VARIABLE ON THE WAY", labelY: 2.05 });
  s.shot([-2.4, 3.0, 0], 9, { dur: 0 });

  s.beat("case", "A cause acts through a chain of two mediators. Earlier path-wise Shapley methods give that chain zero.");
  g.pulse([0, 1, 2, 4], { color: "gold", at: .6, dur: 1.8, loop: true, hold: 4 });
  const z = s.label({ text: "chain X → M1 → M2 → Y: credit 0", pos: [-2.4, 5.1, 0], color: "pink", size: .2, at: 2.4, bg: true });

  s.beat("experiment", "PE-SHAP scores a mediator by the portion-eliminated effect: what is lost when its route is blocked.");
  s.shot([-2.2, 3.0, 0], 9, { yaw: 5 });
  z.hide(); g.clear({ at: .2, type: "pulse" });
  g.drop([1], { at: .8, hold: 1.5 }); g.pulse([0, 3, 4], { color: "mint", at: 1, dur: 1.2, hold: .8 });
  g.drop([3], { at: 3.2, hold: 1.5 }); g.pulse([0, 1, 2, 4], { color: "mint", at: 3.4, dur: 1.4, hold: .6 });
  s.label({ text: "block one route, measure the drop", pos: [-2.4, 5.1, 0], color: "gold", size: .19, at: .8, bg: true }).hide({ at: 5.3 });

  s.beat("result", "For every sample the mediator credits sum to the total mediated effect, chains included.");
  s.shot([.2, 2.9, 0], 13);
  const seg = [["M1", .38, "mint"], ["M2", .27, "blue"], ["M3", .35, "violet"]];
  s.custom({ at: .6, draw: (G, lt, A) => { const x0 = 2.3, L = 3.8, y = 3.3; let x = x0;
    seg.forEach(([nm, f, c], i) => { const k = U.EASE.out(U.clamp(lt - i * .5)), x1 = x + L * f * k; G.poly([[x, y - .28, 0], [x1, y - .28, 0], [x1, y + .28, 0], [x, y + .28, 0]], U.rgba(c, .8), U.rgba("text", .5), A); G.text([x + L * f / 2, y, .02], nm, .2, { font: "mono", weight: 700, alpha: A * k }); x += L * f; });
    const k = U.clamp(lt - 1.8); G.line([x0, y - .5, 0], [x0 + L * k, y - .5, 0], "mint", .03, A); G.text([x0 + L / 2, y - .82, 0], "= total mediated effect", .19, { font: "mono", weight: 700, color: "mint", alpha: A * k });
    G.text([x0 + L / 2, y + .62, 0], "ONE SAMPLE · SCHEMATIC SHARES", .14, { font: "mono", weight: 700, color: "muted", alpha: A });
    G.text([x0 + L / 2, 1.55, 0], "averaged over samples:\nnatural indirect effect", .17, { font: "mono", weight: 700, color: "muted", alpha: A * U.clamp(lt - 2.6) }); } });

  s.beat("limit", "Agreement with path-specific effects needs additive separability. Real data: two fairness datasets.");
  s.shot([.2, 2.8, 0], 14);
  s.fence({ pos: [.2, .4, -.4], w: 12.4, h: 5.3, inside: "synthetic SCMs · German Credit · COMPAS", outside: ["models without additive separability"], at: .4 });
  s.try("Simulate a linear SCM X→M1→M2→Y in numpy. Block each mediator in turn and check that the drops sum to the indirect effect.", "laptop · 1 hour");
});

})();
