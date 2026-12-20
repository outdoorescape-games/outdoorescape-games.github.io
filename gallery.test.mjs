// node gallery.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { choose, readState, typesOf, writeState } from "./gallery.js";

const games = [
  { slug: "a", title: "מכתש רמון", lang: "he", stations: 3, created: "2026-01-01", updated: "2026-03-01", kinds: [{ id: "word-search", he: "תפזורת", en: "Word search" }], locks: ["digits"] },
  { slug: "b", title: "Timna", lang: "en", stations: 8, created: "2026-02-01", updated: "2026-02-02", kinds: [{ id: "grille", he: "צופן סורג", en: "Grille cipher" }], locks: [] },
  { slug: "c", title: "Acacia", lang: "en", stations: 5, created: "2026-04-01", updated: "2026-04-01", lead: "A hidden spring" },
  { title: "no slug" },
];
const slugs = (list) => list.map((g) => g.slug).join("");

test("newest update first by default, broken entries dropped", () => assert.equal(slugs(choose(games)), "cab"));
test("sorts", () => {
  assert.equal(slugs(choose(games, { sort: "created" })), "cba");
  assert.equal(slugs(choose(games, { sort: "oldest" })), "abc");
  assert.equal(slugs(choose(games, { sort: "most" })), "bca");
  assert.equal(slugs(choose(games, { sort: "fewest" })), "acb");
  assert.equal(slugs(choose(games, { sort: "title" })).length, 3);
});
test("filters", () => {
  assert.equal(slugs(choose(games, { lang: "en" })), "cb");
  assert.equal(slugs(choose(games, { type: "grille" })), "b");
  assert.equal(slugs(choose(games, { size: "medium" })), "c");
  assert.equal(slugs(choose(games, { size: "large" })), "b");
  assert.equal(slugs(choose(games, { lock: true })), "a");
});
test("search: title, lead and challenge names, any language, without niqqud", () => {
  assert.equal(slugs(choose(games, { q: "רָמוֹן" })), "a");
  assert.equal(slugs(choose(games, { q: "spring" })), "c");
  assert.equal(slugs(choose(games, { q: "סורג" })), "b");
  assert.equal(slugs(choose(games, { q: "timna grille" })), "b");
  assert.equal(slugs(choose(games, { q: "nothing" })), "");
});
test("types for the filter", () => assert.deepEqual(typesOf(games).map((k) => k.id), ["word-search", "grille"]));
test("address round trip", () => {
  const s = { q: "ramon", lang: "he", type: "", size: "small", lock: true, sort: "title" };
  assert.deepEqual(readState(writeState(s)), s);
  assert.equal(writeState(readState("")), "");
  assert.equal(readState("?sort=evil&lang=xx&size=huge").sort, "updated");
});
