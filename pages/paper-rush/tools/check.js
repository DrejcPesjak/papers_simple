#!/usr/bin/env node
/* node tools/check.js scenes/<file>.js [more files]
   Builds every scene in the files without a browser and reports script errors and rule breaks. */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
global.window = global; global.document = { createElement: () => ({ getContext: () => ({}) }), fonts: null };
for (const f of ["papers.js", "engine.js", "actors.js"]) (0, eval)(fs.readFileSync(path.join(root, f), "utf8"));
const papers = new Map(window.RUSH_PAPERS.map((p) => [p.id, p])); let bad = 0, n = 0;
RUSH.fallback = () => { throw new Error("fallback"); };
for (const file of process.argv.slice(2)) {
  (0, eval)(fs.readFileSync(path.resolve(file), "utf8"));
}
const KINDS = ["case", "experiment", "result", "limit"];
for (const id of Object.keys(RUSH.builders)) {
  n++; const p = papers.get(id), msg = [];
  if (!p) { console.log("✗ " + id + ": no paper with this id"); bad++; continue; }
  const s = new RUSH.Scene(p);
  try { RUSH.builders[id](s, p); } catch (e) { console.log("✗ " + id + ": " + (e.stack || e).split("\n").slice(0, 3).join(" | ")); bad++; continue; }
  if (s.beats.map((b) => b.kind).join() !== KINDS.join()) msg.push("beats must be exactly case, experiment, result, limit (got " + s.beats.map((b) => b.kind).join() + ")");
  s.beats.forEach((b) => { if (!b.say || b.say.length > 110) msg.push(b.kind + " caption is " + (b.say || "").length + " chars (max 110)"); if (b.dur < 3.5 || b.dur > 8) msg.push(b.kind + " duration " + b.dur + "s outside 3.5-8"); });
  if (!s.tryText) msg.push("missing s.try(...)"); else if (s.tryText.length > 170) msg.push("try text is " + s.tryText.length + " chars (max 170)");
  if (!s.tryCost) msg.push("missing cost in s.try(text, cost)");
  if (!s.where) msg.push("missing s.at(where)");
  if (msg.length) { bad++; console.log("✗ " + id + ": " + msg.join("; ")); }
}
console.log(n + " scenes, " + bad + " with problems");
process.exit(bad ? 1 : 0);
