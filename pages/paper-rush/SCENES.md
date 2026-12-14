# Writing a Paper Rush scene

Each paper in the feed is a short film of four beats, about 22 seconds. A scene is a small script that puts actors on a dark stage and tells them what to do in each beat. This page is the whole authoring guide. `scenes/demo.js` holds two finished scenes: read them first.

## What a scene must do

The reader is a PhD researcher in mechanistic interpretability and a visual learner. He understands a thing once he has seen a picture of it. The words are the commentary on the picture.

**One picture, built in four steps.** The four beats are the same picture with one more piece added each time. Do not replace the whole stage between beats. Move the camera, light a new part, add a number.

| beat | what it shows | caption |
|---|---|---|
| `case` | One concrete, surprising case. A real input and a real output where the paper gives one. | What happened, as plain fact. |
| `experiment` | What the authors did, and the mechanism: why this can work at all. | The method in one sentence. |
| `result` | What came out. The exact number sits **on the picture** (`stat`, `bars`, `plot`). | The same result with a **rounded** number, plus what it means. |
| `limit` | Where it stops: what was tested and what was not. Usually a `fence` and a camera pull-back. | The limit, said plainly. |

Then `s.try(text, cost)`: one experiment he could run this week with a small open-weight model, one GPU or API credits, and a rough cost. And `s.at(where)`: where in the model the paper looks.

**The three-second test.** Someone who glances at any beat for three seconds should know what is going on. If a beat needs its caption to be understood, it is the wrong picture.

**Rules for the words**

- Captions: at most 110 characters, one or two short plain sentences. No idioms. English is his working language but not his first.
- Do not explain: transformers, residual stream, attention heads, probing, SAEs, transcoders, attribution graphs, activation patching, steering vectors, LoRA. Do explain in a few words anything outside ML (EEG terms, chemistry, law) and any term the paper coins.
- Describe behaviour and mechanism. Never what a model "wants", "thinks", "knows" or "believes". Write "a probe can read the count", not "the model knows the count".
- No softeners: "basically", "kind of", "interesting".
- Round numbers in captions ("about 70%"). Exact numbers on the picture ("71%").
- Never three numbers in one caption.

**Rules for the truth**

- Use only what the paper data gives you (`title`, `method`, `result`, `abstract`). Never invent a number, a model name, a dataset or a finding.
- Keep the direction of every result right. If the abstract says "matches", do not show "beats". If it says "up to", write "up to".
- If the abstract gives no number, show the result as a picture without a number. Do not make one up.
- An example you made up to show the idea (a prompt, token labels, concept names) must be marked: give the `prompt` a `title: "TOY EXAMPLE"`, or put `TOY EXAMPLE` in an actor `label`. An example taken from the abstract needs no mark.
- The limit must be honest. Take it from the scope the abstract states (which models, which data, which task) and from what it does not claim. Say "tested on X only" or "the abstract reports no Y". Do not invent a failure the paper does not report.
- The `try` cost is your estimate. Keep it rough: `"1 GPU · an afternoon"`, `"API credits · ~$5"`, `"laptop · 1 hour"`.

**Rules for the picture**

- Colours carry meaning, the same in every scene: `mint` = correct, true, after the fix, the method under study. `pink`/`red` = failure, ablated, wrong. `violet` = neutral, baseline, raw activations. `gold` = an intervention, an attention edge, a human action. `glass`/`muted` = structure and legend text.
- At most about six labels visible at once. Labels must not overlap each other or run off the frame.
- Chart beats: axes and their names appear before the data (the `plot` actor does this for you).
- Use the actor that matches the subject. A paper about an SAE gets a `prism`. A paper about representation geometry gets a `cloud`. A paper about circuits or layers gets a `tower`. EEG gets a `signal`. If nothing fits, draw the subject with `s.custom`.
- Scenes on the same topic must not all look the same. Vary the staging, the camera and the supporting actors to fit what this paper found.
- Every beat needs motion that means something: light travels, a part goes dark, an arrow turns, a bar grows.

