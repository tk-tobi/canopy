// The interactive labs. Each is a few controls, a drawing, and a sentence that says what happened.
import { $, el } from "./app.js";
import { save } from "./store.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attributes = {}, ...children) => {
  const node = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
};
const place = $("#sim");
const id = $("article.lab").dataset.lab;
const percent = (x) => `${Math.round(x * 100)}%`;

/** Repeatable random numbers, so that moving one control changes only what it controls. */
function randomFrom(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Build the controls, then call draw(values) now and after every change. */
function stage(controls, draw) {
  const values = {};
  const picture = el("div", { class: "picture" });
  const words = el("div", { class: "words", role: "status" });
  const panel = el("form", { class: "controls", submit: (event) => event.preventDefault() });
  let touched = false;
  const update = () => { const { image, text } = draw(values); picture.replaceChildren(...[image].flat()); words.replaceChildren(...[text].flat()); };
  const change = (name, value) => {
    values[name] = value;
    update();
    if (!touched) { touched = true; save((s) => { (s.labs[id] ??= {}).ok = 1; }); }
  };
  for (const c of controls) {
    values[c.name] = c.value;
    if (c.options) {
      panel.append(el("fieldset", { class: "choice" }, el("legend", {}, c.label), ...c.options.map(([value, label]) =>
        el("label", {}, el("input", { type: "radio", name: c.name, value, checked: value === c.value, change: () => change(c.name, value) }), el("span", {}, label)))));
    } else {
      const show = c.show ?? String;
      const out = el("output", {}, show(c.value));
      panel.append(el("label", { class: "dial" }, el("span", {}, c.label, " ", out),
        el("input", { type: "range", min: c.min, max: c.max, step: c.step ?? 1, value: c.value, input: (event) => { const v = Number(event.target.value); out.textContent = show(v); change(c.name, v); } })));
    }
  }
  place.replaceChildren(panel, picture, words);
  update();
}

const p = (...parts) => el("p", {}, ...parts);
const big = (text) => el("p", { class: "score" }, text);

/** A column chart with one series. Values are read by pointing, or in the table underneath. */
function columns(values, { height = 230, max = Math.max(...values, 1), line, lineLabel, label, unit, axis }) {
  const w = 760;
  const left = 40;
  const step = (w - left) / values.length;
  const y = (v) => height - (v / max) * (height - 16);
  const ticks = [0, max / 2, max].map((v) => svg("g", {}, svg("line", { class: "rule", x1: left, x2: w, y1: y(v), y2: y(v) }), Object.assign(svg("text", { x: left - 8, y: y(v) + 4, class: "end" }), { textContent: Math.round(v) })));
  const bars = values.map((v, i) => {
    const h = height - y(v);
    const width = Math.min(24, step - 2);
    const x = left + i * step + (step - width) / 2;
    const r = Math.min(4, h, width / 2);
    return svg("g", { "data-tip": `${label(i)}: ${v} ${unit}` },
      svg("rect", { class: "hit", x: left + i * step, y: 0, width: step, height }),
      svg("path", { class: "bar", d: h > 0 ? `M${x} ${height}V${height - h + r}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}V${height}Z` : "" }));
  });
  const marks = axis.map(([i, text]) => Object.assign(svg("text", { x: left + i * step, y: height + 20, class: i >= values.length - 1 ? "middle" : "" }), { textContent: text }));
  const limit = line == null ? [] : [svg("line", { class: "limit", x1: left, x2: w, y1: y(line), y2: y(line) }), Object.assign(svg("text", { x: w, y: y(line) - 6, class: "end strong" }), { textContent: lineLabel })];
  return svg("svg", { viewBox: `0 0 ${w + 14} ${height + 28}`, class: "chart", role: "img", "aria-label": `${unit}, highest ${Math.max(...values)}` }, ...ticks, ...bars, ...limit, ...marks);
}
function dataTable(heads, rows) {
  return el("details", { class: "data" }, el("summary", {}, "Show the numbers"), el("div", { class: "scroll", tabindex: "0", role: "region", "aria-label": "Numbers" }, el("table", {},
    el("thead", {}, el("tr", {}, ...heads.map((h) => el("th", {}, h)))), el("tbody", {}, ...rows.map((row) => el("tr", {}, ...row.map((cell) => el("td", {}, String(cell)))))))));
}

/** A line chart over time. Each line is [css class, values], all drawn on the same scale. */
function lines(series, { from = 0, to, low, high, height = 260, ticks, time, marks = [], label }) {
  const w = 760; const left = 74; const bottom = height - 28;
  const x = (i, n) => left + (i / (n - 1)) * (w - left - 12);
  const y = (v) => bottom - ((Math.min(high, Math.max(low, v)) - low) / (high - low)) * (bottom - 12);
  const words = (px, py, text, cls) => Object.assign(svg("text", { x: px, y: py, class: cls }), { textContent: text });
  const across = ticks.flatMap(([v, text]) => [svg("line", { class: "rule", x1: left, x2: w - 12, y1: y(v), y2: y(v) }), words(left - 8, y(v) + 5, text, "end")]);
  const limits = marks.flatMap(([v, text]) => [svg("line", { class: "guide strong-guide", x1: left, x2: w - 12, y1: y(v), y2: y(v) }), words(w - 14, y(v) - 7, text, "end strong")]);
  const along = [0, 0.25, 0.5, 0.75, 1].map((part) => words(left + part * (w - left - 12), height - 6, time(from + part * (to - from)), part === 1 ? "end" : part ? "middle" : ""));
  const drawn = series.map(([cls, values]) => svg("path", { class: cls, d: values.map((v, i) => `${i ? "L" : "M"}${x(i, values.length).toFixed(1)} ${y(v).toFixed(1)}`).join("") }));
  return svg("svg", { viewBox: `0 0 ${w} ${height}`, class: "chart", role: "img", "aria-label": label }, ...across, ...along, ...drawn, ...limits);
}
const key = (...items) => el("p", { class: "key" }, ...items.map(([cls, text]) => el("span", { class: cls }, text)));

const sims = {
  /* Retry storm */
  herd() {
    const CLIENTS = 200;
    const SLOT = 0.5;
    stage([
      { name: "wait", label: "Before trying again, each client waits", value: "none", options: [["none", "1 second"], ["backoff", "1, 2, 4, 8 seconds"], ["jitter", "A random time up to 1, 2, 4, 8 seconds"]] },
      { name: "capacity", label: "The service can answer", min: 10, max: 80, step: 5, value: 25, show: (v) => `${v} calls each half second` },
    ], ({ wait, capacity }) => {
      const random = randomFrom(7);
      let waiting = Array.from({ length: CLIENTS }, () => ({ at: 0, tries: 0 }));
      const load = Array(60).fill(0);
      let finished = null;
      for (let slot = 0; slot < load.length; slot += 1) {
        const now = waiting.filter((c) => c.at === slot);
        load[slot] = now.length;
        const served = new Set(now.length > capacity * 2 ? [] : now.slice(0, capacity)); // badly overloaded, it answers nobody
        waiting = waiting.filter((c) => !served.has(c));
        if (!waiting.length && finished == null) finished = slot;
        for (const c of now) {
          if (served.has(c)) continue;
          const limit = wait === "none" ? 1 : Math.min(8, 2 ** c.tries);
          const delay = wait === "jitter" ? random() * limit : limit;
          c.at = slot + Math.max(1, Math.round(delay / SLOT));
          c.tries += 1;
        }
      }
      const total = load.reduce((a, b) => a + b, 0);
      const time = (slot) => `${slot * SLOT} s`;
      return {
        image: [columns(load, { max: 200, line: capacity, lineLabel: "What it can answer", label: time, unit: "calls", axis: [[0, "0 s"], [20, "10 s"], [40, "20 s"], [59, "30 s"]] }), dataTable(["Time", "Calls"], load.map((v, i) => [time(i), v]).filter(([, v]) => v))],
        text: [big(finished == null ? "Still down after 30 seconds" : `Everyone is served after ${time(finished)}`),
          p(`${total.toLocaleString("en-US")} calls for ${CLIENTS} clients. `, wait === "none" ? "They all come back together, so every retry is another stampede." : wait === "backoff" ? "Waiting longer helps, but they still arrive as one crowd." : "Random waits spread the crowd out. The service recovers because it is never hit all at once."),
          p(el("small", {}, "Simulated. When more than twice its capacity arrives at once, this service answers nobody."))],
      };
    });
  },

  /* Chunking */
  cuts() {
    const text = "Orders are loaded every night at two. The loader reads yesterday's file from the partner bucket and checks its row count. If the count is more than ten percent below the seven-day average, the load stops and the on-call engineer is paged. Refunds arrive in a separate file. They can be up to five days late, so the refund table is rebuilt for the last seven days on every run. Finance closes the month on the third working day. After that date, changes to the previous month need written approval from the controller. Dashboards refresh at six.";
    const answer = "They can be up to five days late, so the refund table is rebuilt for the last seven days on every run.";
    const from = text.indexOf(answer);
    const to = from + answer.length;
    stage([
      { name: "size", label: "Chunk size", min: 60, max: 400, step: 10, value: 120, show: (v) => `${v} characters` },
      { name: "overlap", label: "Overlap", min: 0, max: 80, step: 5, value: 0, show: (v) => `${v}% of the size` },
      { name: "how", label: "Cut", value: "fixed", options: [["fixed", "Anywhere"], ["sentence", "Between sentences"]] },
    ], ({ size, overlap, how }) => {
      const chunks = [];
      if (how === "fixed") {
        const step = Math.max(10, Math.round(size * (1 - overlap / 100)));
        for (let i = 0; i < text.length; i += step) { chunks.push([i, Math.min(text.length, i + size)]); if (i + size >= text.length) break; }
      } else {
        const sentences = [...text.matchAll(/[^.]+\.\s*/g)].map((m) => [m.index, m.index + m[0].length]);
        for (let i = 0; i < sentences.length;) {
          let j = i + 1;
          while (j < sentences.length && sentences[j][1] - sentences[i][0] <= size) j += 1;
          chunks.push([sentences[i][0], sentences[j - 1][1]]);
          if (j === sentences.length) break;
          let back = j;
          while (back - 1 > i && sentences[j - 1][1] - sentences[back - 1][0] <= (size * overlap) / 100) back -= 1;
          i = back;
        }
      }
      const whole = chunks.filter(([a, b]) => a <= from && b >= to);
      const stored = chunks.reduce((sum, [a, b]) => sum + b - a, 0);
      const list = el("ol", { class: "chunks" }, ...chunks.map(([a, b]) => {
        const s = Math.max(a, from);
        const e = Math.min(b, to);
        return el("li", { class: a <= from && b >= to ? "whole" : "" }, ...(s < e ? [text.slice(a, s), el("mark", {}, text.slice(s, e)), text.slice(e, b)] : [text.slice(a, b)]));
      }));
      return {
        image: list,
        text: [big(whole.length ? "The answer is whole in at least one chunk" : "The answer is cut in pieces"),
          p(`“How late can refunds be?” ${chunks.length} chunks, storing ${percent(stored / text.length)} of the original text. `,
            whole.length ? `The best one is ${percent(answer.length / Math.min(...whole.map(([a, b]) => b - a)))} answer, and the rest is surrounding text.` : "No single chunk can answer the question, however good the search is.")],
      };
    });
  },

  /* Watermarks */
  watermark() {
    const random = randomFrom(11);
    const events = Array.from({ length: 34 }, () => { const at = random() * 56 + 1; const slow = random(); return { at, late: slow > 0.8 ? 6 + random() * 16 : random() * 5 }; }).map((e) => ({ ...e, seen: e.at + e.late })).sort((a, b) => a.seen - b.seen);
    const SIZE = 10;
    stage([{ name: "delay", label: "Wait for late events", min: 0, max: 24, value: 4, show: (v) => `${v} s` }], ({ delay }) => {
      let top = -Infinity;
      const closed = {};
      const kept = events.map((e) => {
        const w = Math.floor(e.at / SIZE);
        const ok = closed[w] == null;
        top = Math.max(top, e.at);
        for (let i = 0; i < 6; i += 1) if (closed[i] == null && (i + 1) * SIZE <= top - delay) closed[i] = e.seen;
        return { ...e, ok, w };
      });
      const W = 760; const H = 400; const x = (t) => 46 + (t / 60) * (W - 72); const y = (t) => H - 34 - (t / 82) * (H - 50);
      const lines = [];
      for (let i = 0; i <= 6; i += 1) lines.push(svg("line", { class: "rule", x1: x(i * 10), x2: x(i * 10), y1: 8, y2: H - 34 }), Object.assign(svg("text", { x: x(i * 10), y: H - 14, class: "middle" }), { textContent: `${i * 10} s` }));
      const ends = Object.entries(closed).map(([w, t]) => svg("line", { class: "limit", x1: x(w * 10) + 3, x2: x(w * 10 + 10) - 3, y1: y(t), y2: y(t), "data-tip": `Window ${w * 10} to ${w * 10 + 10} s closed at ${t.toFixed(0)} s` }));
      const dots = kept.map((e) => svg("g", { "data-tip": `Happened at ${e.at.toFixed(0)} s, arrived at ${e.seen.toFixed(0)} s${e.ok ? "" : ", too late"}` },
        svg("circle", { class: "hit", cx: x(e.at), cy: y(e.seen), r: 13 }),
        e.ok ? svg("circle", { class: "dot", cx: x(e.at), cy: y(e.seen), r: 5.5 }) : svg("path", { class: "cross", d: `M${x(e.at) - 5} ${y(e.seen) - 5}l10 10m0 -10l-10 10` })));
      const lost = kept.filter((e) => !e.ok).length;
      const waits = Object.entries(closed).map(([w, t]) => t - (Number(w) + 1) * SIZE);
      const wait = waits.reduce((a, b) => a + b, 0) / waits.length;
      return {
        image: [svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img", "aria-label": `${lost} of ${events.length} events dropped` },
          svg("line", { class: "guide", x1: x(0), y1: y(0), x2: x(60), y2: y(60) }), ...lines, ...ends, ...dots,
          Object.assign(svg("text", { x: x(0) + 6, y: 20 }), { textContent: "↑ When it arrived" }), Object.assign(svg("text", { x: W - 6, y: H - 42, class: "end" }), { textContent: "When it happened →" })),
        el("p", { class: "key" }, el("span", { class: "k-dot" }, "Counted"), el("span", { class: "k-cross" }, "Dropped, too late"), el("span", { class: "k-line" }, "Window closes")),
        dataTable(["Window", "Counted", "Dropped", "Closed at"], Array.from({ length: 6 }, (_, w) => [`${w * 10} to ${w * 10 + 10} s`, kept.filter((e) => e.w === w && e.ok).length, kept.filter((e) => e.w === w && !e.ok).length, closed[w] ? `${closed[w].toFixed(0)} s` : "at the end"]))],
        text: [big(`${lost} of ${events.length} events dropped`), p(`Each answer comes about ${Math.max(0, wait).toFixed(0)} seconds after its window ends. `, lost ? "Wait longer to catch more of them." : "Nothing is lost, but everyone waits for the slowest event."), p(el("small", {}, "Simulated events. Dots on the slanted line arrived the moment they happened."))],
      };
    });
  },

  /* Kafka partitions */
  partitions() {
    const hash = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
    const keys = Array.from({ length: 60 }, (_, i) => `customer-${i}`);
    stage([
      { name: "parts", label: "Partitions", min: 1, max: 12, value: 6 },
      { name: "consumers", label: "Consumers in the group", min: 1, max: 12, value: 3 },
      { name: "hot", label: "Messages from one busy customer", min: 0, max: 80, step: 5, value: 0, show: (v) => `${v}%` },
    ], ({ parts, consumers, hot }) => {
      const load = Array(parts).fill(0);
      for (const key of keys) load[hash(key) % parts] += (100 - hot) / keys.length;
      const busy = hash("customer-7") % parts;
      load[busy] += hot;
      const owner = (i) => (consumers >= parts ? i : Math.floor((i * consumers) / parts));
      const share = Array(consumers).fill(0);
      load.forEach((v, i) => { share[owner(i)] += v; });
      const W = 760; const H = Math.max(parts, consumers) * 34 + 30; const top = (i, n) => 30 + ((i + 0.5) * (H - 30)) / n;
      const links = load.map((v, i) => svg("path", { class: "link", "stroke-width": 1.5 + v / 5, d: `M300 ${top(i, parts)}C400 ${top(i, parts)} 400 ${top(owner(i), consumers)} 500 ${top(owner(i), consumers)}` }));
      const label = (x, y, text, cls = "") => Object.assign(svg("text", { x, y, class: cls }), { textContent: text });
      const left = load.flatMap((v, i) => [svg("rect", { class: `node${hot && i === busy ? " hot" : ""}`, x: 130, y: top(i, parts) - 12, width: 170, height: 24, rx: 12 }), label(144, top(i, parts) + 5, `Partition ${i}`), label(290, top(i, parts) + 5, `${v.toFixed(0)}%`, "end")]);
      const right = share.flatMap((v, i) => [svg("rect", { class: `node${v ? "" : " idle"}`, x: 500, y: top(i, consumers) - 12, width: 200, height: 24, rx: 12 }), label(514, top(i, consumers) + 5, `Consumer ${i + 1}`), label(690, top(i, consumers) + 5, v ? `${v.toFixed(0)}%` : "idle", "end")]);
      const idle = share.filter((v) => !v).length;
      const most = Math.max(...share);
      return {
        image: svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img", "aria-label": `${parts} partitions shared by ${consumers} consumers` }, label(130, 14, "Share of messages"), label(500, 14, "Share of work"), ...links, ...left, ...right),
        text: [big(`The busiest consumer does ${most.toFixed(0)}% of the work`), p(
          idle ? `${idle} ${idle === 1 ? "consumer is" : "consumers are"} idle, because a partition can have only one reader in a group. ` : "",
          hot >= 25 ? "The busy customer's messages all go to one partition, to keep them in order. More consumers cannot help with that. A different key can." : idle ? "To use them, add partitions." : "Add consumers to share the work, up to one for each partition.")],
      };
    });
  },

  /* Tail at scale */
  tail() {
    stage([
      { name: "calls", label: "Services called for one page", min: 1, max: 100, value: 20 },
      { name: "slow", label: "Each one is slow", min: 1, max: 50, value: 10, show: (v) => `${v} times in 1,000` },
      { name: "hedge", label: "After a short wait", value: "no", options: [["no", "Keep waiting"], ["yes", "Ask a second copy too"]] },
    ], ({ calls, slow, hedge }) => {
      const one = hedge === "yes" ? (slow / 1000) ** 2 : slow / 1000;
      const page = 1 - (1 - one) ** calls;
      const cells = Array.from({ length: 200 }, (_, i) => i < Math.round(page * 200));
      const spots = randomFrom(3);
      const order = cells.map((_, i) => [spots(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
      const slowAt = new Set(order.slice(0, Math.round(page * 200)));
      const shown = page < 0.01 ? `${(page * 100).toFixed(2)}%` : percent(page);
      return {
        image: [svg("svg", { viewBox: "0 0 760 236", class: "chart", role: "img", "aria-label": `${shown} of pages are slow` },
          ...cells.map((_, i) => svg("rect", { class: slowAt.has(i) ? "page slow" : "page", x: (i % 25) * 30 + 5, y: Math.floor(i / 25) * 29 + 4, width: 24, height: 22, rx: 5 }))),
        el("p", { class: "key" }, el("span", { class: "k-page" }, "A page"), el("span", { class: "k-slow" }, "A page that had to wait"))],
        text: [big(`${shown} of pages are slow`), p(`One service is slow ${slow / 10}% of the time. A page that waits for all ${calls} is slow far more often. `,
          hedge === "yes" ? "Asking twice works because both copies are rarely slow together. It costs a few extra calls." : "Making each service slightly faster on average would not change this."),
        p(el("small", {}, "Calculated as 1 − (1 − p) to the power of the number of calls. 200 pages drawn."))],
      };
    });
  },

  /* First and second price */
  auction() {
    const money = (cents) => `$${(cents / 100).toFixed(2)}`;
    const worth = { Ada: 500, Bo: 400, Cy: 300 };
    const dial = (name, value) => ({ name, label: `${name} is worth up to ${money(worth[name])}, and bids`, min: 0, max: 600, step: 10, value, show: money });
    stage([
      { name: "rule", label: "The winner pays", value: "second", options: [["second", "The next bid, plus a cent"], ["first", "Their own bid"]] },
      dial("Ada", 500), dial("Bo", 400), dial("Cy", 300),
      { name: "floor", label: "Floor price", min: 0, max: 600, step: 10, value: 100, show: money },
    ], ({ rule, floor, ...bids }) => {
      const valid = Object.keys(worth).filter((n) => bids[n] >= floor && bids[n] > 0).sort((a, b) => bids[b] - bids[a] || a.localeCompare(b));
      const winner = valid[0];
      const price = !winner ? 0 : rule === "first" ? bids[winner] : valid[1] ? Math.min(bids[winner], bids[valid[1]] + 1) : floor;
      const x = (v) => 60 + (v / 600) * 600;
      const label = (px, py, text, cls = "") => Object.assign(svg("text", { x: px, y: py, class: cls }), { textContent: text });
      const rows = Object.keys(worth).flatMap((n, i) => {
        const y = 40 + i * 54;
        return [label(0, y + 5, n, "strong"), svg("rect", { class: `lane${n === winner ? " win" : ""}`, x: 60, y: y - 10, width: Math.max(2, x(bids[n]) - 60), height: 20, rx: 4 }),
          svg("line", { class: "worth", x1: x(worth[n]), x2: x(worth[n]), y1: y - 16, y2: y + 16, "data-tip": `What it is worth to ${n}: ${money(worth[n])}` }), label(Math.min(690, Math.max(x(bids[n]), bids[n] < worth[n] ? 0 : x(worth[n])) + 8), y + 5, money(bids[n]))];
      });
      const kept = winner ? worth[winner] - price : 0;
      return {
        image: [svg("svg", { viewBox: "0 0 760 200", class: "chart", role: "img", "aria-label": winner ? `${winner} wins and pays ${money(price)}` : "Nobody wins" },
          svg("line", { class: "limit", x1: x(floor), x2: x(floor), y1: 14, y2: 176 }), label(x(floor), 192, "Floor", "middle"), ...rows),
        el("p", { class: "key" }, el("span", { class: "k-win" }, "Winning bid"), el("span", { class: "k-lane" }, "Other bids"), el("span", { class: "k-worth" }, "What it is worth to them"))],
        text: [big(winner ? `${winner} wins and pays ${money(price)}` : "No sale. Every bid is under the floor"), winner ? p(
          kept < 0 ? `That is ${money(-kept)} more than it is worth to ${winner}. Winning was a mistake.` : `${winner} is better off by ${money(kept)}. `,
          rule === "second" ? "Try lowering the winning bid: the price does not move, until suddenly you lose. So bid what it is worth." : "Try lowering the winning bid to just above the next one. That is bid shading, and it is why first-price auctions need guesswork.") : p("A higher floor earns more on each sale, and sells less often.")],
      };
    });
  },

  /* Savings */
  savings() {
    const money = (v) => `${v < 0 ? "−" : ""}$${Math.abs(Math.round(v)).toLocaleString("en-US")}`;
    stage([
      { name: "volume", label: "Times a month", min: 10, max: 5000, step: 10, value: 400, show: (v) => v.toLocaleString("en-US") },
      { name: "before", label: "Minutes each, today", min: 1, max: 120, value: 18 },
      { name: "after", label: "Minutes each, afterwards", min: 0, max: 120, value: 6 },
      { name: "rate", label: "Cost of an hour of someone's time", min: 15, max: 200, step: 5, value: 45, show: money },
      { name: "build", label: "Cost to build", min: 0, max: 100000, step: 1000, value: 15000, show: money },
      { name: "run", label: "Cost to run, each month", min: 0, max: 5000, step: 50, value: 300, show: money },
      { name: "adoption", label: "Share of cases it will really handle", min: 10, max: 100, step: 5, value: 70, show: (v) => `${v}%` },
    ], ({ volume, before, after, rate, build, run, adoption }) => {
      const monthly = (share) => volume * share * ((before - after) / 60) * rate - run;
      const cases = [["Low", adoption * 0.6], ["Likely", adoption], ["High", Math.min(100, adoption * 1.25)]].map(([name, share]) => {
        const m = monthly(share / 100);
        return { name, share, year: m * 12 - build, months: m > 0 ? Math.ceil(build / m) : null };
      });
      const back = (c) => (c.months == null ? "Never" : c.months === 0 ? "At once" : `${c.months} ${c.months === 1 ? "month" : "months"}`);
      return {
        image: el("table", { class: "cases" }, el("thead", {}, el("tr", {}, ...["", "Share handled", "First year, after all costs", "Paid back in"].map((h) => el("th", {}, h)))),
          el("tbody", {}, ...cases.map((c) => el("tr", { class: c.name === "Likely" ? "main" : "" }, el("th", {}, c.name), el("td", {}, `${Math.round(c.share)}%`), el("td", {}, money(c.year)), el("td", {}, back(c)))))),
        text: [big(cases[1].year > 0 ? `Likely worth ${money(cases[1].year)} in the first year` : "It does not pay for itself in the first year"),
          p(cases[0].year > 0 ? "Even the low case pays. " : cases[1].year > 0 ? "The low case loses money, so find out how many cases it can really handle before you build. " : "Look for a bigger process, a cheaper build, or a reason other than time saved. ",
          "The time saved is only money if people do something else with it."),
          p(el("small", {}, "Low is 60% of the share you set, and high is 125%. Measure the minutes yourself before you quote any of this."))],
      };
    });
  },

  /* Power factor */
  "phase-angle"() {
    const VOLTS = 240; const KW = 5;
    stage([
      { name: "angle", label: "The motor's current lags by", min: 0, max: 75, value: 50, show: (v) => `${v}°` },
      { name: "cap", label: "Capacitor supplies", min: 0, max: 14, step: 0.25, value: 0, show: (v) => `${v.toFixed(2)} kvar` },
    ], ({ angle, cap }) => {
      const q = KW * Math.tan((angle * Math.PI) / 180) - cap;
      const phi = Math.atan2(q, KW);
      const amps = (Math.hypot(KW, q) * 1000) / VOLTS;
      const before = (KW * 1000) / VOLTS / Math.cos((angle * Math.PI) / 180);
      const peak = Math.SQRT2 * (KW * 1000) / VOLTS / Math.cos((75 * Math.PI) / 180);
      const n = 241;
      const wave = (size, shift) => Array.from({ length: n }, (_, i) => size * Math.sin((i / (n - 1)) * 4 * Math.PI - shift));
      const pf = Math.cos(phi);
      return {
        image: [lines([["wave strong-wave", wave(peak * 0.9, 0)], ["signal", wave(amps * Math.SQRT2, phi)]], { to: 33.3, low: -peak, high: peak, ticks: [[0, "0"]], time: (t) => `${t.toFixed(0)} ms`, label: `Voltage and current, ${Math.abs((phi * 180) / Math.PI).toFixed(0)} degrees apart` }),
          key(["k-voltage", "Voltage"], ["k-signal", "Current from the grid"])],
        text: [big(`Power factor ${pf.toFixed(2)}, drawing ${amps.toFixed(1)} A`),
          p(`The motor does ${KW} kW of work either way. `, q > 0.1 ? `Another ${q.toFixed(1)} kvar moves back and forth, and the wires must carry it.` : q < -0.1 ? "Now the capacitor is too big: the current leads, and rises again. More is not always better." : "The current is as small as it can be."),
          p(cap ? `Without the capacitor it would be ${before.toFixed(1)} A. Losses in the wires go with the square of that, so they are now ${percent((amps / before) ** 2)} of what they were.` : "Turn up the capacitor and watch the current shrink.")],
      };
    });
  },

  /* Low-pass filter */
  "filter-noise"() {
    const n = 1200;
    const random = randomFrom(5);
    const clean = Array.from({ length: n }, (_, i) => Math.sin((2 * Math.PI * 3 * i) / n) * 0.7);
    const noisy = clean.map((v, i) => v + 0.28 * Math.sin((2 * Math.PI * 60 * i) / n) + (random() - 0.5) * 0.3);
    stage([{ name: "cut", label: "Cut-off frequency", min: 0, max: 100, value: 85, show: (v) => `${(10 ** (v / 40 - 0.3)).toFixed(1)} Hz` }], ({ cut }) => {
      const f = 10 ** (cut / 40 - 0.3);
      const a = 1 - Math.exp((-2 * Math.PI * f) / n);
      let y = 0;
      const out = noisy.map((v) => { y += a * (v - y); return y; });
      const gain = (hz) => 1 / Math.hypot(1, hz / f);
      return {
        image: [lines([["wave", noisy], ["signal", out]], { to: 1, low: -1.2, high: 1.2, ticks: [[-1, "−1 V"], [0, "0"], [1, "1 V"]], time: (t) => `${t.toFixed(2)} s`, label: "A noisy signal before and after the filter" }),
          key(["k-wave", "Before"], ["k-signal", "After"])],
        text: [big(`Keeps ${percent(gain(3))} of the signal, and ${percent(gain(60))} of the hum`),
          p(gain(3) < 0.75 ? "The noise has gone, and so has much of the signal. It also arrives late: a filter always delays what it passes." : gain(60) > 0.4 ? "Most of the hum still gets through." : "A fair compromise. To do better, use a steeper filter, not a lower cut-off."),
          p(el("small", {}, "A 3 Hz signal with 60 Hz hum and random noise, through one resistor and one capacitor."))],
      };
    });
  },

  /* PID */
  "tune-pid"() {
    stage([
      { name: "kp", label: "P, react to the error", min: 0, max: 12, step: 0.1, value: 2, show: (v) => v.toFixed(1) },
      { name: "ki", label: "I, remember the error", min: 0, max: 12, step: 0.1, value: 0, show: (v) => v.toFixed(1) },
      { name: "kd", label: "D, watch how fast it moves", min: 0, max: 2, step: 0.05, value: 0, show: (v) => v.toFixed(2) },
      { name: "lag", label: "Delay in the sensor", min: 0, max: 200, step: 10, value: 50, show: (v) => `${v} ms` },
    ], ({ kp, ki, kd, lag }) => {
      const dt = 0.002; const steps = 3000; const late = Math.round(lag / 1000 / dt);
      let speed = 0; let force = 0; let sum = 0; let last = 0; let slope = 0;
      const all = [];
      for (let i = 0; i < steps; i += 1) {
        all.push(speed);
        const seen = i >= late ? all[i - late] : 0;
        const error = 1 - seen;
        slope += (dt / (0.02 + dt)) * ((seen - last) / dt - slope);
        last = seen;
        const wanted = kp * error + ki * sum - kd * slope;
        const drive = Math.max(-4, Math.min(4, wanted));
        if (wanted === drive || error * wanted < 0) sum += error * dt; // no winding up at the limit
        force += (dt / 0.08) * (drive - force);
        speed += (dt / 0.6) * (force - speed);
      }
      const values = all.filter((_, i) => i % 6 === 0);
      const top = Math.max(...all);
      const tail = all.slice(-700);
      const wobble = Math.max(...tail) - Math.min(...tail);
      const end = tail.reduce((s, v) => s + v, 0) / tail.length;
      let settled = all.findLastIndex((v) => Math.abs(v - 1) > 0.05) + 1;
      if (settled >= steps) settled = null;
      const over = Math.max(0, top - 1);
      return {
        image: lines([["signal", values]], { to: 6, low: 0, high: 2, ticks: [[0, "0"], [1, "1"], [2, "2"]], marks: [[1, "Target"]], time: (t) => `${t.toFixed(1)} s`, label: "Speed after a step in the target" }),
        text: [big(wobble > 0.15 ? "It never settles" : settled == null ? `It stops ${percent(Math.abs(1 - end))} ${end < 1 ? "short of" : "above"} the target` : `Settled in ${(settled * dt).toFixed(1)} s, overshooting by ${percent(over)}`),
          p(wobble > 0.15 ? "By the time it reacts, its information is out of date, so it pushes the wrong way. Turn P or I down, or cut the delay." : settled == null ? "P alone always leaves an error, because with no error there would be no push. Add some I." : over > 0.2 ? "Quick, but it swings past. A little D, or less I, would calm it." : "A good result. Now add delay and see how little it takes to spoil it."),
          p(el("small", {}, "Simulated motor with a 0.6 s response and a limit on how hard it can be driven."))],
      };
    });
  },

  /* Grid frequency */
  "losing-a-plant"() {
    stage([
      { name: "lost", label: "Generation lost", min: 1, max: 12, step: 0.5, value: 5, show: (v) => `${v}% of the total` },
      { name: "inertia", label: "Inertia of what is left", min: 1, max: 8, step: 0.5, value: 4, show: (v) => `${v} s` },
      { name: "battery", label: "Batteries that answer in 0.2 s", min: 0, max: 8, step: 0.5, value: 0, show: (v) => `${v}% of the total` },
    ], ({ lost, inertia, battery }) => {
      const dt = 0.02; let f = 60; let governor = 0; let cells = 0; let shed = 0; const all = [];
      let steepest = 0;
      for (let i = 0; i < 1500; i += 1) {
        const drop = 60 - f;
        governor += (dt / 3) * (Math.min(9, Math.max(0, (drop / 60 / 0.05) * 100)) - governor);
        cells += (dt / 0.2) * (Math.min(battery, Math.max(0, (drop - 0.03) * battery * 8)) - cells);
        if (f < 59.5 && shed < 1) shed = 1;
        if (f < 59.2 && shed < 2) shed = 2;
        if (f < 58.9 && shed < 3) shed = 3;
        const gap = -lost + governor + cells + shed * 4 + (drop / 60) * 100;
        const rate = ((gap / 100) * 60) / (2 * inertia);
        steepest = Math.min(steepest, rate);
        f = Math.max(57.6, f + rate * dt);
        all.push(f);
      }
      const nadir = Math.min(...all);
      return {
        image: lines([["signal", all.filter((_, i) => i % 5 === 0)]], { to: 30, low: 58, high: 60.4, ticks: [[58, "58 Hz"], [59, "59 Hz"], [60, "60 Hz"]], marks: [[59.5, "Customers start to be cut off"]], time: (t) => `${t.toFixed(0)} s`, label: `Frequency falling to ${nadir.toFixed(2)} hertz` }),
        text: [big(`Lowest point ${nadir.toFixed(2)} Hz${shed ? `, and ${shed * 4}% of customers cut off` : ""}`),
          p(`It first falls at ${Math.abs(steepest).toFixed(2)} Hz a second. `, shed ? "The fall outran the power stations' response, so relays dropped customers to save the rest. More inertia buys time. Batteries use that time better." : battery ? "The batteries caught it before the turbines had even begun to open their valves." : "The turbines answered in time. Now halve the inertia."),
          p(el("small", {}, "A simplified model: one frequency everywhere, governors that take about 3 seconds, and three steps of load shedding."))],
      };
    });
  },

  /* Buck converter */
  "inductor-current"() {
    const VIN = 12;
    stage([
      { name: "duty", label: "Switch is on for", min: 10, max: 90, value: 42, show: (v) => `${v}% of each cycle` },
      { name: "load", label: "Load current", min: 0.05, max: 3, step: 0.05, value: 1.5, show: (v) => `${v.toFixed(2)} A` },
      { name: "henries", label: "Inductor", min: 1, max: 30, step: 0.5, value: 6, show: (v) => `${v} µH` },
      { name: "khz", label: "Switching frequency", min: 100, max: 1000, step: 20, value: 400, show: (v) => `${v} kHz` },
    ], ({ duty, load, henries, khz }) => {
      const D = duty / 100; const T = 1 / (khz * 1e3); const L = henries * 1e-6;
      const swing = ((1 - D) * VIN * D * T) / L;
      const empty = load < swing / 2;
      // With gaps, the output rises above D × Vin until the charge in each triangle matches the load.
      const k = (2 * L * load) / (T * VIN * D * D);
      const vout = empty ? VIN / (1 + k) : D * VIN;
      const top = empty ? ((VIN - vout) * D * T) / L : load + swing / 2;
      const base = empty ? 0 : load - swing / 2;
      const fall = empty ? (top * L) / vout / T : 1 - D;
      const values = Array.from({ length: 601 }, (_, i) => { const t = ((i / 600) * 3) % 1; return t < D ? base + ((top - base) * t) / D : t < D + fall ? top - ((top - base) * (t - D)) / fall : 0; });
      const high = Math.max(4, Math.ceil(top));
      return {
        image: [lines([["signal", values]], { to: 3e6 * T, low: 0, high, ticks: [[0, "0 A"], [high / 2, `${high / 2} A`], [high, `${high} A`]], marks: [[load, "Load"]], time: (t) => `${t.toFixed(1)} µs`, label: `Inductor current between ${base.toFixed(2)} and ${top.toFixed(2)} amps` })],
        text: [big(`${vout.toFixed(2)} V out, with ${(top - base).toFixed(2)} A of ripple`),
          p(empty ? `The current reaches zero and waits for the next cycle. In this state the output depends on the load: a simple duty of ${duty}% no longer means ${(D * VIN).toFixed(1)} V.` : `The current never stops, so the output is just ${duty}% of ${VIN} V. The inductor has to survive a peak of ${top.toFixed(2)} A.`),
          p(empty ? "A bigger inductor, a higher frequency or more load would keep it flowing." : "Double the frequency and see what it does to the ripple. That is why modern converters are small."),
          p(el("small", {}, "An ideal converter with a diode: no losses, and a perfectly smooth output."))],
      };
    });
  },

  /* Reflections */
  "ringing-line"() {
    const Z = 50;
    stage([
      { name: "driver", label: "The driver's own resistance", min: 5, max: 60, value: 15, show: (v) => `${v} Ω` },
      { name: "series", label: "Resistor added at the driver", min: 0, max: 80, value: 0, show: (v) => `${v} Ω` },
      { name: "length", label: "Length of the trace", min: 1, max: 40, value: 15, show: (v) => `${v} cm` },
      { name: "edge", label: "Time the edge takes", min: 0.2, max: 6, step: 0.1, value: 0.6, show: (v) => `${v.toFixed(1)} ns` },
    ], ({ driver, series, length, edge }) => {
      const source = driver + series; const delay = length / 15; const span = 20; const n = 801;
      const bounce = (source - Z) / (source + Z);
      const step = (t) => Math.min(1, Math.max(0, t / edge));
      const values = Array.from({ length: n }, (_, i) => {
        const t = (i / (n - 1)) * span; let v = 0;
        for (let k = 0; (2 * k + 1) * delay < t && k < 200; k += 1) v += 2 * (Z / (source + Z)) * bounce ** k * step(t - (2 * k + 1) * delay);
        return v * 3.3;
      });
      const top = Math.max(...values);
      const over = top / 3.3 - 1;
      const slow = values.findIndex((v) => v > 2.97);
      const short = edge > 6 * delay;
      return {
        image: lines([["signal", values]], { to: span, low: 0, high: 6.6, ticks: [[0, "0 V"], [3.3, "3.3 V"], [6.6, "6.6 V"]], marks: [[3.6, "Safe limit, 3.6 V"]], time: (t) => `${t.toFixed(0)} ns`, label: `Voltage at the receiver, peaking at ${top.toFixed(1)} volts` }),
        text: [big(over > 0.02 ? `Overshoots by ${percent(over)}, to ${top.toFixed(1)} V` : slow * (span / (n - 1)) > 3 * delay + edge ? "No overshoot, but it climbs in steps" : "A clean edge"),
          p(over > 0.09 ? `The line is ${Z} Ω and the driver looks like ${source} Ω, so each wave bounces between the ends. Past 3.6 V it can damage the input.` : source > Z + 15 ? "Too much resistance: the line fills up slowly, one bounce at a time." : `Together the driver and resistor make ${source} Ω, close to the line's ${Z} Ω, so the returning wave is absorbed.`),
          p(short ? "The edge is so slow for this length that the trace hardly behaves as a line at all." : "Now slow the edge down instead. It is the edge that matters, not the clock."),
          p(el("small", {}, "Ideal 50 Ω line with an open end, and a signal that travels 15 cm in a nanosecond."))],
      };
    });
  },

  /* Aliasing */
  aliasing() {
    stage([
      { name: "signal", label: "The signal", min: 1, max: 20, value: 9, show: (v) => `${v} Hz` },
      { name: "rate", label: "Sample rate", min: 2, max: 60, value: 10, show: (v) => `${v} samples a second` },
    ], ({ signal, rate }) => {
      const W = 760; const H = 220; const x = (t) => t * W; const y = (v) => H / 2 - v * 84;
      const wave = (f, n) => Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"}${x(i / n).toFixed(1)} ${y(Math.sin(2 * Math.PI * f * (i / n))).toFixed(1)}`).join("");
      const folded = signal - rate * Math.round(signal / rate);
      const enough = rate > 2 * signal;
      const samples = Array.from({ length: rate + 1 }, (_, i) => i / rate);
      const seen = Math.abs(folded);
      return {
        image: [svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "chart", role: "img", "aria-label": `A ${signal} hertz wave sampled ${rate} times a second` },
          svg("line", { class: "rule", x1: 0, x2: W, y1: H / 2, y2: H / 2 }), svg("path", { class: "wave", d: wave(signal, 900) }), enough ? "" : svg("path", { class: "ghost", d: wave(folded, 400) }),
          ...samples.map((t) => svg("circle", { class: "dot", cx: x(t), cy: y(Math.sin(2 * Math.PI * signal * t)), r: 5 }))),
        el("p", { class: "key" }, el("span", { class: "k-wave" }, "The real signal"), el("span", { class: "k-dot" }, "Samples"), ...(enough ? [] : [el("span", { class: "k-ghost" }, "What the samples seem to show")]))],
        text: [big(enough ? "The samples describe the real signal" : rate === 2 * signal || seen === 0 ? "The samples show almost nothing" : `The samples look like a ${seen} Hz wave`),
          p(enough ? `${rate} is more than twice ${signal}, so only one wave fits these points.` : `To capture ${signal} Hz you need more than ${2 * signal} samples a second. Once recorded, the false wave cannot be told apart from a real one, so filter before you sample.`)],
      };
    });
  },
};

sims[id]();
