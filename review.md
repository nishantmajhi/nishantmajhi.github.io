# Review — nishantmajhi.github.io

First reviewed 2026-09-04. Remediated 2026-10-01 on `cleanup/2026-10-01`,
and again 2026-11-28 on `cleanup/2026-11-28`, neither pushed. This file is
the record of both passes, newest first, and of the author's 2026-12-09
update merged on top. The first review's checklist is at the bottom, marked
off.

## BetterHome's own repository, and the Index as of 2026-12-21

On `main`. This section supersedes anything below that it contradicts: the
sections after it record earlier passes, when the site had twelve projects.

- **Works has eleven projects.** BetterHome, an installable app since the
  author's update of 2026-12-20, is a project in `Web/PWA` with its own
  repository, published at the same address by its own Pages workflow. Its
  folder, Works entry, thumbnail and tests are gone from here; `robots.txt`
  names its sitemap.
- **The odd number needs no styling.** The eleventh work sits alone in the
  left column, beside the thread, at 1100 × 530 and 1920 × 950; on a phone the
  list is one column. Checked in Chrome before and after.
- **The Index follows the archive's folders**: BetterHome under Web/PWA,
  assignmentwizard under Web/Frontend/Vanilla, and clipboard_history,
  Intelligent-CopyPaste and Neplai-IME under C/Windows Utilities.
- **DSA and NekoWeb are private** and kept in `Personal/`: both are hidden,
  and DSA, which has no site any more, leaves `robots.txt`.
- **FraGenesis stays hidden** although it is kept in `Web/PHP`: the author is
  still deciding about it. The tests hold it apart from the Personal ones.

| | Before | After |
| --- | --- | --- |
| `npm test` | 190 (1 skipped) | 183 pass |
| `npm run test:browser` | 46 pass | 43 pass |
| `npm run test:build` | 7 pass | 7 pass |

## The author's update, merged 2026-12-09

A partial update: by the author's answer only seven folders changed
(SimLoan, TrigEqK, Taboo, NameCodes, ConicSections, BankVsRelative,
recursion-in-multiplication), and nothing else in the repository was
touched. Imported untouched on `author/2026-12-09` off `main` (`fcf9624`),
merged into `cleanup/2026-11-28` with `--no-ff` (`60192da`). Not pushed.
This section supersedes anything below that it contradicts.

What the update did: SimLoan draws its own canvas chart and uses inline SVG
icons (Chart.js and the Tabler stylesheet deleted); TrigEqK evaluates with
its own `trig.js` (math.js deleted); Taboo, NameCodes, BankVsRelative and
recursion moved their inline styles and scripts into files; ConicSections
became a book split into `chapters/`, `css/` and `js/`. Nothing else on the
site loaded the three deleted files.

**Kept from 11-28, re-applied where the rewrite overwrote it.** The SEO tags
(description, canonical, Open Graph, Twitter card) after each page's
`<title>`, with the same copy, checked against the rewritten pages; and
`overscroll-behavior: none` on `html, body`, now at the end of each page's
own stylesheet since none has an inline `<style>` any more.

**11-28 fixes the rewrite still needs, and already has.** The author's
rewrite carried every one over, so there was nothing to re-apply, and each
test passes against the author's files: SimLoan's part-payment last month,
totals and ratio from the schedule actually paid, theme switch redrawing
the loan on screen (mutation-checked against the new canvas chart), and the
tenure tolerance; TrigEqK's relative tolerance and "both undefined" rule,
and asec/acsc/acot evaluated; NameCodes' chips as text; BankVsRelative's
solver (`model.js` unchanged); recursion's zero multiplier.

**Made moot.** TrigEqK's comparison of math.js Complex and Unit values, and
the cosec rewrite that once mangled asec and sech: `trig.js` is a
real-number evaluator of the functions it lists, with no complex numbers,
units or sech/csch/coth. Their four tests were removed.

