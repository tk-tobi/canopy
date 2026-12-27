// A topic page: ticking things off, the recall questions, and notes.
import { $, $$, el } from "./app.js";
import { save, saveTopic, onChange, state } from "./store.js";
import { dayNumber, grade, status } from "./schedule.js";

const id = $("article.topic").dataset.topic;
const advance = $("#advance");
const mine = () => state.topics[id] ?? {};

function show() {
  const now = status(state, id);
  for (const box of $$("[data-res]")) box.checked = Boolean(mine().r?.[box.dataset.res]);
  for (const box of $$("[data-can]")) box.checked = Boolean(mine().c?.[box.dataset.can]);
  $("#drill").checked = Boolean(mine().d);
  advance.textContent = { todo: "Start this topic", doing: "Mark as learned", done: "Learned" }[now];
  advance.disabled = now === "done";
  $("#testout").hidden = now !== "todo";
  $("#reset").hidden = now === "todo";
}

/** Learned: its questions join the review queue, starting tomorrow. */
export function markLearned(topic, cards) {
  saveTopic(topic, (t) => { t.s = "done"; });
  save((s) => { for (const card of cards) s.cards[card] ??= [0, dayNumber() + 1]; });
}

const cards = JSON.parse($("#cards").textContent);
const learned = () => markLearned(id, cards.map((card) => card.id));

advance.addEventListener("click", () => {
  if (status(state, id) === "doing") learned();
  else saveTopic(id, () => {});
});
$("#reset").addEventListener("click", () => {
  if (mine().r || mine().c || mine().d) { if (!confirm("Clear the ticks on this topic? Your notes stay.")) return; }
  save((s) => {
    const { note } = s.topics[id];
    delete s.topics[id];
    if (note) s.topics[id] = { s: "todo", at: Date.now(), note };
    for (const card of cards) delete s.cards[card.id];
  });
});
const tick = (selector, key, name) => {
  for (const box of $$(selector)) {
    box.addEventListener("change", () => saveTopic(id, (t) => {
      if (t.s === "todo") t.s = "doing";
      t[key] ??= {};
      if (box.checked) t[key][box.dataset[name]] = 1; else delete t[key][box.dataset[name]];
    }));
  }
};
tick("[data-res]", "r", "res");
tick("[data-can]", "c", "can");
$("#drill").addEventListener("change", (event) => saveTopic(id, (t) => { if (t.s === "todo") t.s = "doing"; t.d = event.target.checked ? 1 : 0; }));

/* Notes ------------------------------------------------------------------ */

const note = $("#note");
note.value = mine().note ?? "";
let timer;
const keep = () => {
  clearTimeout(timer);
  if (note.value === (mine().note ?? "")) return;
  save((s) => { Object.assign((s.topics[id] ??= { s: "todo", at: Date.now() }), { note: note.value }); });
  $("#note-state").textContent = "Saved in this browser.";
};
note.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(keep, 500); });
note.addEventListener("blur", keep);
addEventListener("pagehide", keep);

/* Recall ----------------------------------------------------------------- */

const quiz = $("#quiz");
let at = 0;
let right = 0;
function ask() {
  if (at === cards.length) return finish();
  const card = cards[at];
  const answer = el("div", { class: "back", hidden: true },
    el("p", { html: card.a }),
    el("div", { class: "actions" },
      el("button", { type: "button", class: "button quiet", click: () => next(false) }, "Not yet"),
      el("button", { type: "button", class: "button", click: () => next(true) }, "I knew it")));
  const reveal = el("button", { type: "button", class: "button quiet", click: () => { answer.hidden = false; reveal.hidden = true; $(".button:not(.quiet)", answer).focus(); } }, "Show the answer");
  quiz.replaceChildren(el("p", { class: "count" }, `${at + 1} of ${cards.length}`), el("p", { class: "front", html: card.q }), reveal, answer);
}
function next(knew) {
  const card = cards[at];
  if (status(state, id) === "done") save((s) => { s.cards[card.id] = grade(s.cards[card.id], knew, dayNumber()); });
  right += knew;
  at += 1;
  ask();
  $("button", quiz)?.focus();
}
function finish() {
  const all = right === cards.length;
  const done = status(state, id) === "done";
  quiz.replaceChildren(
    el("p", { class: "front" }, all ? "You know this." : `${right} of ${cards.length}. ${done ? "The ones you missed come back tomorrow." : "Worth another look at the essentials."}`),
    el("div", { class: "actions" },
      all && !done ? el("button", { type: "button", class: "button", click: () => { learned(); finish(); } }, "Mark as learned") : null,
      el("button", { type: "button", class: "button quiet", click: () => { at = 0; right = 0; ask(); } }, "Ask me again")));
  if (all && done) quiz.append(el("p", { class: "soft" }, "Learned. These questions will come back in Review."));
}
$("#testout").addEventListener("click", () => setTimeout(() => $("button", quiz)?.focus({ preventScroll: true })));

ask();
show();
onChange(show);
