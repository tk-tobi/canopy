// The rules of self-pacing. Pure functions: no page, no storage, no clock,
// so tests/schedule.test.mjs can check them with plain Node.

export const GAPS = [1, 3, 7, 16, 35, 90]; // days until a card comes back, by box

/** Days since 1970 in the reader's own time zone, so "tomorrow" means their tomorrow. */
export function dayNumber(date = new Date()) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * 60_000) / 86_400_000);
}

/** The next [box, due day] for a card. A miss goes back to the first box. */
export function grade(card, knew, today) {
  const box = knew ? Math.min((card?.[0] ?? -1) + 1, GAPS.length - 1) : 0;
  return [box, today + GAPS[box]];
}

export function dueCards(state, today) {
  return Object.entries(state.cards)
    .filter(([, [, due]]) => due <= today)
    .sort(([, a], [, b]) => a[1] - b[1] || a[0] - b[0])
    .map(([id]) => id);
}

/** A handful of cards for a quick check: what is due, then what was never asked, then the rest. Shuffled within each. */
export function drawCards(ids, state, count, today, random = Math.random) {
  const group = (id) => (!state.cards[id] ? 1 : state.cards[id][1] <= today ? 0 : 2);
  return ids.map((id) => [group(id), random(), id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, count).map(([, , id]) => id);
}

export const status = (state, id) => state.topics[id]?.s ?? "todo";

/** Topics in the reader's order, leaving out the areas they switched off. */
export function ordered(catalog, plan) {
  const byId = Object.fromEntries(catalog.tracks.map((track) => [track.id, track]));
  return plan.order.filter((id) => byId[id] && !plan.off.includes(id)).flatMap((id) => byId[id].topics);
}

/** The topic to work on: the one touched last, or the first that is ready. */
export function nextTopic(catalog, state) {
  const open = Object.entries(state.topics)
    .filter(([id, topic]) => topic.s === "doing" && catalog.topics[id])
    .sort(([, a], [, b]) => b.at - a.at);
  if (open.length) return open[0][0];
  const first = ordered(catalog, state.plan).find((id) => status(state, id) !== "done");
  return first && ready(catalog, state, first);
}

/** The topic itself, or whatever it builds on that has not been learned yet. */
function ready(catalog, state, id) {
  const missing = catalog.topics[id].needs.find((need) => status(state, need) !== "done");
  return missing ? ready(catalog, state, missing) : id;
}

/** What is left on a topic: learn, practise, then more to read. Leaves out things you only look up. */
export function remaining(topic, saved = {}) {
  const items = topic.res
    .filter((r) => r.kind !== "ref" && r.kind !== "tool" && !r.paid && !saved.r?.[r.id])
    .map((r) => ({ kind: "resource", id: r.id, mins: r.mins, stage: r.core ? "learn" : "more" }));
  const essentials = items.filter((item) => item.stage === "learn");
  const extras = items.filter((item) => item.stage === "more");
  const labs = topic.labs.filter((lab) => !saved.l?.[lab.id]).map((lab) => ({ kind: "lab", id: lab.id, mins: lab.mins, stage: "practise" }));
  const drill = saved.d ? [] : [{ kind: "drill", mins: topic.drill, stage: "practise" }];
  return [...essentials, ...labs, ...drill, ...extras];
}

/** Fill the time available: a little review, then the current topic, then a note. */
export function buildSession(catalog, state, minutes, today) {
  const steps = [];
  let left = minutes;
  const due = dueCards(state, today).slice(0, Math.max(3, Math.floor(minutes / 2)));
  if (due.length) {
    const mins = Math.max(1, Math.ceil(due.length / 2));
    steps.push({ kind: "review", cards: due, mins });
    left -= mins;
  }
  const note = minutes >= 30 ? 2 : 0;
  left -= note;
  const id = nextTopic(catalog, state);
  if (id) {
    const saved = { ...state.topics[id], l: state.labs };
    const items = remaining(catalog.topics[id], saved);
    for (let i = 0; i < items.length && left >= 5; i += 1) {
      // Prefer something that fits whole, but only from the same stage: no practice before the learning.
      const fits = items.findIndex((item, at) => at >= i && item.mins <= left && item.stage === items[i].stage);
      const at = fits === -1 ? i : fits; // nothing fits, so spend what is left on the next in line
      const [item] = items.splice(at, 1);
      items.splice(i, 0, item);
      const part = item.mins > left;
      steps.push({ ...item, topic: id, mins: part ? left : item.mins, part });
      left -= part ? left : item.mins;
    }
    if (!items.length) steps.push({ kind: "finish", topic: id, mins: Math.min(5, Math.max(1, left)) });
    if (note) steps.push({ kind: "note", topic: id, mins: note });
  }
  return steps;
}

/** Minutes left on a topic at the chosen depth. */
export function topicLeft(catalog, state, id) {
  const topic = catalog.topics[id];
  if (status(state, id) === "done") return 0;
  const saved = state.topics[id];
  if (!saved) return state.plan.depth === "all" ? topic.all : topic.core;
  const cap = state.plan.depth === "all" ? Infinity : 120;
  const res = topic.res.filter((r) => (state.plan.depth === "all" || r.core) && !saved.r?.[r.id]);
  const labs = state.plan.depth === "all" ? topic.labs.filter((lab) => !state.labs[lab.id]?.ok) : [];
  return res.reduce((sum, r) => sum + Math.min(r.mins, cap), 0)
    + labs.reduce((sum, lab) => sum + lab.mins, 0) + (saved.d ? 0 : topic.drill);
}

/** When each area would be finished at this pace, counting from today. */
export function forecast(catalog, state, today) {
  let total = 0;
  return state.plan.order.filter((id) => !state.plan.off.includes(id)).map((id) => {
    const topics = catalog.tracks.find((track) => track.id === id)?.topics ?? [];
    const mins = topics.reduce((sum, topic) => sum + topicLeft(catalog, state, topic), 0);
    total += mins;
    return { id, mins, day: today + Math.ceil((total / 60 / state.plan.hours) * 7) };
  });
}

/** Hours a week over the last four weeks, or null before there is a week to measure. */
export function actualPace(log, today) {
  const recent = log.filter(([day]) => day > today - 28 && day <= today);
  if (!recent.length) return null;
  const first = Math.min(...recent.map(([day]) => day));
  if (today - first < 6) return null;
  return recent.reduce((sum, [, mins]) => sum + mins, 0) / 60 / ((today - first + 1) / 7);
}

/** Combine progress from two browsers. For each item, the more recent or further along wins. */
export function merge(mine, theirs) {
  const topics = { ...mine.topics };
  for (const [id, topic] of Object.entries(theirs.topics)) {
    const other = topics[id];
    if (!other) { topics[id] = topic; continue; }
    const [newer, older] = topic.at > other.at ? [topic, other] : [other, topic];
    const note = newer.note && older.note && !newer.note.includes(older.note) ? `${newer.note}\n\n${older.note}` : newer.note || older.note;
    topics[id] = { ...older, ...newer, r: { ...older.r, ...newer.r }, c: { ...older.c, ...newer.c }, d: newer.d || older.d, note };
  }
  const cards = { ...mine.cards };
  for (const [id, card] of Object.entries(theirs.cards)) if (!cards[id] || card[1] > cards[id][1]) cards[id] = card;
  const labs = { ...theirs.labs, ...mine.labs };
  for (const [id, lab] of Object.entries(theirs.labs)) if (lab.ok) labs[id] = { ...labs[id], ok: 1 };
  const quests = { ...mine.quests };
  for (const [id, quest] of Object.entries(theirs.quests)) quests[id] = { ...quest, ...quests[id], m: { ...quest.m, ...quests[id]?.m } };
  const seen = new Set(mine.log.map(String));
  const log = [...mine.log, ...theirs.log.filter((entry) => !seen.has(String(entry)))].sort((a, b) => a[0] - b[0]);
  return { ...mine, topics, cards, labs, quests, log };
}
