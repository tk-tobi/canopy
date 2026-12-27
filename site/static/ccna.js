// Ten questions from every topic that covers the CCNA, learned or not.
import { $, el } from "./app.js";
import { cardTexts, catalog, state, url } from "./store.js";
import { dayNumber, drawCards, status } from "./schedule.js";
import { runCards } from "./review.js";

const place = $("#ccna");

async function ask() {
  const [all, texts] = await Promise.all([catalog(), cardTexts()]);
  const ids = Object.keys(texts).filter((id) => all.topics[texts[id].topic].ccna);
  runCards(place, drawCards(ids, state, 10, dayNumber()), ({ asked, knew, missed }) => {
    const again = el("button", { type: "button", class: "button", click: ask }, "Ask me ten more");
    place.replaceChildren(el("div", { class: "card" },
      el("p", { class: "front" }, `You knew ${knew} of ${asked}.`),
      missed.length ? el("p", {}, "Worth another look:") : el("p", { class: "soft" }, "Nothing missed. These come back in your reviews from tomorrow."),
      missed.length ? el("ul", { class: "links" }, ...missed.map((id) => el("li", { "data-topic": id, "data-state": status(state, id), class: `t-${all.topics[id].track}` }, el("a", { href: url(`topic/${id}.html`) }, all.topics[id].title)))) : null,
      again));
    again.focus({ preventScroll: true });
  });
}
$("#ask").addEventListener("click", ask);
$("#ask").disabled = false; // until now a click would have been lost