## The stage

World units. `x` runs right, `y` runs up, `z` runs toward the camera. The floor is `y = 0`. Keep the action inside `x` from −7 to 7 and `y` from 0 to 5.2, near `z = 0`.

```js
RUSH.scene("149581", (s) => {      // the paper id, as a string
  s.at("unembed");
  const m = s.tower({ ... });       // actors made before the first beat exist from time 0
  s.shot([0, 2.5, 0], 13, { dur: 0 });   // opening frame

  s.beat("case", "Three objects in. The model answers 2.");
  m.flow({ col: "all", at: .8 });   // `at` = seconds after this beat starts
  ...
  s.beat("experiment", "...");
  s.beat("result", "...");
  s.beat("limit", "...");
  s.try("Fit a linear count probe on a small open model ...", "1 GPU · an afternoon");
});
```

- `s.beat(kind, caption, dur = 5.5)` starts a beat. Everything after it is timed from the start of that beat. Exactly four beats, in the order `case, experiment, result, limit`. Duration 3.5 to 8 seconds.
- `s.shot(center, width, { yaw, pitch, at, dur })` moves the camera so that `width` world units around `center` are in view. The frame is 16:10, so the visible height is `width × 0.6`. `yaw` and `pitch` in degrees orbit around the centre (keep yaw within ±20, pitch 0 to 12). Default move takes 2.5 s. **Frame with a margin**: make `width` about 1.25× the content you want in view. Use one `shot` per beat: push in on the detail, pull back for the limit.
- `s.at(where)`: one of `input, embed, attention, mlp, residual, unembed, output, training, data, brain, explain`.
- Every actor takes `pos: [x, y, z]`, `scale`, and `at` (when it appears, seconds after the current beat started). Every actor has `.hide({at})`, `.reveal({at})`, `.fadeTo(alpha, {at})`, `.move(pos, {at, dur})`, `.resize(scale, {at, dur})`, and `.clear({at, type})` which ends its running events.
- Every action takes `{ at, dur }`. Most actions stay on once done. Pass `hold: seconds` to make one end by itself.
- Colours: `text, muted, dim, glass, pink, mint, violet, gold, blue, red`, or any hex.

## Actors

### `s.tower({ layers, tokens, label, cw, gap, stream })` — the model
A stack of glass layers with one stream of light per token. Its origin is the bottom centre. Width is `tokens.length × cw + 0.44` (`cw` defaults to 1.05), height is `0.55 + layers × gap` (`gap` 0.6), and the answer sits 0.5 above that. Keep tokens short (≤ 6 characters) or raise `cw`.

- `.flow({ col, color, from, to, at, dur })` light climbs the columns and stays. `col` is an index, an array, or `"all"`. `from`/`to` are layer positions.
- `.node({ col, layer, color, label, side, r })` a glowing unit: a head, a neuron, a feature, a probe site. `side: 1` puts the label right of the tower, `-1` left.
- `.attend({ from, to, layer, color, label, w })` an arc that moves information from one token column to another.
- `.light({ layer | [from, to], color, label, side })` a whole layer or a range of layers lights up.
- `.cut({ col, layer, label })` a red cross: ablate one cell, or a whole layer if `col` is left out.
- `.out(text, { color, col, size })` the answer above the tower. A new `out` replaces the old one.
- `.at(col, layer)` returns the world position of a cell, for `orb` and `arrow`.

Two towers side by side show clean against corrupted runs, or two models.

### `s.prompt({ text, answer, title, w, size, color })` — a real input and output
A glass card with typed text. Its `pos` is the top centre, and it grows downward. `.type(text, {at})`, `.answer(text, {color, at})`.