**Tests updated for the new layout** (`e63d6df`), never loosened: the
harnesses load `script.js`/`app.js`/`trig.js`; SimLoan's spy reads
`chartState` instead of a fake Chart; recursion reads `#demo-chain` and
dispatches `input`, which its inputs now listen for. LICENSE is the
reference text again and THIRD_PARTY.md lists only MathJax and Google Fonts
(`f3258be`): no third-party file is left in the repository.

| | Before the merge | After |
| --- | --- | --- |
| `npm test` | 196 pass | 193 pass (4 math.js tests out, 1 split in two) |
| `npm run test:browser` | 46 pass | 46 pass |
| `npm run test:build` | 7 pass | 7 pass |

**For the author, or the next pass.**

- **TrigEqK and "not a real number".** An equation undefined on both sides
  at every angle, such as `sqrt(sin(x) - 2) = sqrt(cos(x) - 5)` or
  `ln(-1) = sqrt(-1)`, is reported as verified across all angles: `trig.js`
  returns NaN for a square root or logarithm of a negative, and
  `numbersAgree` counts two NaNs as "both undefined", the rule meant for
  asymptotes like tan(2x) at 45°. The rule itself is unchanged from 11-28
  (`0/0 = 0/0` passed then too); math.js used to answer those inputs with
  complex numbers instead. Whether NaN on both sides should pass or fail is
  a design choice in the author's new evaluator, so it was left as it is.
- `sech(x)` is refused with `Unknown name "h"` (the tokenizer reads `sec`
  then `h`). Correct to refuse, as `trig.js` has no sech; the message could
  name the whole word.
- SimLoan's icons now draw: the "SimLoan's icons" item under "Deliberately
  not done" is resolved by the update.
- Switching branches here rewrites files with CRLF (the system Git has
  `core.autocrlf=true`, the repository stores LF), and the robots test then
  fails to parse `_config.yml`. Restore LF in the working copy (content is
  unchanged) or check out with `-c core.autocrlf=false`.

**MDview, after the merge.** The author moved MDview to
`Web/Frontend/Vanilla`, and its own pass gave it a sitemap and a Pages
workflow. The Index files it under Web/Frontend/Vanilla (was With
Libraries), and robots.txt names
`https://nishantmajhi.github.io/MDview/sitemap.xml`, the sixteenth project
sitemap. Both tests failed first. `npm test` is now 194.

## Second pass, 2026-11-28

Done on `cleanup/2026-11-28` (worked 2026-12-04), from `31d89a7`: the
author's update imported from `nishantmajhi.github.io-main.zip` (`122c8f5`)
and their uncommitted `_config.yml` edit reapplied on top. Not pushed. This
section supersedes anything below that it contradicts.

The update was a redesign: the home page is now a sand mandala, a Works list
and the repository list, and the Index files repositories by the archive's
folders (`repo_categories`) instead of by language. The 2026-10-01 fixes in
the twelve projects all survived it.

### The tests no longer read git

The 2026-10-01 suite ran each `regression:` test against the original code,
found in git by a commit subject, and required it to fail. After the import
that baseline was the wrong code, and the author asked for tests that assert
the fixed behaviour only and read nothing from history. `tests/harness.js`
now reads the working tree only; each regression test asserts the right
answer, with the old wrong answer in a comment. The six tests that only
compared moved code with its original were removed. `npm run test:original`,
`fetch-depth: 0` in CI and the "used flex instead of grid" note below are
gone with it. Every regression test added in this pass was still run against
the unfixed code first and seen to fail.

### Fixed

- **A search typed while the repository list loads was ignored.** The list
  arrived and showed every repository, with the text still in the box. Now
  the filter is applied when it arrives (`b48203f`; node and browser
  regression tests).
- **The Index filed repositories where they used to be.** Updated to the
  archive's folders as the author gave them: diffPad (was docxDiff), genctx
  (was llmctx), library_system → JavaFX, MIWIM → Web/Bun, to-png →
  Web/Express, ReFlow → Web/Frontend/Vanilla, site-isolator → Electron,
  3D-Periodic-Table → Tauri, and Hostile-Horizon, Tunnel-Arcade, torrondola
  (Web/PWA), wordweave and games, the showcase that was
  manishmajhimidackertech.github.io (Web/Frontend/Vanilla), added. The six Personal
  repositories (Home, consultancy, eRAS, FraGenesis, Album,
  The-Majhi-Family) are in `hidden_repos` with no folder, so there is no
  Personal heading.
