"use strict";
/* Group 3: 32 scenes. Mechanistic interpretability (10) and sparse autoencoders (22). */
(function () {
const U = RUSH.util, { clamp, lerp, EASE, hash } = U;
/* 0..1 ramp of scene-local time */
const ramp = (lt, t0, dur = 1) => EASE.io(clamp((lt - t0) / dur));
/* bars with no printed value: the abstract gives no number */
/* the limit frame, drawn larger so its text stays readable */
const fence = (s, cx, y, w, h, inside, outside) => s.fence({ pos: [cx, y, -.4], scale: 1.3, w: w / 1.3, h: h / 1.3, inside, outside, at: .4 });
/* flat horizontal bar from x0, centred on y */
const hbar = (g, x0, y, len, h, color, A) => { if (len > .01) g.poly([[x0, y - h / 2, 0], [x0 + len, y - h / 2, 0], [x0 + len, y + h / 2, 0], [x0, y + h / 2, 0]], U.rgba(color, .55), U.rgba(color, .95), A, .02); };
const blank = (items) => items.map((it) => (it.spacer ? it : { text: " ", ...it }));

/* Transfer Entropy as a Measure of Information Flow in VLMs and LLMs */
RUSH.scene("151650", (s) => {
  s.at("attention");
  const m = s.tower({ layers: 6, tokens: ["img", "img", "img", "what", "is", "it"], cw: .88, pos: [-2.9, 0, 0], label: "LLaVA-1.5-7B" });
  s.shot([-2.9, 2.5, 0], 9, { dur: 0 });

  s.beat("case", "An attention map shows where weight is placed. It does not measure directed influence.");
  m.flow({ col: "all", at: .5 });
  m.attend({ from: 1, to: 5, layer: 2, color: "gold", label: "attention weight", at: 2, hold: 4.5 });

  s.beat("experiment", "Transfer entropy estimates directed flow between hidden states: per layer, token and head.");
  s.shot([-2.9, 2.6, 0], 9.5, { yaw: 8 });
  for (let l = 1; l < 6; l++) m.attend({ from: l % 3, to: 3 + (l % 3), layer: l, color: "mint", w: .5 + l * .4, label: l === 5 ? "vision→text TE" : "", at: .5 + l * .5 });

  s.beat("result", "In LLaVA, vision-to-text flow grows with depth. Pruning by this measure beats attention and saliency.");
  s.shot([-.1, 2.6, 0], 13);
  s.plot({ pos: [1.6, 1.9, 0], w: 3.3, h: 2.2, x: "LAYER", y: "VISION→TEXT TE", title: "SCHEMATIC", noTicks: true, at: .4,
    series: [{ fn: (x) => .08 + .8 * x * x, color: "mint" }] });
  s.label({ text: "TE-GUIDED PRUNING BEATS\nATTENTION AND SALIENCY", pos: [3.25, .75, 0], color: "mint", size: .22, at: 3 });
  s.label({ text: "LAYERS · TOKENS · HEADS · SAME BUDGET", pos: [3.25, .12, 0], color: "muted", size: .16, at: 3.3 });

  s.beat("limit", "Six models were analysed. The abstract gives no size for the pruning gain.");
  s.shot([-.1, 2.2, 0], 14.5);
  fence(s, -.1, -.25, 12.4, 5.5, "LLaVA-1.5 · CLIP · RoBERTa · T5 · Llama-3.2-3B · Qwen-2.5-7B", ["size of the pruning gain", "estimator error in high dimensions"]);
  s.try("Estimate transfer entropy between image-token and text-token states per layer in a small VLM. Check if it rises with depth.", "1 GPU · 1 day");
});

/* Transformers Converge to Invariant Algorithmic Cores */
RUSH.scene("151845", (s) => {
  s.at("residual");
  const grp = [{ n: 45, at: [-.8, .22, 0], spread: .36, color: "violet", label: "singular" }, { n: 45, at: [.8, -.22, 0], spread: .36, color: "blue", label: "plural" }];
  const a = s.cloud({ pos: [-3, 1.9, 0], scale: 1.15, spin: 0, labelY: 1.45, groups: grp.map((g) => ({ ...g })), label: "GPT-2 SMALL" });
  const b = s.cloud({ pos: [3, 1.9, 0], scale: 1.15, spin: 0, labelY: 1.45, groups: grp.map((g) => ({ ...g })), label: "QWEN2.5" });
  const p = s.prompt({ text: "The keys to the cabinet", pos: [-2.9, 5.5, 0], w: 4.6, size: .23, title: "TOY EXAMPLE", at: .2 });
  s.shot([0, 2.6, 0], 12, { dur: 0 });

  s.beat("case", "Two models, trained separately. Both continue a plural subject with a plural verb.");
  p.answer("are", { at: 1.6, color: "mint" });

  s.beat("experiment", "The method extracts the smallest subspace that is necessary and sufficient for the task.");
  s.shot([0, 2.5, 0], 12, { yaw: -6 });
  a.axis({ dir: [1, -.28, 0], len: 1.75, both: true, color: "mint", at: .6 });
  b.axis({ dir: [1, -.28, 0], len: 1.75, both: true, color: "mint", at: 1 });
  s.label({ text: "AGREEMENT AXIS", pos: [-3, 3.75, 0], color: "mint", at: 1.2 }); s.label({ text: "SAME AXIS", pos: [3, 3.75, 0], color: "mint", at: 1.6 });
  a.project([1, -.28, 0], { at: 2.2, amount: .75 }); b.project([1, -.28, 0], { at: 2.5, amount: .75 });

  s.beat("result", "One axis governs agreement in all six models. Flipping it inverts number in generated text.");
  s.shot([0, 2.6, 0], 12.5);
  const sw = [{ at: [.8, -.22, 0], spread: .17 }, { at: [-.8, .22, 0], spread: .17 }];
  a.arrange(sw, { at: 1.2 }); b.arrange(sw, { at: 1.4 });
  p.answer("is  ← axis flipped", { at: 2.6, color: "gold" });
  s.stat({ text: "1 axis", sub: "6 MODELS · ALIGNED\nACROSS ARCHITECTURES", pos: [3, 5, 0], size: .6, at: 3.2 });

  s.beat("limit", "The language models were tested on subject-verb agreement only.");
  s.shot([0, 2.4, 0], 14.5);
  fence(s, 0, -.2, 12.6, 6, "GPT-2 S/M/L · LLaMA-3.1 · Gemma-2 · Qwen2.5 · agreement", ["other grammar and tasks in LMs", "non-linear cores"]);
  s.try("Find a singular/plural direction in GPT-2 Small and in Qwen2.5-0.5B. Flip each during generation and compare.", "1 GPU · an afternoon");
});

/* Measuring Layer-wise Intrinsic Dimensionality of FFNs in LLMs via PCA */
RUSH.scene("152199", (s) => {
  s.at("mlp");
  const L = 8, x0 = -3.3, prof = [.3, .48, .78, 1, .95, .7, .45, .28];
  const m = s.tower({ layers: L, tokens: ["…", "…"], gap: .5, pos: [-4.8, 0, 0], label: "LLM · 8 LAYERS" });
  s.custom((g, lt, A) => {
    const k = ramp(lt, 6.3, 1.6), c = k < .5 ? "violet" : "mint";
    for (let l = 0; l < L; l++) hbar(g, x0, .55 + (l + .5) * .5, lerp(1.8, 2.9 * prof[l], k) * ramp(lt, .4 + l * .12, .6), .3, c, A);
    g.text([x0, .2, 0], k < .5 ? "FFN WIDTH: SAME IN EVERY LAYER" : "PCA COMPONENTS NEEDED · SCHEMATIC", .17, { font: "mono", color: c, weight: 700, align: "left", alpha: A });
  });
  s.shot([-3.2, 2.5, 0], 8.5, { dur: 0 });

  s.beat("case", "Every layer of an LLM gets the same feed-forward width. The convention is inherited.");
  m.flow({ col: "all", at: .6 });

  s.beat("experiment", "PCA on each FFN hidden activation: count the components needed to rebuild it. Middle layers need most.");
  s.shot([-3.1, 2.5, 0], 8.5, { yaw: 6 });
  m.light({ layer: [3, 4], color: "mint", at: 1.6 });

  s.beat("result", "A student pruned to follow this profile beats uniform width by 2 to 3 points on two Qwen models.");
  s.shot([-.3, 2.5, 0], 13);
  s.bars({ pos: [3.2, .8, 0], gap: 1.7, w: .7, h: 2.5, max: 3, prefix: "+", decimals: 1, title: "POINTS OVER UNIFORM WIDTH · SAME BUDGET", at: .8, items: [
    { label: "Qwen2.5-3B", v: 2.7, color: "mint" }, { label: "Qwen3-8B", v: 2.3, color: "mint" }, { label: "LLaMA-3-8B", v: .9, color: "violet" }] });

  s.beat("limit", "Pruning was tested with three teacher models. One of them gained less than 1 point.");
  s.shot([-.3, 2.2, 0], 14.5);
  fence(s, -.3, -.3, 12.4, 5.5, "58 LLMs profiled · 3 teachers pruned", ["why the middle is heavy", "training from scratch with this profile"]);
  s.try("Run PCA on the FFN hidden activations of each layer of a small open model. Count components for 0.99 cosine similarity.", "1 GPU · 2 hours");
});

/* Emergent Semantic Role Understanding in Language Models */
RUSH.scene("152210", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 6, tokens: ["The", "dog", "chased", "the", "cat"], cw: 1.1, pos: [-2.2, 0, 0], label: "TOY EXAMPLE · FROZEN DECODER-ONLY LM" });
  s.shot([-2.4, 2.5, 0], 9.5, { dur: 0 });

  s.beat("case", "Who did what to whom? The model was trained only to predict the next token.");
  m.flow({ col: "all", at: .6 });

  s.beat("experiment", "Freeze the model. Train linear probes to read the semantic role of each token.");
  s.shot([-2.8, 2.5, 0], 10, { yaw: 7 });
  m.flow({ col: 1, color: "mint", to: 3, at: .4 }); m.flow({ col: 4, color: "mint", to: 2, at: .7 });
  m.node({ col: 1, layer: 3, color: "mint", label: "AGENT", side: -1, at: 1.6 });
  m.node({ col: 4, layer: 2, color: "mint", label: "PATIENT", side: -1, at: 2.1 });

  s.beat("result", "Probes on the frozen model recover much of the role structure, but less than fine-tuning.");
  s.shot([-.9, 2.5, 0], 13);
  s.bars({ pos: [3.3, .9, 0], gap: 1.9, w: .8, h: 2.6, max: 1, title: "ROLE LABELLING · SCHEMATIC", at: .8, items: blank([
    { label: "FROZEN + PROBE", v: .72, color: "mint" }, { label: "FINE-TUNED", v: .92, color: "violet" }]) });

  s.beat("limit", "The abstract gives no numbers. In larger models the role signal is more distributed.");
  s.shot([-.9, 2.2, 0], 14.5);
  fence(s, -.9, -.3, 12.6, 5.5, "decoder-only LMs · linear probes · several scales", ["whether the model uses these roles", "where in large models they sit"]);
  s.try("Train linear role probes (agent, patient) on each layer of GPT-2 with a small semantic role labelling set.", "1 GPU · an afternoon");
});