### `s.cloud({ groups: [{ n, at, spread, color, label }], label, spin, r })` — representation space
Points in 3D, slowly rotating (`spin: 0` stops it). Its origin is the centre: place it around `y = 2.4`. Radius is about 2.

- `.arrange([{ at, spread }, ...], { at, dur })` move the groups: separate them, merge them, collapse one.
- `.shape(name, { r, group, center, at, dur })` all points (or one group) onto `ring | line | helix | sphere | blob | grid | point`.
- `.project(dir, { at })` flatten every point onto one direction: what a linear probe sees.
- `.axis({ dir, len, color, label, from, both })` a direction through the space.
- `.plane({ normal, size, color, label, offset })` a separating plane.
- `.trail([[x,y,z], ...], { color, label })` a path through the space: over layers, over training.
- `.paint(groupIndex | "all", color, { at })`.

### `s.prism({ features, labels: { index: "name" }, input, name, showLabels })` — a dictionary
One activation enters a glass prism and splits into feature rays. Use for SAEs, transcoders, crosscoders, any decomposition. The beam enters at `x = −3.3`, the lamps sit at `x ≈ 3`, labels go further right. Origin is the prism centre: place it around `y = 2.6`.

- `.fire([indices], { color, labels, at })` these features light up.
- `.quiet({ at })` all firing stops.
- `.dead([indices])` features that never fire.
- `.kill([indices], { label })` ablate or clamp features (red cross).
- `.lampAt(i)` world position of a lamp.

### `s.gate({ input, concepts, values, output, name, inputLabel, outputLabel })` — a bottleneck of named parts
Input card on the left, a column of named dials, output on the right. Spans `x` −4.4 to 4.6. Origin is the centre. For concept bottleneck models and any decision that passes through a few named quantities.

- `.setc(i, value, { at })`, `.intervene(i, value, { label, at })` (a gold marker: a human or an edit sets it), `.out(text, { color, at })`, `.leak({ label, at })` (information that goes around the bottleneck).

### `s.heat({ rows, cols, picture, map, label, caption, cell })` or `s.heat({ tokens, map })` — what an explanation blames
A picture grid (default 9×9, about 3 units wide) or a row of tokens. Origin is the centre. `picture` is the dim image underneath; `map` is the heat on top. Both accept `blob | edge | scatter | corner | flat | none`, an array, or `(row, col, rows, cols) => 0..1`.

- `.map(pattern, { color, label, at, dur })` change the heat: compare two attribution methods.
- `.remove(k, { at })` delete the k hottest cells: the deletion test.

### `s.signal({ channels, w, names, label, head })` — recordings over time
Scrolling traces, with a head outline and electrodes on the left (`head: false` removes it). Origin is the centre of the traces. For EEG, neurons, any multichannel recording.

- `.burst({ ch, from, to, color, label, at })` mark a time window (0..1) on some channels.
- `.pick([channels], { color, label, at })` recolour the channels a model relies on.

### `s.graph({ nodes: n | [{ label, pos, color }], edges: [[a, b]], seed, r, flat, label })` — nodes and edges
For GNN inputs, circuits, causal graphs, molecules. Radius about 2. Change `seed` for a different layout.

- `.select([nodes], { color, label, fadeRest })` the explanation subgraph, the circuit.
- `.pulse([path of nodes], { color, loop })` light runs along a path.
- `.drop([nodes])` prune or ablate.
- `.nodeAt(i)` world position.

### `s.plot({ w, h, x, y, xr, yr, series: [{ pts | fn, color, label }], title, manual })` — a chart on glass
`pos` is the **bottom-left** corner of the axes. `x` and `y` are the axis names: always give them. Series draw themselves one after another unless `manual: true`.

- `.line(i, { at, dur })` stroke series `i` (with `manual`).
- `.mark({ x, label, color })` a vertical marker. `.point({ x, y, label, color, side })` a labelled point.

Only plot numbers the paper gives. A curve whose shape you are illustrating must say so in the plot `title` (`"SCHEMATIC"`).

