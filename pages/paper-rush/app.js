"use strict";

const select = (selector) => document.querySelector(selector);
const iconMarkup = {
  bolt: '<path d="M13 2 3 14h8l-1 8 11-12h-8l1-8Z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2Z"/>',
  heart: '<path d="M20.8 4.7a5.35 5.35 0 0 0-7.6 0L12 5.9l-1.2-1.2a5.35 5.35 0 0 0-7.6 7.6l1.2 1.2L12 21l8.8-8.7a5.35 5.35 0 0 0 0-7.6Z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1-1.5 2.4m0 3h.01"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M9 16h6"/>',
  shuffle: '<path d="m17 3 4 4-4 4m0 2 4 4-4 4M3 7h3c4 0 6 10 10 10h5M3 17h3c4 0 6-10 10-10h5"/>',
  scan: '<path d="M3 9V5a2 2 0 0 1 2-2h4m6 0h4a2 2 0 0 1 2 2v4m0 6v4a2 2 0 0 1-2 2h-4m-6 0H5a2 2 0 0 1-2-2v-4M7 12h10"/>',
  next: '<path d="m6 9 6 6 6-6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="M7 4.5v15l12-7.5-12-7.5Z"/>',
  replay: '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  book: '<path d="M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/>'
};
const icons = (root) => root.querySelectorAll("[data-icon]").forEach((el) => {
  el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' + iconMarkup[el.dataset.icon] + "</svg>";
});

const category = [
  {name: "Mechanistic interpretability", short: "Mechanistic interp", color: "#ff81a2"},
  {name: "Representation analysis", short: "Representations", color: "#c5e886"},
  {name: "Model explanations", short: "Explanations", color: "#bfb0f9"}
];


const storageKey = "paper-rush-neurips26-v1";
const detail = select("#detail-dialog");
const help = select("#help-dialog");
const card = select("#paper-card");
const marker = select("#swipe-marker");
const savedBadge = select("#saved-count");
const queryField = select("#query");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let papers = [];
let paperById = new Map();
let order = [];
let saved = new Set();
let seen = new Set();
let cursor = 0;
let view = "feed";
let filter = -1;
let detailPaper = null;
let toastTimer;
let cardAnimation;
let gesture;
let suppressClickUntil = 0;
let wheelTravel = 0;
let lastWheelTime = 0;
let wheelTimeout;

function readState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      order, saved: [...saved], seen: [...seen], cursor
    }));
  } catch {
    // The feed also works in storage-restricted browser contexts.
  }
}

function updateSaved() {
  savedBadge.hidden = saved.size === 0;
  savedBadge.textContent = saved.size;
  if (order.length) {
    select(".match").setAttribute("aria-pressed", saved.has(order[cursor]));
  }
  if (detailPaper) {
    const isSaved = saved.has(detailPaper.id);
    select("[data-action='toggle-save']").setAttribute("aria-pressed", isSaved);
    select("#detail-save-label").textContent = isSaved ? "Saved" : "Save";
  }
}

function setTopic(element, paper) {
  element.textContent = paper.topic;
  element.style.setProperty("--topic-color", category[paper.category].color);
}

/* ---------- the film ---------- */
const KIND = {case: "The case", experiment: "The experiment", result: "The result", limit: "Where it stops"};
const WHERE = {input: "Input tokens", embed: "Embeddings", attention: "Attention", mlp: "MLP", residual: "Residual stream", unembed: "Unembedding", output: "Output", training: "Training", data: "Training data", brain: "Neural recordings", explain: "Post-hoc explanation"};
const beatsBar = select("#beats");
let player;