/* Invariant Features in Language Models: Geometric Characterization and Model Attribution */
RUSH.scene("152361", (s) => {
  s.at("residual");
  const a = s.cloud({ pos: [-1.6, 1.5, 0], spin: 0, r: .05, groups: [{ n: 60, color: "violet", spread: .3, label: "paraphrases of sentence A" }] });
  a.shape("line", { r: 2.2, jitter: .16, dur: .01 });
  s.shot([-1.6, 1.9, 0], 8, { dur: 0 });

  s.beat("case", "Reword a sentence and the model output stays the same. The activations still move.");
  a.axis({ dir: [1, 0, 0], len: 2.7, both: true, color: "violet", label: "wording", from: [0, -.55, 0], at: 1.4 });

  s.beat("experiment", "Contrast rewordings with meaning changes. They move activations in different subspaces.");
  s.shot([-1.2, 2.5, 0], 10, { yaw: -7 });
  const b = s.cloud({ pos: [-1.6, 3.7, 0], spin: 0, r: .05, at: .5, groups: [{ n: 60, color: "blue", spread: .3, label: "sentence B: other meaning" }] });
  b.shape("line", { r: 2.2, jitter: .16, dur: .01 });
  s.arrow({ from: [1.9, 1.5, 0], to: [1.9, 3.7, 0], color: "mint", label: "meaning\n(invariant\nsubspace)", labelAt: .5, labelOff: [1.25, 0, 0], at: 1.6 });

  s.beat("result", "Editing the invariant component changes the model output. It has a causal role.");
  s.shot([-.6, 2.6, 0], 11);
  a.move([-1.6, 2.6, 0], { at: 1, dur: 1.6 }); a.paint("all", "gold", { at: 1 });
  s.orb({ from: [-4.6, 1.5, 0], to: [-4.6, 2.6, 0], color: "gold", label: "edit", arc: 0, at: 1, dur: 1.6 });
  s.label({ text: "OUTPUT CHANGES", pos: [3.2, 1.3, 0], color: "gold", size: .26, at: 2.8 });
  s.label({ text: "THE SAME GEOMETRY IDENTIFIES\nWHICH MODEL WROTE A TEXT, ZERO-SHOT", pos: [3.2, .5, 0], color: "muted", size: .16, at: 3.4 });

  s.beat("limit", "The abstract reports no numbers and does not name the models tested.");
  s.shot([-.4, 2.3, 0], 13.5);
  fence(s, -.4, -.2, 11.6, 5.4, "several models and layers · paraphrase sets", ["effect sizes", "long texts", "which layers, by name"]);
  s.try("Embed 50 paraphrase sets with a small LM. PCA the within-set differences, then check if meaning changes lie outside it.", "1 GPU · 2 hours");
});

/* Gluing Local Contexts into Global Meaning: A Sheaf-Theoretic Decomposition of Transformer Representations */
RUSH.scene("152961", (s) => {
  s.at("residual");
  const X = [-5.6, -4.4, -3.2, -2, -.8, .4], Y = [.9, 2.2, 3.5, 4.8];
  s.custom((g, lt, A) => {
    for (let l = 0; l < 4; l++) {
      const kl = l === 0 ? 1 : ramp(lt, 6 + l * .5, .8); if (kl < .01) continue;
      for (let i = 0; i < 6; i++) {
        g.ball([X[i], Y[l], 0], .11, "violet", A * kl);
        if (i % 2 === 0) g.line([X[i], Y[l], 0], [X[i + 1], Y[l], 0], "mint", .035, A * kl * ramp(lt, 1.2, .8));
        if (l > 0) g.line([X[i], Y[l - 1], 0], [X[i], Y[l], 0], "glass", .02, A * kl * .7);
      }
      g.text([X[0] - .45, Y[l], 0], "L" + (l + 1), .17, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A * kl });
    }
    g.text([X[0] + .6, Y[0] - .45, 0], "paraphrase pair", .17, { font: "mono", color: "mint", weight: 700, alpha: A * ramp(lt, 1.6, .6) });
    /* one elementary square: does layer l -> l+1 commute with paraphrase? */
    const kq = ramp(lt, 8.2, .6);
    if (kq > .01) {
      const sq = [[X[2], Y[1], .02], [X[3], Y[1], .02], [X[3], Y[2], .02], [X[2], Y[2], .02]], f = (g.time * .45) % 1 * 4, i = Math.floor(f);
      g.poly(sq, U.rgba("gold", .12), U.rgba("gold", .9), A * kq, .025, true);
      g.ball(U.mix3(sq[i], sq[(i + 1) % 4], f - i), .1, "gold", A * kq);
      g.text([X[2] + .6, Y[2] + .4, 0], "1-cycle: does it commute?", .17, { font: "mono", color: "gold", weight: 700, alpha: A * kq, bg: true });
    }
  });
  s.shot([-2.6, 1.5, 0], 8, { dur: 0 });

  s.beat("case", "Two paraphrases should give activations that agree. Each pair is one small constraint.");

  s.beat("experiment", "Stack the pairs over layers. Each square asks: does a layer step keep paraphrases in agreement?");
  s.shot([-2.6, 2.9, 0], 9.5, { yaw: 6 });

  s.beat("result", "On held-out CounterFact, 20 sheaf dimensions score about 86% on GPT-2. LEACE scores about 43%.");
  s.shot([.4, 2.8, 0], 13.5);
  s.bars({ pos: [3.9, 1.2, 0], gap: 1.1, w: .6, h: 2.7, max: 100, unit: "%", decimals: 1, title: "SHEAF H⁰, 20 DIMS · LEACE, FULL DIM", at: .7, stagger: .2, items: [
    { label: "SHEAF", v: 85.6, color: "mint" }, { label: "LEACE", v: 42.7, color: "violet" }, { spacer: true, v: 0 },
    { label: "SHEAF", v: 87.1, color: "mint" }, { label: "LEACE", v: 77.7, color: "violet" }] });
  s.label({ text: "GPT-2", pos: [2.25, .5, 0], size: .22, at: 1 }); s.label({ text: "MISTRAL-7B", pos: [5.55, .5, 0], size: .22, at: 1.4 });

  s.beat("limit", "The method needs paraphrase pairs. Harmonic mass differs by orders of magnitude between models.");
  s.shot([.4, 2.5, 0], 15);
  fence(s, .4, -.2, 13.2, 5.9, "9 architectures · 124M to 13B · paraphrase graphs", ["inputs without paraphrases", "why models differ so much"]);
  s.try("Take 200 paraphrase pairs, project out the within-pair covariance at one GPT-2 layer, and patch each part separately.", "1 GPU · an afternoon");
});

