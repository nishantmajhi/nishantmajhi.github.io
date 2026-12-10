# nishantmajhi.github.io

Manish Majhi's personal site, published by GitHub Pages at
<https://nishantmajhi.github.io/>. It is a Jekyll site with two parts:

- **The home page**: a sand mandala, a list of twelve small web projects
  ("Works"), and a searchable list of every public repository on the
  `nishantmajhi` GitHub account.
- **The twelve projects**, each a self-contained static page in its own
  folder of this repository, served at `/<folder>/`.

Because this repository is the account's *user site*, its `robots.txt` is the
one crawlers read for the whole `nishantmajhi.github.io` domain, including the
project sites other repositories publish under it.

## The projects

| Folder | What it is |
| --- | --- |
| `recursion-in-multiplication/` | Long multiplication done with only an adder and a lookup table, step by step |
| `ConicSections/` | The parabola, ellipse and hyperbola: standard equations, then translated and rotated |
| `termlink-trials/` | A puzzle game that teaches ANSI/VT100 escape sequences (it has its own README and WIKI) |
| `TrigEqK/` | Checks a trigonometric equation at the standard angles and as many random ones |
| `SimLoan/` | Loan amortisation: the EMI for a tenure, or the tenure for an EMI |
| `Taboo/` | Estimates π from an inscribed polygon and from random darts |
| `nBase/` | Exact arithmetic between numbers in bases 2, 5, 8, 10 and 16 |
| `BankVsRelative/` | Paying a loan off in full versus lending part of the payment to a relative; finds the break-even rate |
| `NameCodes/` | Turns a first name into a short consonant code, and tracks the codes taken |
| `Anticipator/` | Grade points, GPA and final grade for the grade IX/X subjects |
| `TimePass/` | A mental-arithmetic quiz |
| `BetterHome/` | A new-tab search page for Brave, DuckDuckGo or Mojeek |

None of them needs a build step or a server: open its `index.html` from any
static server. SimLoan and TrigEqK use libraries copied into their folders;
Taboo and ConicSections load theirs from CDNs. `THIRD_PARTY.md` lists them.

## The home page

`index.html` is the only page Jekyll renders (it and the layout are the only
files with front matter). Its parts:

- **The mandala** (`assets/js/site.js`). A design is drawn from a number and
  poured onto a canvas as loose grains. The number is kept in the address
  (`#482913`), so a mandala can be shared. Dragging pushes the sand. "Sweep it
  away", or the space bar at the top of the page, sweeps it up and pours a
  new one. With `prefers-reduced-motion` the sand appears without animation.
- **Works**: one entry per project in `_data/projects.yml`, in the file's
  order, each linking to its folder. Its screenshot from `assets/thumbs/` is
  redrawn as a sand painting when it scrolls into view.
- **Repositories** (`assets/js/repo-index.js`), described below. The search
  box (focus it with `/`, clear it with Escape) hides every row whose
  repository, heading and sub-heading do not contain the text.

The layout, `_layouts/default.html`, writes the page's title, description,
canonical URL, Open Graph and Twitter card tags from `_config.yml`, and loads
the fonts, the stylesheet and `site.js`.

### The repository list

The browser asks the GitHub API for the account's repositories each time the
page opens, 100 at a time, most recently pushed first, and leaves out forks
and anything in `hidden_repos`. `_config.yml` hands it these settings through
the inline script in `index.html`.

Each repository is filed the way the projects are kept on the author's disk:
`repo_categories` maps a repository name to a folder path such as
`Web/Frontend/Vanilla`, whose first folder is the heading and the rest a
sub-heading. Folders come first, alphabetically. A repository with no entry
falls back to a heading for its language, after the folders:

- languages in `combine_languages` share the `combined_label` heading;
- `language_labels` renames the others (`C#` becomes `C# [.NET]`);
- `repo_language_overrides` gives a named repository its own heading;
- a repository with no language goes under "Other".

A row reads as the repository's description, or its name if it has none.
The tally above the list counts the repositories and headings shown.

`hidden_repos` holds this site, other meta repositories, and the private ones
filed under `Personal/`. It only hides them from this page: the API still
lists any that are public, to anyone who asks.

GitHub allows 60 unauthenticated API requests an hour from each IP address,
shared by everyone behind it. The script keeps the last list that loaded in
`localStorage` (`repo-index:last`) and shows it when a request is refused or
the network is down. A visitor with nothing remembered sees "Could not load
GitHub repos" and the reason.

The Works projects are folders of this repository, not repositories of their
own, so they do not also appear in the list.

## What gets published

GitHub Pages builds the site from `main` with the `github-pages` gem's
pinned Jekyll and plugins. It renders the files with front matter, copies
everything else as it is, and leaves out what `_config.yml` excludes:
`README.md`, `review.md`, `THIRD_PARTY.md`, `LICENSE`, the Gemfiles,
`package.json` and `tests/`. Markdown files are published as they are, and
Pages' default plugins also render each one as a page in the home page's
layout, so `termlink-trials/WIKI.md` is on the site as
`/termlink-trials/WIKI.html` as well. `termlink-trials/README.md` is only
copied: the folder's `index.html` takes the place it would render to.

