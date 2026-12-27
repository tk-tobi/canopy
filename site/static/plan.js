// The plan: pace, order, dates, and moving progress between computers.
import { $, $$, el, hours, plural } from "./app.js";
import { catalog, onChange, replace, save, state, tidy, url } from "./store.js";
import { actualPace, dayNumber, forecast, merge, status } from "./schedule.js";

const all = await catalog();
const today = dayNumber();
const titles = Object.fromEntries(all.tracks.map((track) => [track.id, track]));
const slider = $("#hours");
const date = (day) => new Date(day * 86_400_000).toLocaleDateString(undefined, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

function show() {
  const { plan } = state;
  slider.value = plan.hours;
  $("#hours-out").textContent = plan.hours;
  for (const radio of $$("[name=depth]")) radio.checked = radio.value === plan.depth;
  const pace = actualPace(state.log, today);
  $("#actual").textContent = pace ? `Your sessions over the last four weeks come to about ${pace.toFixed(1)} hours a week.` : "After a week of sessions, your real pace shows up here so you can compare.";
  const dates = Object.fromEntries(forecast(all, state, today).map((row) => [row.id, row]));
  const focused = document.activeElement?.dataset?.move;
  $("#order").replaceChildren(...plan.order.map((id, i) => {
    const on = !plan.off.includes(id);
    const { topics, title, days, path } = titles[id];
    const done = topics.filter((topic) => status(state, topic) === "done").length;
    const row = dates[id];
    return el("li", { class: `t-${id}${on ? "" : " off"}` },
      el("label", {}, el("input", { type: "checkbox", checked: on, change: (event) => save((s) => { s.plan.off = event.target.checked ? s.plan.off.filter((x) => x !== id) : [...s.plan.off, id]; }) }), el("span", {}, el("b", {}, title), el("small", {}, days ? `Main path, days ${days}` : path || "Branch"))),
      el("span", { class: "bar", style: `--part:${done / topics.length}`, role: "img", "aria-label": `${done} of ${topics.length} learned` }),
      el("span", { class: "when" }, !on ? "Not in the plan" : row.mins ? el("b", {}, date(row.day)) : "Learned", on && row.mins ? el("small", {}, `${hours(row.mins)} left`) : null),
      el("span", { class: "moves" },
        el("button", { type: "button", "aria-label": `Move ${title} up`, "data-move": `${id} up`, disabled: i === 0, click: () => move(id, -1) }, "↑"),
        el("button", { type: "button", "aria-label": `Move ${title} down`, "data-move": `${id} down`, disabled: i === plan.order.length - 1, click: () => move(id, 1) }, "↓")));
  }));
  if (focused) $(`[data-move="${focused}"]`)?.focus();
  const last = Object.values(dates).at(-1);
  const mins = Object.values(dates).reduce((sum, row) => sum + row.mins, 0);
  $("#finish").textContent = !last ? "Nothing is in the plan. Tick an area to begin." : mins ? `At ${plural(plan.hours, "hour")} a week, all of this takes until about ${date(last.day)}.` : "Everything in the plan is learned.";
}
function move(id, by) {
  save((s) => {
    const at = s.plan.order.indexOf(id);
    s.plan.order.splice(at, 1);
    s.plan.order.splice(at + by, 0, id);
  });
}
slider.addEventListener("input", () => save((s) => { s.plan.hours = Number(slider.value); }));
for (const radio of $$("[name=depth]")) radio.addEventListener("change", () => save((s) => { s.plan.depth = radio.value; }));
$("#pace").addEventListener("submit", (event) => event.preventDefault());

/* Keeping and moving progress --------------------------------------------- */

const say = (text) => { $("#keep-state").textContent = text; };
const squeeze = async (stream, bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function pack(value) {
  const bytes = await squeeze(new CompressionStream("deflate-raw"), JSON.stringify(value));
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
async function unpack(text) {
  const bytes = Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
  return tidy(JSON.parse(new TextDecoder().decode(await squeeze(new DecompressionStream("deflate-raw"), bytes))));
}
const count = (s) => Object.values(s.topics).filter((topic) => topic.s === "done").length;

function download(name, text, type) {
  const link = el("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
const stamp = () => new Date().toLocaleDateString("sv");

$("#link").addEventListener("click", async () => {
  const link = `${url("plan.html")}#from=${await pack(state)}`;
  try {
    await navigator.clipboard.writeText(link);
    say("Copied. Open it on the other computer. Anyone with the link can read your notes, so keep it to yourself.");
  } catch {
    prompt("Copy this link", link);
  }
});
$("#save").addEventListener("click", () => { download(`canopy-${stamp()}.json`, JSON.stringify(state, null, 1), "application/json"); say("Saved."); });
$("#restore").addEventListener("change", async (event) => {
  try {
    const value = JSON.parse(await event.target.files[0].text());
    if (value?.v !== 1) throw new Error("not a backup");
    offer(tidy(value), "This backup");
  } catch { say("That file is not a Canopy backup."); }
  event.target.value = "";
});
$("#notes").addEventListener("click", () => {
  const parts = all.tracks.flatMap((track) => {
    const noted = track.topics.filter((id) => state.topics[id]?.note?.trim());
    return noted.length ? [`## ${track.title}`, ...noted.map((id) => `### ${all.topics[id].title}\n\n${state.topics[id].note.trim()}`)] : [];
  });
  if (!parts.length) return say("There are no notes yet. Each topic page has a place for them.");
  download(`canopy-notes-${stamp()}.md`, `---\ntitle: Canopy notes\ntags: [learning]\nupdated: ${stamp()}\n---\n\n# Canopy notes\n\n${parts.join("\n\n")}\n`, "text/markdown");
  say("Saved, with a heading for each topic.");
});
$("#wipe").addEventListener("click", () => {
  if (!confirm("Erase all progress and notes in this browser? This cannot be undone.")) return;
  replace(null);
  say("Erased.");
});

function offer(value, from) {
  const box = el("div", { class: "offer", role: "alertdialog", "aria-label": "Bring in progress" },
    el("p", {}, `${from} has ${plural(count(value), "topic")} learned. This browser has ${count(state)}.`),
    el("div", { class: "actions" },
      el("button", { type: "button", class: "button", click: () => { const both = merge(state, value); replace(both); box.remove(); say(`Combined. ${plural(count(both), "topic")} learned.`); } }, "Combine them"),
      el("button", { type: "button", class: "button quiet", click: () => { replace(value); box.remove(); say("Replaced."); } }, "Replace what is here"),
      el("button", { type: "button", class: "link", click: () => box.remove() }, "Cancel")));
  $(".offer")?.remove();
  $("#plan").prepend(box);
  $("button", box).focus();
}
function receive() {
  if (!location.hash.startsWith("#from=")) return;
  const text = location.hash.slice(6);
  history.replaceState(null, "", location.pathname);
  unpack(text).then((value) => offer(value, "That link"), () => say("That link is damaged or incomplete. Copy it again from the other computer."));
}
receive();
addEventListener("hashchange", receive); // the link may be opened in a tab that is already here

show();
onChange(show);