function drawMap(where) {
  const on = (key) => key === where ? ' class="on"' : "";
  select("#map").innerHTML = '<svg viewBox="0 0 190 56" role="img" aria-label="' + (WHERE[where] || "The whole model") + '">'
    + '<path class="wire" d="M30 34H170"/>'
    + '<g' + on("data") + '><ellipse cx="9" cy="29" rx="6" ry="2.4"/><path d="M3 29v9c0 1.4 2.7 2.4 6 2.4s6-1 6-2.4v-9"/></g>'
    + '<g' + on("brain") + '><path d="M2 14q2.5-7 5 0t5 0 5 0"/></g>'
    + '<g' + on("input") + '><circle cx="30" cy="34" r="4"/></g>'
    + '<g' + on("embed") + '><rect x="43" y="26" width="17" height="16" rx="3"/></g>'
    + '<rect class="block" x="68" y="12" width="62" height="34" rx="5"/>'
    + '<g' + on("attention") + '><rect x="74" y="16" width="21" height="11" rx="3"/><path d="M79 34v-7M90 27v7"/></g>'
    + '<g' + on("mlp") + '><rect x="103" y="16" width="21" height="11" rx="3"/><path d="M108 34v-7M119 27v7"/></g>'
    + '<g' + on("residual") + '><path class="res" d="M68 34H130"/></g>'
    + '<g' + on("unembed") + '><rect x="138" y="26" width="17" height="16" rx="3"/></g>'
    + '<g' + on("output") + '><circle cx="170" cy="34" r="4"/></g>'
    + '<g' + on("training") + '><path d="M170 41q0 11-22 11H78q-9 0-9-5"/><path d="m66 50 3-4 3 4"/></g>'
    + '<g' + on("explain") + '><path d="M88 5q11-7 22 0-11 7-22 0Z"/><circle cx="99" cy="5" r="1.6"/><path class="dash" d="M99 9v3"/></g>'
    + '</svg><figcaption>' + (WHERE[where] || "Whole model") + '</figcaption>';
}

function buildBeats(scene) {
  beatsBar.replaceChildren(...scene.beats.map((beat, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = "beat";
    button.dataset.beat = index;
    button.innerHTML = "<i><b></b></i><span>" + (index + 1) + " · " + beat.kind + "</span>";
    button.setAttribute("aria-label", "Beat " + (index + 1) + ": " + KIND[beat.kind]);
    return button;
  }));
}

/* The words beside the film. Each paper has an entry in RUSH.ctx (see context/ and SCENES.md). */
let ctx = null;
const wordCount = (text) => String(text || "").split(/\s+/).filter(Boolean).length;
function pairs(list, limit) {
  return (list || []).filter((item) => limit === undefined || (item[2] || 0) <= limit).map((item) => {
    const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = item[0]; dd.textContent = item[1]; row.append(dt, dd);
    if (limit !== undefined && (item[2] || 0) === limit) row.className = "new";
    return row;
  });
}
function showContext(paper) {
  ctx = RUSH.ctx[paper.id] || {plain: paper.teaser + " " + (paper.method || ""), beats: [], parts: [], asks: []};
  select("#ex-plain").textContent = ctx.plain || "";
  select("#ex-asks").replaceChildren(...pairs(ctx.asks));
  select("#ex-asks-box").hidden = !(ctx.asks || []).length;
  select("#ex-gaps").hidden = !ctx.gaps;
  select("#ex-gaps").replaceChildren(Object.assign(document.createElement("b"), {textContent: "Not in the abstract"}), ctx.gaps || "");
  select("#explain").scrollTop = 0;
}
/* extra seconds a beat holds its last frame, so the text beside it can be read (about 230 words a minute) */
function holdFor(index, beat) {
  if (!ctx || !beat || reducedMotion.matches) return 0;
  const words = wordCount((ctx.beats || [])[index]) + (ctx.parts || []).filter((part) => (part[2] || 0) === index).reduce((sum, part) => sum + wordCount(part[1]) + 2, 0) + (index === 0 ? wordCount(ctx.plain) : 0);
  return Math.max(0, Math.min(16, words / 3.8 - beat.dur * .7));
}