- **LICENSE and THIRD_PARTY.md were published.** Neither was excluded, so
  Pages served `/LICENSE`, `/THIRD_PARTY.md` and a rendered
  `/THIRD_PARTY.html`, and the sitemap listed it. Found by the real build;
  excluded.

### Added

- **Overscroll bounce off** on `html, body` on the home page and in each of
  the twelve projects (authorised by the author; no other visual change).
- **SEO on every project page**: description, canonical URL, Open Graph and
  Twitter card tags, with the project's thumbnail as the image. The layout
  gained `og:site_name` and `og:locale`.
- **`robots.txt`**, which as the user site's governs the whole
  `nishantmajhi.github.io` domain: it disallows `/secret-prompts/` and points
  to this site's sitemap and to each project site's, since their own
  robots.txt files are never read: DSA, ReFlow, Hostile-Horizon,
  Tunnel-Arcade, torrondola, wordweave, games, SE-Term-Of-The-Day,
  Saffa-Sungur, assignmentwizard, diffPad, Magic_ReWrite, Icon-Forge,
  PDF-Splice and MIWIM (the batch session's lists, 2026-12-04), and
  MDview (2026-12-09). A test
  checks, against the archive on disk, that each project's Pages workflow
  publishes the sitemap named. secret-prompts is private and has none
  listed. Album, Blog, The Majhi Family and Tuition Tracker are not
  served under this domain (checked: Album and The-Majhi-Family have no
  Pages deployment and return 404, Blog is on Netlify, Tuition Tracker is an
  Express app with no deploy here), so robots.txt does not name them.
- **`jekyll-sitemap`** for `/sitemap.xml`. It is one of the plugins GitHub
  Pages allows, so it needs no workflow, and it lists only this repository's
  pages. `jekyll-seo-tag` was in `plugins` but unused; it is removed. Built
  with the real gem, `{% seo %}` would have added a second `<title>`,
  "Manish Majhi | " followed by the whole description.
- **`tests/build.js`** (`npm run test:build`): a real `jekyll build` with
  the `github-pages` gem, checked for the rendered home page, robots.txt,
  the sitemap, excluded files, and every project file published byte for
  byte.
- **LICENSE** lists the three vendored files it does not cover.

### Tests

| | Before | After |
| --- | --- | --- |
| `npm test` | 151: 108 pass, 43 skipped (no baseline) | 196 pass (15 skip without the archive) |
| `npm run test:browser` | 44: 42 pass, 2 fail | 46 pass |
| `npm run test:build` | none | 7 pass |

### The Jekyll build on this machine

`github-pages` 232 needs Ruby 3.x: it pins `commonmarker` 0.23, which
refuses Ruby 4.0, and on 4.0 Bundler silently resolved `github-pages` down
to version 8, from 2013. Current MSYS2 installs Ruby 4.0. What was used:
MSYS2's UCRT64 Ruby 3.4.9 and GCC in `D:\dev-tools\msys64`, gems in
`D:\dev-tools\ruby-bundle`, `Gemfile.lock` untouched. A local production
build also needs `PAGES_ENV=dotcom`, or `jekyll-github-metadata` serves the
site from `/pages/nishantmajhi/`.

### Left alone

- **termlink-trials' `WIKI.md` is still published** as
  `/termlink-trials/WIKI.html`, in the home page's layout with the site's
  description. The author chose to keep it. `site.js` finds no mandala on
  that page.
- **termlink-trials has no viewport meta tag.** Adding one changes its
  layout on phones.
- **The home page has no `og:image`.** There is no image of it to use.
- **`secret-prompts` is not in `hidden_repos`.** The API answers 404 for
  it, so it is private and the page cannot list it.
- **No CI build job.** `Gemfile.lock` is resolved only for `x64-mingw-ucrt`;
  a Linux job would need the lock re-resolved, which changes what the
  author builds with.
- **wordweave's and games' sitemaps still list
  `manishmajhimidackertech.github.io` URLs** (as of 2026-12-04). Crawlers
  ignore entries on another host, so those two sitemaps are useless until
  the sessions relinking those projects to nishantmajhi update them. Not
  this repository's to edit.
- Everything under "Deliberately not done" below still stands, except the
  LICENSE (done 2026-10-02) and the termlink README's `Wiki.md` (fixed).

## Corrections to the first review

The first review read `_config.yml`, `_data/projects.yml`, the layout and
`index.html`, and called the twelve project folders "standalone sites". It
did not read their code. That is where nearly everything was: twenty-two
defects in ten of the twelve folders, set out below, all reproduced against
the original code by tests that run it from git. Only Taboo and
ConicSections came through clean.

It was also wrong, or out of date, on six things it did read:

1. **"Silent failure. Confirm there is a visible message when the request
   fails."** There was one. A failed request already replaced "Loading GitHub
   repos…" with "Could not load GitHub repos: GitHub API responded with 403",
   in red. What was missing was a fallback, and that is what was added.
2. **"One data file as the single source of truth for featured projects,
   driving both the homepage cards and the index rows."** That is what the
   old README said, and it was not true. `_data/projects.yml` drives the
   Featured cards only. The Index rows come from the GitHub API. Nothing
   reads `index_title`. The page's own comments said the Featured projects
   were "deliberately excluded" from the Index, but no code excludes them.
   They stay out because they are folders of this repository, which is in
   `hidden_repos`.
3. **"The twelve project subdirectories are served as-is and are not
   processed by Jekyll."** Mostly true, but not for Markdown. GitHub Pages
   runs its default plugins (`jekyll-optional-front-matter`,
   `jekyll-readme-index` and others), which publish every `.md` file as a
   page. The author's own `_site` build has `termlink-trials/WIKI.html` and a
   `Resume/index.html` made from `Resume/README.md`. This matters for this
   pass: a committed `review.md` would have been published.
4. **"The repository is 26 MB, most of it vendored third-party minified
   assets."** The 26 MB is the folder on disk: 11.05 MB of tracked files,
   9.1 MB of `.git` and 6.4 MB of a local `_site` build. Of the tracked
   11.05 MB, the vendored libraries are 2.3 MB. The largest single file was
   4.0 MB: a zip of this repository's own working tree, committed by
   accident.
5. **"Nothing to remove."** There was that zip, published at
   `/nishantmajhi.github.io.zip`, and a setup note published at
   `/Resume/README.md`. Both are removed.
6. **The fix it led with, "move the GitHub API fetch to build time", is not
   available.** GitHub Pages runs no custom plugins, so a build-time fetch
   means an Actions workflow that builds and deploys the site. That changes
   how the site is published, and is the author's decision. The other half
   of the finding — a fallback — was pure logic and is done.

## What was fixed, 2026-10-01

Every fix has a `regression:` test that runs the same scenario against the
code from before this pass, taken from git, and requires it to get the
answer wrong. The 18 browser checks named `regression:` fail against the
original and pass now.

**Anticipator** (grade calculator)
- The GPA divided seven subjects' grade points by 4. Straight 4.0s showed
  7.00, and straight C+ showed 3.50 and an A. Every GPA ever shown was 7/4
  of the right one.

**SimLoan** (loan simulator)
- "Find Tenure" (the default mode) charged a full EMI for the last,
  part month. On the page's own default loan it overstated interest by
  10,000: 1.60 L shown, where the real figure is 1.50 L. The schedule's
  principal column summed to more than the loan.
- An EMI that fits a whole number of months exactly was given an extra
  month of zero.
- The theme button redrew the chart for the hidden tenure dial's loan, not
  the loan on screen.

**nBase** (base calculator)
- `parseInt` read the valid prefix of anything. (19)₂ was 1, `12abc` was
  12, `0x1F` and `-5` were accepted. The inputs' own pattern attributes were
  never enforced, and the half-read text went into `innerHTML`.
- Arithmetic was in doubles and the inputs take 24 digits, so results past
  2⁵³ were wrong. Now BigInt.

**TimePass** (quiz)
- Divisions with remainders expected the truncated answer: "3 / 5" wanted
  0. Divisions now only use divisors of the dividend, keeping the operands
  between 1 and 10.
- `parseInt` accepted 3.5 as 3.
- Enter pressed twice on a right answer scored twice.

**TrigEqK** (identity checker)
- tan(2x) = 2tan x/(1 − tan²x) "failed" at 45°, 135°, 225° and 315°. Both
  sides are undefined there, but come out as large finite numbers in floating
  point, so the "both undefined" branch never fired.
- An absolute tolerance failed true identities at random angles beside an
  asymptote (sec²x = 1 + tan²x at 89.99°).
- Two complex or unit results passed as equal whatever their values.
- The reciprocal rewrite turned `asec(2)` into `a(1/cos(2))`. math.js has
  `sec`, `csc` and `cot` natively; only `cosec` is renamed now.

**BankVsRelative** (lending simulator), **the seventh UI exception**
- "Find break-even lending amount" could never find one: the gap between
  the two scenarios is proportional to the amount lent, so no amount breaks
  even unless every amount does. It said "No break-even point in range" for
  every input. With the author's agreement it now finds the break-even
  **rate**, ((1 + i)^(N−1) − 1) × 12/N, sets the slider to it, and says so.
  The button label and the verdict text are new copy.

**NameCodes**
- Codes typed into "Already assigned codes" went into `innerHTML`.

**recursion-in-multiplication**
- Run did nothing when the multiplier was 0: the plan has no steps, and Run
  looped while steps remained.

**termlink-trials** (escape-sequence game)
- Empty CSI parameters were dropped instead of defaulted. `\x1b[;20H` went
  to row 9, column 1, and `\x1b[1;;4m` stayed bold.
- `\x1b[38;5m` with no index set the colour to `#NaNNaNNaN`, which the
  grader's classifier calls red. It passed mission 01 without a red code.
- Typed text went into the breakdown and colour-safe labels as HTML.
- CONTINUE always reopened calibration and saved that over the player's
  place.
- Two tabs of the same game undid each other's progress (item 57's lesson).