/* Learning to Read Out: Unembedding Dynamics in Language Model Pretraining */
RUSH.scene("154168", (s) => {
  s.at("unembed");
  const m = s.tower({ layers: 5, tokens: ["…", "…", "…", "…"], cw: .95, pos: [-3, 0, 0], label: "EARLY CHECKPOINT" });
  s.shot([-2.6, 2.4, 0], 9.5, { dur: 0 });

  s.beat("case", "Early in pretraining, a probe separates two cases in the hidden state. The logits do not.");
  m.flow({ col: "all", at: .5 });
  m.node({ col: 3, layer: 4, color: "mint", label: "probe: separated", side: 1, at: 2 });
  m.out("logits: no gap", { col: 3, color: "pink", size: .3, at: 3 });

  s.beat("experiment", "Swap in the unembedding matrix of a later checkpoint. Keep all other weights.");
  s.shot([-.6, 2.5, 0], 12, { yaw: 5 });
  s.custom({ at: .4, draw: (g, lt, A) => {
    const q = [[2.4, 3.1, 0], [4.8, 3.1, 0], [4.8, 3.9, 0], [2.4, 3.9, 0]];
    g.poly(q, U.rgba("gold", .14), U.rgba("gold", .9), A, .02, true);
    g.text([3.6, 3.5, .02], "W_U", .3, { color: "gold", weight: 700, alpha: A });
    g.text([3.6, 4.2, 0], "LATER CHECKPOINT", .17, { font: "mono", color: "muted", weight: 700, alpha: A });
  } });
  s.orb({ from: [2.4, 3.5, 0], to: [.4, 3.3, 0], color: "gold", label: "swap readout", arc: .5, at: 1.8, dur: 1.8 }).hide({ at: 4.6 });
  m.light({ layer: 4, color: "gold", at: 3.4, hold: 1.2 });

  s.beat("result", "With the later readout, the same hidden states produce the distinction in the logits.");
  s.shot([-.6, 2.5, 0], 12);
  m.out("logits: gap", { col: 3, color: "mint", size: .3, at: .6 });
  s.custom({ at: 1.6, draw: (g, lt, A) => {
    const x0 = 1.6, x1 = 5.2, y = 1.5, k = ramp(lt, 0, 1);
    g.arrow([x0, y, 0], [U.lerp(x0, x1, k), y, 0], "muted", .03, A);
    g.text([x1, y - .35, 0], "PRETRAINING →", .15, { font: "mono", color: "muted", weight: 700, align: "right", alpha: A });
    g.ball([2.5, y, 0], .11, "mint", A * ramp(lt, .8, .4)); g.text([2.5, y + .42, 0], "in hidden state", .17, { font: "mono", color: "mint", weight: 700, alpha: A * ramp(lt, .8, .4) });
    g.ball([4.2, y, 0], .11, "gold", A * ramp(lt, 1.6, .4)); g.text([4.2, y - .75, 0], "in logits", .17, { font: "mono", color: "gold", weight: 700, alpha: A * ramp(lt, 1.6, .4) });
    g.text([3.4, y + 1.0, 0], "SCHEMATIC", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
  } });

  s.beat("limit", "Shown on Pythia models and OLMo-2-7B. The abstract gives no effect sizes.");
  s.shot([-.5, 2.2, 0], 14.5);
  fence(s, -.5, -.3, 12.4, 5.6, "Pythia scales · OLMo-2-7B · contrastive tasks", ["how long the delay is", "other model families"]);
  s.try("Load two Pythia-70m checkpoints. Run the early model with the late unembedding and compare logit gaps on a contrast task.", "laptop · 2 hours");
});

/* StructLens: A Structural Lens for Language Models via Maximum Spanning Trees */
RUSH.scene("155008", (s) => {
  s.at("residual");
  const tok = ["the", "old", "man", "sat", "on", "the", "bench"], X = (i) => -5.4 + i * .95;
  const rows = [
    { y: 2.5, name: "MIDDLE LAYER", e: [[0, 1], [1, 2], [2, 3], [3, 6], [4, 5], [5, 6]], t: 5.5 * 0 + .8 },
    { y: .6, name: "EARLY LAYER", e: [[0, 5], [0, 3], [3, 4], [5, 1], [1, 2], [2, 6]], t: 6.2 },
    { y: 4.4, name: "LATE LAYER", e: [[0, 4], [4, 6], [6, 1], [1, 3], [3, 2], [6, 5]], t: 7.2 }];
  s.custom((g, lt, A) => {
    rows.forEach((r, ri) => {
      const kr = ri === 0 ? 1 : ramp(lt, r.t - .5, .6); if (kr < .01) return;
      tok.forEach((w, i) => g.text([X(i), r.y, 0], w, .21, { font: "mono", weight: 700, alpha: A * kr, bg: true }));
      r.e.forEach(([a, b], j) => {
        const d = Math.abs(a - b), local = d === 1, k = ramp(lt, r.t + j * .25, .6);
        g.curve([X(a), r.y + .22, 0], [(X(a) + X(b)) / 2, r.y + .3 + d * .32, 0], [X(b), r.y + .22, 0], local ? "mint" : "violet", local ? .04 : .025, A * kr * (local ? 1 : .75), k);
      });
      g.text([X(6) + .75, r.y, 0], r.name, .16, { font: "mono", color: "muted", weight: 700, align: "left", alpha: A * kr * ramp(lt, 5.8, .5) });
    });
    g.text([X(3), 1.95, 0], "TOY EXAMPLE · MINT = EDGE BETWEEN NEIGHBOURS", .15, { font: "mono", color: "muted", weight: 700, alpha: A * ramp(lt, 3, .6) * (1 - ramp(lt, 5.6, .5)) });
  });
  s.shot([-2.5, 2.9, 0], 8, { dur: 0 });

  s.beat("case", "Link tokens by the similarity of their residual states. Keep the maximum spanning tree.");

  s.beat("experiment", "Build the tree at every layer. Check how often its edges join neighbouring tokens.");
  s.shot([-1.9, 2.9, 0], 10.5, { yaw: 5 });

  s.beat("result", "Middle layers organise local spans most. Small spans appear earlier in pretraining than large ones.");
  s.shot([.2, 2.9, 0], 13.5);
  const pl = s.plot({ pos: [3.4, 1.8, 0], w: 3, h: 2.2, x: "LAYER", y: "LOCAL-SPAN SCORE", title: "SCHEMATIC", noTicks: true, at: .5,
    series: [{ fn: (x) => .15 + .7 * Math.exp(-((x - .5) ** 2) / .045), color: "mint" }] });
  pl.mark({ x: .5, label: "middle", color: "mint", at: 2.4 });

  s.beat("limit", "The abstract reports no numbers and does not name the models.");
  s.shot([.2, 2.6, 0], 15);
  fence(s, .2, -.4, 13.2, 6.4, "residual streams · layers · pretraining checkpoints", ["link to syntax trees", "causal role of the tree"]);
  s.try("Compute a maximum spanning tree over cosine similarity of token states at each GPT-2 layer. Count adjacent-token edges.", "laptop · 1 hour");
});

/* On the Recall Scaling Laws in Mamba: A Theoretical and Mechanistic Study via Hashing */
RUSH.scene("155580", (s) => {
  s.at("residual");
  const p = s.prompt({ text: "a→3  b→7  c→1   b→", pos: [-3.2, 5.3, 0], w: 4.8, size: .24, title: "TOY EXAMPLE", at: .2 });
  const keys = [["a", "3"], ["b", "7"], ["c", "1"]], KX = (i) => -4.8 + i * 1.6, SX = (j) => -5.2 + j * .8, slot = [4, 1, 3];
  s.custom((g, lt, A) => {
    for (let j = 0; j < 6; j++) g.poly([[SX(j) - .34, .5, 0], [SX(j) + .34, .5, 0], [SX(j) + .34, 1.18, 0], [SX(j) - .34, 1.18, 0]], U.rgba("glass", .07), U.rgba("glass", .5), A);
    g.text([-3.2, .15, 0], "MAMBA STATE", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
    keys.forEach(([k, v], i) => {
      const kk = ramp(lt, 6 + i * .5, .8), q = ramp(lt, 9.2, .8), hot = i === 1 ? q : 0, c = hot > .5 ? "gold" : "mint";
      g.text([KX(i), 3, 0], k, .28, { font: "mono", weight: 700, alpha: A, bg: true, color: hot > .5 ? "gold" : "text" });
      g.arrow([KX(i), 2.75, 0], [SX(slot[i]), 1.3, 0], c, .035 + .02 * hot, A * (.85), kk);
      g.text([SX(slot[i]), .84, .02], v, .27, { weight: 700, color: c, alpha: A * ramp(lt, 6.6 + i * .5, .4) });
    });
    g.text([-1.2, 2.2, 0], "linear hash", .18, { font: "mono", color: "mint", weight: 700, alpha: A * ramp(lt, 6.4, .6), bg: true });
  });
  s.shot([-3.2, 2.6, 0], 10.5, { dur: 0, pitch: 0 });

  s.beat("case", "Mamba reads key-value pairs once. Asked for a key again, it returns the right value.");
  p.answer("7", { at: 2.2, color: "mint" });

  s.beat("experiment", "The circuit acts as a learned linear hash. Each key maps to a place in the state.");
  s.shot([-3.2, 2.6, 0], 10.5, { yaw: -6, pitch: 0 });

  s.beat("result", "A bound from hashing theory predicts the largest vocabulary recalled perfectly. It is tight.");
  s.shot([-.3, 2.6, 0], 13);
  const pl = s.plot({ pos: [1.6, 1.4, 0], w: 3.4, h: 2.6, x: "STATE SIZE", y: "MAX VOCAB RECALLED", title: "SCHEMATIC", noTicks: true, manual: true, at: .4,
    series: [{ fn: (x) => .1 + .7 * x, color: "mint", label: "" }] });
  pl.line(0, { at: 1 });
  [.15, .35, .55, .75, .92].forEach((x, i) => pl.point({ x, y: .1 + .7 * x + .035 + .02 * hash(i), color: "violet", label: i === 4 ? "measured" : "", side: -1, at: 2.4 + i * .2 }));
  s.label({ text: "— PREDICTED LOWER BOUND", pos: [3.3, .55, 0], color: "mint", size: .17, at: 1.4 });

  s.beat("limit", "Tested on the synthetic associative recall task. The abstract gives no numbers.");
  s.shot([-.3, 2.3, 0], 14.5);
  fence(s, -.3, -.3, 12.2, 5.9, "Mamba · associative recall · vocab, state, embedding size", ["recall inside natural language", "soft or noisy keys"]);
  s.try("Train a 2-layer Mamba on key-value recall. Sweep vocabulary size and find where accuracy drops below 100%.", "1 GPU · an afternoon");
});

/* What Should Embeddings Embed? Autoregressive Models Represent Latent Generating Distributions */
RUSH.scene("156753", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 5, tokens: ["goal", "vote", "team", "match"], cw: 1.15, pos: [-3.2, 0, 0], label: "TOY EXAMPLE · AUTOREGRESSIVE LM" });
  s.shot([-3, 2.3, 0], 9.5, { dur: 0 });

  s.beat("case", "A text mixes topics. The model is trained only to predict the next token.");
  m.flow({ col: "all", at: .5 });
  s.label({ text: "generated from a hidden topic mixture", pos: [-3.2, 4.3, 0], color: "muted", size: .18, at: 1.5 });

  s.beat("experiment", "Theory: the embedding must hold what predicts the future, a sufficient statistic of the past.");
  s.shot([-2.6, 2.3, 0], 10, { yaw: 6 });
  m.flow({ col: 3, color: "mint", at: .4 });
  m.node({ col: 3, layer: 4, color: "mint", label: "linear probe", side: 1, at: 1.8 });

  s.beat("result", "A probe reads the LDA topic mixture from the embedding, in synthetic and natural text.");
  s.shot([-.4, 2.4, 0], 13);
  const b = s.bars({ pos: [3, .9, 0], gap: .95, w: .55, h: 2.4, max: 1, title: "TOY: LDA (VIOLET) · PROBE (MINT)", at: .5, stagger: 0, items: blank([
    { label: "", v: .7, color: "violet" }, { label: "SPORT", v: 0, color: "mint" }, { spacer: true, v: 0 },
    { label: "", v: .3, color: "violet" }, { label: "POLITICS", v: 0, color: "mint" }]) });
  b.setv(1, .68, { at: 2.4, text: " " }); b.setv(4, .32, { at: 2.7, text: " " });
  s.orb({ from: m.at(3, 4), to: [3, 2.6, 0], color: "mint", arc: .8, at: 1.6, dur: 1 }).hide({ at: 2.8 });

  s.beat("limit", "The abstract gives no numbers. For real text only one latent variable, topics, was probed.");
  s.shot([-.4, 2.2, 0], 14.5);
  fence(s, -.4, -.3, 12.4, 5.6, "exchangeable + latent-state models · LDA topics", ["other latent variables of real text", "causal use of the statistic"]);
  s.try("Fit LDA on a small corpus. Train a linear probe from GPT-2 last-token states to each document's topic mixture.", "1 GPU · 2 hours");
});

/* Bypassing PC1 Makes SAEs More Reproducible */
RUSH.scene("156083", (s) => {
  s.at("residual");
  const c = s.cloud({ pos: [-4, 2.5, 0], spin: 0, groups: [{ n: 110, color: "violet", spread: .3 }], label: "RESIDUAL ACTIVATIONS", labelY: 1.75 });
  c.shape("line", { r: 1.6, jitter: .13, dur: .01 });
  const sae = s.prism({ pos: [1.2, 2.5, 0], scale: .8, features: 10, name: "SAE · SEED A" });
  s.shot([-.3, 2.5, 0], 12, { dur: 0 });

  s.beat("case", "Train one SAE with two seeds. The 50 most important features rarely appear in both.");
  sae.fire([2, 5, 7, 9], { color: "pink", at: 1.4, labels: { 9: "top-50: not in seed B" } });

  s.beat("experiment", "PC1 holds 70 to 99.9% of the variance. Route it around the SAE and add it back after.");
  s.shot([-.3, 2.6, 0], 12, { yaw: 5 });
  sae.quiet({ at: .3 });
  c.axis({ dir: [1, 0, 0], len: 1.9, both: true, color: "gold", label: "PC1", at: .5 });
  s.custom({ at: 1.6, draw: (g, lt, A) => {
    const k = ramp(lt, 0, 1.4), a = [-2.2, 2.9, 0], m = [.9, 6.1, 0], b = [4.4, 4.3, 0];
    g.curve(a, m, b, "gold", .05, A, k);
    if (k >= 1) g.ball(U.bez(a, m, b, (g.time * .4) % 1), .1, "gold", A);
    g.text([.9, 4.75, 0], "PC1 BYPASS", .19, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true });
  } });
  c.shape("blob", { r: .5, at: 2.6, dur: 1.4 });

  s.beat("result", "With the bypass, top-50 feature recovery across seeds reaches about 75% to 97% in nine models.");
  s.shot([.2, 2.6, 0], 12.5);
  sae.fire([1, 2, 4, 5, 6, 8], { color: "mint", at: .5, labels: { 6: "also in seed B" } });
  s.stat({ text: "74–97%", sub: "TOP-50 FEATURES RECOVERED\n9 MODELS · 5 FAMILIES", pos: [-3.6, 4.9, 0], size: .62, at: 1.6 });

  s.beat("limit", "The PC1 direction itself is real. Only its sparse coordinates differ between seeds.");
  s.shot([.2, 2.4, 0], 14.5);
  fence(s, .2, -.2, 12.6, 6.2, "9 models · 124M to 70B · middle layers", ["features outside the top 50", "layers with no dominant PC1"]);
  s.try("Train two SAE seeds on a GPT-2 middle layer, with and without projecting out PC1. Match features by decoder cosine.", "1 GPU · 1 day");
});

/* Dual-Contrastive Sparse Autoencoders Reveal Features of Musical Interpretation */
RUSH.scene("153459", (s) => {
  s.at("residual");
  const au = s.signal({ pos: [-4.3, 2.6, 0], channels: 2, w: 2.8, gap: 1.3, head: false, label: "SAME PIECE · TWO PIANISTS" });
  const sae = s.prism({ pos: [1.3, 2.6, 0], scale: .85, features: 10, name: "DUAL-CONTRASTIVE SAE", input: "music model" });
  s.shot([-.6, 2.6, 0], 12, { dur: 0 });

  s.beat("case", "One piece, two pianists. In a music model the piece and the playing style are mixed together.");
  sae.fire([0, 1, 4, 5, 8, 9], { color: "violet", at: 1.4 });

  s.beat("experiment", "A two-branch SAE, trained with only the piece title as label, separates work from performance.");
  s.shot([.2, 2.6, 0], 12, { yaw: -6 });
  sae.quiet({ at: .3 });
  sae.fire([5, 6, 7, 8, 9], { color: "blue", at: 1, labels: { 7: "WORK BRANCH" } });
  sae.fire([0, 1, 2, 3, 4], { color: "mint", at: 1.6, labels: { 2: "PERFORMANCE BRANCH" } });

  s.beat("result", "Steering the performance branch changes the perceived pianist. The piece stays the same.");
  s.shot([.2, 2.6, 0], 12.5);
  sae.fire([1, 3], { color: "gold", at: .6 });
  s.label({ text: "steer", pos: U.add(sae.lampAt(1), [.75, -.05, 0]), color: "gold", size: .19, at: .9 });
  au.pick([1], { color: "gold", at: 1.8 });
  s.label({ text: "PERFORMER SHIFTS", pos: [-4.3, .75, 0], color: "gold", size: .2, at: 2.2 });
  s.label({ text: "WORK UNCHANGED", pos: [-4.3, 4.15, 0], color: "blue", size: .2, at: 2.8 });

  s.beat("limit", "The abstract gives no numbers. The performer shift is a perceived one, on generated audio.");
  s.shot([.2, 2.3, 0], 14.5);
  fence(s, .2, -.2, 12.6, 5.6, "jazz standards · classical works · pop covers", ["how clean the split is", "other music models"]);
  s.try("Train a two-branch SAE on a small audio model: one branch shared across recordings of a piece, one free.", "1 GPU · 2 days");
});

