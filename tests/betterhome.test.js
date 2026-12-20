"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { load, fakeDocument, readSource } = require("./harness");

/* BetterHome's real script with a query typed and an engine picked. */
function searchFor(query, engine = "brave") {
  const document = fakeDocument({ query_string: { value: query } });
  document.querySelector = (sel) => (sel === 'input[name="company"]:checked' ? { value: engine } : null);
  const window = { location: { href: "about:home" } };
  // The script saves the query instead of leaving the page when offline.
  const navigator = { onLine: true };
  const ctx = load("BetterHome/script.js", { globals: { document, window, navigator } });
  ctx.search();
  return window.location.href;
}

test("each engine on the page gets the query in its own URL", () => {
  assert.equal(searchFor("nepal weather"), "https://search.brave.com/search?q=nepal%20weather");
  assert.equal(searchFor("nepal weather", "duckduckgo"), "https://duckduckgo.com/?q=nepal%20weather");
  assert.equal(searchFor("nepal weather", "mojeek"), "https://www.mojeek.com/search?q=nepal%20weather");
});

test("the engines searched are exactly the radio buttons on the page", () => {
  const html = readSource("BetterHome/index.html");
  const values = [...html.matchAll(/name="company" value="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(values, ["brave", "duckduckgo", "mojeek"]);
  for (const v of values) assert.notEqual(searchFor("x", v), "about:home", v);
});

test("characters that mean something in a URL are encoded", () => {
  assert.equal(
    searchFor("a&b=c #d?e/f+g"),
    "https://search.brave.com/search?q=a%26b%3Dc%20%23d%3Fe%2Ff%2Bg",
  );
  assert.equal(searchFor("काठमाडौं"), "https://search.brave.com/search?q=" + encodeURIComponent("काठमाडौं"));
});

test("an empty query goes nowhere", () => {
  assert.equal(searchFor(""), "about:home");
});

test("regression: a query of only spaces goes nowhere either", () => {
  assert.equal(searchFor("   "), "about:home");
});
