"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, readSource } = require("./harness");
const { SITE, PAGES } = require("./pages");

/*
 * What search engines and link previews read from each page. The built site
 * is checked by `npm run test:build`.
 */

test("the projects listed here are the folders the home page features", () => {
  const featured = [...readSource("_data/projects.yml").matchAll(/folder: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...featured].sort(), Object.keys(PAGES).sort());
  const thumbs = [...readSource("_data/projects.yml").matchAll(/thumb: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...thumbs].sort(), Object.values(PAGES).sort());
});

/* The <head> of an HTML file. */
const headOf = (html) => html.slice(0, html.indexOf("</head>"));

/* The content of the first <meta> whose `attr` is `name`, or null. */
function meta(head, attr, name) {
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/g)) {
    if (new RegExp(`\\b${attr}="${name}"`).test(tag)) return (tag.match(/\bcontent="([^"]*)"/) || [])[1] ?? null;
  }
  return null;
}

const canonical = (head) => (head.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || null;

for (const [folder, thumb] of Object.entries(PAGES)) {
  test(`${folder}: language, title, description, canonical, Open Graph and Twitter card`, () => {
    const html = readSource(`${folder}/index.html`);
    const head = headOf(html);
    const url = `${SITE}/${folder}/`;
    assert.match(html, /<html lang="en"/);
    assert.match(head, /<title>[^<]+<\/title>/);
    const description = meta(head, "name", "description");
    assert.ok(description && description.length >= 50 && description.length <= 200, `description: ${description}`);
    assert.equal(canonical(head), url);
    assert.equal(meta(head, "property", "og:url"), url);
    assert.equal(meta(head, "property", "og:type"), "website");
    assert.ok(meta(head, "property", "og:title"));
    assert.equal(meta(head, "property", "og:description"), description);
    assert.equal(meta(head, "property", "og:image"), `${SITE}/assets/thumbs/${thumb}`);
    assert.ok(fs.existsSync(path.join(ROOT, "assets/thumbs", thumb)), `${thumb} exists`);
    assert.equal(meta(head, "name", "twitter:card"), "summary_large_image");
    assert.equal(meta(head, "name", "twitter:image"), `${SITE}/assets/thumbs/${thumb}`);
    assert.equal(meta(head, "name", "robots"), null, "public: no robots meta needed, and certainly no noindex");
  });
}

/*
 * The layout writes its own tags. jekyll-seo-tag would title the home page
 * "Manish Majhi | <the whole description>", in the browser tab as well, so it
 * is not used, and not loaded.
 */
test("the layout writes the home page's SEO tags from _config.yml", () => {
  const head = headOf(readSource("_layouts/default.html"));
  const title = "{{ page.title | default: site.title }}";
  const url = "{{ site.url }}{{ page.url }}";
  assert.match(head, /<title>\{\{ page\.title \| default: site\.title \}\}<\/title>/);
  assert.equal(meta(head, "name", "description"), "{{ site.description }}");
  assert.equal(canonical(head), url);
  assert.equal(meta(head, "property", "og:type"), "website");
  assert.equal(meta(head, "property", "og:site_name"), "{{ site.title }}");
  assert.equal(meta(head, "property", "og:locale"), "en_US");
  assert.equal(meta(head, "property", "og:url"), url);
  assert.equal(meta(head, "property", "og:title"), title);
  assert.equal(meta(head, "property", "og:description"), "{{ site.description }}");
  assert.equal(meta(head, "name", "twitter:card"), "summary");
  assert.equal(meta(head, "name", "twitter:title"), title);
  assert.equal(meta(head, "name", "twitter:description"), "{{ site.description }}");
  assert.doesNotMatch(head, /\{%\s*seo/);
});

test("_config.yml does not load jekyll-seo-tag, which nothing uses", () => {
  assert.doesNotMatch(readSource("_config.yml"), /jekyll-seo-tag/);
});