/* Crosscoding Through Time: Sparse Feature Discovery Across Sequence Positions */
RUSH.scene("151653", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 5, tokens: ["x=5", "so", "wait", "no", "x=3"], cw: 1.1, pos: [-2.6, 0, 0], label: "TOY EXAMPLE · REASONING TRACE" });
  s.shot([-2.6, 2.3, 0], 9.5, { dur: 0 });

  s.beat("case", "A model reasons, notices a mistake and changes course. This is backtracking.");
  m.flow({ col: "all", at: .5 });
  m.flow({ col: [2, 3], color: "gold", at: 2 });
  m.out("backtracks here", { col: 3, color: "gold", size: .26, at: 3 });

  s.beat("experiment", "An SAE reads one position. A temporal crosscoder reads several adjacent positions at once.");
  s.shot([-2.6, 2.3, 0], 10.5, { yaw: 6 });
  m.node({ col: 2, layer: 1, color: "violet", label: "SAE", side: -1, at: .6 });
  [1, 2, 3].forEach((c, i) => m.node({ col: c, layer: 3, color: "mint", label: i === 0 ? "TEMPORAL" : "", side: -1, at: 1.6 + i * .3 }));
  s.custom({ at: 2.4, draw: (g, lt, A) => {
    const a = m.at(1, 3), b = m.at(3, 3), k = ramp(lt, 0, .8);
    g.poly([[a[0] - .4, a[1] - .24, .1], [b[0] + .4, a[1] - .24, .1], [b[0] + .4, a[1] + .24, .1], [a[0] - .4, a[1] + .24, .1]], U.rgba("mint", .12), U.rgba("mint", .95), A * k, .03, true);
  } });

  s.beat("result", "Temporal features detect backtracking at a 40% higher rate and induce it 15% more effectively.");
  s.shot([-.3, 2.4, 0], 13);
  s.bars({ pos: [3.5, .9, 0], gap: 2, w: .8, h: 2.6, max: 50, prefix: "+", unit: "%", decimals: 0, title: "BACKTRACKING · VS CONVENTIONAL SAEs", at: .7, items: [
    { label: "DETECT", v: 40, color: "mint" }, { label: "INDUCE", v: 15, color: "mint" }] });

  s.beat("limit", "On the four real-world settings, the method was the best architecture in two.");
  s.shot([-.3, 2.2, 0], 14.5);
  fence(s, -.3, -.3, 12.4, 5.6, "TempBench · 2 synthetic + 4 real settings", ["which LLMs (not named)", "longer time windows"]);
  s.try("Train an SAE on 3 stacked adjacent residual positions of a small reasoning model. Search for features firing before 'wait'.", "1 GPU · 1 day");
});

/* Rethinking SAE Evaluation: An Atomic Interpretable Unit Framework Reveals Hidden Polysemanticity and Redundancy */
RUSH.scene("139009", (s) => {
  s.at("residual");
  const sae = s.prism({ pos: [-2.6, 2.6, 0], scale: .85, features: 10, name: "SAE", input: "activation" });
  const dom = [.2, .95, .25, .15, .3, .8, .2, .35, 1, .18], big = [1, 5, 8];
  s.shot([-2.2, 2.6, 0], 9.5, { dur: 0 });

  s.beat("case", "An SAE passes the usual monosemanticity checks. All its features count the same.");
  sae.fire([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], { color: "mint", at: 1.2 });
  s.label({ text: "STANDARD METRICS: PASS", pos: [-2.7, 4.85, 0], color: "mint", size: .2, at: 2.4 });

  s.beat("experiment", "Weight every feature by its dominance: how much it contributes to the model's computation.");
  s.shot([-1.6, 2.6, 0], 10.5, { yaw: -5 });
  s.custom({ at: .6, draw: (g, lt, A) => {
    dom.forEach((d, i) => { const p = sae.lampAt(i), hot = big.includes(i) ? ramp(lt, 5.6, .8) : 0; hbar(g, p[0] + .3, p[1], 1.9 * d * ramp(lt, i * .1, .7), .16, hot > .5 ? "pink" : "gold", A); });
    g.text([sae.lampAt(9)[0] + 1.2, sae.lampAt(9)[1] + .45, 0], "DOMINANCE", .17, { font: "mono", color: "gold", weight: 700, alpha: A });
  } });

  s.beat("result", "Across hundreds of SAEs, the most dominant features are less interpretable and more redundant.");
  s.shot([.2, 2.6, 0], 13);
  sae.fire(big, { color: "pink", at: .5 });
  s.plot({ pos: [3, 1.6, 0], w: 3, h: 2.3, x: "DOMINANCE", y: "INTERPRETABILITY", title: "SCHEMATIC", noTicks: true, at: 1,
    series: [{ fn: (x) => .85 - .6 * x * x, color: "pink" }] });

  s.beat("limit", "The abstract gives no numbers. The dominance-aware score, DAME, is a proxy metric.");
  s.shot([.2, 2.3, 0], 14.5);
  fence(s, .2, -.2, 12.6, 5.7, "hundreds of SAEs · several architectures and models", ["size of the effect", "a training fix"]);
  s.try("For a public SAE, rank features by ablation effect on the logits. Compare auto-interp scores of the top 1% and the rest.", "API credits · ~$20");
});

/* Concept-Based Mechanistic Interpretability Needs a Concrete Evaluation Paradigm */
RUSH.scene("140034", (s) => {
  s.at("explain");
  const A = s.prism({ pos: [-3.2, 3.95, 0], scale: .52, features: 8, name: "DICTIONARY A" });
  const B = s.prism({ pos: [-3.2, 1.35, 0], scale: .52, features: 8, name: "DICTIONARY B" });
  const it = (label, v, color) => ({ label, v, color });
  s.bars({ pos: [1.7, 1.1, 0], gap: .6, w: .42, h: 2.6, max: 1, title: "SCHEMATIC · NO NUMBERS IN ABSTRACT", at: 1, stagger: .12, items: blank([
    it("", .8, "violet"), it("RECON", .8, "blue"), { spacer: true, v: 0 }, it("", .7, "violet"), it("AUTOINTERP", .71, "blue"), { spacer: true, v: 0 },
    it("", .66, "violet"), it("PROBING", .65, "blue")]) });
  s.shot([-.2, 2.6, 0], 12, { dur: 0 });

  s.beat("case", "Two dictionaries, A (violet) and B (blue). On today's metrics they look the same.");
  A.fire([0, 1, 3, 4, 6, 7], { color: "violet", at: .8 }); B.fire([0, 2, 3, 5, 6, 7], { color: "blue", at: 1 });

  s.beat("experiment", "Use data where the true features are known. Count how many each dictionary recovers.");
  s.shot([-.6, 2.6, 0], 11.5, { yaw: -5 });
  A.quiet({ at: .3 }); B.quiet({ at: .3 });
  A.fire([0, 1, 2, 3, 4, 6, 7], { color: "mint", at: 1.2 });
  B.fire([3], { color: "mint", at: 1.6 }); B.dead([0, 1, 2, 4, 5, 6, 7], { at: 1.8 });
  s.label({ text: "KNOWN FEATURES IN", pos: [-4.6, 2.65, 0], color: "muted", size: .16, at: .5 });

  s.beat("result", "Methods far apart in true-feature recovery are indistinguishable under current evaluation.");
  s.shot([-.2, 2.6, 0], 12.5);
  s.bars({ pos: [5.1, 1.1, 0], gap: .6, w: .42, h: 2.6, max: 1, at: .6, items: blank([it("", .85, "mint"), it("", .15, "pink")]) });
  s.label({ text: "TRUE FEATURES\nRECOVERED", pos: [5.1, .6, 0], size: .17, at: .8 });

  s.beat("limit", "This is a position paper. It gives principles for a benchmark, not the benchmark.");
  s.shot([-.2, 2.3, 0], 14.5);
  fence(s, -.2, -.2, 12.6, 5.9, "theory + three lines of empirical evidence", ["the benchmark itself", "ground truth inside real LLMs"]);
  s.try("Build synthetic activations from known sparse features. Train two SAE types and compare standard metrics with recovery.", "1 GPU · an afternoon");
});

/* Scaling Laws for SAE Training Data */
RUSH.scene("148634", (s) => {
  s.at("training");
  s.custom((g, lt, A) => {
    const k = ramp(lt, 11.6, 1.4);
    for (let i = 0; i < 16; i++) {
      const x = -5.4 + (i % 4) * .72, y = .9 + Math.floor(i / 4) * .72, keep = i < 2, a = ramp(lt, .3 + i * .08, .5);
      g.poly([[x, y, 0], [x + .6, y, 0], [x + .6, y + .6, 0], [x, y + .6, 0]], U.rgba(keep && k > .5 ? "mint" : "violet", keep ? .5 : .5 * (1 - .85 * k)), U.rgba(keep && k > .5 ? "mint" : "violet", keep ? .95 : .95 * (1 - .75 * k)), A * a, .02);
    }
    g.text([-4.02, 4.1, 0], k < .5 ? "STORED ACTIVATIONS" : "BUFFER KEPT", .18, { font: "mono", color: k < .5 ? "violet" : "mint", weight: 700, alpha: A });
    if (k > .3) {
      const c = [-4.74, .78, 0], f = g.time * 1.2;
      g.curve([-5.3, .8, 0], [-4.74, .15, 0], [-4.18, .8, 0], "gold", .035, A * k);
      g.ball(U.bez([-5.3, .8, 0], [-4.74, .15, 0], [-4.18, .8, 0], f % 1), .08, "gold", A * k);
      g.text([-4.74, .12, 0], "replay", .18, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true });
    }
  });
  s.shot([-4, 2.5, 0], 8, { dur: 0 });

  s.beat("case", "SAE training is often limited by the disk space needed for stored activations.");

  s.beat("experiment", "Vary the number of unique activations. After a short early regime, fresh ones add little.");
  s.shot([-1.6, 2.5, 0], 10.5);
  const pl = s.plot({ pos: [-1.3, 1.3, 0], w: 3.3, h: 2.4, x: "UNIQUE ACTIVATIONS", y: "SAE QUALITY", title: "SCHEMATIC", noTicks: true, at: .5,
    series: [{ fn: (x) => .9 * (1 - Math.exp(-x * 9)), color: "mint" }] });
  pl.mark({ x: .3, label: "plateau", color: "gold", at: 2.6 });

  s.beat("result", "Keep the smallest buffer that reaches the plateau and replay it. Storage drops 8 to 64 times.");
  s.shot([-.2, 2.5, 0], 13);
  s.stat({ text: "8–64×", sub: "LESS ACTIVATION STORAGE\nNEGLIGIBLE QUALITY LOSS", pos: [4.4, 3, 0], size: .7, at: 1.8 });

  s.beat("limit", "Validated on Llama-3.1 and Qwen3 models with three SAE architectures.");
  s.shot([-.2, 2.2, 0], 14.5);
  fence(s, -.2, -.3, 12.6, 5.6, "Llama-3.1 · Qwen3 · BatchTopK, TopK, JumpReLU", ["other model families", "transcoders and crosscoders"]);
  s.try("Train a TopK SAE on GPT-2 twice with equal steps: once on fresh activations, once replaying a buffer 16 times smaller.", "1 GPU · 1 day");
});

