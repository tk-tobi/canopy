// The interactive labs. Each is a few controls, a drawing, and a sentence that says what happened.
import { $, el, plural } from "./app.js";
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

  /* Subnetting practice */
  "subnet-drill"() {
    const dotted = (n) => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join(".");
    const int = (max) => Math.floor(Math.random() * max);
    const KINDS = {
      range: () => {
        const prefix = 9 + int(22); const block = 2 ** (32 - prefix);
        const address = [10, 172, 192][int(3)] * 2 ** 24 + int(2 ** 24);
        const network = Math.floor(address / block) * block; const last = network + block - 1;
        const [what, answer] = [["network address", network], ["broadcast address", last], ["first usable address", network + 1], ["last usable address", last - 1]][int(4)];
        const octet = Math.ceil(prefix / 8); const step = 2 ** (octet * 8 - prefix);
        return { ask: `What is the ${what} of the subnet that holds ${dotted(address)}/${prefix}?`, answer: dotted(answer), hint: "such as 10.0.0.0",
          why: `A /${prefix} moves in steps of ${step} in octet ${octet}. This one runs from ${dotted(network)} to ${dotted(last)}.` };
      },
      mask: () => {
        const prefix = 9 + int(22); const mask = 2 ** 32 - 2 ** (32 - prefix); const wild = int(2);
        return { ask: `Write /${prefix} as a ${wild ? "wildcard" : "subnet"} mask.`, answer: dotted(wild ? 2 ** 32 - 1 - mask : mask), hint: "such as 255.0.0.0",
          why: `The subnet mask is ${dotted(mask)}. Take each number from 255 for the wildcard, ${dotted(2 ** 32 - 1 - mask)}.` };
      },
      size: () => {
        const count = int(2); const prefix = 18 + int(count ? 13 : 12); const room = 2 ** (32 - prefix) - 2;
        if (count) return { ask: `How many usable addresses are in a /${prefix}?`, answer: String(room), hint: "a number", why: `${32 - prefix} bits are left for hosts. 2 to the power of ${32 - prefix} is ${room + 2}, minus the network and the broadcast.` };
        const least = 2 ** (31 - prefix) - 1; const hosts = least + int(room - least + 1);
        return { ask: `What is the longest prefix that still holds ${hosts} hosts?`, answer: `/${prefix}`, hint: "such as /24", why: `A /${prefix} holds ${room}. A /${prefix + 1} holds only ${least - 1}.` };
      },
    };
    const names = Object.keys(KINDS);
    let kind = "mix"; let question; let since; let run = 0; let best = 0; let answered = false;
    const input = el("input", { type: "text", id: "answer", autocomplete: "off", spellcheck: "false", inputmode: "text" });
    const label = el("label", { for: "answer", class: "ask" });
    const go = el("button", { class: "button" }, "Check");
    const words = el("div", { class: "words", role: "status" });
    const panel = el("form", { class: "controls", submit: (event) => event.preventDefault() }, el("fieldset", { class: "choice" }, el("legend", {}, "Practise"),
      ...[["mix", "A mix"], ["range", "Networks and ranges"], ["mask", "Masks and wildcards"], ["size", "Sizes"]].map(([value, text]) =>
        el("label", {}, el("input", { type: "radio", name: "kind", value, checked: value === kind, change: () => { kind = value; next(); } }), el("span", {}, text)))));
    function next() {
      question = KINDS[kind === "mix" ? names[int(names.length)] : kind]();
      answered = false; since = performance.now();
      label.textContent = question.ask; input.value = ""; input.placeholder = question.hint; input.readOnly = false; go.textContent = "Check";
      words.replaceChildren(big(`${run} in a row`), p(best ? `Your best is ${best}. ` : "", "Type the answer and press Enter."));
    }
    function check(event) {
      event.preventDefault();
      if (answered) { next(); input.focus(); return; }
      const given = input.value.replace(/\s|,/g, "");
      if (!given) return;
      const right = given.replace(/^\//, "") === question.answer.replace(/^\//, "");
      const seconds = Math.round((performance.now() - since) / 1000);
      run = right ? run + 1 : 0; best = Math.max(best, run); answered = true;
      input.readOnly = true; go.textContent = "Next";
      if (run === 5) save((s) => { (s.labs[id] ??= {}).ok = 1; });
      words.replaceChildren(big(right ? `Right, in ${plural(seconds, "second")}. ${run} in a row` : `Not quite. It is ${question.answer}`), p(question.why), p(el("small", {}, "Press Enter for the next one.")));
    }
    place.replaceChildren(panel, el("form", { class: "picture ask-form", submit: check }, label, input, go), words);
    next();
  },

  /* Spanning tree */
  "blocked-port"() {
    const SPOTS = { A: [90, 56], B: [390, 56], C: [90, 254], D: [390, 254] };
    const ABOUT = { A: "distribution", B: "distribution", C: "access, oldest", D: "access" };
    const MAC = { C: 1, D: 2, A: 3, B: 4 }; // the oldest switch has the lowest address
    const LINKS = [["A", "B", 2], ["A", "C", 4], ["A", "D", 4], ["B", "C", 4], ["B", "D", 4]];
    stage([
      { name: "root", label: "Who should be the root?", value: "nobody", options: [["nobody", "Leave every priority alone"], ["A", "Give A the lowest priority"], ["B", "Give B the lowest priority"]] },
      { name: "cut", label: "Cut a cable", value: "none", options: [["none", "None"], ["AB", "A to B"], ["AC", "A to C"], ["AD", "A to D"]] },
    ], ({ root, cut }) => {
      const bid = (s) => (s === root ? 0 : 100) + MAC[s];
      const links = LINKS.filter(([a, b]) => a + b !== cut);
      const switches = Object.keys(SPOTS);
      const top = switches.reduce((a, b) => (bid(a) < bid(b) ? a : b));
      const far = { [top]: 0 };
      for (let i = 0; i < 4; i += 1) for (const [a, b, cost] of links) for (const [x, y] of [[a, b], [b, a]]) if (far[x] != null) far[y] = Math.min(far[y] ?? Infinity, far[x] + cost);
      const uplink = {};
      for (const s of switches) if (s !== top) {
        const choices = links.filter((l) => l.includes(s)).map((l) => { const other = l[0] === s ? l[1] : l[0]; return { l, cost: far[other] + l[2], bid: bid(other) }; });
        uplink[s] = choices.sort((a, b) => a.cost - b.cost || a.bid - b.bid)[0].l;
      }
      const open = links.filter((l) => uplink[l[0]] === l || uplink[l[1]] === l);
      const shut = links.filter((l) => !open.includes(l)).map((l) => {
        const [a, b] = l; const loser = far[a] - far[b] || bid(a) - bid(b);
        return { l, at: loser > 0 ? a : b, other: loser > 0 ? b : a };
      });
      const walk = (from, to, seen = [from]) => (from === to ? seen : open.filter((l) => l.includes(from)).map((l) => (l[0] === from ? l[1] : l[0])).filter((s) => !seen.includes(s)).map((s) => walk(s, to, [...seen, s])).find(Boolean));
      const path = walk("A", "B");
      const onPath = ([a, b]) => path.some((s, i) => (s === a && path[i + 1] === b) || (s === b && path[i + 1] === a));
      const text = (x, y, words, cls) => Object.assign(svg("text", { x, y, class: cls }), { textContent: words });
      const image = svg("svg", { viewBox: "0 0 480 300", class: "chart small", role: "img", "aria-label": `${top} is the root. ${shut.map((s) => `The port on ${s.at} towards ${s.other} is blocked.`).join(" ")}` },
        ...LINKS.map((l) => {
          const [[x1, y1], [x2, y2]] = [SPOTS[l[0]], SPOTS[l[1]]];
          const blocked = shut.find((s) => s.l === l);
          const line = svg("line", { x1, y1, x2, y2, class: !links.includes(l) ? "cable gone" : blocked ? "cable shut" : onPath(l) ? "cable busy" : "cable" });
          if (!blocked) return line;
          const [from, to] = [SPOTS[blocked.at], SPOTS[blocked.other]]; const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
          const [x, y] = [0, 1].map((i) => from[i] + ((to[i] - from[i]) * (l[0] + l[1] === "AB" ? 98 : 62)) / length);
          return svg("g", {}, line, svg("path", { class: "cross", d: `M${x - 8} ${y - 8}l16 16m0 -16l-16 16` }));
        }),
        text(240, 42, cut === "AB" ? "cut" : "10 Gb/s", "middle strong"),
        ...switches.map((s) => svg("g", {}, svg("rect", { class: s === top ? "node hot" : "node", x: SPOTS[s][0] - 78, y: SPOTS[s][1] - 34, width: 156, height: 68, rx: 14 }),
          text(SPOTS[s][0], SPOTS[s][1] - 2, `${s}${s === top ? ", root" : ""}`, "middle switch"), text(SPOTS[s][0], SPOTS[s][1] + 20, ABOUT[s], "middle"))));
      return {
        image: [image, key(["k-busy", "Carries traffic from A to B"], ["k-cable", "Forwarding"], ["k-shut", "Blocked at the cross"])],
        text: [big(`${top} is the root, and ${plural(shut.length, "port")} ${shut.length === 1 ? "is" : "are"} blocked`),
          p(path.length > 2 && cut !== "AB" ? `Your fast link between A and B is switched off. Traffic goes ${path.join(" to ")}, over slower links and through an access switch.` : path.length > 2 ? (root === "nobody" ? `That cable was already blocked, so nothing changes. Traffic between A and B still goes ${path.join(" to ")}.` : `With that cable gone, traffic between A and B goes ${path.join(" to ")}. A blocked port opened to make that possible.`) : "Traffic between A and B takes the fast link, as you meant it to."),
          p(root === "nobody" ? "Nobody chose a root, so the lowest MAC address won. That is usually the oldest switch you own." : `${root} wins because priority is compared before the MAC address.`),
          p(el("small", {}, "Costs: 2 for 10 Gb/s and 4 for 1 Gb/s. A tie goes to the neighbour with the lower bridge ID."))],
      };
    });
  },

  /* Wi-Fi channels */
  "channel-plan"() {
    const PLACES = Array.from({ length: 12 }, (_, i) => [(i % 4) * 15 + 7.5 + (Math.floor(i / 4) % 2 ? 3 : -3), Math.floor(i / 4) * 15 + 7.5]);
    const CHOICES = {
      "2-20": [1, ["1", "6", "11"]], "2-40": [2, ["3"]],
      "5-20": [1, ["36", "40", "44", "48", "149", "153", "157", "161", "165"]], "5-40": [2, ["38", "46", "151", "159"]], "5-80": [4, ["42", "155"]],
    };
    const RADAR = { "5-20": ["52", "56", "60", "64", "100", "104", "108", "112", "116", "120", "124", "128", "132", "136", "140", "144"], "5-40": ["54", "62", "102", "110", "118", "126", "134", "142"], "5-80": ["58", "106", "122", "138"] };
    stage([
      { name: "band", label: "Band and channel width", value: "2-20", options: [["2-20", "2.4 GHz, 20 MHz"], ["2-40", "2.4 GHz, 40 MHz"], ["5-20", "5 GHz, 20 MHz"], ["5-40", "5 GHz, 40 MHz"], ["5-80", "5 GHz, 80 MHz"]] },
      { name: "radar", label: "Channels shared with radar", value: "no", options: [["no", "Avoid them"], ["yes", "Use them"]] },
      { name: "reach", label: "How far access points hear each other", min: 10, max: 60, step: 2, value: 34, show: (v) => `${v} m` },
    ], ({ band, radar, reach }) => {
      const [width, plain] = CHOICES[band];
      const channels = radar === "yes" ? [...plain, ...(RADAR[band] ?? [])] : plain;
      const near = PLACES.map(([x, y]) => PLACES.map(([a, b], j) => [Math.hypot(x - a, y - b), j]).filter(([d]) => d > 0 && d <= reach).map(([, j]) => j));
      const chosen = Array(12).fill(null);
      const clashes = (i, c) => near[i].filter((j) => chosen[j] === c).length;
      for (let round = 0; round < 6; round += 1) for (let i = 0; i < 12; i += 1) {
        const used = (c) => chosen.filter((x) => x === c).length;
        chosen[i] = null;
        chosen[i] = channels.reduce((best, c) => (clashes(i, c) < clashes(i, best) || (clashes(i, c) === clashes(i, best) && used(c) < used(best)) ? c : best));
      }
      const shares = PLACES.map((_, i) => 1 / (1 + clashes(i, chosen[i])));
      const speed = Math.round((shares.reduce((a, b) => a + b, 0) / 12) * 100 * width);
      const alone = shares.filter((s) => s === 1).length;
      const X = (x) => 40 + x * 11; const Y = (y) => 30 + y * 8;
      const pairs = PLACES.flatMap((_, i) => near[i].filter((j) => j > i && chosen[j] === chosen[i]).map((j) => [i, j]));
      const image = svg("svg", { viewBox: "0 0 760 420", class: "chart", role: "img", "aria-label": `Twelve access points, ${pairs.length} pairs in each other's way` },
        ...pairs.map(([i, j]) => svg("line", { class: "clash", x1: X(PLACES[i][0]), y1: Y(PLACES[i][1]), x2: X(PLACES[j][0]), y2: Y(PLACES[j][1]) })),
        ...PLACES.map(([x, y], i) => svg("g", { "data-tip": `Channel ${chosen[i]}: gets ${percent(shares[i])} of the time` },
          svg("circle", { class: shares[i] === 1 ? "node" : "node hot", cx: X(x), cy: Y(y), r: 27 }), Object.assign(svg("text", { x: X(x), y: Y(y) + 6, class: "middle switch" }), { textContent: chosen[i] }))));
      return {
        image: [image, key(["k-clash", "Same channel and close enough to hear, so they take turns"])],
        text: [big(`About ${speed} Mb/s for each access point`),
          p(`${channels.length === 1 ? "There is room for only one channel this wide." : `There are ${channels.length} channels that do not overlap.`} ${alone === 12 ? "Every access point has the air to itself." : alone ? `${alone} of 12 have the air to themselves, and the rest wait for each other.` : "Every one of them has to wait for a neighbour."}`),
          p(alone === 12 ? (width === 1 ? "There are channels to spare, so wider ones are worth a try." : "This works while there are enough channels. Let them hear further, and watch it change.") : width > 1 ? "A wider channel is faster only when nobody else is on it. In a busy building, narrow ones often win." : "Turning the power down is a real fix: they hear less of each other, and share less."),
          p(el("small", {}, "Assumes 100 Mb/s of useful speed for each 20 MHz, everyone busy, and US channels. Access points using radar channels must leave when they detect radar."))],
      };
    });
  },

  /* One TCP connection */
  "long-fat-pipe"() {
    const size = (bytes) => (bytes >= 2 ** 20 ? `${bytes / 2 ** 20} MB` : `${bytes / 1024} KB`);
    const rate = (mbps) => (mbps >= 1000 ? `${Number((mbps / 1000).toFixed(1))} Gb/s` : mbps >= 10 ? `${Math.round(mbps)} Mb/s` : `${mbps.toFixed(1)} Mb/s`);
    stage([
      { name: "link", label: "The link", value: "1000", options: [["100", "100 Mb/s"], ["1000", "1 Gb/s"], ["10000", "10 Gb/s"]] },
      { name: "delay", label: "Round trip", min: 1, max: 200, value: 80, show: (v) => `${v} ms` },
      { name: "window", label: "Largest window", min: 16, max: 26, value: 20, show: (v) => size(2 ** v) },
      { name: "loss", label: "Packets lost", value: "0", options: [["0", "None"], ["0.00001", "1 in 100,000"], ["0.001", "1 in 1,000"], ["0.01", "1 in 100"]] },
      { name: "count", label: "Connections at once", min: 1, max: 16, value: 1 },
    ], ({ link, delay, window, loss, count }) => {
      const capacity = Number(link); const lost = Number(loss); const MSS = 1460;
      const limits = (ms) => ({ link: capacity, window: (count * 2 ** window * 8) / (ms / 1000) / 1e6, loss: lost ? (count * MSS * 8 * 1.22) / ((ms / 1000) * Math.sqrt(lost)) / 1e6 : Infinity });
      const speed = (ms) => Math.min(...Object.values(limits(ms)));
      const now = limits(delay); const got = speed(delay);
      const why = got === now.link ? "link" : got === now.window ? "window" : "loss";
      const need = (capacity * 1e6 * delay) / 8000 / count;
      const minutes = (100e9 * 8) / (got * 1e6) / 60;
      const time = minutes < 90 ? plural(Math.max(1, Math.round(minutes)), "minute") : minutes < 2880 ? `${(minutes / 60).toFixed(1)} hours` : `${Math.round(minutes / 1440)} days`;
      const curve = Array.from({ length: 400 }, (_, i) => speed((i / 399) * 200));
      const image = lines([["signal", curve]], { to: 200, low: 0, high: capacity * 1.12, ticks: [[0, "0"], [capacity / 2, rate(capacity / 2)], [capacity, rate(capacity)]], time: (ms) => `${Math.round(ms)} ms`, label: `Speed against round trip time. At ${delay} milliseconds it is ${rate(got)}` });
      image.append(svg("circle", { class: "dot", cx: 74 + (delay / 200) * 674, cy: 232 - (got / (capacity * 1.12)) * 220, r: 7 }));
      const row = (name, value) => [name, value === Infinity ? "no limit" : rate(value)];
      return {
        image: [image, dataTable(["What limits it", "To"], [row("The link", now.link), row("The window", now.window), row("Lost packets", now.loss)])],
        text: [big(`${rate(got)}. ${{ link: "The link is full", window: "The window is the limit", loss: "Lost packets are the limit" }[why]}`),
          p(`Copying 100 GB takes about ${time}. `, { link: "Nothing you change on the servers will help now.", window: `TCP sends ${size(2 ** window)} and then waits ${delay} ms to hear back. To fill this link it would need about ${need < 2 ** 20 ? `${Math.ceil(need / 1024)} KB` : `${Math.ceil(need / 2 ** 20)} MB`}${count > 1 ? " for each connection" : ""}.`, loss: "TCP reads each loss as a full network and slows down. More distance makes the recovery slower too." }[why]),
          p(count > 1 ? "Each connection has a window of its own, which is why copying tools open several." : "Now try more connections, and see which limits move."),
          p(el("small", {}, "The line shows this set-up at every distance. Loss uses the Mathis formula, which describes older TCP. CUBIC and BBR cope better."))],
      };
    });
  },

  /* Queues */
  "voice-and-backups"() {
    const LINK = 10; // Mb/s, so 10 kilobits each millisecond
    stage([
      { name: "queue", label: "On the router", value: "one", options: [["one", "One queue for everything"], ["voice", "Voice always goes first"], ["smart", "A smart queue that keeps itself short"]] },
      { name: "load", label: "The backup sends", min: 0, max: 20, step: 1, value: 12, show: (v) => `${v} Mb/s` },
      { name: "buffer", label: "Room in the queue", min: 20, max: 1000, step: 20, value: 400, show: (v) => `${v} ms of data` },
    ], ({ queue, load, buffer }) => {
      const random = randomFrom(5); const room = buffer * LINK;
      let waiting = 0; let sent = 0; let lost = 0; let voiceLost = 0; let voiceSent = 0; let burst = 1;
      const delays = [];
      for (let ms = 0; ms < 10000; ms += 1) {
        if (ms % 100 === 0) burst = 0.6 + random() * 0.8; // backups arrive in lumps
        const arriving = ms > 2000 && ms < 8000 ? load * burst : 0;
        const limit = queue === "smart" ? Math.min(room, 8 * LINK) : room;
        const taken = Math.min(arriving, limit - waiting + LINK);
        sent += arriving; lost += arriving - taken;
        waiting = Math.max(0, waiting + taken - LINK);
        if (ms % 20 === 0) {
          voiceSent += 1;
          const full = queue === "one" && waiting >= room - 0.5 && random() < Math.max(0, 1 - LINK / Math.max(load * burst, LINK));
          if (full) voiceLost += 1;
          delays.push(queue === "one" ? waiting / LINK + 0.2 : 0.2 + (waiting > 0 ? 1.2 : 0)); // a packet already leaving must finish first
        }
      }
      const worst = Math.max(...delays); const top = Math.max(200, Math.ceil(worst / 200) * 200);
      const dropped = sent ? lost / sent : 0;
      return {
        image: [lines([["signal", delays]], { to: 10, low: 0, high: top, ticks: [[0, "0 ms"], [top / 2, `${top / 2} ms`], [top, `${top} ms`]], marks: [[150, "A call gets awkward, 150 ms"]], time: (s) => `${s.toFixed(1)} s`, label: `How long each voice packet waits, at worst ${Math.round(worst)} milliseconds` })],
        text: [big(worst > 150 ? `The call waits up to ${Math.round(worst)} ms` : `The call waits ${worst < 10 ? `${worst.toFixed(1)} ms` : `${Math.round(worst)} ms`} at most`),
          p(`The backup runs from 2 to 8 seconds. ${queue === "one" ? (load > LINK ? "It sends more than the link can carry, so the queue fills and every voice packet stands behind it." : "It mostly fits, so the queue stays short. Send more than 10 Mb/s and see.") : queue === "voice" ? "Voice skips the queue, so the backup waits instead. It needs a limit in real life, or anything marked as voice could starve the rest." : "It drops a little of the backup early, so TCP slows down before a queue can build."}`),
          p(`${dropped > 0.001 ? `${percent(dropped)} of the backup is dropped and sent again.` : "None of the backup is dropped."} ${voiceLost ? `${percent(voiceLost / voiceSent)} of the voice packets are lost.` : ""} ${queue === "one" && load > LINK ? "Try a smaller queue: less delay, more loss." : ""}`),
          p(el("small", {}, "Simulated. This backup never slows down, which a real one would."))],
      };
    });
  },
};

sims[id]();
