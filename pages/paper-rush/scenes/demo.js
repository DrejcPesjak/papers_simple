"use strict";
/* Reference scenes. Read these before writing your own. */

/* The Unembedding Bottleneck: single digit counting in LLMs */
RUSH.scene("149581", (s) => {
  s.at("unembed");
  const m = s.tower({ layers: 6, tokens: ["●", "●", "●", "how", "many", "?"], pos: [-2.3, 0, 0], label: "LLM · 1 OF 6 TESTED" });
  const p = s.prompt({ text: "● ● ●  How many objects?", pos: [3.6, 3.9, 0], w: 4.2, title: "TOY EXAMPLE", at: .2 });
  s.shot([.4, 2.5, 0], 13, { dur: 0 });

  s.beat("case", "Three objects in. The model answers 2.");
  m.flow({ col: "all", at: .8 });
  m.out("2", { at: 2.6, color: "red", col: 5 });
  p.answer("2", { at: 2.8, color: "red" });

  s.beat("experiment", "A linear probe reads the count from the last token at every layer. It reads 3.");
  s.shot([-1.2, 2.5, 0], 10.5, { yaw: 8 });
  p.hide();
  m.flow({ col: 5, color: "mint", at: .4, dur: 2.2 });
  for (let l = 0; l < 6; l++) m.node({ col: 5, layer: l, color: "mint", label: l === 5 ? "probe reads 3" : "", at: .5 + l * .35 });

  s.beat("result", "The digit readout is almost orthogonal to the count axis. Rotate it and the answer is 3.");
  s.shot([.9, 2.5, 0], 13);
  const o = [3.2, 1.3, 0];
  s.label({ text: "HIDDEN STATE SPACE", pos: [4.6, .75, 0], color: "muted", at: .2 });
  s.arrow({ from: o, to: [6, 1.3, 0], color: "mint", label: "count axis", labelAt: 1.25, at: .3 });
  const r = s.arrow({ from: o, to: [3.2, 3.5, 0], color: "pink", label: "digit readout", labelAt: 1.13, at: .7 });
  r.point([5.7, 1.95, 0], { at: 2.4, dur: 1.6 }); r.color("mint", { at: 2.6, dur: 1.4 });
  m.out("3", { at: 3.9, color: "mint", col: 5 });
  s.stat({ text: "≈0.001%", sub: "OF WEIGHTS UPDATED\nACCURACY RESTORED BY UP TO 80–95%", pos: [4.7, 4.4, 0], size: .6, at: 4.1 });

  s.beat("limit", "Shown for single-digit counting in six models. Other tasks with this symptom are a conjecture.");
  s.shot([.9, 2.5, 0], 16);
  s.fence({ pos: [.9, -.1, -.4], w: 13.4, h: 5.6, inside: "6 models · single digits", outside: ["multi-digit counts", "other tasks"], at: .4 });
  s.try("Fit a linear count probe on a small open model, then compare its direction with the digit columns of W_U.", "1 GPU · an afternoon");
});

/* Sanity Checks for Sparse Autoencoders: Do SAEs Beat Random Baselines? */
RUSH.scene("139059", (s) => {
  s.at("residual");
  const sae = s.prism({ pos: [-2.6, 2.6, 0], features: 12, input: "planted features", name: "TRAINED SAE", showLabels: true, labels: { 4: "recovered" } });
  s.shot([-1.6, 2.6, 0], 11, { dur: 0 });

  s.beat("case", "Plant known features in synthetic activations. Train an SAE. Reconstruction looks good.");
  sae.fire([1, 3, 4, 6, 8, 9, 11], { color: "violet", at: 1.2 });
  const ev = s.stat({ text: "≈71%", sub: "VARIANCE EXPLAINED", pos: [3.4, 3.4, 0], size: .7, color: "violet", at: 2.6 });

  s.beat("experiment", "Now count how many planted features the dictionary really recovered.");
  s.shot([-.3, 2.6, 0], 11.5, { yaw: -8 });
  sae.quiet({ at: .3 }); sae.fire([4], { color: "mint", at: 1 }); sae.dead([0, 2, 5, 7, 10], { at: 1.6 });
  ev.change("7–9%", { sub: "OF PLANTED FEATURES RECOVERED\n3 OF 4 SAE ARCHITECTURES", color: "pink", at: 2.4 });

  s.beat("result", "On real activations, random directions score about the same as the trained SAE.");
  s.shot([3.9, 2.4, 0], 12.5, { yaw: 6 });
  sae.fadeTo(.35);
  ev.hide();
  s.bars({ pos: [5.9, .5, 0], gap: 1.0, w: .5, h: 2.6, max: 1, title: "SAE (MINT) VS RANDOM BASELINE (PINK)", at: .6, stagger: .15, items: [
    { label: "", v: .90, color: "mint" }, { label: "INTERP", v: .87, color: "pink" }, { spacer: true, v: 0 },
    { label: "", v: .72, color: "mint" }, { label: "PROBING", v: .69, color: "pink" }, { spacer: true, v: 0 },
    { label: "", v: .72, color: "mint" }, { label: "EDITING", v: .73, color: "pink" }] });

  s.beat("limit", "This shows the metrics cannot certify an SAE. It does not show every SAE feature is noise.");
  s.shot([1.9, 2.6, 0], 19);
  s.fence({ pos: [1.9, -.2, -.5], w: 16.6, h: 5.4, inside: "4 SAE architectures · synthetic + real activations", outside: ["which real features are meaningful", "better metrics"], at: .4 });
  s.try("Take a public SAE, swap its decoder for random unit directions, and re-run a sparse probing benchmark.", "1 GPU · 1 day");
});