**BetterHome**
- A query of only spaces was searched for.

**The home page**
- The Index now remembers the last list that loaded and shows it when the
  GitHub API refuses (60 unauthenticated requests an hour per IP) or the
  network is down. Visitors with nothing remembered see the same message as
  before.

**Tidy**
- `nishantmajhi.github.io.zip` (4.0 MB) and `Resume/README.md` removed;
  both were being published.
- `THIRD_PARTY.md` records each copied and CDN-loaded library with its
  version and licence.
- `_config.yml` comments say that `hidden_repos` only hides repos from
  display. Its `exclude` list keeps `tests/`, `package.json` and this file
  off the site.
- README rewritten.

## Structure

Pure logic moved out of five pages so it could be tested on its own:
`BankVsRelative/model.js`, `NameCodes/codes.js`,
`termlink-trials/engine.js`, and the home page's `assets/js/repo-index.js`.
Each move is pinned by a test that runs the moved code and the original from
git on the same inputs and requires the same output. The other pages' logic
was already in a separate script, or is tested as it stands.

## Tests

```sh
npm test                 # 149 node tests, under ten seconds
npm run test:browser     # 44 checks in headless Chrome, about 35 seconds
npm run test:original    # the same 44 against the original: 18 fail, 26 pass
```

Nothing to install; Node 22+. The node suite loads the real script files
into `node:vm` with a fake document (`tests/harness.js`). For the home page
it reads `_config.yml` and fills in `index.html`'s Liquid (`tests/site.js`).
Those six rendered lines were compared with the author's own `_site` build
and are identical. The browser suite answers every off-site request itself:
Taboo's Chart.js CDN request gets the identical copy SimLoan vendors, and the
GitHub API gets a fixture. It runs offline.