function onBeat(index, beat, scene) {
  if (ctx) {
    select("#ex-beat").textContent = (index + 1) + " · " + (KIND[beat.kind] || beat.kind);
    select("#ex-beat").dataset.kind = beat.kind;
    select("#ex-now").textContent = (ctx.beats || [])[index] || beat.say;
    const rows = pairs(ctx.parts, index);
    select("#ex-parts").replaceChildren(...rows.filter((row) => row.className), ...rows.filter((row) => !row.className));
    if (index === 0) select("#explain").scrollTop = 0;
  }
  select("#beat-kind").textContent = KIND[beat.kind] || beat.kind;
  select("#beat-kind").dataset.kind = beat.kind;
  select("#beat-say").textContent = beat.say;
  const last = index === scene.beats.length - 1;
  select("#try").hidden = !(last && scene.tryText);
  beatsBar.querySelectorAll("button").forEach((button, i) => {
    button.classList.toggle("done", i < index);
    button.setAttribute("aria-current", i === index ? "step" : "false");
  });
  if (player.playing) cue(index);
}

function onProgress(index, fraction) {
  beatsBar.querySelectorAll("b").forEach((bar, i) => { bar.style.transform = "scaleX(" + (i < index ? 1 : i === index ? fraction : 0) + ")"; });
}

function onState(pl) {
  const ended = !pl.playing && pl.scene && pl.t >= pl.scene.end - .01;
  const button = select(".playstate");
  button.dataset.state = pl.playing ? "playing" : ended ? "ended" : "paused";
  button.setAttribute("aria-label", pl.playing ? "Pause film" : ended ? "Replay film" : "Play film");
  button.firstElementChild.dataset.icon = pl.playing ? "pause" : ended ? "replay" : "play";
  icons(button);
}

/* optional sound: one soft tone per beat, off until the reader turns it on */
let audio;
function cue(index) {
  if (!audio) return;
  const now = audio.currentTime, gain = audio.createGain();
  gain.connect(audio.destination);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(.05, now + .03);
  gain.gain.exponentialRampToValueAtTime(.0005, now + 1.3);
  for (const ratio of [1, 1.5]) {
    const osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.value = [196, 220, 294, 165][index % 4] * ratio;
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 1.4);
  }
}

function showPaper(direction = 0) {
  const paper = paperById.get(order[cursor]);
  if (!paper) return;
  if (direction) window.scrollTo(0,0);
  if(location.hash.startsWith("#paper-"))history.replaceState(null,"","#paper-"+paper.id);
  seen.add(paper.id);
  const twoDigits = (value) => String(value).padStart(2, "0");
  select("#position").textContent = twoDigits(cursor + 1) + " / " + order.length;
  select("#hook").textContent = paper.hook;
  select("#hook").classList.toggle("long", paper.hook.length > 49);
  setTopic(select("#topic"), paper);
  const scene = RUSH.build(paper);
  showContext(paper);
  buildBeats(scene);
  drawMap(scene.where);
  select("#try-text").textContent = scene.tryText || "";
  select("#try-cost").textContent = scene.tryCost || "";
  const first = paper.authors[0] ? paper.authors[0].split(" ").pop() + (paper.authors.length > 1 ? " et al." : "") : "";
  select("#credit").replaceChildren(first + " · NeurIPS 2026 · ", Object.assign(document.createElement("a"), {href: paper.url, target: "_blank", rel: "noopener", textContent: "paper"}));
  player.load(paper, {play: false});
  if (reducedMotion.matches) player.seekBeat(0, .97); else player.play();
  onState(player);
  select("#progress").style.width = (seen.size / order.length * 100) + "%";
  select("#feed-scope").textContent = seen.size + " of " + order.length + " seen";
  updateSaved();
  persist();
  cardAnimation?.cancel();
  if (direction && !reducedMotion.matches) {
    cardAnimation = card.animate(
      [{opacity: 0.55, transform: direction === 2 ? "scale(.965)" : "translateY(" + (direction * 20) + "px) scale(.99)"},
       {opacity: 1, transform: "none"}],
      {duration: 245, easing: "cubic-bezier(.15,.82,.22,1)"}
    );
  }
}

