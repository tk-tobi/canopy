// A coding lab: run the reader's Python or SQL here in the page, and mark it.
import { $, el, plural } from "./app.js";
import { save, state } from "./store.js";

const DUCKDB = "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.32.0/";
const LIMIT_S = 15;

const task = JSON.parse($("#task").textContent);
const editor = $("#code");
const output = $("#output");
const say = (text) => { $("#status").textContent = text; };
const offline = (what) => new Error(`${what} did not load. Check your connection, then try again.`);
const tooLong = () => new Error(`Stopped after ${LIMIT_S} seconds. Is there a loop that never ends?`);

/* Editing ---------------------------------------------------------------- */

const keep = (change) => save((s) => Object.assign((s.labs[task.id] ??= {}), change));
editor.value = state.labs[task.id]?.code ?? task.starter;
let timer;
editor.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => keep({ code: editor.value }), 400); });
$("#restart").addEventListener("click", () => {
  if (editor.value !== task.starter && !confirm("Replace your code with the starting point?")) return;
  clearTimeout(timer);
  editor.value = task.starter;
  keep({ code: undefined });
  editor.focus();
});
$("#reveal").addEventListener("click", () => {
  $("#answer code").textContent = task.solution;
  $("#answer").hidden = false;
  $("#answer").scrollIntoView({ block: "nearest" });
});

// Tab indents. Press Escape first, and Tab moves on to the next control.
let leaving = false;
editor.addEventListener("blur", () => { leaving = false; });
editor.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { leaving = true; return; }
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) { event.preventDefault(); $("#run").click(); return; }
  const start = editor.value.lastIndexOf("\n", editor.selectionStart - 1) + 1;
  const before = editor.value.slice(start, editor.selectionStart);
  const type = (text) => {
    event.preventDefault();
    editor.setRangeText(text, editor.selectionStart, editor.selectionEnd, "end");
    editor.dispatchEvent(new Event("input"));
  };
  if (event.key === "Tab" && !event.shiftKey && !leaving) type("    ");
  if (event.key === "Enter") type(`\n${before.match(/^\s*/)[0]}${task.kind === "python" && /:\s*$/.test(before) ? "    " : ""}`);
  leaving = false;
});

/* Python ----------------------------------------------------------------- */

let worker;
function runPython(source) {
  if (!worker) say("Loading Python, about 6 MB. This happens once.");
  worker ??= new Worker(new URL("python-worker.js", import.meta.url), { type: "module" });
  return new Promise((resolve, reject) => {
    let limit;
    const stop = (error) => { clearTimeout(limit); worker.terminate(); worker = undefined; reject(error); };
    worker.onerror = () => stop(offline("Python"));
    worker.onmessage = ({ data }) => {
      if (data.state === "running") { say("Running…"); limit = setTimeout(() => stop(tooLong()), LIMIT_S * 1000); }
      else if (data.state === "failed") stop(/import|fetch|load|network/i.test(data.message) ? offline("Python") : new Error(data.message));
      else { clearTimeout(limit); resolve(data.result); }
    };
    worker.postMessage({ source, checks: task.checks, packages: task.packages });
  });
}

function showPython({ error, printed, checks }) {
  const passed = checks.filter((check) => check.ok).length;
  output.replaceChildren(
    error ? el("p", { class: "problem" }, error)
      : el("p", { class: "score" }, passed === checks.length ? "All of it works." : `${passed} of ${checks.length} checks pass`),
    el("ul", { class: "checks" }, ...checks.map((check) => el("li", { class: check.ok ? "ok" : "no" }, el("b", {}, check.name), check.ok ? null : el("p", {}, check.why)))),
    printed ? el("details", { open: true }, el("summary", {}, "What you printed"), el("pre", {}, printed)) : "");
  return !error && passed === checks.length;
}

/* SQL -------------------------------------------------------------------- */

