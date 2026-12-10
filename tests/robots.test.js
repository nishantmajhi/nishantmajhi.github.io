"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, readSource } = require("./harness");
const { SITE } = require("./pages");

/*
 * This repository is the user site, so its robots.txt is the one crawlers
 * read for the whole of nishantmajhi.github.io, project sites included.
 */
function robots() {
  const groups = [];
  const sitemaps = [];
  for (const raw of readSource("robots.txt").split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) continue;
    const [, field, value] = line.match(/^([\w-]+):\s*(.*)$/) || [];
    assert.ok(field, `robots.txt line: ${raw}`);
    const key = field.toLowerCase();
    if (key === "sitemap") sitemaps.push(value);
    else if (key === "user-agent") {
      if (!groups.length || groups.at(-1).rules.length) groups.push({ agents: [], rules: [] });
      groups.at(-1).agents.push(value);
    } else groups.at(-1).rules.push([key, value]);
  }
  return { groups, sitemaps };
}

test("robots.txt keeps crawlers out of secret-prompts, and only that", () => {
  const { groups } = robots();
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].agents, ["*"]);
  assert.deepEqual(groups[0].rules, [["disallow", "/secret-prompts/"]]);
});

/*
 * The project sites other repositories publish under this domain, each with
 * its own sitemap.xml. Crawlers never read a project site's own robots.txt,
 * so this file is the only place their sitemaps can be announced. Each maps
 * to where the project is kept in the archive this repository sits in.
 */
const PROJECT_SITEMAPS = {
  DSA: "Web/Frontend/Vanilla/DSA",
  ReFlow: "Web/Frontend/Vanilla/ReFlow",
  "Hostile-Horizon": "Web/PWA/Hostile Horizon",
  "Tunnel-Arcade": "Web/PWA/Tunnel Arcade",
  torrondola: "Web/PWA/torrondola",
  wordweave: "Web/Frontend/Vanilla/wordweave",
  games: "Web/Frontend/Vanilla/manishmajhimidackertech.github.io",
  "SE-Term-Of-The-Day": "Web/PWA/SE Term Of The Day",
  "Saffa-Sungur": "Web/Frontend/Vanilla/Saffa Sungur",
  assignmentwizard: "Web/PWA/assignmentwizard",
  diffPad: "Web/Frontend/With Libraries/diffPad",
  Magic_ReWrite: "Web/Frontend/With Libraries/Magic_ReWrite",
  "Icon-Forge": "Web/Svelte/Icon Forge",
  "PDF-Splice": "Web/Vue/PDF Splice",
  MIWIM: "Web/Bun/MIWIM",
  MDview: "Web/Frontend/Vanilla/MDview",
};

test("robots.txt names this site's sitemap, then each project site's", () => {
  assert.deepEqual(robots().sitemaps, [
    `${SITE}/sitemap.xml`,
    ...Object.keys(PROJECT_SITEMAPS).map((repo) => `${SITE}/${repo}/sitemap.xml`),
  ]);
});

/*
 * Only where the archive is on disk; a clone of this repository on its own
 * has nothing to check against. A project's Pages workflow either copies
 * named files into _site/ (with `cp` or `cp -r`) or builds with Vite, which
 * publishes public/.
 */
const ARCHIVE = path.resolve(ROOT, "../../..");
for (const [repo, folder] of Object.entries(PROJECT_SITEMAPS)) {
  const dir = path.join(ARCHIVE, folder);
  test(`${repo}'s Pages workflow publishes the sitemap.xml robots.txt names`, { skip: !fs.existsSync(dir) && "archive not on disk" }, () => {
    const workflow = fs.readFileSync(path.join(dir, ".github/workflows/pages.yml"), "utf8");
    const copied = /\bcp\b[^\n]*\bsitemap\.xml\b[^\n]*\s_site\/\s*$/m.test(workflow) && fs.existsSync(path.join(dir, "sitemap.xml"));
    const vite = /^\s+path: dist\s*$/m.test(workflow) && fs.existsSync(path.join(dir, "public/sitemap.xml"));
    assert.ok(copied || vite, `${folder} publishes no sitemap.xml`);
  });
}

test("_config.yml loads jekyll-sitemap, which writes /sitemap.xml", () => {
  const plugins = readSource("_config.yml").match(/^plugins:\n((?:\s+- .+\n)+)/m)[1].match(/- (.+)/g).map((s) => s.slice(2));
  assert.deepEqual(plugins, ["jekyll-sitemap"]);
});
