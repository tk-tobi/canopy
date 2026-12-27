// A quest page: steps, and a link to the reader's own repository.
import { $, $$, el } from "./app.js";
import { onChange, save, state } from "./store.js";

const id = $("article.quest").dataset.quest;
const change = (run) => save((s) => run((s.quests[id] ??= { m: {} })));
const repo = $("#repo");

function show() {
  const mine = state.quests[id] ?? { m: {} };
  for (const box of $$("[data-step]")) box.checked = Boolean(mine.m[box.dataset.step]);
  const link = /^https?:\/\//.test(mine.repo ?? "") ? el("a", { href: mine.repo, target: "_blank", rel: "noopener" }, "Open it") : "Saved in this browser only.";
  $("#repo-link").replaceChildren(link);
}
for (const box of $$("[data-step]")) {
  box.addEventListener("change", () => change((q) => { if (box.checked) q.m[box.dataset.step] = 1; else delete q.m[box.dataset.step]; }));
}
repo.value = state.quests[id]?.repo ?? "";
repo.addEventListener("change", () => change((q) => { q.repo = repo.value.trim(); }));
show();
onChange(show);
