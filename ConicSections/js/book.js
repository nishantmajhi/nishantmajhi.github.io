/* ═══════════════════════════════════════════════════════════════
   3D BOOK ENGINE WITH DYNAMIC RUNTIME PAGINATION
   Measures actual rendered block heights (post-MathJax) for the
   current viewport, flows overflowing blocks cleanly onto new pages,
   auto-numbers the Table of Contents, and drives 3D leaf flips.
   ═══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  const SINGLE_BREAKPOINT = 880;
  const FLIP_MS = 640;
  const THEME_COOKIE = "conics_theme";

  let isSingleMode = window.innerWidth < SINGLE_BREAKPOINT;
  let pages = [];          // Ordered list of dynamically paginated page descriptors
  let leaves = [];         // Physical .leaf DOM elements
  let pageIdToLeaf = {};   // Map section id -> target spread/leaf index
  let current = 0;         // Current spread index
  let flipTimers = [];
  let touchStartX = null;
  let touchStartY = null;
  let mountGen = 0;

  const bookEl = document.getElementById("book");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const tocBtn = document.getElementById("tocBtn");
  const themeBtn = document.getElementById("themeBtn");
  const indicatorEl = document.getElementById("pageIndicator");

  /* ── THEME (default light, persisted in cookie) ── */
  function getCookie(name) {
    const prefix = name + "=";
    const parts = document.cookie.split(";");
    for (let i = 0; i < parts.length; i++) {
      const item = parts[i].trim();
      if (item.startsWith(prefix)) {
        return decodeURIComponent(item.slice(prefix.length));
      }
    }
    return null;
  }

  function setCookie(name, value, days) {
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  }

  function initTheme() {
    const saved = getCookie(THEME_COOKIE);
    const mode = saved === "dark" || saved === "light" ? saved : "light";
    applyTheme(mode);
  }

  function applyTheme(mode) {
    document.documentElement.dataset.theme = mode;
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        mode === "dark" ? "Switch to light paper" : "Switch to dark paper"
      );
      themeBtn.title = mode === "dark" ? "Light paper" : "Dark paper";
    }
    if (window.ConicFigures) {
      requestAnimationFrame(() => window.ConicFigures.drawAll());
    }
  }

  /* ── PREFACE SOURCE MARKUP ── */
  const PREFACE_HTML = `
    <h2 class="preface-title">How This Book Works</h2>
    <p>
      Each conic is derived directly from its geometric locus definition in
      standard position, then shifted by $(h, k)$ and rotated by $\\theta$
      to reach any line $Ax + By = C$.
    </p>
    <h4>Notation Used Throughout</h4>
    <div class="notation-list">
      <div class="notation-row">
        <span class="notation-sym">$p$</span>
        <span class="notation-desc">Focal distance from vertex to focus (parabola)</span>
      </div>
      <div class="notation-row">
        <span class="notation-sym">$a, b$</span>
        <span class="notation-desc">Semi-major / transverse and semi-minor / conjugate axes</span>
      </div>
      <div class="notation-row">
        <span class="notation-sym">$c$</span>
        <span class="notation-desc">Distance from center to each focus</span>
      </div>
      <div class="notation-row">
        <span class="notation-sym">$(h, k)$</span>
        <span class="notation-desc">Translated vertex or center</span>
      </div>
      <div class="notation-row">
        <span class="notation-sym">$\\theta$</span>
        <span class="notation-desc">Counterclockwise rotation angle of the axes</span>
      </div>
      <div class="notation-row">
        <span class="notation-sym">$Ax + By = C$</span>
        <span class="notation-desc">Equation of a general axis line</span>
      </div>
      <div class="notation-row">
        <span class="notation-sym">$P, Q$</span>
        <span class="notation-desc">Coordinates along and perpendicular to $Ax + By = C$</span>
      </div>
    </div>
  `;

  /* ── KEEP THE SPREAD ON SMALL SCREENS ──
     The spread (explanation on the left page, its diagram on the right) is
     laid out for a book at least MIN_SPREAD_H tall. On a shorter screen the
     text would spill onto extra pages, each facing a blank one, and the
     pairing would come apart. Instead the book is laid out at
     MIN_SPREAD_H, keeping its shape, and scaled down to the space it has:
     the same pages, only smaller. */
  const MIN_SPREAD_H = 640;

  function fitBookToScreen() {
    bookEl.style.width = "";
    bookEl.style.height = "";
    bookEl.style.scale = "";
    if (isSingleMode) return;
    const w = bookEl.offsetWidth;
    const h = bookEl.offsetHeight;
    if (!h || h >= MIN_SPREAD_H) return;
    const s = h / MIN_SPREAD_H;
    bookEl.style.width = w / s + "px";
    bookEl.style.height = MIN_SPREAD_H + "px";
    bookEl.style.scale = String(s);
  }

  /* ── MEASURE LIVE PAGE-BODY GEOMETRY ──
     Layout sizes (offsetWidth/offsetHeight), not on-screen ones, so a
     scaled-down book paginates as it would at full size. */
  function measurePageBox() {
    const probe = document.createElement("div");
    probe.className = "leaf";
    probe.style.visibility = "hidden";
    probe.style.pointerEvents = "none";
    probe.innerHTML = `
      <div class="leaf-face leaf-front">
        <div class="page-inner">
          <div class="page-header"><span>Probe</span></div>
          <div class="page-body"></div>
          <div class="page-footer">1</div>
        </div>
      </div>
    `;
    bookEl.appendChild(probe);
    const body = probe.querySelector(".page-body");
    const width = body.offsetWidth;
    const height = body.offsetHeight;
    probe.remove();
    return {
      width: Math.max(200, Math.floor(width)),
      height: Math.max(220, Math.floor(height) - 6),
    };
  }

  function outerHeight(el) {
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return (
      rect.height +
      (parseFloat(cs.marginTop) || 0) +
      (parseFloat(cs.marginBottom) || 0)
    );
  }

  /* Group headings and lead-in paragraphs ending in ':' with the following block */
  function groupAtomicUnits(children) {
    const units = [];
    let i = 0;
    while (i < children.length) {
      const group = [children[i]];
      while (i < children.length - 1 && shouldKeepWithNext(children[i])) {
        i++;
        group.push(children[i]);
      }
      units.push(group);
      i++;
    }
    return units;
  }

  function shouldKeepWithNext(el) {
    const tag = el.tagName;
    if (tag === "H2" || tag === "H3" || tag === "H4") return true;
    if (tag === "P") {
      const txt = (el.textContent || "").trim();
      if (txt.endsWith(":")) return true;
    }
    return false;
  }

  /* Split an explicit list of already-measured child elements into non-overflowing pages */
  function splitNodesIntoPages(children, maxH) {
    if (!children.length) return [[]];

    const units = groupAtomicUnits(children);
    const resultPages = [];
    let curNodes = [];
    let curH = 0;

    units.forEach((unit) => {
      let unitH = 0;
      unit.forEach((el) => {
        unitH += outerHeight(el);
      });

      if (curNodes.length > 0 && curH + unitH > maxH) {
        resultPages.push(curNodes);
        curNodes = [];
        curH = 0;
      }

      if (curNodes.length === 0 && unitH > maxH && unit.length > 1) {
        unit.forEach((el) => {
          const h = outerHeight(el);
          if (curNodes.length > 0 && curH + h > maxH) {
            resultPages.push(curNodes);
            curNodes = [];
            curH = 0;
          }
          curNodes.push(el);
          curH += h;
        });
      } else {
        unit.forEach((el) => curNodes.push(el));
        curH += unitH;
      }
    });

    if (curNodes.length > 0) resultPages.push(curNodes);

    resultPages.forEach((nodes) => {
      const isSoloFigure = nodes.length === 1 && nodes[0].classList.contains("figure");
      nodes.forEach((n) => {
        if (n.classList.contains("figure")) {
          n.classList.toggle("figure-lg", isSoloFigure);
        }
      });
    });

    return resultPages;
  }

  function splitContainerIntoPages(container, maxH) {
    return splitNodesIntoPages(Array.from(container.children), maxH);
  }

  /* Convert small Roman numerals for frontmatter */
  function toRoman(n) {
    const vals = [
      [10, "x"],
      [9, "ix"],
      [5, "v"],
      [4, "iv"],
      [1, "i"],
    ];
    let out = "";
    let rem = n;
    for (const [v, s] of vals) {
      while (rem >= v) {
        out += s;
        rem -= v;
      }
    }
    return out;
  }

  /* ── DYNAMICALLY BUILD & PAGINATE ALL PAGES ── */
  async function buildPagesDynamic() {
    const chapters = window.CONIC_CHAPTERS || [];
    const box = measurePageBox();

    // Off-screen sandbox matching exact live page-body width & typography
    const sandbox = document.createElement("div");
    sandbox.className = "pagination-sandbox";

    function makeMeasureBody(html) {
      const wrap = document.createElement("div");
      wrap.className = "page-body";
      wrap.style.width = box.width + "px";
      wrap.style.display = "flex";
      wrap.style.flexDirection = "column";
      wrap.innerHTML = html;
      sandbox.appendChild(wrap);
      return wrap;
    }

    const prefaceBox = makeMeasureBody(PREFACE_HTML);

    const chapterInputs = chapters.map((ch) => ({
      chapter: ch,
      sections: ch.pages.map((sec) => ({
        sec,
        boxEl: makeMeasureBody(sec.html),
      })),
    }));

    document.body.appendChild(sandbox);

    // Typeset all math in the sandbox BEFORE measuring block heights
    if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
      try {
        await window.MathJax.typesetPromise([sandbox]);
      } catch (_) {}
    }

    // Paginate Preface
    const prefaceChunks = splitContainerIntoPages(prefaceBox, box.height);

    // Paginate all Chapters & record exact live page numbers for TOC
    let pageNum = 1;
    const numberedChapterPages = [];
    const tocGroups = [];

    chapterInputs.forEach(({ chapter: ch, sections }) => {
      const group = {
        label: ch.label,
        title: ch.title,
        startId: sections[0] ? sections[0].sec.id : ch.id,
        startPage: pageNum,
        items: [],
      };

      sections.forEach(({ sec, boxEl }) => {
        const startOfSec = pageNum;
        if (!sec.isChapterStart && sec.tocLabel) {
          group.items.push({
            id: sec.id,
            label: sec.tocLabel,
            pageNum: startOfSec,
          });
        }

        const allChildren = Array.from(boxEl.children);
        const explainChildren = allChildren.filter((el) => !el.classList.contains("figure"));
        const figureChildren = allChildren.filter((el) => el.classList.contains("figure"));
        figureChildren.forEach((fig) => fig.classList.add("figure-lg"));

        const expChunks = splitNodesIntoPages(explainChildren, box.height);

        if (!isSingleMode) {
          // 2-page spread rule: Left page explains, Right page shows the diagram
          expChunks.forEach((nodes, chunkIdx) => {
            const isFirstChunk = chunkIdx === 0;
            const isChapStart = Boolean(sec.isChapterStart && isFirstChunk);
            // Left (explanation) page
            numberedChapterPages.push({
              id: isFirstChunk ? sec.id : `${sec.id}--p${chunkIdx + 1}`,
              kind: "content",
              folio: String(pageNum++),
              chapterId: ch.id,
              isChapterStart: isChapStart,
              chapterTitle: isChapStart ? ch.label : ch.title,
              nodes,
            });
            // Facing Right (diagram) page
            const rightNodes = isFirstChunk ? figureChildren : [];
            numberedChapterPages.push({
              id: isFirstChunk ? `${sec.id}--fig` : `${sec.id}--p${chunkIdx + 1}-pad`,
              kind: "content",
              folio: String(pageNum++),
              chapterId: ch.id,
              isChapterStart: false,
              chapterTitle: ch.title,
              nodes: rightNodes,
            });
          });
        } else {
          // Mobile single-page mode: explanations followed directly by the section's diagram
          expChunks.forEach((nodes, chunkIdx) => {
            const isFirstChunk = chunkIdx === 0;
            const isChapStart = Boolean(sec.isChapterStart && isFirstChunk);
            numberedChapterPages.push({
              id: isFirstChunk ? sec.id : `${sec.id}--p${chunkIdx + 1}`,
              kind: "content",
              folio: String(pageNum++),
              chapterId: ch.id,
              isChapterStart: isChapStart,
              chapterTitle: isChapStart ? ch.label : ch.title,
              nodes,
            });
          });
          if (figureChildren.length) {
            numberedChapterPages.push({
              id: `${sec.id}--fig`,
              kind: "content",
              folio: String(pageNum++),
              chapterId: ch.id,
              isChapterStart: false,
              chapterTitle: ch.title,
              nodes: figureChildren,
            });
          }
        }
      });

      tocGroups.push(group);
    });

    // Build & dynamically paginate Table of Contents (with CONTENTS running header + Table of Contents heading)
    const tocTitleMeasure = makeMeasureBody(`<h2 class="toc-title">Table of Contents</h2>`);
    const tocTitleH = outerHeight(tocTitleMeasure.firstElementChild);
    const tocMaxH = box.height;

    const tocMeasureEl = makeMeasureBody(
      tocGroups
        .map(
          (g) => `
        <div class="toc-group">
          <button type="button" class="toc-chapter-btn" data-jump="${g.startId}">
            <span>${g.label}: ${g.title}</span>
            <span class="toc-dots"></span>
            <span class="toc-pg">${g.startPage}</span>
          </button>
          ${g.items
            .map(
              (item) => `
            <button type="button" class="toc-section-btn" data-jump="${item.id}">
              <span>${item.label}</span>
              <span class="toc-dots"></span>
              <span class="toc-pg">${item.pageNum}</span>
            </button>
          `
            )
            .join("")}
        </div>
      `
        )
        .join("")
    );

    const tocGroupEls = Array.from(tocMeasureEl.children);
    const tocPageChunks = [];
    let curToc = [];
    let curTocH = tocTitleH;
    tocGroupEls.forEach((gEl) => {
      const h = outerHeight(gEl) + 7;
      if (curToc.length > 0 && curTocH + h > tocMaxH) {
        tocPageChunks.push(curToc);
        curToc = [];
        curTocH = 0;
      }
      curToc.push(gEl);
      curTocH += h;
    });
    if (curToc.length > 0) tocPageChunks.push(curToc);

    // Detach live measured DOM nodes before cleaning up sandbox
    sandbox.remove();

    // Assemble final ordered page sequence
    const list = [];

    // 0: Front Cover (Leaf 0 Front)
    list.push({
      id: "cover",
      kind: "cover",
      folio: "",
      html: `
        <div class="cover-page" id="coverClickTarget" role="button" tabindex="0" aria-label="Open book">
          <div class="cover-border"></div>
          <div class="cover-top">
            <span>Class 12 Mathematics</span>
          </div>
          <div class="cover-art-wrap">
            <canvas id="coverCanvas"></canvas>
          </div>
          <div class="cover-title-block">
            <h1 class="cover-title">Conic Sections</h1>
            <p class="cover-subtitle">From Locus Definitions to Rotated Axes</p>
          </div>
        </div>
      `,
    });

    // Spread 1: Left = Preface (How This Book Works), Right = Table of Contents
    let romanIdx = 1;
    prefaceChunks.forEach((nodes, idx) => {
      list.push({
        id: idx === 0 ? "preface" : `preface--p${idx + 1}`,
        kind: "content",
        folio: toRoman(romanIdx++),
        chapterTitle: "Preface",
        nodes,
      });
    });

    // Ensure Contents starts on the facing right page in 2-page spread mode
    if (!isSingleMode && list.length % 2 === 1) {
      list.push({
        id: "preface-pad",
        kind: "content",
        folio: toRoman(romanIdx++),
        chapterTitle: "Preface",
        nodes: [],
      });
    }

    tocPageChunks.forEach((groupNodes, idx) => {
      const pageNodes = [];
      if (idx === 0) {
        const heading = document.createElement("h2");
        heading.className = "toc-title";
        heading.textContent = "Table of Contents";
        pageNodes.push(heading);
      }
      const tocWrap = document.createElement("div");
      tocWrap.className = "toc-list";
      groupNodes.forEach((n) => tocWrap.appendChild(n));
      pageNodes.push(tocWrap);
      list.push({
        id: idx === 0 ? "toc" : `toc--p${idx + 1}`,
        kind: "content",
        folio: toRoman(romanIdx++),
        chapterTitle: "Contents",
        nodes: pageNodes,
      });
    });

    // Ensure Chapter 1 (explanation) starts on a Left page (odd index in `list`) in 2-page spread mode
    if (!isSingleMode && list.length % 2 === 0) {
      list.push({
        id: "toc-pad",
        kind: "content",
        folio: toRoman(romanIdx++),
        chapterTitle: "Contents",
        nodes: [],
      });
    }

    // All dynamically paginated Left=Explanation / Right=Diagram chapter spreads
    numberedChapterPages.forEach((p) => list.push(p));

    // In 2-page spread mode, ensure Back Cover lands on the back of the final leaf
    if (!isSingleMode && list.length % 2 === 0) {
      list.push({
        id: "colophon",
        kind: "endpaper",
        folio: "",
        html: `<div class="endpaper-page"></div>`,
      });
    }

    // Back Cover (empty leather cover)
    list.push({
      id: "back-cover",
      kind: "back-cover",
      folio: "",
      html: `<div class="back-cover-page" id="backCoverClickTarget" role="button" tabindex="0" aria-label="Previous page"></div>`,
    });

    return list;
  }

  /* ── RENDER ONE PAGE FACE ── */
  function createFace(page, side, facingPage) {
    const face = document.createElement("div");
    face.className = `leaf-face leaf-${side}`;

    if (!page) return face;

    face.dataset.pageId = page.id;

    if (page.kind === "cover" || page.kind === "back-cover") {
      face.classList.add("is-hardcover");
      face.innerHTML = page.html;
      return face;
    }

    if (page.kind === "endpaper") {
      face.innerHTML = page.html;
      addHotspot(face, side);
      return face;
    }

    // Running header rules for 2-page spreads:
    // 1. Right page: omit when facing left page belongs to the same chapter/section.
    // 2. Left page: omit when chapter m ends here and a new chapter n starts on the facing right page.
    let headerText = page.chapterTitle || "";
    if (!isSingleMode && facingPage && facingPage.kind === "content") {
      if (side === "front") {
        const sameSection =
          (page.chapterId && facingPage.chapterId === page.chapterId) ||
          facingPage.chapterTitle === page.chapterTitle;
        if (sameSection) headerText = "";
      } else if (side === "back") {
        if (
          page.chapterId &&
          facingPage.isChapterStart &&
          facingPage.chapterId !== page.chapterId
        ) {
          headerText = "";
        }
      }
    }

    const headerMarkup = page.hideHeader
      ? ""
      : `<div class="page-header"><span>${headerText}</span></div>`;

    face.innerHTML = `
      <div class="page-inner">
        ${headerMarkup}
        <div class="page-body"></div>
        <div class="page-footer">${page.folio}</div>
      </div>
    `;

    const bodyEl = face.querySelector(".page-body");
    if (page.nodes) {
      page.nodes.forEach((node) => bodyEl.appendChild(node));
    } else if (page.html) {
      bodyEl.innerHTML = page.html;
    }

    addHotspot(face, side);
    return face;
  }

  function addHotspot(face, side) {
    if (isSingleMode) {
      const prevSpot = document.createElement("button");
      prevSpot.type = "button";
      prevSpot.className = "page-hotspot prev";
      prevSpot.setAttribute("aria-label", "Previous page");
      prevSpot.addEventListener("click", () => turnPrev());
      const nextSpot = document.createElement("button");
      nextSpot.type = "button";
      nextSpot.className = "page-hotspot next";
      nextSpot.setAttribute("aria-label", "Next page");
      nextSpot.addEventListener("click", () => turnNext());
      face.appendChild(prevSpot);
      face.appendChild(nextSpot);
    } else {
      const spot = document.createElement("button");
      spot.type = "button";
      spot.className = `page-hotspot ${side === "front" ? "next" : "prev"}`;
      spot.setAttribute("aria-label", side === "front" ? "Next page" : "Previous page");
      spot.addEventListener("click", () => (side === "front" ? turnNext() : turnPrev()));
      face.appendChild(spot);
    }
  }

  /* ── MOUNT PHYSICAL LEAVES INTO THE BOOK ── */
  async function mountBook(preservePageId) {
    const gen = ++mountGen;
    clearFlipTimers();
    isSingleMode = window.innerWidth < SINGLE_BREAKPOINT;
    bookEl.classList.toggle("single-mode", isSingleMode);
    fitBookToScreen();

    const builtPages = await buildPagesDynamic();
    if (gen !== mountGen) return; // Superseded by a newer resize/MathJax mount

    pages = builtPages;
    leaves = [];
    pageIdToLeaf = {};

    bookEl.querySelectorAll(".leaf").forEach((el) => el.remove());

    if (isSingleMode) {
      pages.forEach((pg, idx) => {
        const leaf = document.createElement("div");
        leaf.className = "leaf";
        leaf.appendChild(createFace(pg, "front", null));
        leaf.appendChild(createFace(null, "back", null));
        bookEl.appendChild(leaf);
        leaves.push(leaf);
        pageIdToLeaf[pg.id] = idx;
      });
    } else {
      for (let i = 0; i < pages.length; i += 2) {
        const leafIdx = i / 2;
        const frontPg = pages[i];
        const backPg = pages[i + 1] || null;
        const facingLeftPg = i > 0 ? pages[i - 1] : null;
        const facingRightPg = pages[i + 2] || null;
        const leaf = document.createElement("div");
        leaf.className = "leaf";
        leaf.appendChild(createFace(frontPg, "front", facingLeftPg));
        leaf.appendChild(createFace(backPg, "back", facingRightPg));
        bookEl.appendChild(leaf);
        leaves.push(leaf);

        if (frontPg) pageIdToLeaf[frontPg.id] = leafIdx;
        if (backPg) pageIdToLeaf[backPg.id] = leafIdx + 1;
      }
    }

    // Bind cover open, back-cover turn-back & TOC jump buttons
    const coverTarget = document.getElementById("coverClickTarget");
    if (coverTarget) {
      coverTarget.addEventListener("click", () => turnNext());
      coverTarget.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          turnNext();
        }
      });
    }

    const backCoverTarget = document.getElementById("backCoverClickTarget");
    if (backCoverTarget) {
      backCoverTarget.addEventListener("click", () => turnPrev());
      backCoverTarget.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          turnPrev();
        }
      });
    }

    bookEl.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        jumpToId(btn.dataset.jump);
      });
    });

    // Resolve preservePageId (fallback to base section id if a continuation page disappeared after resize)
    let targetIdx = 0;
    if (preservePageId) {
      const baseId = preservePageId.replace(/--p\d+$/, "");
      if (pageIdToLeaf[preservePageId] !== undefined) {
        targetIdx = pageIdToLeaf[preservePageId];
      } else if (pageIdToLeaf[baseId] !== undefined) {
        targetIdx = pageIdToLeaf[baseId];
      }
    }
    setSpreadInstant(targetIdx);

    requestAnimationFrame(() => {
      if (window.ConicFigures) window.ConicFigures.drawAll();
    });
  }

  function maxSpread() {
    return isSingleMode ? leaves.length - 1 : leaves.length;
  }

  function clearFlipTimers() {
    flipTimers.forEach((id) => clearTimeout(id));
    flipTimers = [];
  }

  function applyRestingZIndices() {
    const N = leaves.length;
    leaves.forEach((leaf, i) => {
      leaf.classList.remove("turning");
      leaf.style.zIndex = i < current ? i + 1 : N - i;
    });
  }

  function setSpreadInstant(target) {
    clearFlipTimers();
    current = Math.max(0, Math.min(target, maxSpread()));
    leaves.forEach((leaf, i) => {
      leaf.classList.add("instant");
      leaf.classList.toggle("flipped", i < current);
    });
    applyRestingZIndices();
    void bookEl.offsetWidth;
    leaves.forEach((leaf) => leaf.classList.remove("instant"));
    updateUI();
  }

  /* ── ANIMATED 3D PAGE FLIP ── */
  function goToSpread(target) {
    const clamped = Math.max(0, Math.min(target, maxSpread()));
    if (clamped === current) return;

    clearFlipTimers();
    const old = current;
    const forward = clamped > old;
    const N = leaves.length;
    const dist = Math.abs(clamped - old);

    const MAX_ANIM = 3;
    const animIndices = [];

    if (forward) {
      const snapEnd = dist > MAX_ANIM ? clamped - MAX_ANIM : old;
      for (let i = old; i < snapEnd; i++) {
        leaves[i].classList.add("instant", "flipped");
      }
      if (snapEnd > old) {
        void bookEl.offsetWidth;
        for (let i = old; i < snapEnd; i++) {
          leaves[i].classList.remove("instant");
        }
      }
      for (let i = snapEnd; i < clamped; i++) animIndices.push(i);
    } else {
      const snapStart = dist > MAX_ANIM ? clamped + MAX_ANIM : old;
      for (let i = old - 1; i >= snapStart; i--) {
        leaves[i].classList.add("instant");
        leaves[i].classList.remove("flipped");
      }
      if (snapStart < old) {
        void bookEl.offsetWidth;
        for (let i = old - 1; i >= snapStart; i--) {
          leaves[i].classList.remove("instant");
        }
      }
      for (let i = snapStart - 1; i >= clamped; i--) animIndices.push(i);
    }

    current = clamped;
    updateUI();

    const stagger = animIndices.length > 1 ? 85 : 0;

    animIndices.forEach((leafIdx, step) => {
      const leaf = leaves[leafIdx];
      const startDelay = step * stagger;

      const tStart = setTimeout(() => {
        leaf.classList.add("turning");
        leaf.style.zIndex = N + 30 - step;
        leaf.classList.toggle("flipped", forward);

        const tMid = setTimeout(() => {
          leaf.style.zIndex = N + 10 + step;
        }, FLIP_MS * 0.48);
        flipTimers.push(tMid);
      }, startDelay);
      flipTimers.push(tStart);
    });

    const totalMs = (animIndices.length - 1) * stagger + FLIP_MS + 40;
    const tDone = setTimeout(() => {
      applyRestingZIndices();
    }, totalMs);
    flipTimers.push(tDone);
  }

  function turnNext() {
    goToSpread(current + 1);
  }

  function turnPrev() {
    goToSpread(current - 1);
  }

  function jumpToId(id) {
    if (pageIdToLeaf[id] !== undefined) {
      goToSpread(pageIdToLeaf[id]);
    }
  }

  function currentAnchorId() {
    if (isSingleMode) {
      return pages[current] ? pages[current].id : "cover";
    }
    if (current === 0) return "cover";
    if (current === leaves.length) return "back-cover";
    const rightPg = pages[current * 2];
    const leftPg = pages[current * 2 - 1];
    return (rightPg && rightPg.id) || (leftPg && leftPg.id) || "cover";
  }

  /* ── SYNC BOOK CLASSES, TOOLBAR & URL HASH ── */
  function updateUI() {
    const max = maxSpread();
    bookEl.classList.toggle("is-cover", current === 0);
    bookEl.classList.toggle("is-back-cover", current === max);

    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current === max;

    if (indicatorEl) {
      if (current === 0) {
        indicatorEl.textContent = "Cover";
      } else if (current === max) {
        indicatorEl.textContent = "Back Cover";
      } else if (isSingleMode) {
        const pg = pages[current];
        indicatorEl.textContent = pg.folio
          ? `Page ${pg.folio}`
          : pg.id === "toc"
            ? "Contents"
            : "Cover";
      } else {
        const leftPg = pages[current * 2 - 1];
        const rightPg = pages[current * 2];
        const lf = leftPg && leftPg.folio;
        const rf = rightPg && rightPg.folio;
        if (lf && rf) indicatorEl.textContent = `Pages ${lf}–${rf}`;
        else if (rf) indicatorEl.textContent = rightPg.id === "toc" ? "Contents" : `Page ${rf}`;
        else if (lf) indicatorEl.textContent = `Page ${lf}`;
        else indicatorEl.textContent = "Spread";
      }
    }

    const anchor = currentAnchorId();
    if (anchor && window.location.hash !== "#" + anchor) {
      try {
        history.replaceState(null, "", "#" + anchor);
      } catch (_) {}
    }
  }

  /* ── EVENTS ── */
  if (prevBtn) prevBtn.addEventListener("click", turnPrev);
  if (nextBtn) nextBtn.addEventListener("click", turnNext);
  if (tocBtn) tocBtn.addEventListener("click", () => jumpToId("toc"));

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setCookie(THEME_COOKIE, next, 365);
      applyTheme(next);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      turnNext();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      turnPrev();
    } else if (e.key === "Home") {
      e.preventDefault();
      jumpToId("cover");
    } else if (e.key === "End") {
      e.preventDefault();
      goToSpread(maxSpread());
    } else if (e.key === "t" || e.key === "T") {
      jumpToId("toc");
    }
  });

  // Touch swipe to flip pages
  bookEl.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  bookEl.addEventListener(
    "touchend",
    (e) => {
      if (touchStartX === null || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) turnNext();
        else turnPrev();
      }
    },
    { passive: true }
  );

  // Re-paginate dynamically whenever viewport size changes
  let resizeTimer = null;
  let lastW = window.innerWidth;
  let lastH = window.innerHeight;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (
        Math.abs(window.innerWidth - lastW) > 8 ||
        Math.abs(window.innerHeight - lastH) > 8
      ) {
        lastW = window.innerWidth;
        lastH = window.innerHeight;
        mountBook(currentAnchorId());
      }
    }, 160);
  });

  window.addEventListener("hashchange", () => {
    const id = window.location.hash.replace(/^#/, "");
    if (id && pageIdToLeaf[id] !== undefined) {
      goToSpread(pageIdToLeaf[id]);
    }
  });

  // Re-paginate accurately once MathJax finishes bootstrapping
  window.addEventListener("mathjax-ready", () => {
    mountBook(currentAnchorId());
  });

  // Also re-paginate once web fonts finish loading so text wrapping metrics are exact
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (window.MathJax && typeof window.MathJax.typesetPromise === "function") {
        mountBook(currentAnchorId());
      }
    });
  }

  // Boot
  initTheme();
  const initialHash = window.location.hash.replace(/^#/, "");
  mountBook(initialHash || "cover");
})();
