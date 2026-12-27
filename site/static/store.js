// Saved progress: one JSON value in this browser, and nothing anywhere else.
const KEY = "canopy";
const TRACKS = ["foundations", "backend", "llm", "agents", "production", "solutions", "data", "security", "adtech", "languages", "circuits", "power", "converters", "hardware", "firmware", "switching", "routing", "cloudnet", "scale"];
// Areas that were split up later. Saved plans may still use the old name.
const SPLIT = { workshop: ["circuits", "power", "converters", "hardware", "firmware"] };

export const root = document.documentElement.dataset.root;
export const url = (path) => new URL(root + path, document.baseURI).href;

/** Make any saved value safe to use, including one from an older version or another device. */
export function tidy(value) {
  const has = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const v = has(value);
  const plan = has(v.plan);
  const areas = (list) => (Array.isArray(list) ? list : []).flatMap((id) => SPLIT[id] ?? [id]).filter((id) => TRACKS.includes(id));
  return {
    v: 1,
    topics: has(v.topics), cards: has(v.cards), labs: has(v.labs), quests: has(v.quests),
    log: Array.isArray(v.log) ? v.log.filter(Array.isArray) : [],
    plan: {
      hours: Math.min(20, Math.max(1, Number(plan.hours) || 5)),
      depth: plan.depth === "all" ? "all" : "core",
      order: [...new Set([...areas(plan.order), ...TRACKS])],
      off: areas(plan.off),
    },
  };
}

function read() {
  try { return tidy(JSON.parse(localStorage.getItem(KEY))); } catch { return tidy(null); }
}
export let state = read();

const listeners = [];
export const onChange = (run) => { listeners.push(run); };
const announce = () => { for (const run of listeners) run(); };

export function save(change) {
  state = read(); // another tab may have saved since
  change(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage is off: this visit only */ }
  announce();
}
export const replace = (value) => save((s) => { for (const key of Object.keys(s)) delete s[key]; Object.assign(s, tidy(value)); });
addEventListener("storage", (event) => { if (event.key === KEY) { state = read(); announce(); } });

/** Change one topic. Any change to an untouched topic starts it. */
export function saveTopic(id, change) {
  save((s) => {
    const topic = (s.topics[id] ??= { s: "doing" });
    topic.at = Date.now();
    change(topic);
  });
}

const load = (name) => fetch(url(`assets/${name}`)).then((response) => response.json());
let catalogs; let texts;
export const catalog = () => (catalogs ??= load("catalog.json"));
export const cardTexts = () => (texts ??= load("cards.json"));
