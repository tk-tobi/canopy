// Runs on every page: theme, search, tooltips, and painting saved progress onto the page.
import { catalog, onChange, root, state } from "./store.js";
import { dayNumber, dueCards, nextTopic, status } from "./schedule.js";

export const $ = (selector, from = document) => from.querySelector(selector);
export const $$ = (selector, from = document) => [...from.querySelectorAll(selector)];

/** Make an element. Strings become text, so nothing from a file is read as HTML. */
export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (name === "html") node.innerHTML = value; // only for text the build has rendered
    else if (typeof value === "function") node.addEventListener(name, value);
    else if (value === true) node.setAttribute(name, "");
    else if (value !== false && value != null) node.setAttribute(name, value);
  }
  node.append(...children.filter((child) => child != null));
  return node;
}
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const hours = (mins) => (mins < 60 ? `${mins} min` : mins % 60 && mins < 600 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${Math.round(mins / 60)} h`);

function paint() {
  for (const node of $$("[data-topic]")) node.dataset.state = status(state, node.dataset.topic);
  for (const node of $$("li[data-lab]")) node.dataset.state = state.labs[node.dataset.lab]?.ok ? "done" : "todo";
  const due = dueCards(state, dayNumber()).length;
  for (const badge of $$(".due")) { badge.hidden = !due; badge.textContent = due; badge.title = `${plural(due, "question")} to review`; }
}

async function paintCounts() {
  const all = await catalog();
  for (const track of all.tracks) {
    const done = track.topics.filter((id) => status(state, id) === "done").length;
    for (const node of $$(`.plot[data-track="${track.id}"] .tally`)) node.textContent = done ? `${done} of ${track.topics.length}` : `${track.topics.length} topics`;
  }
  for (const node of $$("li[data-quest]")) {
    const quest = all.quests[node.dataset.quest];
    const done = Object.keys(state.quests[node.dataset.quest]?.m ?? {}).length;
    if (done) $(".step-count", node).textContent = `${Math.min(done, quest.steps)} of ${quest.steps} steps`;
  }
  const next = $("#next");
  if (!next) return;
  const id = nextTopic(all, state);
  const total = Object.keys(all.topics).length;
  const learned = Object.keys(all.topics).filter((topic) => status(state, topic) === "done").length;
  const started = Object.keys(state.topics).length > 0;
  if (!id) {
    next.textContent = "Every topic in your plan is learned. Sessions will keep them fresh.";
  } else {
    const link = el("a", { href: `${root}topic/${id}.html` }, all.topics[id].title);
    if (status(state, id) === "doing") next.replaceChildren("Carries on with ", link, ".");
    else next.replaceChildren("Starts with ", link, ". Already know it? ", el("a", { href: `${root}topic/${id}.html#remember` }, "Test out"), ".");
  }
  if (started) {
    $("#hello").textContent = learned ? `${plural(learned, "topic")} learned` : "Good start";
    const due = dueCards(state, dayNumber()).length;
    $("#hello-text").textContent = `${total - learned} still to explore. ${due ? `${plural(due, "question")} ready to review.` : "Nothing is waiting for review."}`;
  }
}

/* Theme ------------------------------------------------------------------ */

$("#theme").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("canopy-theme", theme); } catch { /* this page only */ }
});

/* Find ------------------------------------------------------------------- */

const dialog = $("#find");
const box = $("input", dialog);
const list = $("ul", dialog);
let index;
async function openFind() {
  if (dialog.open) return;
  dialog.showModal();
  box.select();
  if (!index) {
    const all = await catalog();
    const names = Object.fromEntries(all.tracks.map((track) => [track.id, track.title]));
    index = [
      ...Object.entries(all.topics).map(([id, t]) => ({ name: t.title, note: names[t.track], href: `topic/${id}.html` })),
      ...Object.values(all.topics).flatMap((t) => t.labs.map((lab) => ({ name: lab.title, note: "Lab", href: `lab/${lab.id}.html` }))),
      ...Object.entries(all.quests).map(([id, q]) => ({ name: q.title, note: "Quest", href: `quest/${id}.html` })),
      { name: "CCNA refresh", note: "Ten questions", href: "ccna.html" },
      ...all.tracks.map((track) => ({ name: track.title, note: "Area", href: `track/${track.id}.html` })),
    ];
  }
  showFound();
}
function showFound() {
  if (!index) return;
  const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
  const rank = (item) => (item.name.toLowerCase().startsWith(words[0] ?? "") ? 0 : 1);
  const found = index.filter((item) => words.every((w) => `${item.name} ${item.note}`.toLowerCase().includes(w))).sort((a, b) => rank(a) - rank(b)).slice(0, 9);
  list.replaceChildren(...(found.length
    ? found.map((item) => el("li", {}, el("a", { href: root + item.href }, item.name, el("span", {}, item.note))))
    : [el("li", { class: "soft" }, "Nothing by that name. The library searches authors and notes too.")]));
}
$("#find-open").addEventListener("click", openFind);
box.addEventListener("input", showFound);
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("keydown", (event) => {
  const links = $$("a", list);
  const at = links.indexOf(document.activeElement);
  if (event.key === "Enter" && event.target === box && links.length) links[0].click();
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  const to = at + (event.key === "ArrowDown" ? 1 : -1);
  (links[to] ?? box).focus();
});
addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  openFind();
});

/* Tooltips on leaves ------------------------------------------------------- */

const tip = $(".tip");
function showTip(target) {
  tip.textContent = target.dataset.tip;
  tip.hidden = false;
  const at = target.getBoundingClientRect();
  const left = Math.min(Math.max(8, at.left + at.width / 2 - tip.offsetWidth / 2), innerWidth - tip.offsetWidth - 8);
  tip.style.translate = `${left}px ${at.top > tip.offsetHeight + 12 ? at.top - tip.offsetHeight - 8 : at.bottom + 8}px`;
}
for (const type of ["pointerover", "focusin"]) document.addEventListener(type, (event) => { const target = event.target.closest?.("[data-tip]"); if (target) showTip(target); });
for (const type of ["pointerout", "focusout"]) document.addEventListener(type, () => { tip.hidden = true; });

// On a track page, pointing at a row lights its leaf, and the other way round.
for (const node of $$(".topics [data-topic]")) {
  for (const [type, on] of [["pointerenter", true], ["pointerleave", false]]) {
    node.addEventListener(type, () => $(`.big .leaf[data-topic="${node.dataset.topic}"]`)?.classList.toggle("lit", on));
  }
}

paint();
paintCounts();
onChange(() => { paint(); paintCounts(); });

// Each kind of page brings its own script.
const pages = { "article.topic": "topic", "article.quest": "quest", "#session": "session", "#review": "review", "#plan": "plan", "#shelf": "library", "#ccna": "ccna" };
for (const [selector, name] of Object.entries(pages)) if ($(selector)) import(`./${name}.js`);