let database;
async function openDatabase() {
  say("Loading DuckDB, about 8 MB. This happens once.");
  const duckdb = await import(`${DUCKDB}+esm`);
  const script = new Blob([`importScripts("${DUCKDB}dist/duckdb-browser-eh.worker.js")`], { type: "text/javascript" });
  const thread = new Worker(URL.createObjectURL(script));
  const engine = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), thread);
  await engine.instantiate(`${DUCKDB}dist/duckdb-eh.wasm`);
  return { connection: await engine.connect(), thread };
}
async function runSql(source) {
  try { database ??= await openDatabase(); } catch { throw offline("DuckDB"); }
  say("Running…");
  const { connection, thread } = database;
  const work = (async () => {
    try {
      // Fresh tables every time, so that a DROP or DELETE cannot spoil the next run.
      await connection.query("DROP SCHEMA IF EXISTS lab CASCADE; CREATE SCHEMA lab; USE lab");
      await connection.query(task.setup);
      await connection.query(`CREATE OR REPLACE TEMP TABLE answer AS ${source.trim().replace(/;\s*$/, "")}`);
      const table = await connection.query("SELECT COLUMNS(*)::VARCHAR FROM answer LIMIT 500");
      return { columns: table.schema.fields.map((field) => field.name), rows: table.toArray().map((row) => [...row].map(([, value]) => value)) };
    } catch (error) {
      return { error: String(error.message) };
    }
  })();
  let limit;
  const late = new Promise((_, reject) => { limit = setTimeout(() => { thread.terminate(); database = undefined; reject(tooLong()); }, LIMIT_S * 1000); });
  try { return await Promise.race([work, late]); } finally { clearTimeout(limit); }
}

/** "40.0", "40" and "40.00" are the same answer. So are true and TRUE. */
const plain = (cell) => (cell == null ? null : /^-?\d+(\.\d+)?$/.test(cell) ? String(Number(cell)) : /^(true|false)$/i.test(cell) ? cell.toLowerCase() : cell);

function showSql({ error, columns, rows }) {
  if (error) { output.replaceChildren(el("p", { class: "problem" }, error)); return false; }
  const want = task.expected;
  const lower = columns.map((name) => name.toLowerCase());
  const missing = want.columns.filter((name) => !lower.includes(name.toLowerCase()));
  if (missing.length) {
    output.replaceChildren(el("p", { class: "problem" }, `Missing ${plural(missing.length, "column")}: ${missing.join(", ")}.`), grid(columns, rows.map((cells) => ({ cells }))));
    return false;
  }
  const places = want.columns.map((name) => lower.indexOf(name.toLowerCase()));
  const key = (cells) => JSON.stringify(cells.map(plain));
  const left = want.rows.map((cells) => ({ cells, key: key(cells) }));
  const mine = rows.map((row) => {
    const cells = places.map((i) => row[i]);
    const at = left.findIndex((item) => item.key === key(cells));
    if (at >= 0) left.splice(at, 1);
    return { cells, mark: at >= 0 ? "ok" : "no" };
  });
  const wrong = mine.filter((row) => row.mark === "no").length;
  const all = !wrong && !left.length;
  output.replaceChildren(
    el("p", { class: "score" }, all ? "Every row matches." : `${mine.length - wrong} of ${plural(want.rows.length, "row")} right`),
    all ? "" : el("p", { class: "soft" }, [wrong ? `${plural(wrong, "row")} should not be there` : "", left.length ? `${plural(left.length, "row")} missing` : ""].filter(Boolean).join(", and "), "."),
    grid(want.columns, [...mine, ...left.map(({ cells }) => ({ cells, mark: "gone" }))]));
  return all;
}
const words = { ok: "Right", no: "Not expected", gone: "Missing" };
function grid(columns, rows) {
  const marked = rows.some((row) => row.mark);
  return el("div", { class: "scroll", tabindex: "0", role: "region", "aria-label": "Your result" }, el("table", {},
    el("thead", {}, el("tr", {}, ...(marked ? [el("th", {}, "")] : []), ...columns.map((name) => el("th", {}, name)))),
    el("tbody", {}, ...rows.map(({ cells, mark }) => el("tr", { class: mark }, ...(mark ? [el("td", { class: "verdict" }, words[mark])] : []),
      ...cells.map((cell) => (cell == null ? el("td", { class: "null" }, "null") : el("td", {}, cell))))))));
}

/* Running ---------------------------------------------------------------- */

const button = $("#run");
button.addEventListener("click", async () => {
  if (button.disabled) return;
  button.disabled = true;
  try {
    const passed = task.kind === "sql" ? showSql(await runSql(editor.value)) : showPython(await runPython(editor.value));
    say("");
    if (passed) keep({ ok: 1, code: editor.value });
  } catch (error) {
    say(error.message);
  }
  button.disabled = false;
});
if (!/Mac|iP(hone|ad)/.test(navigator.platform)) $("kbd", button).textContent = "Ctrl Enter";