function stepBeat(delta) {
  if (reducedMotion.matches) player.seekBeat(Math.max(0, Math.min(player.scene.beats.length - 1, player.beatIndex + delta)), .97);
  else if (player.step(delta) === false) { player.t = 0; player.seekBeat(0); player.play(); }
}

function fitGestures() {
  card.classList.toggle("fits", card.offsetHeight + 130 <= innerHeight);
}
new ResizeObserver(fitGestures).observe(card);
window.addEventListener("resize", fitGestures);

function advance(step) {
  if (!order.length || view !== "feed") return;
  cursor = (cursor + step + order.length) % order.length;
  showPaper(Math.sign(step));
}

function flash(message) {
  const toast = select("#toast");
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 1300);
}

function addSaved(id) {
  if (!id) return;
  if (!saved.has(id)) {
    saved.add(id);
    flash("Saved to your reading list");
  } else {
    flash("Already in your reading list");
  }
  persist();
  updateSaved();
}

function shuffleFeed() {
  if (!order.length) return;
  const previous = order[cursor];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.length > 1 && order[0] === previous) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  cursor = 0;
  setView("feed");
  showPaper(2);
  flash("Feed shuffled");
}

function showDetails(paper) {
  if (!paper) return;
  detailPaper = paper;
  setTopic(select("#detail-topic"), paper);
  select("#detail-hook").textContent = paper.hook;
  select("#detail-title").textContent = paper.title;
  select("#authors").textContent = paper.authors.join(", ");
  select("#method").textContent = paper.method || paper.teaser;
  select("#result").textContent = paper.result;
  const scene = RUSH.build(paper);
  const limit = scene.beats.find((beat) => beat.kind === "limit");
  select("#limit").textContent = limit ? limit.say : "";
  select("#detail-limit").hidden = !limit;
  select("#question").textContent = scene.tryText ? scene.tryText + (scene.tryCost ? " (" + scene.tryCost + ", rough estimate)" : "") : "";
  select("#detail-question").hidden = !scene.tryText;
  player.pause();
  select("#abstract-copy").textContent=paper.abstract;
  select(".abstract").open=false;
  select(".abstract").hidden=!paper.abstract;
  select("#paper-link").href = paper.url;
  updateSaved();
  detail.showModal();
  select(".dialog-body").scrollTop = 0;
}

function catalogResults() {
  const text = queryField.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  const items = view === "saved"
    ? [...saved].reverse().map((id) => paperById.get(id))
    : papers.filter((paper) => (filter === -1 || filter === paper.category)
      && text.every((term) => paper.search.includes(term)));
  const results = select("#results");
  results.replaceChildren();
  select("#catalog-description").textContent = view === "saved"
    ? items.length + (items.length === 1 ? " paper saved in this browser" : " papers saved in this browser")
    : items.length + (items.length === 1 ? " paper" : " papers") + " in this view";
  if (!items.length) {
    const message = document.createElement("p");
    message.className = "empty";
    message.textContent = view === "saved" ? "Save a paper in the feed and it’ll be here when you’re ready to read." : "No papers match those filters.";
    results.append(message);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const paper of items) {
    const button = document.createElement("button");
    button.className = "result-card";
    button.dataset.action = "outline";
    button.dataset.id = paper.id;
    const topic = document.createElement("span");
    topic.className = "topic";
    setTopic(topic, paper);
    const hook = document.createElement("strong");
    hook.textContent = paper.hook;
    const title = document.createElement("p");
    title.textContent = paper.title;
    button.append(topic, hook, title);
    fragment.append(button);
  }
  results.append(fragment);
}

