// Spaced review: one question at a time, until nothing is due.
import { $, el, plural } from "./app.js";
import { cardTexts, catalog, save, state, url } from "./store.js";
import { dayNumber, dueCards, grade } from "./schedule.js";

/** Ask these cards inside `place`, then call `done`. A missed card comes round again at the end. */
export async function runCards(place, ids, done) {
  const [texts, all] = await Promise.all([cardTexts(), catalog()]);
  const queue = ids.filter((id) => texts[id]).map((id) => ({ id, again: false }));
  let asked = 0;
  let knewFirst = 0;
  const missed = new Set(); // topics, for whoever asked
  let total = queue.length;

  function keys(event) {
    if (!place.isConnected) return removeEventListener("keydown", keys);
    if (event.target.closest("input, textarea, a, dialog") || event.metaKey || event.ctrlKey || event.altKey) return;
    const button = { " ": ".reveal", 1: ".missed", 2: ".knew" }[event.key];
    const target = button && $(button, place);
    if (target && !target.closest("[hidden]") && !target.hidden) { event.preventDefault(); target.click(); }
  }
  addEventListener("keydown", keys);

  function answer(knew) {
    const card = queue.shift();
    if (!card.again) {
      save((s) => { s.cards[card.id] = grade(s.cards[card.id], knew, dayNumber()); });
      knewFirst += knew;
      if (!knew) missed.add(texts[card.id].topic);
    }
    if (!knew) { queue.push({ id: card.id, again: true }); total += 1; }
    asked += 1;
    show();
  }
  function show() {
    if (!queue.length) { removeEventListener("keydown", keys); return done({ asked: ids.length, knew: knewFirst, missed: [...missed] }); }
    const { id, again } = queue[0];
    const { q, a, topic } = texts[id];
    const back = el("div", { class: "back", hidden: true },
      el("p", { html: a }),
      el("div", { class: "actions" },
        el("button", { type: "button", class: "button quiet missed", click: () => answer(false) }, "Not yet ", el("kbd", {}, "1")),
        el("button", { type: "button", class: "button knew", click: () => answer(true) }, "I knew it ", el("kbd", {}, "2"))));
    const reveal = el("button", { type: "button", class: "button reveal", click: () => { back.hidden = false; reveal.hidden = true; $(".knew", back).focus(); } }, "Show the answer ", el("kbd", {}, "space"));
    place.replaceChildren(el("div", { class: `card t-${all.topics[topic].track}` },
      el("p", { class: "count" }, el("a", { href: url(`topic/${topic}.html`) }, all.topics[topic].title), `${again ? "Once more" : `${asked + 1} of ${total}`}`),
      el("p", { class: "front", html: q }), reveal, back));
    if (asked) reveal.focus({ preventScroll: true });
  }
  show();
}

const page = $("#review");
if (page) {
  const today = dayNumber();
  const due = dueCards(state, today);
  if (due.length) {
    runCards(page, due, ({ asked, knew }) => page.replaceChildren(el("div", { class: "card" },
      el("p", { class: "front" }, `Done. You knew ${knew} of ${asked}.`),
      el("p", { class: "soft" }, nextDue()),
      el("p", { class: "actions" }, el("a", { class: "button", href: "session.html?min=30" }, "Start a session"), el("a", { class: "button quiet", href: "index.html" }, "Back to the map")))));
  } else {
    page.replaceChildren(el("div", { class: "card" },
      el("p", { class: "front" }, Object.keys(state.cards).length ? "Nothing is due." : "Nothing to review yet."),
      el("p", { class: "soft" }, nextDue() || "Mark a topic as learned and its three questions will turn up here the next day."),
      el("p", { class: "actions" }, el("a", { class: "button", href: "index.html" }, "Back to the map"))));
  }
  function nextDue() {
    const days = Object.values(state.cards).map(([, day]) => day).filter((day) => day > today);
    if (!days.length) return "";
    const next = Math.min(...days);
    const count = days.filter((day) => day === next).length;
    return `Next: ${plural(count, "question")} ${next === today + 1 ? "tomorrow" : `in ${next - today} days`}.`;
  }
}
