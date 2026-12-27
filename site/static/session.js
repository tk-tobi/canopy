// Focus mode: one step at a time, sized to the time available.
import { $, el, hours, plural } from "./app.js";
import { catalog, save, saveTopic, state, url } from "./store.js";
import { buildSession, dayNumber, status } from "./schedule.js";
import { runCards } from "./review.js";

const page = $("#session");
const minutes = Math.min(240, Math.max(5, Number(new URLSearchParams(location.search).get("min")) || 30));
const all = await catalog();
const steps = buildSession(all, state, minutes, dayNumber());
const began = Date.now();
let at = 0;
let clock;

const topicOf = (step) => all.topics[step.topic];
const names = {
  review: (s) => `Review ${plural(s.cards.length, "question")}`,
  resource: (s) => topicOf(s).res.find((r) => r.id === s.id).title,
  lab: (s) => topicOf(s).labs.find((lab) => lab.id === s.id).title,
  drill: (s) => `${topicOf(s).title}: the drill`,
  finish: (s) => `Finish ${topicOf(s).title}`,
  note: () => "Write one line",
};
const name = (step) => names[step.kind](step);

function outline() {
  return el("ol", { class: "outline" }, ...steps.map((step, i) =>
    el("li", { class: i < at ? "past" : i === at ? "now" : "", "aria-current": i === at ? "step" : null }, el("span", {}, name(step)), el("span", { class: "time" }, `${step.mins} min`))));
}

function timer(mins) {
  clearInterval(clock);
  const end = Date.now() + mins * 60_000;
  const ring = el("div", { class: "ring", role: "timer" }, el("b", {}), el("small", {}));
  const tick = () => {
    const left = Math.ceil((end - Date.now()) / 60_000);
    ring.style.setProperty("--part", Math.min(1, Math.max(0, (end - Date.now()) / (mins * 60_000))));
    ring.firstChild.textContent = left > 0 ? left : "+";
    ring.lastChild.textContent = left > 0 ? (left === 1 ? "minute left" : "minutes left") : "take your time";
  };
  tick();
  clock = setInterval(tick, 1000);
  return ring;
}

function finishStep(step, complete) {
  if (complete && step.kind === "resource") saveTopic(step.topic, (t) => { t.s = t.s === "done" ? "done" : "doing"; (t.r ??= {})[step.id] = 1; });
  if (complete && step.kind === "drill") saveTopic(step.topic, (t) => { t.s = t.s === "done" ? "done" : "doing"; t.d = 1; });
  at += 1;
  show();
}

function body(step) {
  const topic = step.topic && topicOf(step);
  const skip = el("button", { type: "button", class: "link", click: () => finishStep(step, false) }, "Skip this");
  const buttons = (complete, ...before) => el("div", { class: "actions" }, ...before,
    step.part
      ? el("button", { type: "button", class: "button", click: () => finishStep(step, false) }, "Stop here for now")
      : el("button", { type: "button", class: "button", click: () => finishStep(step, true) }, complete),
    step.part ? el("button", { type: "button", class: "button quiet", click: () => finishStep(step, true) }, "I finished it") : null, skip);
  if (step.kind === "resource") {
    const r = topic.res.find((item) => item.id === step.id);
    return [
      el("p", { class: "soft" }, `${topic.title} · ${r.by}`),
      el("p", { class: "large", html: r.note }),
      step.part ? el("p", {}, `This one takes about ${hours(r.mins)}. Give it ${step.mins} minutes now, and it will be here next time.`) : null,
      buttons("Finished", el("a", { class: "button go", href: r.url, target: "_blank", rel: "noopener" }, r.kind === "watch" ? "Watch it" : "Open it")),
    ];
  }
  if (step.kind === "lab") return [el("p", { class: "soft" }, `${topic.title} · opens in a new tab and marks itself`), buttons("Next", el("a", { class: "button go", href: url(`lab/${step.id}.html`), target: "_blank" }, "Open the lab"))];
  if (step.kind === "drill") return [el("p", { class: "large", html: topic.drillText }), buttons("Done it")];
  if (step.kind === "finish") return [
    el("p", {}, "You have done everything here. Check that you can do the three things on its page, answer the questions, and mark it as learned."),
    buttons("Next", el("a", { class: "button go", href: url(`topic/${step.topic}.html#remember`), target: "_blank" }, "Open the questions"))];
  const box = el("textarea", { rows: 3, "aria-label": "Your note", placeholder: "One thing you did not know an hour ago" });
  return [
    el("p", { class: "soft" }, `Added to your notes on ${topic.title}.`), box,
    el("div", { class: "actions" }, el("button", { type: "button", class: "button", click: () => {
      const text = box.value.trim();
      if (text) saveTopic(step.topic, (t) => { t.note = t.note ? `${t.note}\n${text}` : text; });
      finishStep(step, true);
    } }, "Save and finish"), skip)];
}

function show() {
  const step = steps[at];
  if (!step) return finish();
  const place = el("div", { class: "step" });
  page.replaceChildren(el("div", { class: `stage ${step.topic ? `t-${topicOf(step).track}` : ""}` }, timer(step.mins), el("h1", { tabindex: "-1" }, name(step)), place),
    el("aside", {}, el("h2", {}, `Your ${minutes} minutes`), outline(), el("p", {}, el("button", { type: "button", class: "link", click: finish }, "End the session"))));
  if (step.kind === "review") runCards(place, step.cards, () => finishStep(step, true));
  else { place.append(...body(step).filter(Boolean)); if (at) $("h1", page).focus({ preventScroll: true }); }
}

function finish() {
  clearInterval(clock);
  const spent = Math.min(minutes * 2, Math.round((Date.now() - began) / 60_000));
  if (spent >= 1 && !page.dataset.logged) { page.dataset.logged = "1"; save((s) => { s.log.push([dayNumber(), spent]); }); }
  const id = steps.find((step) => step.topic)?.topic;
  page.replaceChildren(el("div", { class: "stage end" },
    el("h1", {}, spent >= 1 ? `${plural(spent, "minute")} well spent` : "That is it"),
    el("p", { class: "lead" }, id && status(state, id) !== "done" ? `${all.topics[id].title} will be waiting where you left it.` : "Come back whenever you like."),
    el("div", { class: "actions" }, el("a", { class: "button", href: "index.html" }, "Back to the map"), id ? el("a", { class: "button quiet", href: `topic/${id}.html` }, `Open ${all.topics[id].title}`) : null)));
}

if (steps.length) show();
else page.replaceChildren(el("div", { class: "stage end" }, el("h1", {}, "You are all caught up"),
  el("p", { class: "lead" }, "Every topic in your plan is learned, and nothing is due for review. Turn on another area to keep going."),
  el("div", { class: "actions" }, el("a", { class: "button", href: "plan.html" }, "Open the plan"))));
