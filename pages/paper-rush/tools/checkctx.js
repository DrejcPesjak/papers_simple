#!/usr/bin/env node
/* node tools/checkctx.js context/<file>.js [more files] [--all]
   Checks the words beside each film (RUSH.context entries) against the rules in SCENES.md.
   --all also reports papers that have no entry in the files given. */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
global.window = global; global.document = { createElement: () => ({ getContext: () => ({}) }), fonts: null };
for (const f of ["papers.js", "engine.js", "actors.js"]) (0, eval)(fs.readFileSync(path.join(root, f), "utf8"));
RUSH.ctx = {}; RUSH.context = (o) => { for (const id of Object.keys(o)) { if (RUSH.ctx[id]) console.log("✗ " + id + ": defined twice"); RUSH.ctx[id] = o[id]; } };
const args = process.argv.slice(2), all = args.includes("--all"), files = args.filter((a) => a !== "--all");
for (const f of files) (0, eval)(fs.readFileSync(path.resolve(f), "utf8"));
const src = fs.readdirSync(path.join(root, "scenes")).filter((f) => /^(demo|g\d+)\.js$/.test(f)).map((f) => fs.readFileSync(path.join(root, "scenes", f), "utf8")).join("\n");
const sceneOf = (id) => { const i = src.indexOf('RUSH.scene("' + id + '"'); if (i < 0) return ""; const j = src.indexOf("RUSH.scene(", i + 20); return src.slice(i, j < 0 ? undefined : j).replace(/\\n/g, " ").toLowerCase(); };
const papers = new Map(window.RUSH_PAPERS.map((p) => [p.id, p]));
const SOFT = /\b(basically|kind of|sort of|essentially|interestingly|it is interesting|simply put|in a nutshell|dive into|delve|leverag\w*|novel)\b/i;
const ANTHRO = /\b(model|models|network|llm|llms|it|agent|sae|transformer)\s+(wants|want|thinks|think|believes|believe|feels|feel|decides|decide|realises|realizes|understands|understand|is aware|intends)\b/i;
let bad = 0, warn = 0, n = 0;
for (const [id, c] of Object.entries(RUSH.ctx)) {
  n++; const m = [], w = [], p = papers.get(id);
  if (!p) { console.log("✗ " + id + ": no paper with this id"); bad++; continue; }
  const len = (s, lo, hi, what) => { if (typeof s !== "string") return m.push(what + " missing"); if (s.length < lo || s.length > hi) m.push(what + " is " + s.length + " chars (" + lo + "-" + hi + ")"); };
  len(c.plain, 180, 470, "plain");
  if (!Array.isArray(c.beats) || c.beats.length !== 4) m.push("beats must be 4 strings"); else c.beats.forEach((b, i) => len(b, i === 3 ? 90 : 130, 430, "beats[" + i + "]"));
  if (!Array.isArray(c.parts) || c.parts.length < 3 || c.parts.length > 8) m.push("parts must have 3-8 items"); else {
    const scene = sceneOf(id);
    c.parts.forEach((q, i) => {
      if (!Array.isArray(q) || q.length !== 3) return m.push("parts[" + i + "] must be [label, text, beat]");
      len(q[0], 1, 60, "parts[" + i + "] label"); len(q[1], 30, 215, "parts[" + i + "] text");
      if (![0, 1, 2, 3].includes(q[2])) m.push("parts[" + i + "] beat must be 0-3");
      const bits = String(q[0]).toLowerCase().split(/\s*(?:\/|·|,)\s*/).filter(Boolean);
      if (scene && !bits.some((b) => scene.includes(b))) w.push('label "' + q[0] + '" is not text in the scene');
    });
    if (c.parts.some((q, i) => i && q[2] < c.parts[i - 1][2])) m.push("parts must be in beat order");
  }
  if (!Array.isArray(c.asks) || c.asks.length < 2 || c.asks.length > 3) m.push("asks must have 2-3 items"); else c.asks.forEach((q, i) => {
    if (!Array.isArray(q) || q.length !== 2) return m.push("asks[" + i + "] must be [question, answer]");
    len(q[0], 12, 85, "asks[" + i + "] question"); if (!/\?$/.test(q[0] || "")) m.push("asks[" + i + "] question must end with ?"); len(q[1], 60, 310, "asks[" + i + "] answer");
  });
  if (c.gaps !== undefined) len(c.gaps, 15, 170, "gaps");
  const text = JSON.stringify(c);
  let x; if ((x = text.match(SOFT))) m.push('filler or banned word "' + x[0] + '"');
  if ((x = text.match(ANTHRO))) m.push('anthropomorphic "' + x[0] + '"');
  if (/—|–(?!\d)/.test(text.replace(/\d–\d/g, ""))) w.push("dash used as punctuation");
  /* every number with a decimal or percent must come from the abstract or the scene */
  const known = (p.abstract + " " + p.result + " " + p.method + " " + sceneOf(id)).replace(/,/g, "");
  for (const num of text.replace(/,/g, "").match(/\d+(?:\.\d+)?%|\d+\.\d+/g) || []) if (!known.includes(num.replace("%", ""))) w.push("number " + num + " is not in the abstract or the scene");
  if (m.length) { bad++; console.log("✗ " + id + ": " + m.join("; ")); }
  if (w.length) { warn++; console.log("· " + id + " (check by eye): " + [...new Set(w)].join("; ")); }
}
if (all) for (const id of papers.keys()) if (!RUSH.ctx[id]) { bad++; console.log("✗ " + id + ": no context entry"); }
console.log(n + " entries, " + bad + " with problems, " + warn + " with warnings");
process.exit(bad ? 1 : 0);
