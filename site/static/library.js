// Filters for the library. They live in the address, so a filtered view can be bookmarked.
import { $, $$ } from "./app.js";
import { onChange, state } from "./store.js";

const form = $("#filters");
const items = $$("#shelf > li").map((node) => ({ node, text: node.textContent.toLowerCase() }));
const start = new URLSearchParams(location.search);
for (const field of form.elements) {
  if (!field.name || !start.has(field.name)) continue;
  if (field.type === "checkbox") field.checked = true; else field.value = start.get(field.name);
}

function apply() {
  const want = Object.fromEntries([...new FormData(form)].filter(([, value]) => value));
  const words = (want.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const { node, text } of items) {
    const d = node.dataset;
    const finished = Boolean(state.topics[d.of]?.r?.[d.res]);
    const ok = (!want.max || Number(d.mins) <= Number(want.max)) && (!want.kind || d.kind === want.kind) && (!want.track || d.track === want.track)
      && !(want.free && "paid" in d) && !(want.new && finished) && words.every((word) => text.includes(word));
    node.hidden = !ok;
    node.dataset.state = finished ? "done" : "todo";
    shown += ok;
  }
  $("#count").textContent = shown === items.length ? `${shown} resources` : `${shown} of ${items.length}`;
  $("#empty").hidden = shown > 0;
  const query = new URLSearchParams(want).toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}
form.addEventListener("input", apply);
form.addEventListener("submit", (event) => event.preventDefault());
$("#clear").addEventListener("click", () => { for (const field of form.elements) if (field.type === "checkbox") field.checked = false; else if (field.name) field.value = ""; apply(); });
apply();
onChange(apply);
