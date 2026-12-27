// The rules of self-pacing. Run with: node --test tests/schedule.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { actualPace, buildSession, dayNumber, drawCards, dueCards, forecast, grade, merge, nextTopic, remaining } from "../site/static/schedule.js";

const res = (id, mins, more = {}) => ({ id, mins, kind: "read", core: false, paid: false, ...more });
const topic = (more) => ({ needs: [], core: 60, all: 100, res: [], drill: 20, labs: [], ...more });
const catalog = {
  tracks: [{ id: "x", topics: ["a", "b"] }, { id: "y", topics: ["c"] }],
  topics: {
    a: topic({ res: [res("a1", 10, { core: true }), res("a2", 30, { core: true }), res("a3", 5), res("a4", 5, { kind: "ref" }), res("a5", 9, { paid: true })], labs: [{ id: "lab", mins: 15 }] }),
    b: topic({ needs: ["c"], res: [res("b1", 10, { core: true })] }),
    c: topic({ res: [res("c1", 300, { core: true })] }),
  },
};
const fresh = (more = {}) => ({ topics: {}, cards: {}, labs: {}, quests: {}, log: [], plan: { hours: 5, depth: "core", order: ["x", "y"], off: [] }, ...more });
const total = (steps) => steps.reduce((sum, step) => sum + step.mins, 0);

test("cards come back later each time, and a miss starts again", () => {
  let card;
  const waits = [];
  for (let i = 0; i < 7; i += 1) { card = grade(card, true, 100); waits.push(card[1] - 100); }
  assert.deepEqual(waits, [1, 3, 7, 16, 35, 90, 90]);
  assert.deepEqual(grade(card, false, 100), [0, 101]);
});

test("due cards come oldest first", () => {
  assert.deepEqual(dueCards(fresh({ cards: { late: [2, 5], today: [0, 10], later: [0, 11] } }), 10), ["late", "today"]);
});

test("a quick check asks what is due, then what is new, then the rest", () => {
  const state = fresh({ cards: { known: [3, 40], due: [0, 9], today: [1, 10] } });
  const ids = ["known", "new", "due", "newer", "today", "gone"];
  const drawn = drawCards(ids, state, 5, 10);
  assert.deepEqual(drawn.slice(0, 2).sort(), ["due", "today"]);
  assert.deepEqual(new Set(drawn.slice(2)), new Set(["new", "newer", "gone"]));
  assert.equal(drawCards(ids, state, 99, 10).at(-1), "known");
});

test("the next topic is the first in the plan", () => {
  assert.equal(nextTopic(catalog, fresh()), "a");
  assert.equal(nextTopic(catalog, fresh({ plan: { hours: 5, depth: "core", order: ["y", "x"], off: [] } })), "c");
});
test("a topic waits for what it builds on, even in an area that is switched off", () => {
  const state = fresh({ topics: { a: { s: "done" } }, plan: { hours: 5, depth: "core", order: ["x", "y"], off: ["y"] } });
  assert.equal(nextTopic(catalog, state), "c");
});
test("work in progress comes first, latest first", () => {
  assert.equal(nextTopic(catalog, fresh({ topics: { b: { s: "doing", at: 1 }, c: { s: "doing", at: 2 } } })), "c");
});
test("there is no next topic when all is learned", () => {
  assert.equal(nextTopic(catalog, fresh({ topics: { a: { s: "done" }, b: { s: "done" }, c: { s: "done" } } })), undefined);
});

test("what remains leaves out paid things and things to look up", () => {
  assert.deepEqual(remaining(catalog.topics.a).map((item) => item.id ?? item.kind), ["a1", "a2", "lab", "drill", "a3"]);
});

for (const minutes of [5, 15, 30, 60, 120, 240]) {
  test(`a session of ${minutes} minutes fits`, () => {
    const due = Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`k${i}`, [0, 1]]));
    for (const cards of [{}, due]) {
      const steps = buildSession(catalog, fresh({ cards }), minutes, 10);
      assert.ok(steps.length > 0);
      assert.ok(total(steps) <= minutes, `${total(steps)} minutes planned`);
      assert.ok(steps.every((step) => step.mins > 0));
    }
  });
}
test("a long resource is given the time there is, and its drill waits", () => {
  const steps = buildSession(catalog, fresh({ topics: { c: { s: "doing", at: 1 } } }), 30, 10);
  assert.deepEqual(steps.map(({ kind, mins, part }) => ({ kind, mins, part })), [{ kind: "resource", mins: 28, part: true }, { kind: "note", mins: 2, part: undefined }]);
});
test("an extra never jumps ahead of an essential", () => {
  const steps = buildSession(catalog, fresh({ topics: { a: { s: "doing", at: 1, r: { a1: 1 }, d: 1 } }, labs: { lab: { ok: 1 } } }), 15, 10);
  assert.equal(steps[0].id, "a2");
  assert.equal(steps[0].part, true);
});
test("when only the questions are left, the session says so", () => {
  const state = fresh({ topics: { b: { s: "doing", at: 1, r: { b1: 1 }, d: 1 } } });
  assert.equal(buildSession(catalog, state, 15, 10)[0].kind, "finish");
});

test("the forecast counts from today and only what is left", () => {
  const before = forecast(catalog, fresh(), 100);
  assert.deepEqual(before.map((row) => row.mins), [120, 60]);
  assert.ok(before[0].day > 100 && before[1].day >= before[0].day);
  const after = forecast(catalog, fresh({ topics: { a: { s: "done" }, b: { s: "doing", r: { b1: 1 } } } }), 100);
  assert.deepEqual(after.map((row) => row.mins), [20, 60]);
});

test("real pace needs a week of history", () => {
  assert.equal(actualPace([[99, 60]], 100), null);
  assert.equal(actualPace([[87, 60], [94, 60]], 100), 1);
});

test("days follow the reader's clock", () => {
  const late = new Date(2026, 5, 1, 23, 59);
  const early = new Date(2026, 5, 2, 0, 1);
  assert.equal(dayNumber(early) - dayNumber(late), 1);
});

test("combining two browsers loses nothing", () => {
  const mine = fresh({ topics: { a: { s: "doing", at: 1, r: { a1: 1 }, note: "first" } }, cards: { k: [1, 20] }, log: [[1, 30]] });
  const theirs = fresh({ topics: { a: { s: "done", at: 2, r: { a2: 1 }, note: "second" }, c: { s: "doing", at: 1 } }, cards: { k: [2, 30], n: [0, 5] }, labs: { lab: { ok: 1 } }, quests: { q: { m: { one: 1 } } }, log: [[1, 30], [2, 15]] });
  const both = merge(mine, theirs);
  assert.equal(both.topics.a.s, "done");
  assert.deepEqual(both.topics.a.r, { a1: 1, a2: 1 });
  assert.equal(both.topics.a.note, "second\n\nfirst");
  assert.deepEqual(both.cards, { k: [2, 30], n: [0, 5] });
  assert.ok(both.topics.c && both.labs.lab.ok && both.quests.q.m.one);
  assert.deepEqual(both.log, [[1, 30], [2, 15]]);
});