function setView(next) {
  view = next;
  select("#feed").hidden = view !== "feed";
  select("#catalog").hidden = view === "feed";
  select("#view-label").textContent = {feed: "NEURIPS ’26  /  INTERPRETABILITY", explore: "EXPLORE THE COLLECTION", saved: "READING LIST"}[view];
  document.querySelectorAll(".tabs button").forEach((button) => {
    const active = button.dataset.action === view;
    button.classList.toggle("selected", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (view === "feed") {
    showPaper();
  } else {
    player.pause();
    select("#catalog-title").textContent = view === "saved" ? "Saved papers" : "Explore";
    select("#catalog-controls").hidden = view === "saved";
    select("#catalog-source").hidden = view === "saved";
    catalogResults();
  }
  window.scrollTo(0, 0);
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const {action, id} = button.dataset;
  switch (action) {
    case "feed":
    case "explore":
    case "saved":
      setView(action);
      break;
    case "shuffle":
      shuffleFeed();
      break;
    case "previous":
      advance(-1);
      break;
    case "skip":
      advance(1);
      break;
    case "match":
      addSaved(order[cursor]);
      advance(1);
      break;
    case "details":
      if (Date.now() >= suppressClickUntil) showDetails(paperById.get(order[cursor]));
      break;
    case "outline":
      showDetails(paperById.get(id));
      break;
    case "toggle-save":
      if (saved.delete(detailPaper.id)) {
        flash("Removed from your reading list");
        updateSaved();
        persist();
      } else {
        addSaved(detailPaper.id);
      }
      break;
    case "close":
      button.closest("dialog").close();
      break;
    case "help":
      player.pause();
      help.showModal();
      break;
    case "playpause":
      if (Date.now() >= suppressClickUntil) player.toggle();
      break;
    case "beat":
      if (reducedMotion.matches) player.seekBeat(+button.dataset.beat, .97);
      else { player.seekBeat(+button.dataset.beat); player.play(); }
      break;
    case "sound":
      if (audio) { audio.close(); audio = null; } else { audio = new AudioContext(); cue(player.beatIndex); }
      button.setAttribute("aria-pressed", Boolean(audio));
      flash(audio ? "Sound cues on" : "Sound cues off");
      break;
  }
});

for (const dialog of [detail, help]) {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
}
document.addEventListener("visibilitychange", () => { if (document.hidden && player) player.pause(); });
detail.addEventListener("close", () => {
  detailPaper = null;
  if (view === "saved") catalogResults();
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || detail.open || help.open  || view !== "feed") return;
  if (event.target.closest("input, textarea, select, [contenteditable], a")) return;
  if (event.target.closest("button") && ["Enter", " "].includes(event.key)) return;
  switch (event.key) {
    case "f": case "F": stepBeat(1); break;
    case "d": case "D": stepBeat(-1); break;
    case "1": case "2": case "3": case "4": player.seekBeat(+event.key - 1, reducedMotion.matches ? .97 : 0); if (!reducedMotion.matches) player.play(); break;
    case " ": player.toggle(); break;
    case "ArrowUp": advance(-1); break;
    case "ArrowDown":
    case "ArrowLeft": advance(1); break;
    case "ArrowRight": addSaved(order[cursor]); advance(1); break;
    case "Enter": showDetails(paperById.get(order[cursor])); break;
    default: return;
  }
  event.preventDefault();
});

select("main").addEventListener("wheel", (event) => {
  if (view !== "feed" || event.ctrlKey || detail.open || help.open  || !order.length) return;
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
  if (!delta || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (insideScrollingPanel(event.target)) return;
  if (delta > 0 && card.getBoundingClientRect().bottom > innerHeight + 1) return;
  if (delta < 0 && scrollY > 0) return;
  event.preventDefault();
  clearTimeout(wheelTimeout);
  wheelTimeout = setTimeout(() => { wheelTravel = 0; }, 135);
  if (performance.now() - lastWheelTime < 370) return;
  wheelTravel += delta;
  if (Math.abs(wheelTravel) < 38) return;
  const direction = Math.sign(wheelTravel);
  wheelTravel = 0;
  lastWheelTime = performance.now();
  advance(direction);
}, {passive: false});

/* the explanation panel scrolls on its own on wide screens: reading it must not flip to the next paper */
function insideScrollingPanel(target) {
  const panel = select("#explain");
  return panel.contains(target) && panel.scrollHeight > panel.clientHeight + 2;
}

card.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button > 0 || event.target.closest("button")) return;
  if (event.pointerType === "mouse" && select("#explain").contains(event.target)) return;
  gesture = {id: event.pointerId, x: event.clientX, y: event.clientY, onFilm: event.target.id === "film"};
  card.setPointerCapture(event.pointerId);
});