/* Beyond Interpretability: When, Why, and How Sparse Autoencoders Enable Label-Free Visual Steering */
RUSH.scene("148658", (s) => {
  s.at("residual");
  s.heat({ pos: [-4.7, 2.6, 0], rows: 7, cols: 7, picture: "blob", label: "INPUT IMAGE", caption: "NO CLASS LABEL NEEDED" });
  s.label({ text: "ACTIVATION OF THE FROZEN\nCLIP IMAGE ENCODER", pos: [-2.2, 3.35, 0], color: "muted", size: .15, at: .4 });
  const sae = s.prism({ pos: [.1, 2.6, 0], scale: .8, features: 10, name: "TOP-K SAE", at: .6 });
  s.shot([-1.9, 2.6, 0], 10.5, { dur: 0 });

  s.beat("case", "A frozen CLIP classifies images zero-shot. An SAE is trained on its unlabeled activations.");
  sae.fire([2, 5, 7], { color: "violet", at: 2 });

  s.beat("experiment", "At test time, amplify the SAE features active on this image and decode the change.");
  s.shot([-1.6, 2.6, 0], 10.5, { yaw: -6 });
  sae.fire([2, 5, 7], { color: "gold", at: .6 });
  s.label({ text: "amplify", pos: U.add(sae.lampAt(7), [.8, .1, 0]), color: "gold", size: .2, at: 1 });
  s.orb({ from: sae.lampAt(5), to: [-2.4, 2.6, 0], color: "gold", label: "steering vector", arc: 1.9, at: 2.2, dur: 1.8 });

  s.beat("result", "Zero-shot accuracy rises by up to about 4%. Picking the right features could give up to about 21%.");
  s.shot([-.2, 2.6, 0], 13);
  s.bars({ pos: [4.6, .9, 0], gap: 1.8, w: .7, h: 2.9, max: 22, prefix: "+", unit: "%", decimals: 2, title: "ACCURACY GAIN, UP TO", at: .7, items: [
    { label: "LABEL-FREE", v: 4.12, color: "mint" }, { label: "UPPER BOUND", v: 21.44, color: "violet" }] });

  s.beat("limit", "Features that matter for reconstruction are not always the ones that help the task.");
  s.shot([0, 2.3, 0], 14.8);
  fence(s, 0, -.3, 13.2, 5.6, "CLIP image encoder · 9 classification datasets", ["finding the useful features without labels", "other vision-language models"]);
  s.try("Train a top-k SAE on CLIP image embeddings of one dataset. Double the active features, decode, and re-score zero-shot.", "1 GPU · an afternoon");
});

/* Semantic Optimal Transport for Sparse Autoencoder Feature Matching and Circuit Compression */
RUSH.scene("148919", (s) => {
  s.at("residual");
  const a1 = s.arrow({ from: [-4.6, 1.5, 0], to: [-5.1, 3.5, 0], color: "violet", label: "decoder, layer 6", labelAt: 1.12, at: .5 });
  const a2 = s.arrow({ from: [-2.2, 1.5, 0], to: [-1, 3.1, 0], color: "blue", label: "decoder, layer 12", labelAt: 1.14, at: .9 });
  const q = s.label({ text: "SAME MEANING?  NO SHARED SPACE", pos: [-3.3, .8, 0], color: "pink", size: .2, at: 2 });
  const toy = s.label({ text: "TOY EXAMPLE", pos: [-3.3, 4.6, 0], color: "muted", size: .16, at: .3 });
  s.shot([-3.2, 2.6, 0], 8.5, { dur: 0 });

  s.beat("case", "Two SAE features from different layers. Their decoder vectors live in different spaces.");

  s.beat("experiment", "Describe each feature by the hidden states that express it. Compare the two distributions.");
  s.shot([-3.2, 2.5, 0], 8.5, { yaw: 6 });
  a1.hide({ at: .2 }); a2.hide({ at: .2 }); q.hide({ at: .2 }); toy.hide({ at: .2 });
  const c = s.cloud({ pos: [-3.3, 2.5, 0], scale: 1.2, spin: 0, at: .7, labelY: 1.55, label: "SHARED REFERENCE SPACE · TOY EXAMPLE", groups: [
    { n: 55, at: [-1.4, .5, 0], spread: .36, color: "violet", label: "layer 6" }, { n: 55, at: [1.4, -.5, 0], spread: .36, color: "blue", label: "layer 12" }] });
  c.arrange([{ at: [-.5, .3, 0], spread: .42 }, { at: [.5, -.3, 0], spread: .42 }], { at: 2.6, dur: 1.6 });
  s.label({ text: "Wasserstein distance: small → match", pos: [-3.3, 4.55, 0], color: "mint", size: .19, at: 3.8 });

  s.beat("result", "The distance matches features better than decoder or LLM-label baselines. It also groups circuits.");
  s.shot([-.2, 2.6, 0], 13);
  const gr = s.graph({ pos: [3.2, 2.5, 0], nodes: 11, seed: 4, r: 1.8, flat: true, label: "FEATURE CIRCUIT", at: .5 });
  gr.select([0, 1, 3, 4], { color: "mint", label: "supernode", fadeRest: .6, at: 2 });
  gr.select([6, 8, 9, 10], { color: "blue", fadeRest: .6, at: 2.8 });

  s.beat("limit", "The abstract gives no numbers and does not name the models or circuits.");
  s.shot([-.2, 2.3, 0], 14.5);
  fence(s, -.2, -.3, 12.6, 5.7, "cross-layer feature matching · circuit compression", ["how large the gain is", "matching across models"]);
  s.try("For two GPT-2 SAE layers, represent each feature by its top activating states in one layer's PCA space. Match by OT distance.", "1 GPU · 1 day");
});

/* What Does a Sparse Autoencoder Feature Do? A Weight-Based Account */
RUSH.scene("149772", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 8, tokens: ["…", "…"], gap: .5, pos: [-4.2, 0, 0], label: "LLM + SAE PER LAYER" });
  const p = s.prompt({ text: "texts that make the feature fire", pos: [0, 3.6, 0], w: 3.9, title: "USUAL PIPELINE", at: 1.2 });
  s.shot([-2.2, 2.4, 0], 9.5, { dur: 0, pitch: 0 });

  s.beat("case", "SAE features are normally explained by the texts that activate them.");
  m.flow({ col: "all", at: .4 });
  m.node({ col: 1, layer: 4, color: "violet", label: "feature", side: -1, at: 1.6 });
  s.arrow({ from: [-2, 2.9, 0], to: [-3.35, 2.82, 0], color: "violet", at: 2.4 }).hide({ at: 5.6 });

  s.beat("experiment", "Here each feature is read from weights alone, then checked by ablating it.");
  s.shot([-2.9, 2.4, 0], 9.5, { yaw: -6, pitch: 0 });
  p.hide({ at: .1 });
  for (let l = 0; l < 8; l++) if (l !== 4) m.node({ col: 1, layer: l, color: "mint", r: .07, at: .5 + l * .15 });
  s.label({ text: "W_dec · W_embed", pos: [-1.2, .85, 0], color: "mint", size: .2, at: 1.6 });
  s.label({ text: "W_dec · attention weights", pos: [-.6, 2.3, 0], color: "mint", size: .2, at: 2.1 });
  s.label({ text: "NO ACTIVATION DATA", pos: [-1.1, 3.9, 0], color: "muted", size: .17, at: 2.6 });
  m.cut({ col: 1, layer: 6, label: "ablate", at: 3.4 });

  s.beat("result", "Semantic features trace a U over depth with tied embeddings. Attention participation peaks mid-layer.");
  s.shot([-.6, 2.5, 0], 13);
  s.plot({ pos: [2, 1.5, 0], w: 3.2, h: 2.5, x: "DEPTH", y: "SHARE OF FEATURES", title: "SCHEMATIC", noTicks: true, at: .5, series: [
    { fn: (x) => .28 + 2.2 * (x - .5) ** 2, color: "violet", label: "semantic" },
    { fn: (x) => .12 + .6 * Math.exp(-((x - .5) ** 2) / .04), color: "mint", label: "attention" }] });

  s.beat("limit", "Shown for SAEs on Gemma-2 and Llama-3.1. With untied embeddings the U splits in two.");
  s.shot([-.2, 2.2, 0], 14.5);
  fence(s, -.2, -.3, 12.6, 5.6, "Gemma-2 · Llama-3.1 · SAE weights only", ["effect sizes (none in abstract)", "transcoders"]);
  s.try("For a public Gemma-2 SAE, compute cosine of each decoder row with the token embeddings, per layer. Plot the share above 0.3.", "laptop · 2 hours");
});