### `s.bars({ items: [{ label, v, color, text, dim, spacer }], max, h, w, gap, unit, prefix, decimals, title })` — pillars
Origin is the centre of the floor under the bars. Each bar grows to `v` and shows its value above. `text` overrides the printed value (`"7–9%"`). `{ spacer: true, v: 0 }` leaves a gap between groups. `.setv(i, v, { text, color, at })` changes a bar later.

### `s.stat({ text, sub, color, size, align })` — the exact number, large
`sub` is a small caps line under it (use `\n` for two lines). `.change(text, { sub, color, at })`.

### Small pieces
- `s.label({ text, pos, color, size, bg })` free text. `.say(text, { at })`.
- `s.arrow({ from, to, color, label, labelAt, labelOff })` `.point(to, { at, dur })`, `.base(from)`, `.color(c)`.
- `s.orb({ from, to, color, label, arc, at, dur })` something that flies from A to B: a patched activation, an edit. `.fly(from, to, { at })` for another leg.
- `s.fence({ pos, w, h, inside, outside: [..], tag })` (`tag` replaces the word UNTESTED, e.g. `"NOT REPORTED"`) the limit picture: a dashed frame around what was tested, with what is untested listed under it. `pos` is the bottom centre. Put it slightly behind the action (`z` −0.4).
- `s.custom((g, lt, A, self) => { ... }, { at })` bespoke drawing. `lt` is seconds since it appeared, `A` its alpha. `g` draws in world space: `g.dot(p, r, color, alpha)`, `g.ball(p, r, color, alpha)`, `g.line(a, b, color, width, alpha)`, `g.curve(a, ctrl, b, color, width, alpha, k)`, `g.path(pts, color, width, alpha, k)`, `g.arrow(a, b, color, width, alpha, k)`, `g.poly(pts, fill, stroke, alpha)`, `g.box(base, w, h, d, color, alpha)`, `g.text(p, str, size, { color, align, font: "mono"|"display", weight, alpha, bg })`. `g.time` is a clock for ambient motion. Helpers live in `RUSH.util` (`clamp, lerp, EASE, hash, gauss, rgba, mix3, bez`).

## Look at what you made

A scene is not done until you have looked at it.

```bash
node tools/check.js scenes/g3.js            # script errors and rule breaks, no browser
tools/sheet.sh 149581 /tmp/x.png            # all four beats near their end, as one image: open it and look
tools/sheet.sh 149581 /tmp/x.png 0.4        # the same at 40% of each beat, to see the motion mid-way
```

Open the sheet and check each beat: Does the picture alone say what is going on? Is anything clipped by the frame, overlapping, too small to read, or blown out to white? Is the exact number on the picture? Does the beat add to the picture before it? Fix and render again. A red `ERROR` in the sheet's caption means the script threw.

---

# The words beside the film ("what am I looking at")

The film alone left the reader asking "what am I even looking at". Every paper now also has an entry in `context/c<N>.js`
that the page shows in a panel beside the film. The film holds each beat until the text can be read.

The reader's own questions about the first five films are the specification. Read them as the bar:

- *"what is x1 and x2, what is the datapoint reduced density matrix, from where do we pull it out?"*
- *"what are explainer a and b? what is the attribution map of expl a, where do we get it from, is this some weight matrix?"*
- *"why is sae directly connected to image? should it be to some latent space of an llm? why are we steering the sae? we usually steer the llm? what is label-free? what is 'upper bound' the bound of?"*
- *"from where do we get user dense embeddings? ok once we get activated features for the user, what do we do then with it? 'audience', is that a verb, an action or something?"*
- *"we already give the model to an agent? is this autoresearch? how is this interpretability of llms?"*

So for every object and every label on screen, the entry must say: **what it is, where it comes from, and what happens to it next.**

## The entry

