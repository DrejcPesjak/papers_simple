"use strict";
/* Loads every scene file. Scene files register themselves with RUSH.scene(id, build). */
RUSH.sceneFiles = ["demo", "g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8"];
/* The words beside each film ("what am I looking at") live in ../context/<file>.js and register with RUSH.context({id: {...}}). */
RUSH.contextFiles = ["c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];
RUSH.ctx = {};
RUSH.context = (entries) => Object.assign(RUSH.ctx, entries);
{
  const base = document.currentScript.src.replace(/[^/]*$/, "");
  RUSH.ready = Promise.all(RUSH.sceneFiles.map((name) => name + ".js").concat(RUSH.contextFiles.map((name) => "../context/" + name + ".js")).map((file) => new Promise((done) => {
    const script = document.createElement("script");
    script.src = base + file;
    script.onload = script.onerror = done;
    document.head.append(script);
  })));
}
/* A paper without a scene of its own still gets a film, built from its summary. */
RUSH.fallback = (s, p) => {
  const first = (text) => { const t = String(text || "").split(/(?<=\.)\s/)[0]; return t.length > 108 ? t.slice(0, 105) + "…" : t; };
  const m = s.tower({ layers: 6, tokens: ["·", "·", "·", "·"], pos: [0, 0, 0] });
  s.shot([0, 2.4, 0], 11, { dur: 0 });
  s.beat("case", first(p.teaser)); m.flow({ col: "all", at: .5 });
  s.beat("experiment", first(p.method || p.teaser)); s.shot([0, 2.4, 0], 9, { yaw: 10 }); m.light({ layer: [2, 3], color: "violet", at: .4 });
  s.beat("result", first(p.result)); m.flow({ col: 3, color: "mint", at: .3 }); m.out("✓", { color: "mint", at: 1.6, col: 3 });
  s.beat("limit", "No limit has been written for this paper yet. Read the abstract in the details."); s.shot([0, 2.4, 0], 14);
};
