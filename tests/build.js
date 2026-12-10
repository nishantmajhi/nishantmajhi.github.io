#!/usr/bin/env node
/*
 * The site as GitHub Pages builds it: runs `bundle exec jekyll build` into a
 * temporary directory, with the github-pages gem's pinned Jekyll and plugins,
 * and checks what came out.
 *
 *   node tests/build.js           build, check, delete the build
 *   node tests/build.js <dir>     check a site already built into <dir>
 *
 * Needs Ruby and `bundle install` (see the README). Unlike the other suites
 * it fails, rather than skips, when they are missing: a check that cannot run
 * has not passed.
 */

"use strict";

const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { ROOT, readSource } = require("./harness");
const { readConfig } = require("./site");
const { SITE, PAGES } = require("./pages");

function build() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nishantmajhi-site-"));
  // As GitHub's builder runs it. Without PAGES_ENV, jekyll-github-metadata
  // takes JEKYLL_ENV for its environment, does not recognise "production" as
  // github.com, and serves the site from /pages/nishantmajhi/ as GitHub
  // Enterprise would.
  const env = {
    ...process.env,
    JEKYLL_ENV: "production",
    PAGES_ENV: "dotcom",
    PAGES_REPO_NWO: "nishantmajhi/nishantmajhi.github.io",
  };
  // `ruby -S bundle` finds Bundler next to the ruby on PATH, and needs no
  // shell on Windows, where `bundle` is a batch file.
  try {
    execFileSync("ruby", ["-S", "bundle", "exec", "jekyll", "build", "--destination", dir], {
      cwd: ROOT,
      env,
      stdio: "inherit",
    });
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw e;
  }
  return dir;
}

const checks = [];
const check = (name, fn) => checks.push({ name, fn });

const exists = (site, p) => fs.existsSync(path.join(site, p));
const read = (site, p) => fs.readFileSync(path.join(site, p), "utf8");

function meta(html, attr, name) {
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/g)) {
    if (new RegExp(`\\b${attr}="${name}"`).test(tag)) return (tag.match(/\bcontent="([^"]*)"/) || [])[1] ?? null;
  }
  return null;
}

/* Every file under `dir`, as forward-slashed paths relative to it. */
function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join("/")];
  });
}

check("the home page is rendered: no Liquid left, the settings filled in", (site) => {
  const html = read(site, "index.html");
  assert.doesNotMatch(html, /\{\{|\{%/);
  const config = readConfig(readSource("_config.yml"));
  assert.match(html, new RegExp(`const USERNAME = "${config.github_username}";`));
  for (const repo of config.hidden_repos) assert.ok(html.includes(`"${repo}"`), `${repo} is in HIDDEN_REPOS`);
  for (const folder of Object.keys(PAGES)) assert.ok(html.includes(`href="${folder}/"`), `Works links ${folder}/`);
});

check("the home page's title and tags are the site's", (site) => {
  const html = read(site, "index.html");
  const config = readConfig(readSource("_config.yml"));
  // Jekyll escapes the title and description into HTML, so compare unescaped.
  const unescape = (s) => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  assert.equal(html.match(/<title>([^<]*)<\/title>/)[1], config.title);
  assert.equal(unescape(meta(html, "name", "description")), config.description);
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE}/" />`));
  assert.equal(meta(html, "property", "og:url"), `${SITE}/`);
  assert.equal(meta(html, "property", "og:site_name"), config.title);
  assert.equal(meta(html, "name", "twitter:card"), "summary");
});

check("robots.txt is published as written", (site) => {
  assert.equal(read(site, "robots.txt"), readSource("robots.txt"));
});

check("sitemap.xml lists the home page and every project, and nothing private", (site) => {
  const xml = read(site, "sitemap.xml");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.includes(`${SITE}/`), "the home page");
  for (const folder of Object.keys(PAGES)) assert.ok(locs.includes(`${SITE}/${folder}/`), folder);
  for (const loc of locs) {
    assert.ok(loc.startsWith(`${SITE}/`), `${loc} is on this site`);
    assert.doesNotMatch(loc, /secret-prompts|\/tests\/|review|README|THIRD_PARTY|LICENSE/i, loc);
  }
});

check("what is excluded in _config.yml, or private to the repository, is not published", (site) => {
  const files = walk(site);
  const banned = [
    /^README(\.md|\.html)$/,
    /^review(\.md|\.html)$/,
    /^THIRD_PARTY(\.md|\.html)$/,
    /^LICENSE/,
    /^Gemfile/,
    /^package(-lock)?\.json$/,
    /^tests\//,
    /^node_modules\//,
    /^vendor\//,
    /^\.github\//,
    /^\.bundle\//,
    /^_site\//,
  ];
  for (const f of files) for (const re of banned) assert.doesNotMatch(f, re, `${f} is published`);
});

check("every project folder is published byte for byte", (site) => {
  for (const folder of Object.keys(PAGES)) {
    const tracked = execFileSync("git", ["ls-files", "--", folder], { cwd: ROOT, encoding: "utf8" })
      .split("\n")
      .filter((f) => f && !f.endsWith(".md"));
    assert.ok(tracked.length > 0, folder);
    for (const f of tracked) {
      assert.ok(exists(site, f), `${f} is published`);
      assert.ok(fs.readFileSync(path.join(site, f)).equals(fs.readFileSync(path.join(ROOT, f))), `${f} is unchanged`);
    }
  }
});

check("the home page's scripts, styles and thumbnails are published as they are", (site) => {
  for (const f of ["assets/js/site.js", "assets/js/repo-index.js", "assets/css/style.css", "favicon.ico"]) {
    assert.ok(fs.readFileSync(path.join(site, f)).equals(fs.readFileSync(path.join(ROOT, f))), f);
  }
  for (const thumb of Object.values(PAGES)) assert.ok(exists(site, `assets/thumbs/${thumb}`), thumb);
  assert.ok(exists(site, "Resume/Manish_Majhi-Resume.pdf"), "the résumé the home page links");
});

function main() {
  const given = process.argv[2];
  const site = given ? path.resolve(given) : build();
  let failed = 0;
  try {
    for (const { name, fn } of checks) {
      try {
        fn(site);
        console.log(`ok    ${name}`);
      } catch (e) {
        failed++;
        console.log(`FAIL  ${name}\n        ${e.message.split("\n").join("\n        ")}`);
      }
    }
  } finally {
    if (!given) fs.rmSync(site, { recursive: true, force: true });
  }
  console.log(`\n${checks.length - failed} passed, ${failed} failed, ${checks.length} checks`);
  return failed ? 1 : 0;
}

process.exitCode = main();