## Deliberately not done

- **Build-time fetch for the Index.** Needs an Actions deploy. See
  correction 6.
- **A LICENSE.** The review asked for one. Which licence is the author's
  call.
- **SimLoan's icons.** `tabler-icons.min.css` points at `SimLoan/fonts/`,
  which was never copied in, so every `ti` icon on that page draws nothing.
  Fixing it means adding font files or a CDN link and changes how the page
  looks, so it is left for the author.
- **Subresource integrity, pinning MathJax.** ConicSections loads "MathJax
  3" unpinned from jsDelivr. Recorded in `THIRD_PARTY.md`.
- **BankVsRelative's modelling assumption.** The relative pays interest for
  all N months while the bank is short for N − 1, so lending held one month
  always wins. The page states this assumption, and it is a fair reading of
  cash in hand at the start of month 1.
- **Anticipator's weighting.** A subject's grade point is the plain mean of
  theory and practical. If the board weights them by credit hours, this is
  wrong. That needs someone who knows the current grade IX/X rules, not a
  guess.
- **Copy that overstates.** Taboo says "3 decimals of π correct" whenever
  the error is under 0.001, which is not the same thing. SimLoan says "EMI
  must be above X" also when the EMI is above X but the loan would take over
  100 years. TrigEqK shows a complex result as "undefined". All of this is
  wording, not logic.
