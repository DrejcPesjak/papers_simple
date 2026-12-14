#!/usr/bin/env node
/* node tools/paper.js <id>          prints the paper's abstract and its scene script
   node tools/paper.js --todo g3     lists ids in scenes/g3.js that have no context entry yet */
const path = require("path"), fs = require("fs"), root = path.join(__dirname, "..");
global.window = global; (0, eval)(fs.readFileSync(path.join(root, "papers.js"), "utf8"));
const RUSH = global.RUSH = { ctx: {}, context(o) { Object.assign(this.ctx, o); } };
for (const f of fs.existsSync(path.join(root, "context")) ? fs.readdirSync(path.join(root, "context")) : []) if (/^c\d+\.js$/.test(f)) { try { (0, eval)(fs.readFileSync(path.join(root, "context", f), "utf8")); } catch (e) { console.error("context/" + f + " does not parse: " + e.message); } }
const a = process.argv.slice(2);
if (a[0] === "--todo") {
  const s = fs.readFileSync(path.join(root, "scenes", a[1] + ".js"), "utf8"), ids = [...s.matchAll(/RUSH\.scene\("(\d+)"/g)].map((m) => m[1]);
  const todo = ids.filter((id) => !RUSH.ctx[id]); console.log(ids.length + " scenes, " + todo.length + " without context:\n" + todo.join(" "));
} else {
  const p = window.RUSH_PAPERS.find((q) => q.id === a[0]); if (!p) { console.error("no paper " + a[0]); process.exit(1); }
  console.log("ID " + p.id + "\nTITLE " + p.title + "\nHOOK " + p.hook + "\nTOPIC " + p.topic + "\nKEYWORDS " + p.keywords.join(", ") + "\nMETHOD " + p.method + "\nRESULT " + p.result + "\nABSTRACT " + p.abstract + "\n\nSCENE");
  for (const f of fs.readdirSync(path.join(root, "scenes"))) { const s = fs.readFileSync(path.join(root, "scenes", f), "utf8"), i = s.indexOf('RUSH.scene("' + p.id + '"'); if (i < 0) continue; const j = s.indexOf("\nRUSH.scene(", i + 10); console.log("scenes/" + f + "\n" + s.slice(i, j < 0 ? undefined : j)); }
}
