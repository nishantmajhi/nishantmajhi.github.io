"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { readSource } = require("./harness");
const { PAGES } = require("./pages");

/* Overscroll off: no rubber-band bounce past the ends of any page. */

/* Every stylesheet a page uses that lives in the repository, as text. */
function stylesOf(folder) {
  const html = readSource(`${folder}/index.html`);
  const inline = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const linked = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((href) => !/^https?:/.test(href))
    .map((href) => readSource(path.posix.join(folder, href.replace(/^\.\//, ""))));
  return inline.concat(linked).join("\n");
}

const noOverscroll = /html,\s*body\s*\{\s*overscroll-behavior:\s*none;\s*\}/;

for (const folder of Object.keys(PAGES)) {
  test(`${folder}: the page does not bounce past its ends`, () => {
    assert.match(stylesOf(folder), noOverscroll);
  });
}

test("the home page does not bounce past its ends", () => {
  assert.match(readSource("assets/css/style.css"), noOverscroll);
});