Every project page carries its own description, canonical URL and Open Graph
and Twitter card tags, with its thumbnail from `assets/thumbs/` as the image.
`jekyll-sitemap` writes `/sitemap.xml` for this repository's pages. The
layout writes its SEO tags by hand rather than with `jekyll-seo-tag`, which
would title the home page "Manish Majhi | " followed by the whole
description.
`robots.txt` points to it and keeps crawlers out of `/secret-prompts/`, a
private page another repository publishes under this domain. It also names
the sitemap of each of the sixteen project sites other repositories publish
here, because crawlers never read a project site's own `robots.txt`. A new
project site with a sitemap needs a line there, and an entry in
`PROJECT_SITEMAPS` in `tests/robots.test.js`, which checks against the
archive on disk that each project's Pages workflow publishes the file.

## Adding a project

1. Put the project in a folder at the top of the repository, with an
   `index.html`. It is served at `/<folder>/`.
2. Add a 1358 × 602 screenshot to `assets/thumbs/`.
3. Add an entry to `_data/projects.yml`:

   ```yaml
   - title: "My New Project"
     folder: "my-new-project" # the folder name, exactly
     thumb: "my-new-project.png" # the file in assets/thumbs/
   ```

   `index_title`, `byline` and `desc` appear in the existing entries, but the
   page does not read them.
4. Give its `index.html` the same SEO tags as the others, and add the folder
   and thumbnail to `tests/pages.js`. The tests check both.

If the project needs a library, copy it in and record it in `THIRD_PARTY.md`
and in `LICENSE`'s list of what it does not cover.

## Tests

Node 22 or later. There are no npm dependencies, so nothing to install.

```sh
npm test                 # 194 tests, in node, in a few seconds
npm run test:browser     # 46 checks of the real pages in headless Chrome or Edge
npm run test:build       # builds the site with Jekyll and checks the output
```

- **`npm test`** loads each page's own scripts into a `node:vm` context with
  a stand-in document (`tests/harness.js`) and drives them as the page would.
  For the repository list it reads the real `_config.yml` and fills in
  `index.html`'s Liquid the way Jekyll does (`tests/site.js`). It also checks
  each page's SEO tags and overscroll rule, and `robots.txt`. Tests named
  `regression:` pin a bug that has been fixed, on the input that showed it.
- **`npm run test:browser`** serves the folder over loopback and works the
  pages in headless Chrome through the DevTools protocol. Every request off
  the machine is answered by the runner, so it runs offline. Without Chrome
  or Edge it prints `SKIP` and exits 0; `CHROME=<path>` picks the browser.
- **`npm run test:build`** runs `bundle exec jekyll build` into a temporary
  directory and checks what came out: the rendered home page, `robots.txt`,
  `sitemap.xml`, that excluded files are absent, and that every project file
  is published byte for byte. It needs Ruby and the gems (below), and fails
  without them. `node tests/build.js <dir>` checks a site already built.

`.github/workflows/ci.yml` runs the first two on every push.

## Building it locally

Only needed for `npm run test:build` or `jekyll serve`; the projects and the
tests above need no Jekyll.

The `github-pages` gem pins the Jekyll version and plugins GitHub's builder
uses. It needs **Ruby 3.x**: it pins `commonmarker` 0.23, which refuses Ruby
4.0, and on 4.0 Bundler quietly falls back to a `github-pages` from 2013 that
cannot be built. GitHub's builder runs Ruby 3.3
([versions](https://pages.github.com/versions/)). `Gemfile.lock` is resolved
for 64-bit Windows (`x64-mingw-ucrt`).

```sh
bundle install
bundle exec jekyll serve      # http://localhost:4000
```

A production build has to be told it is for github.com, or
`jekyll-github-metadata` serves the whole site from `/pages/nishantmajhi/` as
GitHub Enterprise would. `npm run test:build` sets this itself:

```sh
JEKYLL_ENV=production PAGES_ENV=dotcom bundle exec jekyll build
```

On Windows, with MSYS2: the UCRT64 Ruby 3.4 package and the UCRT64 GCC
toolchain (several gems compile native extensions) work. Current MSYS2
installs Ruby 4.0, so install the 3.4 package by URL:

```sh
pacman -S mingw-w64-ucrt-x86_64-gcc mingw-w64-ucrt-x86_64-make
pacman -U https://repo.msys2.org/mingw/ucrt64/mingw-w64-ucrt-x86_64-ruby-3.4.9-1-any.pkg.tar.zst
```

`npm run test:build` calls `ruby -S bundle`, so the Ruby first on `PATH` is
the one used. To keep the gems somewhere other than Ruby's own folder, set
`bundle config set --local path <dir>` before `bundle install`.

GCC 14 and later treat old C in `http_parser.rb`, `racc`, `bigdecimal` and
`prism` as errors. Relax it per gem, through Bundler (these settings live in
`.bundle/config`, which is not committed):

```sh
bundle config set build.http_parser.rb --with-cflags="-Wno-incompatible-pointer-types"
bundle config set build.racc --with-cflags="-Wno-incompatible-pointer-types"
bundle config set build.bigdecimal --with-cflags="-Wno-incompatible-pointer-types"
bundle config set build.prism --with-cflags="-Wno-incompatible-pointer-types"
```

## Publishing

Push to `main`. GitHub Pages builds and deploys the site itself, from the
branch; there is no deploy workflow.

## Licence

Source-available under a personal-use licence, not open source. You may use,
study and modify it for yourself, but you may not use it commercially, and
you may not share or publish it, in its original form or modified. See
[LICENSE](LICENSE) for the full terms.

The libraries copied in keep their own licences: `LICENSE` names them and
`THIRD_PARTY.md` says where each came from.