card.addEventListener("pointermove", (event) => {
  if (gesture?.id !== event.pointerId) return;
  const x = event.clientX - gesture.x;
  const y = event.clientY - gesture.y;
  if (Math.abs(x) > 25 && Math.abs(x) > Math.abs(y)) {
    marker.textContent = x > 0 ? "SAVE" : "NEXT";
    marker.classList.add("visible");
    if (!reducedMotion.matches) card.style.transform = "translateX(" + (x * .16) + "px) rotate(" + (x * .024) + "deg)";
  } else {
    marker.classList.remove("visible");
    card.style.transform = "";
  }
});

function endGesture(event) {
  if (gesture?.id !== event.pointerId) return;
  const x = event.clientX - gesture.x;
  const y = event.clientY - gesture.y;
  const onFilm = gesture.onFilm;
  gesture = null;
  card.style.transform = "";
  marker.classList.remove("visible");
  if (event.type === "pointerup" && onFilm && Math.max(Math.abs(x), Math.abs(y)) < 8) { player.toggle(); return; }
  if (event.type !== "pointerup" || Math.max(Math.abs(x), Math.abs(y)) < 45) return;
  suppressClickUntil = Date.now() + 230;
  if (Math.abs(x) > Math.abs(y)) {
    if (x > 0) addSaved(order[cursor]);
    advance(1);
  } else {
    advance(y < 0 ? 1 : -1);
  }
}
card.addEventListener("pointerup", endGesture);
card.addEventListener("pointercancel", endGesture);
card.addEventListener("lostpointercapture", endGesture);
queryField.addEventListener("input", catalogResults);

function initFilters() {
  for (const [id, label] of [[-1, "All topics"], ...category.map((item, index) => [index, item.short])]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", id === filter);
    button.addEventListener("click", () => {
      filter = id;
      select("#filters").querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", item === button));
      catalogResults();
    });
    select("#filters").append(button);
  }
}

async function start() {
  icons(document);
  initFilters();
  try {
    await RUSH.ready;
    papers = window.RUSH_PAPERS;
    player = new RUSH.Player(select("#film"), {onBeat, onProgress, onState, hold: holdFor, inset: 40});
    for (const paper of papers) {
      paper.search = [paper.title, paper.hook, paper.teaser, paper.topic, ...paper.authors, ...paper.keywords].join(" ").toLocaleLowerCase();
      paperById.set(paper.id, paper);
    }
    const state = readState();
    order = Array.isArray(state.order) && new Set(state.order).size === papers.length
      && state.order.length === papers.length && state.order.every((id) => paperById.has(id))
      ? state.order : papers.map((paper) => paper.id);
    saved = new Set(Array.isArray(state.saved) ? state.saved.filter((id) => paperById.has(id)) : []);
    seen = new Set(Array.isArray(state.seen) ? state.seen.filter((id) => paperById.has(id)) : []);
    cursor = Number.isInteger(state.cursor) && state.cursor >= 0 && state.cursor < order.length ? state.cursor : 0;
    const goToPaper = () => {
      const index=order.indexOf(location.hash.slice(7));
      if(location.hash.startsWith("#paper-") && index!==-1){
        cursor=index;
        if(detail.open)detail.close();
        setView("feed");
        return true;
      }
    };
    window.addEventListener("hashchange",goToPaper);
    if(!goToPaper()) setView("feed");
  } catch {
    select("#hook").textContent = "The feed couldn’t load.";
    select("#beat-say").textContent = "Refresh to try again.";
    select(".reveal").disabled = true;
  }
}

start();