- **`index_title` in `_data/projects.yml`.** Unused. Left in the data,
  left out of the README's template.
- **The zip is still in history.** Rewriting history is the author's
  decision. Nothing in it is secret: it is the same site, already public.
- **termlink-trials' README** lists `Wiki.md`; the file is `WIKI.md`.
  Harmless; noted.
- **ConicSections** has no tests beyond loading without an exception. It is
  drawing code. The spot-check of its formulas (ellipse foci at √(a² − b²),
  hyperbola at √(a² + b²), parabola directrix x = −p) found nothing.

## Notes for whoever is next

- The sub-sites carry a lot of `innerHTML` built from strings. Everything
  that can carry typed text has been checked. The rest builds from numbers
  or fixed copy.
- `tests/harness.js`'s `ctx.$run` is not called `run` because TrigEqK
  declares a global `run()`, which silently replaced it.
- math.js rejects a scope object made in another realm ("expected Map or
  Object"). Build scopes inside the vm context, as `tests/trigeqk.test.js`
  does.

## The first review's checklist

- [x] **P2** Move the GitHub API fetch to build time, or add a visible
      failure state and a cached fallback. *The failure state already
      existed; the fallback is added. Build time is not possible on Pages
      without an Actions deploy.*
- [x] **P3** Add a `THIRD_PARTY.md` recording each vendored library's
      version and licence.
- [ ] **P3** Add a `LICENSE`. *Left for the author.* Comment that
      `hidden_repos` is display filtering only. *Done.*

## Licence, 2026-10-02

The author chose one licence for all of their projects: free for personal,
non-commercial use, modifiable for the user's own use, and not to be
distributed, original or modified. No standard licence says that, so `LICENSE`
is a short custom text, the same in every project apart from the year and what
it excludes. The README's licence section says the same, and `package.json`
declares `SEE LICENSE IN LICENSE`, npm's form for a licence with no SPDX
identifier. Anything above that calls the licence an open question, or calls
the project MIT, is superseded.

## CI, 2026-10-02

`.github/workflows/ci.yml` runs the node checks and the browser suite as two
jobs on `ubuntu-latest`. Neither needs Ruby or Jekyll, and it does not touch
how Pages builds the site. Nothing has been pushed, so it has not run on
GitHub yet. Every job was run before committing, from a fresh clone of this
branch, the way a runner would run it: Linux jobs in a throwaway Ubuntu 24.04
(the image `ubuntu-latest` uses) with the same tool versions. 149 and 44.

The node job fetches full history, which the regression tests read (they fail
without it, checked). The browser job fails if the runner prints `SKIP`, which
it does when it finds no Chrome; otherwise a missing browser would read as a
pass.