/* ADAPT: Hybrid Prompt Optimization for LLM Feature Visualization */
RUSH.scene("150038", (s) => {
  s.at("input");
  const p = s.prompt({ text: "zq of the river ##", pos: [-2.9, 5.1, 0], w: 5, size: .23, title: "TOY EXAMPLE · CANDIDATE PROMPT", at: .3 });
  const sae = s.prism({ pos: [-2.6, 1.9, 0], scale: .62, features: 9, name: "SAE · GEMMA 2 2B" });
  const T = [2, 6.4, 8.2, 9.8], V = [.12, .4, .7, 1];
  s.custom((g, lt, A) => {
    const q = sae.lampAt(4); let v = 0; T.forEach((t0, i) => { v = lerp(v, V[i], ramp(lt, t0, .7)); });
    g.poly([[q[0] + .3, q[1] - .13, 0], [q[0] + 2.5, q[1] - .13, 0], [q[0] + 2.5, q[1] + .13, 0], [q[0] + .3, q[1] + .13, 0]], U.rgba("glass", .06), U.rgba("glass", .45), A);
    hbar(g, q[0] + .3, q[1], 2.2 * v, .26, v > .6 ? "mint" : "violet", A);
    g.text([q[0] + 1.4, q[1] + .42, 0], "TARGET LATENT ACTIVATION", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([-2.4, 2.7, 0], 10, { dur: 0, pitch: 0 });

  s.beat("case", "Which text activates this SAE latent most? Text is discrete, so the search gets stuck.");
  sae.fire([4], { color: "violet", at: 1.8 });

  s.beat("experiment", "Beam search proposes prompts. Gradients of the latent then guide which tokens to swap.");
  s.shot([-2.4, 2.7, 0], 10, { yaw: -5, pitch: 0 });
  p.type("bank of the river money", { at: .8 });
  p.type("deposit money at the bank", { at: 2.6 });
  p.type("she deposits cash at her bank", { at: 4.2 });
  sae.fire([4], { color: "mint", at: 4.4 });

  s.beat("result", "The optimized prompts activate target latents more than prior methods, across layers.");
  s.shot([-.4, 2.7, 0], 13, { pitch: 0 });
  s.bars({ pos: [3.5, 1.1, 0], gap: 2, w: .8, h: 2.6, max: 1, title: "LATENT ACTIVATION · SCHEMATIC", at: .6, items: blank([
    { label: "PRIOR METHODS", v: .55, color: "violet" }, { label: "ADAPT", v: .9, color: "mint" }]) });
  s.label({ text: "ALSO RATED MORE INTERPRETABLE BY PEOPLE", pos: [3.5, .35, 0], color: "muted", size: .16, at: 2.4 });

  s.beat("limit", "Evaluated on SAE latents of Gemma 2 2B only. The abstract gives no numbers.");
  s.shot([-.4, 2.5, 0], 14.5, { pitch: 0 });
  fence(s, -.4, -.2, 12.4, 5.9, "Gemma 2 2B · SAE latents · several layers", ["other models", "neurons and steering directions"]);
  s.try("Pick one Gemma 2 2B SAE latent. Compare its activation on a GCG-style optimized prompt and on top dataset examples.", "1 GPU · an afternoon");
});

/* Decomposing Earth Embeddings with Sparse Autoencoders */
RUSH.scene("150168", (s) => {
  s.at("residual");
  const N = 10, cs = .38, X0 = -5.7, Y0 = .75;
  const cat = (r, c) => (c + (N - 1 - r) <= 3 ? "ocean" : (c - 6.5) ** 2 + (r - 2.5) ** 2 <= 2.6 ? "lake" : (r >= 4 && r <= 7 && c === 9 - r) ? "river" : "land");
  const sae = s.prism({ pos: [1.1, 2.65, 0], scale: .85, features: 9, name: "SAE", at: .1 });
  s.custom((g, lt, A) => {
    const kw = ramp(lt, 6.6, 1), ks = ramp(lt, 11.6, 1), fade = 1 - ramp(lt, 5.6, .6);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = X0 + c * cs, y = Y0 + (N - 1 - r) * cs, k = cat(r, c), q = [[x, y, 0], [x + cs * .9, y, 0], [x + cs * .9, y + cs * .9, 0], [x, y + cs * .9, 0]];
      g.poly(q, U.rgba("glass", .08), U.rgba("glass", .2), A);
      const scat = hash(r * 31 + c * 17) > .78 ? fade : 0;
      if (scat > .02) g.poly(q, U.rgba("pink", .55 * scat), U.rgba("pink", .9 * scat), A, .015, true);
      if (k !== "land" && kw > .02) g.poly(q, U.rgba(ks > .5 ? { ocean: "violet", lake: "mint", river: "blue" }[k] : "mint", .6 * kw), null, A, .01, true);
    }
    g.text([X0 + N * cs / 2, Y0 + N * cs + .25, 0], lt < 5.8 ? "ONE EMBEDDING DIMENSION · TOY MAP" : ks > .5 ? "THREE SAE FEATURES · TOY MAP" : "ONE SAE FEATURE · TOY MAP", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([-1.2, 2.6, 0], 12, { dur: 0 });

  s.beat("case", "One dimension of an Earth-observation embedding responds to unrelated places at once.");

  s.beat("experiment", "An SAE splits the embedding into sparse features. One of them covers water, in one piece.");
  s.shot([-1.2, 2.6, 0], 12, { yaw: -6 });
  sae.fire([4], { color: "mint", at: 1.1, hold: 3.6, labels: { 4: "water" } });

  s.beat("result", "Features also split land cover into subtypes without labels: water becomes river, lake, ocean.");
  s.shot([-.6, 2.6, 0], 12.5);
  sae.fire([6], { color: "blue", at: .6, labels: { 6: "river" } }); sae.fire([3], { color: "mint", at: .9, labels: { 3: "lake" } }); sae.fire([1], { color: "violet", at: 1.2, labels: { 1: "ocean" } });
  s.label({ text: "3 SAE RECIPES TESTED · MATRYOSHKA STRONGEST", pos: [1.8, .35, 0], color: "muted", size: .16, at: 2.6 });

  s.beat("limit", "Tested on AlphaEarth and Tessera embeddings. The abstract gives no scores.");
  s.shot([-.5, 2.3, 0], 14);
  fence(s, -.5, -.2, 12.2, 5.6, "AlphaEarth · Tessera · curated label registry", ["concepts with no reference map", "other Earth models"]);
  s.try("Train a BatchTopK SAE on public AlphaEarth embeddings of one region. Map the top features and compare with a land-cover layer.", "1 GPU · 1 day");
});

/* PULSE: Identifying Demonstration-Utility Features with Sparse Autoencoders */
RUSH.scene("150843", (s) => {
  s.at("residual");
  const g = s.gate({ pos: [-2, 2.7, 0], scale: .82, input: "demos+query", inputLabel: "ICL PROMPT", concepts: ["feat. a", "feat. b", "feat. c", "feat. d"], colors: ["mint", "mint", "pink", "pink"],
    values: [.25, .3, .2, .25], name: "SAE FEATURES OF THE MODEL", outputLabel: "SET UTILITY" });
  s.shot([-2, 2.6, 0], 10, { dur: 0 });

  s.beat("case", "In-context learning depends on the demonstrations. Similar-looking ones can act differently inside.");
  g.out("?", { at: 2 });

  s.beat("experiment", "Score SAE features by how their activation tracks the measured utility of a demonstration set.");
  s.shot([-2, 2.6, 0], 10, { yaw: 6 });
  g.setc(0, .9, { at: .8 }); g.setc(1, .75, { at: 1.1 }); g.setc(2, .1, { at: 1.4 }); g.setc(3, .15, { at: 1.7 });
  s.label({ text: "+ raises utility", pos: [.5, 3.75, 0], color: "mint", size: .18, at: 1.2 });
  s.label({ text: "− lowers utility", pos: [.5, 1.65, 0], color: "pink", size: .18, at: 1.8 });
  g.out("high", { color: "mint", at: 2.8 });

  s.beat("result", "Retrieving demonstrations with these features beats the strongest baseline by 2 to 3 accuracy points.");
  s.shot([-.2, 2.6, 0], 13.5);
  s.bars({ pos: [4.2, 1.1, 0], gap: 1.45, w: .65, h: 2.5, max: 3.6, title: "GAIN OVER STRONGEST BASELINE", at: .7, items: [
    { label: "ACCURACY", v: 2.5, text: "+2–3", color: "mint" }, { label: "BLEU-4", v: .75, text: "+0.6–0.9", color: "mint" }, { label: "EXACT MATCH", v: 3.2, text: "+3.2", color: "mint" }] });

  s.beat("limit", "Features are found per dataset with a small labelled set. They transfer only partly across datasets.");
  s.shot([-.2, 2.4, 0], 14.8);
  fence(s, -.2, -.2, 13, 5.6, "classification · generation · reasoning benchmarks", ["which models (not named)", "full transfer to new tasks"]);
  s.try("On a small model with a public SAE, correlate feature activations with accuracy over 200 random demonstration sets.", "1 GPU · 1 day");
});

/* Incorporating Hierarchical Semantics in Sparse Autoencoder Architectures */
RUSH.scene("151226", (s) => {
  s.at("residual");
  const nd = [["dog", 0, [-5.1, 1.5]], ["vehicle", 1, [-1.6, 3.9]], ["cat", 2, [-3.5, 1.5]], ["animal", 3, [-4.3, 3.9]], ["bus", 4, [-.8, 1.5]], ["car", 5, [-2.4, 1.5]]];
  const edges = [[3, 0], [3, 2], [1, 5], [1, 4]], flat = (i) => [-5.3 + i * 1.02, 2.7, 0];
  s.custom((g, lt, A) => {
    const k = ramp(lt, 6, 1.8), P = nd.map(([, i, q]) => U.mix3(flat(i), [q[0], q[1], 0], k));
    edges.forEach(([a, b], j) => { const kk = ramp(lt, 7.6 + j * .25, .6); g.line(P[a], P[b], "mint", .035, A * kk); if (kk >= 1) g.ball(U.mix3(P[a], P[b], (g.time * .5 + j * .2) % 1), .06, "mint", A); });
    nd.forEach(([name, i], j) => { const par = j === 1 || j === 3; g.ball(P[j], par ? .13 + .05 * k : .13, k > .5 ? "mint" : "violet", A); g.text([P[j][0], P[j][1] + (par ? .42 : -.42), 0], name, .2, { font: "mono", weight: 700, color: k > .5 ? "mint" : "violet", alpha: A, bg: true }); });
    g.text([-2.75, .45, 0], k < .5 ? "FLAT DICTIONARY · TOY EXAMPLE" : "HIERARCHICAL DICTIONARY · TOY EXAMPLE", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([-2.75, 2.5, 0], 8.5, { dur: 0 });

  s.beat("case", "A standard SAE learns a flat list of concepts. Relations between them are not represented.");

  s.beat("experiment", "The modified SAE builds a semantic hierarchy into the dictionary: general above specific.");
  s.shot([-2.75, 2.6, 0], 8.5, { yaw: 6 });

  s.beat("result", "On LLM activations the hierarchy is learned. Reconstruction, interpretability and compute improve.");
  s.shot([-.5, 2.6, 0], 12.5);
  ["RECONSTRUCTION", "INTERPRETABILITY", "COMPUTE EFFICIENCY"].forEach((tx, i) => {
    s.arrow({ from: [1.7, 3.35 - i * .95, 0], to: [1.7, 3.95 - i * .95, 0], color: "mint", at: .8 + i * .5 });
    s.label({ text: tx, pos: [2.1, 3.65 - i * .95, 0], color: "mint", size: .21, align: "left", at: .8 + i * .5 });
  });
  s.label({ text: "DIRECTION ONLY · NO NUMBERS IN ABSTRACT", pos: [3.3, .95, 0], color: "muted", size: .16, at: 2.6 });

  s.beat("limit", "The abstract gives no numbers, no model names and no baselines.");
  s.shot([-.5, 2.3, 0], 14);
  fence(s, -.5, -.2, 12, 5.6, "internal representations of large language models", ["size of each gain", "whether the tree matches human taxonomy"]);
  s.try("Train a Matryoshka-style SAE on GPT-2 and test if early latents fire as parents of later ones on a WordNet word list.", "1 GPU · 1 day");
});

/* What Do SAE Features Encode? Evidence from Human Neural Activity */
RUSH.scene("151242", (s) => {
  s.at("brain");
  const eeg = s.signal({ pos: [-1.2, 3.9, 0], channels: 4, w: 4.6, gap: .42, label: "EEG: SCALP VOLTAGE WHILE READING" });
  const f = s.signal({ pos: [-1.2, 1.35, 0], channels: 3, w: 4.6, gap: .42, head: false, colors: ["blue", "blue", "blue"], label: "SAE FEATURES OF AN LLM · SAME TEXT", at: 1.4 });
  s.shot([-1.8, 2.6, 0], 10, { dur: 0 });

  s.beat("case", "A person reads a text while EEG records the brain. An LLM reads the same text.");

  s.beat("experiment", "Both are sparse codes over many units. Compare SAE feature activity with the EEG over the same text.");
  s.shot([-1.8, 2.6, 0], 10, { yaw: 6 });
  eeg.burst({ ch: [1, 2], from: .3, to: .45, color: "gold", at: .8 }); f.burst({ ch: [0], from: .3, to: .45, color: "gold", at: 1 });
  eeg.burst({ ch: [0, 3], from: .68, to: .82, color: "gold", label: "aligned in time", at: 2 }); f.burst({ ch: [2], from: .68, to: .82, color: "gold", at: 2.2 });

  s.beat("result", "SAE features align with the EEG. Most of the alignment comes from the learned sparse code.");
  s.shot([-.3, 2.6, 0], 13.5);
  s.bars({ pos: [4.1, 1.1, 0], gap: 1.9, w: .75, h: 2.6, max: 1, title: "EEG ALIGNMENT · SCHEMATIC", at: .7, items: blank([
    { label: "LEARNED SAE", v: .85, color: "mint" }, { label: "CONTROLS", v: .3, color: "violet" }]) });
  s.label({ text: "CONTROLS: ARCHITECTURE ALONE,\nTRAINING-DATA SCALE", pos: [4.1, .35, 0], color: "muted", size: .15, at: 2.4 });

  s.beat("limit", "The abstract gives no numbers. Alignment is a statistical match, not the same mechanism.");
  s.shot([-.3, 2.4, 0], 14.8);
  fence(s, -.3, -.3, 13, 5.9, "3 LLMs · EEG during naturalistic reading", ["fMRI or single neurons", "which features align"]);
  s.try("Fit ridge regression from GPT-2 SAE features to a public reading EEG set. Compare with a randomly initialised SAE.", "1 GPU · 1 day");
});

/* SASA: Subspace-Aware Sparse Autoencoders for Effective Mechanistic Interpretability */
RUSH.scene("151251", (s) => {
  s.at("residual");
  const c = s.cloud({ pos: [-1.8, 2.6, 0], spin: 0, r: .05, groups: [{ n: 90, color: "violet" }], label: "TOY EXAMPLE · ONE FEATURE, TWO DIMENSIONS", labelY: 2.05 });
  c.shape("ring", { r: 1.6, dur: .01 });
  s.shot([-1.8, 2.5, 0], 8.5, { dur: 0 });

  s.beat("case", "Some features are not a single direction. This one fills a circle in a 2-D subspace.");

  s.beat("experiment", "A standard SAE has one direction per latent. It must cover the circle with many near-copies.");
  s.shot([-1.2, 2.5, 0], 10, { yaw: 8 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; c.axis({ dir: [Math.cos(a), .8 * Math.sin(a), .6 * Math.sin(a)], len: 1.5, color: "pink", at: .5 + i * .22 }); }
  const lb = s.label({ text: "FEATURE SPLITTING", pos: [2.5, 3.5, 0], color: "pink", size: .22, at: 1.4 });
  const fm = s.label({ text: "needs Ω((1/ε)^(d−1))\n1-D latents", pos: [2.5, 2.6, 0], color: "pink", size: .2, at: 2.4 });

  s.beat("result", "SASA gives each latent a learned subspace. One group then represents the whole feature.");
  s.shot([-.6, 2.5, 0], 11);
  lb.hide({ at: .2 }); fm.hide({ at: .2 }); c.clear({ type: "axis", at: .3 });
  c.plane({ normal: [0, -.6, .8], size: 1.95, color: "mint", at: .8 });
  c.paint("all", "mint", { at: 1 });
  s.label({ text: "ONE SUBSPACE LATENT", pos: [2.7, 3.3, 0], color: "mint", size: .22, at: 1.4 });
  s.label({ text: "block size r ≥ feature dimension d", pos: [2.7, 2.7, 0], color: "mint", size: .18, at: 2 });
  s.label({ text: "LESS SPLITTING · NO NUMBERS IN ABSTRACT", pos: [2.7, 1.9, 0], color: "muted", size: .15, at: 2.8 });

  s.beat("limit", "The bounds are proven. The empirical gains are stated without numbers or model names.");
  s.shot([-.2, 2.3, 0], 13.5);
  fence(s, -.2, -.2, 11.6, 5.6, "theory: lower + upper bound · LLM experiments", ["size of the gains", "how to choose block size r"]);
  s.try("Train a TopK SAE and a group-sparse SAE (blocks of 4) on GPT-2. Count latents that fire on weekday tokens in each.", "1 GPU · 1 day");
});

/* Event-Grounded Sparse Autoencoders for Vision-Language-Action Policies */
RUSH.scene("151283", (s) => {
  s.at("residual");
  const path = []; for (let i = 0; i <= 40; i++) { const u = i / 40; path.push([-5.6 + u * 4.4, 1.3 + 2.3 * Math.sin(u * Math.PI) ** 1.2 * (u < .5 ? 1 : .9) - (u > .45 && u < .6 ? .9 * Math.sin((u - .45) / .15 * Math.PI) : 0), 0]); }
  const at = (u) => { const f = clamp(u) * 40, i = Math.min(39, Math.floor(f)); return U.mix3(path[i], path[i + 1], f - i); };
  const keys = [[.18, "reach"], [.52, "grasp"], [.86, "place"]];
  const sae = s.prism({ pos: [1.6, 2.6, 0], scale: .72, features: 9, name: "SAE ON POLICY STATE", at: .4 });
  s.custom((g, lt, A) => {
    const kd = ramp(lt, .4, 1.6), bad = ramp(lt, 12.4, 1.2);
    g.line([-5.9, .95, 0], [-.9, .95, 0], "glass", .02, A * .6, false);
    g.path(path, "violet", .035, A * (1 - .6 * bad), kd);
    const u = (g.time * .18) % 1; g.ball(at(u), .12, "violet", A * (1 - bad));
    keys.forEach(([ku, name], i) => { const k = ramp(lt, 6.2 + i * .5, .5), q = at(ku); g.ball(q, .12 * k, "gold", A * k); g.text([q[0], q[1] + (i === 1 ? -.42 : .42), 0], name, .19, { font: "mono", color: "gold", weight: 700, alpha: A * k, bg: true }); });
    if (bad > .01) { const a = at(.52), b = [a[0] + 2.2, 1.05, 0]; g.curve(a, [a[0] + 1.4, a[1] + .5, 0], b, "red", .045, A, bad); g.text([b[0], b[1] + .4, 0], "behaviour changes", .18, { font: "mono", color: "red", weight: 700, alpha: A * bad, bg: true }); }
    g.text([-3.4, .55, 0], "GRIPPER PATH · TOY EXAMPLE", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([-1.6, 2.5, 0], 11, { dur: 0 });

  s.beat("case", "A robot policy outputs motions, not words. Features cannot be labelled from text contexts.");

  s.beat("experiment", "Cluster keyframes of the gripper path into events. Rank SAE features by the events they fire on.");
  s.shot([-1.4, 2.5, 0], 11.5, { yaw: -6 });
  sae.fire([5], { color: "mint", at: 2.4 });
  const fl = s.label({ text: "fires at grasp", pos: U.add(sae.lampAt(5), [.25, .4, 0]), color: "mint", size: .19, align: "right", at: 2.8 });

  s.beat("result", "Features ranked by events have the strongest causal effects in OpenVLA, and transfer to π0.5.");
  s.shot([-1.2, 2.5, 0], 12);
  sae.kill([5], { at: .8 }); fl.say("ablated", { color: "red", at: .9 });

  s.beat("limit", "The effect depends on architecture and intervention site. Strong edits reach safety limits.");
  s.shot([-1.2, 2.3, 0], 13.5);
  fence(s, -1.2, -.2, 11.6, 5.5, "OpenVLA · π0.5 · simulation + one real-robot study", ["effect sizes (none in abstract)", "safe intervention strength"]);
  s.try("Run OpenVLA in a simulator, train an SAE on one layer, and list the features that peak at gripper-close frames.", "1 GPU · 2 days");
});

/* What Do Audio Models Really Hear? Layer Selection and Mechanistic Structure in Sound Representations */
RUSH.scene("151749", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 8, tokens: ["♪", "♪", "♪"], gap: .5, pos: [-3.6, 0, 0], label: "FROZEN AUDIO ENCODER" });
  s.shot([-2.8, 2.5, 0], 9.5, { dur: 0 });

  s.beat("case", "Common practice: take the final layer of a frozen audio encoder as the representation.");
  m.flow({ col: "all", at: .5 });
  m.node({ col: 2, layer: 7, color: "violet", label: "final-layer readout", side: 1, at: 2.2 });

  s.beat("experiment", "Probe every layer on sound, music and speech tasks. Find the earliest layer that keeps the evidence.");
  s.shot([-2.6, 2.5, 0], 9.5, { yaw: 7 });
  for (let l = 0; l < 7; l++) m.node({ col: 2, layer: l, color: l === 4 ? "mint" : "violet", r: l === 4 ? .15 : .06, label: l === 4 ? "best readout" : "", side: 1, at: .5 + l * .3 });
  m.light({ layer: 4, color: "mint", at: 2.8 });

  s.beat("result", "In about half of the settings, the final layer loses at least 10 points against an earlier layer.");
  s.shot([-.6, 2.5, 0], 13);
  m.cut({ layer: 6, at: .5 }); m.cut({ layer: 7, label: "prunable", at: .7 });
  s.stat({ text: "≥10 points", sub: "LOST AT THE FINAL LAYER\nIN ABOUT HALF OF SETTINGS", pos: [3.3, 3.4, 0], size: .55, color: "pink", at: 1.4 });
  s.label({ text: "LARGEST GAPS: 24–38 POINTS", pos: [3.3, 1.5, 0], color: "pink", size: .19, at: 2.8 });

  s.beat("limit", "Speech-affect tasks often do need the later layers. The best depth depends on pretraining type.");
  s.shot([-.6, 2.3, 0], 14.5);
  fence(s, -.6, -.3, 12.4, 5.7, "frozen encoders · sound, music, speech benchmarks", ["fine-tuned encoders", "generative audio models"]);
  s.try("Probe every layer of a frozen Whisper-small encoder on an environmental sound dataset. Compare the best layer with the last.", "1 GPU · an afternoon");
});

/* Do Sparse Autoencoders Learn Meaningful Concept Hierarchies? */
RUSH.scene("152493", (s) => {
  s.at("explain");
  const im = s.heat({ pos: [-5.2, 2.6, 0], rows: 7, cols: 7, picture: "blob", label: "IMAGE: A DOG" });
  const sae = s.prism({ pos: [-.6, 2.6, 0], scale: .85, features: 8, name: "VISION SAE · TOY EXAMPLE" });
  s.shot([-2.1, 2.6, 0], 11, { dur: 0 });

  s.beat("case", "Image of a dog: the feature 'dog' fires, and so does its parent 'animal'. A sound hierarchy.");
  sae.fire([6], { color: "mint", at: 1.4, labels: { 6: "animal" } }); sae.fire([4], { color: "mint", at: 1.8, hold: 4, labels: { 4: "dog" } });

  s.beat("experiment", "The test, from taxonomy research: a parent feature must fire whenever its child fires.");
  s.shot([-1.9, 2.6, 0], 11, { yaw: -6 });
  im.map("none", { label: "IMAGE: A POODLE", color: "gold", at: .3 });
  sae.fire([1], { color: "mint", at: 1.2, labels: { 1: "poodle" } });
  sae.kill([4], { label: "dog: silent", at: 2.2 });

  s.beat("result", "Feature absorption, in a hard and a soft form, breaks the hierarchy in current vision SAEs.");
  s.shot([-.3, 2.6, 0], 13);
  s.custom({ at: .6, draw: (g, lt, A) => {
    const P = [[4.7, 4.1, 0], [4.7, 2.7, 0], [4.7, 1.3, 0]], nm = ["animal", "dog", "poodle"];
    g.line(P[0], P[1], "mint", .035, A);
    for (let i = 0; i < 5; i++) g.line(U.mix3(P[1], P[2], i / 5), U.mix3(P[1], P[2], (i + .5) / 5), "red", .035, A * ramp(lt, .8, .6));
    P.forEach((q, i) => { g.ball(q, .13, i === 1 ? "red" : "mint", A); g.text([q[0] + .3, q[1], 0], nm[i], .2, { font: "mono", weight: 700, color: i === 1 ? "red" : "mint", align: "left", alpha: A }); });
    g.text([4.95, 2, 0], "absorbed", .17, { font: "mono", color: "red", weight: 700, align: "left", alpha: A * ramp(lt, 1.2, .5), bg: true });
    g.text([5.1, 4.75, 0], "REQUIRED HIERARCHY", .15, { font: "mono", color: "muted", weight: 700, alpha: A });
  } });

  s.beat("limit", "The abstract gives no numbers. The protocol was applied to SAEs trained on visual data only.");
  s.shot([-.1, 2.3, 0], 14.8);
  fence(s, -.1, -.3, 13.2, 5.7, "current SAE approaches · visual data", ["language-model SAEs", "a method that avoids absorption"]);
  s.try("In a public CLIP SAE, find a 'dog' feature and breed features. Measure how often 'dog' is silent on breed images.", "1 GPU · an afternoon");
});

/* The Rate-Distortion-Polysemanticity Tradeoff in SAEs */
RUSH.scene("152613", (s) => {
  s.at("training");
  const sae = s.prism({ pos: [-2.9, 3.1, 0], scale: .9, features: 9, name: "SAE · TOY MODEL", input: "A and B" });
  const b = s.bars({ pos: [3.7, 1.2, 0], gap: 1.6, w: .7, h: 2.5, max: 1, title: "SCHEMATIC · TOY MODEL", at: .8, items: blank([
    { label: "RATE", v: .25, color: "violet" }, { label: "DISTORTION", v: .2, color: "violet" }, { label: "POLYSEMANTIC", v: .85, color: "pink" }]) });
  s.shot([.1, 2.7, 0], 12.5, { dur: 0 });

  s.beat("case", "An SAE with low error and few active latents. One latent fires for two different features.");
  sae.fire([4], { color: "pink", at: 1.4, hold: 3.6, labels: { 4: "A + B" } });

  s.beat("experiment", "Force one feature per latent. More latents fire (rate) and the error (distortion) goes up.");
  s.shot([.1, 2.7, 0], 12.5, { yaw: -5 });
  sae.fire([6], { color: "mint", at: 1, labels: { 6: "A" } }); sae.fire([2], { color: "mint", at: 1.3, labels: { 2: "B" } });
  b.setv(0, .7, { at: 1.6, text: " " }); b.setv(1, .6, { at: 1.9, text: " " }); b.setv(2, .12, { at: 2.2, text: " ", color: "mint" });

  s.beat("result", "How polysemantic the optimal SAE is depends on the data: how often features occur together.");
  s.shot([.1, 2.6, 0], 12.5);
  s.custom({ at: .5, draw: (g, lt, A) => {
    const n = 14, x = (i) => -5.5 + i * .37, on = (r, i) => hash(i * 7 + r * 3 + 1) > .52;
    for (let i = 0; i < n; i++) {
      const k = ramp(lt, i * .08, .4), both = on(0, i) && on(1, i);
      [0, 1].forEach((r) => g.ball([x(i), .95 - r * .45, 0], on(r, i) ? .075 : .035, on(r, i) ? (both ? "gold" : "violet") : "dim", A * k));
    }
    g.text([-5.85, .95, 0], "A", .19, { font: "mono", weight: 700, alpha: A }); g.text([-5.85, .5, 0], "B", .19, { font: "mono", weight: 700, alpha: A });
    g.text([-3.1, .1, 0], "TRAINING DATA · GOLD = A AND B TOGETHER", .15, { font: "mono", color: "gold", weight: 700, alpha: A * ramp(lt, 1.4, .5) });
  } });

  s.beat("limit", "The proofs use toy-model assumptions. On LLM SAEs the paper only benchmarks proxy metrics.");
  s.shot([.1, 2.2, 0], 14.5);
  fence(s, .1, -.3, 12.6, 5.9, "toy models: theory + experiments · proxy metrics on LLM SAEs", ["the tradeoff curve in real LLMs", "a metric without ground truth"]);
  s.try("In a toy model of superposition, raise the co-occurrence of two features and watch when a TopK SAE merges them.", "laptop · 1 hour");
});

/* From Isolated feature to Orbits:Discovering Music Concepts via Multi-SAE Alignment */
RUSH.scene("152999", (s) => {
  s.at("residual");
  const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], C0 = [-2.2, 2.6, 0], R = 1.85;
  const ring = (i) => [C0[0] + Math.sin(i / 12 * 6.283) * R, C0[1] + Math.cos(i / 12 * 6.283) * R, 0];
  const mess = (i) => [C0[0] + (hash(i * 3.3) - .5) * 4.6, C0[1] + (hash(i * 7.1 + 2) - .5) * 3.4, 0];
  s.custom((g, lt, A) => {
    const k = ramp(lt, 7.2, 2), P = names.map((_, i) => U.mix3(mess(i), ring(i), k)), nm = ramp(lt, 12, .6);
    for (let i = 0; i < 12; i++) {
      const ke = ramp(lt, 8.4 + i * .12, .5); if (ke > .01) g.arrow(U.mix3(P[i], P[(i + 1) % 12], .16), U.mix3(P[i], P[(i + 1) % 12], .16 + .68 * ke), "gold", .028, A * .9);
      const anchor = i === 0 && nm > 0; g.ball(P[i], .13, nm > .5 ? (i === 0 ? "gold" : "mint") : "violet", A);
      const out = U.mix3(C0, ring(i), 1.22); if (nm > .01) g.text(out, names[i], .22, { weight: 700, color: i === 0 ? "gold" : "mint", alpha: A * ramp(lt, 12 + i * .12, .4) });
    }
    const hop = ramp(lt, 6, .6) * (1 - ramp(lt, 11, .5)); if (hop > .01) g.text([C0[0], C0[1], 0], "+1 semitone", .2, { font: "mono", color: "gold", weight: 700, alpha: A * hop, bg: true });
    g.text([C0[0], .15, 0], "SAE PITCH FEATURES · TOY EXAMPLE", .16, { font: "mono", color: "muted", weight: 700, alpha: A });
  });
  s.shot([-2.2, 2.5, 0], 9, { dur: 0 });

  s.beat("case", "An SAE on a music model gives many separate pitch features. How they relate is unknown.");

  s.beat("experiment", "Shift the input up one semitone and see which feature takes over. Align the SAE codes of each pair.");
  s.shot([-2.2, 2.5, 0], 9, { yaw: 6 });

  s.beat("result", "The features close into an ordered orbit: the 12 transpositions. A few named anchors name them all.");
  s.shot([-.2, 2.5, 0], 11.5);
  s.stat({ text: "12", sub: "TRANSPOSITIONS OF ONE CHORD\nONE ORDERED ORBIT", pos: [3.3, 3.2, 0], size: .8, at: 1.6 });
  s.label({ text: "GOLD = NAMED ANCHOR", pos: [3.3, 1.5, 0], color: "gold", size: .17, at: 2.6 });

  s.beat("limit", "Two music models, and only pitch transposition as the symmetry. No numbers in the abstract.");
  s.shot([0, 2.3, 0], 13.5);
  fence(s, 0, -.3, 11.6, 5.9, "2 music foundation models · chords, keys, melodies", ["rhythm and timbre", "symmetries outside music"]);
  s.try("Train an SAE on a small music model. Feed a chord in 12 transpositions and check if top features form one cycle.", "1 GPU · 1 day");
});

/* ScopeSAE: Model-Scope Feature Discovery with Interpretable Layer Selection */
RUSH.scene("153114", (s) => {
  s.at("residual");
  const m = s.tower({ layers: 6, tokens: ["The", "cat", "sat", "on", "the"], cw: 1.05, pos: [-2.8, 0, 0], label: "TOY EXAMPLE" });
  const pick = [1, 4, 2, 5, 3];
  s.shot([-2.8, 2.5, 0], 9.5, { dur: 0 });

  s.beat("case", "A standard SAE is trained on one fixed layer. Every token is read at that same depth.");
  m.flow({ col: "all", at: .4 });
  m.light({ layer: 3, color: "violet", label: "per-layer SAE", side: -1, at: 1.8, hold: 3.6 });

  s.beat("experiment", "ScopeSAE picks, per token, the layer state that most drives the prediction (by gradient).");
  s.shot([-2.8, 2.5, 0], 10, { yaw: 7 });
  pick.forEach((l, c) => { m.flow({ col: c, color: "mint", to: l, at: .6 + c * .3 }); m.node({ col: c, layer: l, color: "mint", label: c === 4 ? "read here" : "", side: 1, at: 1 + c * .3 }); });

  s.beat("result", "Writing its reconstructions back gives lower next-token loss than the original activations.");
  s.shot([-.5, 2.5, 0], 13);
  s.bars({ pos: [3.4, 1.1, 0], gap: 2, w: .8, h: 2.5, max: 1, title: "NEXT-TOKEN LOSS · SCHEMATIC", at: .7, items: blank([
    { label: "ORIGINAL", v: .8, color: "violet" }, { label: "RECONSTRUCTED", v: .68, color: "mint" }]) });
  s.label({ text: "LOWER IS BETTER", pos: [3.4, .4, 0], color: "muted", size: .16, at: 1.6 });

  s.beat("limit", "The abstract gives no numbers and names no models. Baselines are layer-wise SAEs.");
  s.shot([-.5, 2.3, 0], 14.5);
  fence(s, -.5, -.3, 12.4, 5.7, "next-token prediction · interventions · KL fine-tuning control", ["size of the loss drop", "downstream circuit analysis"]);
  s.try("In GPT-2, find per token the layer with the largest gradient-times-activation norm. Train one SAE on those states.", "1 GPU · 1 day");
});

/* Matryoshka Transcoders and Hierarchy Misalignment: When SAE Absorption Protection Does Not Transfer */
RUSH.scene("153497", (s) => {
  s.at("mlp");
  const sae = s.prism({ pos: [-3, 2.8, 0], scale: .8, features: 12, name: "MATRYOSHKA DICTIONARY" });
  const mode = s.label({ text: "SAE: ACTIVATION → SAME ACTIVATION", pos: [-3.6, 4.75, 0], color: "violet", size: .18, at: .4 });
  s.custom((g, lt, A) => {
    [[9, 11, "broad"], [5, 11, ""], [0, 11, "specific"]].forEach(([lo, hi, name], j) => {
      const k = ramp(lt, 1.4 + j * .6, .6), x = sae.lampAt(0)[0] + .75 + j * .3, y0 = sae.lampAt(lo)[1] - .1, y1 = sae.lampAt(hi)[1] + .1;
      g.path([[x - .12, y1, 0], [x, y1, 0], [x, y0, 0], [x - .12, y0, 0]], "mint", .03, A * k, 1);
      if (name) g.text([sae.lampAt(0)[0] + 1.5, j === 0 ? (y0 + y1) / 2 : y0 + .1, 0], name, .17, { font: "mono", color: "mint", weight: 700, align: "left", alpha: A * k });
    });
    g.text([sae.lampAt(0)[0] + 1.05, sae.lampAt(11)[1] + .45, 0], "NESTED PREFIXES", .15, { font: "mono", color: "muted", weight: 700, alpha: A * ramp(lt, 1.4, .6) });
  });
  s.shot([-2.2, 2.7, 0], 10, { dur: 0 });

  s.beat("case", "In SAEs, Matryoshka training puts broad features first. This protects against feature absorption.");
  sae.fire([9, 10, 11], { color: "mint", at: 1.6 }); sae.fire([5, 6, 7, 8], { color: "mint", at: 2.2 }); sae.fire([0, 1, 2, 3, 4], { color: "mint", at: 2.8 });

  s.beat("experiment", "Train the same recipe as a transcoder: predict the MLP output from the MLP input.");
  s.shot([-2.2, 2.7, 0], 10, { yaw: -6 });
  mode.say("TRANSCODER: MLP INPUT → MLP OUTPUT", { color: "gold", at: .6 });
  sae.fire([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { color: "gold", at: .8, hold: 2.4 });

  s.beat("result", "The nested hierarchy still forms. But the transcoder has more absorption than plain BatchTopK.");
  s.shot([-.1, 2.7, 0], 13.5);
  s.bars({ pos: [3.8, 1.2, 0], gap: .85, w: .55, h: 2.5, max: 1, title: "ABSORPTION · LOWER IS BETTER · SCHEMATIC", at: .7, stagger: .15, items: blank([
    { label: "", v: .3, color: "mint" }, { label: "SAME SPACE", v: .5, color: "violet" }, { spacer: true, v: 0 }, { label: "", v: .65, color: "pink" }, { label: "MLP IN→OUT", v: .4, color: "violet" }]) });
  s.label({ text: "MINT/PINK = MATRYOSHKA · VIOLET = BATCHTOPK", pos: [3.8, .4, 0], color: "muted", size: .15, at: 1.6 });

  s.beat("limit", "Gemma-2-2B MLP transcoders, one matched recipe. The main comparison uses 16k latents.");
  s.shot([-.1, 2.4, 0], 14.8);
  fence(s, -.1, -.3, 13.2, 5.9, "Gemma-2-2B · MLP transcoders · 16k dictionary", ["other models and sizes", "a prefix loss that fixes it"]);
  s.try("Train a BatchTopK and a Matryoshka transcoder on one GPT-2 MLP. Compare first-letter absorption of both.", "1 GPU · 1 day");
});

})();