```js
RUSH.context({
"<paper id>": {
  plain: "...",                       // 180-470 chars
  beats: ["...", "...", "...", "..."], // one per beat, 130-430 chars (the last may be shorter)
  parts: [["LABEL AS ON SCREEN", "what it is and where it comes from", 0], ...],  // 3-8 items, in beat order
  asks:  [["The question he would ask?", "The answer."], ...],                     // 2-3 items
  gaps:  "..."                         // optional: what the abstract does not say
}
});
```

- **plain**: the whole paper for someone who knows LLM interpretability but not this subfield. Start from something he
  already knows or from the everyday situation. Say which kind of model this is (LLM? vision model? recommender? brain data?
  no model at all?), what goes in, what is computed, what comes out. If the paper is not about LLM internals, say so in the
  first sentence.
- **beats[i]**: describe the picture of that beat as if you stood next to him and pointed. Go left to right. Use the exact
  names that are on screen. Say what each shape stands for ("the glass slabs are the layers", "each dot is one sentence"),
  what the colours mean, what moves and why. For a chart: axes first, then what to look at. Say when something is a
  schematic or a made-up example.
- **parts**: one line per on-screen label or object: what it is, where it comes from (which model, which layer, which
  data, computed how), and its role. The third value is the beat (0-3) where it first appears. Use the label text as it is
  on screen so he can find it. Expand every acronym and every term coined by the paper here.
- **asks**: the obvious questions a sharp reader has after watching. Always consider: "how is this different from the
  nearest thing I know (a probe, an SAE feature, steering, fine-tuning)?", "where does X come from?", "what do I do with
  the result?", "how is this interpretability of LLMs?" (answer honestly when it is not), "why would that work at all?".
- **gaps**: things he would ask that the abstract does not answer (which model, which layer, sizes, the formula).
  Written as a plain list: "which layer the SAE reads, and the value of k."

## The voice

Read `tmp/how-to-present-to-drejc.md` and `context/c0.js` first. In short:

- Short plain sentences. No idioms. English is not his first language.
- Talk like a colleague at the whiteboard, not like an abstract. "The grid is one attribution map" beats
  "attribution maps are visualised".
- One physical, everyday analogy per new concept, used once ("in physics heat capacity peaks when ice melts").
- Do not explain what he knows well: transformers, residual stream, attention heads, probing, SAEs, transcoders,
  attribution graphs, activation patching, steering vectors, LoRA. **Do** explain how they are wired here: on which model,
  which activations, trained on what.
- Do explain everything outside that list: vision models, CLIP, diffusion, recommenders, EEG/fMRI, physics, statistics
  terms, XAI attribution methods, benchmarks, and any term the paper coins.
- Describe mechanism and behaviour. Never say a model wants, thinks, believes, knows or decides.
- Rounded numbers in sentences; exact numbers only as they are on screen.
- No filler: "basically", "essentially", "interestingly", "novel", "leverage".

## Truth

- Sources: the abstract in `papers.js`, the scene script, and general textbook knowledge of the field. Nothing else.
  Do not fetch papers from the web.
- Background knowledge (what Grad-CAM is, what a density matrix is in physics) is fine and wanted.
- Anything specific to this paper that the abstract does not state goes into `gaps`, not into a confident sentence.
  If you give your own reading of an unclear point, mark it: "This is my reading of the name."
- No new numbers. Every number must be in the abstract or already on screen.
- If the film itself is wrong, or skips a step so that the picture misleads (an SAE drawn as if it read pixels, a label
  nobody could decode, an object with no name), fix the scene with a small edit: add or reword a label. Do not restage films.
  After a scene edit run `node tools/check.js scenes/<file>.js` and render the sheet again.

## Check

```
node tools/checkctx.js context/c<N>.js     # rules; "check by eye" lines are warnings to look at, not failures
bash tools/sheet.sh <id> /tmp/x.png        # the four beats as one image: look at it before you describe it
```
