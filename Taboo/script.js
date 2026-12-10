(() => {
  "use strict";

  const PI = Math.PI;
  const PI_STR = "3.141592653589793";
  const MC_SE_COEFF = 4 * Math.sqrt((PI / 4) * (1 - PI / 4)); // ≈ 1.64219

  const LANDMARKS = [3, 4, 6, 12, 24, 48, 96, 200, 1000];
  const SHAPE_NAMES = {
    3: "triangle",
    4: "square",
    5: "pentagon",
    6: "hexagon",
    7: "heptagon",
    8: "octagon",
    9: "nonagon",
    10: "decagon",
    12: "dodecagon",
    16: "hexadecagon",
    20: "icosagon",
    24: "icositetragon",
    48: "48-gon",
    96: "96-gon",
  };

  const COLORS = {
    paperBright: "#fbf8f2",
    ink: "#1b1916",
    ink2: "#524d45",
    ink3: "#8a8275",
    rule: "rgba(27, 25, 22, 0.13)",
    ruleMid: "rgba(27, 25, 22, 0.28)",
    geo: "#b83a24",
    geoFill: "rgba(184, 58, 36, 0.09)",
    geoWedge: "rgba(184, 58, 36, 0.18)",
    geoSpoke: "rgba(184, 58, 36, 0.25)",
    mc: "#1d5777",
    mcDotIn: "rgba(29, 87, 119, 0.68)",
    mcDotOut: "rgba(138, 130, 117, 0.42)",
    ochre: "#8b6a1e",
    ochreFill: "rgba(139, 106, 30, 0.10)",
  };

  /* ── Utilities ── */
  function polyAreaIn(n) {
    return (n * Math.sin((2 * PI) / n)) / 2;
  }

  function polyAreaOut(n) {
    return n * Math.tan(PI / n);
  }

  function shapeLabel(n) {
    return SHAPE_NAMES[n] || n + "-gon";
  }

  // Logarithmic slider mapping: s in [0..1000] <-> n in [3..1000]
  const LOG_MIN = Math.log(3);
  const LOG_MAX = Math.log(1000);

  function sliderToN(s) {
    const t = Math.max(0, Math.min(1, s / 1000));
    return Math.max(3, Math.min(1000, Math.round(Math.exp(LOG_MIN + t * (LOG_MAX - LOG_MIN)))));
  }

  function nToSlider(n) {
    const clamped = Math.max(3, Math.min(1000, n));
    return Math.round(((Math.log(clamped) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000);
  }

  // Highlights matching leading digits against true π
  function formatMatchedPi(val) {
    if (val == null || !Number.isFinite(val)) {
      return '<span class="digit-miss">-</span>';
    }
    const str = val.toFixed(6);
    let matchLen = 0;
    while (matchLen < str.length && str[matchLen] === PI_STR[matchLen]) {
      matchLen++;
    }
    const matched = str.slice(0, matchLen);
    const rest = str.slice(matchLen);
    return `<span class="digit-match">${matched}</span><span class="digit-miss">${rest}</span>`;
  }

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  }

  /* ══════════════════ STATE ══════════════════ */
  const state = {
    view: "geo",
    chartMode: "value",

    // Plate I: Geometry
    n: 3,
    showWedges: true,
    showOuter: false,
    geoPlaying: false,
    geoAnimRaf: null,
    geoAnimStart: 0,
    geoAnimStartSlider: 0,

    // Plate II: Monte Carlo
    mcRunning: false,
    mcRaf: null,
    mcSpeed: 150,
    mcTotal: 0,
    mcInside: 0,
    mcBest: null,
    mcBestAt: 0,
    mcLastDart: null, // { rx, ry, inside, time }
    mcHover: null, // { rx, ry }
    mcStoredPts: new Float32Array(26000 * 2),
    mcStoredCount: 0,
    mcHistory: [], // [{ n, est, err }]
    mcNextLogN: 1,
    mcDotCanvas: document.createElement("canvas"),
    mcDotW: 0,
    mcDotH: 0,
  };

  /* ══════════════════ DOM REFS ══════════════════ */
  const $ = (id) => document.getElementById(id);
  const spreadEl = $("spread");

  const geoCanvas = $("geo-canvas");
  const geoFrame = $("geo-frame");
  const geoSlider = $("geo-slider");
  const geoNVal = $("geo-n-val");
  const geoPiEl = $("geo-pi");
  const geoShapeEl = $("geo-shape");
  const geoErrEl = $("geo-err");
  const geoCornerTL = $("geo-corner-tl");
  const geoCornerBR = $("geo-corner-br");
  const geoRatioEl = $("geo-ratio");
  const geoBoundNote = $("geo-bound-note");
  const geoPlayBtn = $("geo-play");
  const geoWedgesCb = $("geo-wedges");
  const geoOuterCb = $("geo-outer");
  const geoTbody = $("geo-tbody");

  const mcCanvas = $("mc-canvas");
  const mcFrame = $("mc-frame");
  const mcPiEl = $("mc-pi");
  const mcTotalEl = $("mc-total");
  const mcErrEl = $("mc-err");
  const mcCornerTL = $("mc-corner-tl");
  const mcCornerBR = $("mc-corner-br");
  const mcRatioEl = $("mc-ratio");
  const mcBestEl = $("mc-best");
  const mcPlayBtn = $("mc-play");

  const convCanvas = $("conv-canvas");
  const legPi = $("leg-pi");
  const legExtra = $("leg-extra");

  /* ══════════════════ PLATE I: GEOMETRY ══════════════════ */
  function setGeoN(n, syncSlider = true) {
    const clamped = Math.max(3, Math.min(1000, Math.round(n)));
    state.n = clamped;
    if (syncSlider) geoSlider.value = nToSlider(clamped);
    geoNVal.textContent = clamped;

    const areaIn = polyAreaIn(clamped);
    const areaOut = polyAreaOut(clamped);
    const err = Math.abs(PI - areaIn);
    const angleDeg = 360 / clamped;

    geoPiEl.innerHTML = formatMatchedPi(areaIn);
    geoShapeEl.textContent = shapeLabel(clamped);
    geoErrEl.textContent = err < 0.0001 ? err.toExponential(2) : err.toFixed(6);
    geoCornerTL.textContent = `n = ${clamped} · θ = ${angleDeg >= 10 ? angleDeg.toFixed(1) : angleDeg.toFixed(2)}°`;
    geoRatioEl.textContent = ((areaIn / PI) * 100).toFixed(2) + "%";

    if (state.showOuter) {
      geoBoundNote.innerHTML = `<strong>${areaIn.toFixed(5)}</strong> &lt; π &lt; <strong>${areaOut.toFixed(5)}</strong>`;
    } else {
      geoBoundNote.textContent = `inscribed bound (toggle upper bound to squeeze π)`;
    }

    document.querySelectorAll(".mile-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.n) === clamped);
    });

    drawGeoCanvas();
    renderLedger();
    drawConvergenceChart();
  }

  function drawGeoCanvas() {
    if (state.view === "mc") return;
    const { ctx, w, h } = setupCanvas(geoCanvas);
    ctx.clearRect(0, 0, w, h);

    const n = state.n;
    const cx = w / 2;
    const cy = h / 2;

    // When showing circumscribed polygon, scale smoothly so even n=3 (outer radius = 2r) fits cleanly
    const outerFactor = state.showOuter ? 1 / Math.cos(PI / n) : 1;
    const maxOuter = Math.min(outerFactor, 2.02);
    const baseRadius = Math.min(w, h) * 0.415;
    const r = state.showOuter ? Math.min(baseRadius, (Math.min(w, h) * 0.435) / maxOuter) : baseRadius;

    // Subtle drafting crosshair & axes
    ctx.save();
    ctx.strokeStyle = COLORS.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.12, cy);
    ctx.lineTo(cx + r * 1.12, cy);
    ctx.moveTo(cx, cy - r * 1.12);
    ctx.lineTo(cx, cy + r * 1.12);
    ctx.stroke();

    // Circumscribed n-gon (upper bound)
    if (state.showOuter) {
      const rOut = r / Math.cos(PI / n);
      const rotOffset = PI / n - PI / 2;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (2 * PI * i) / n + rotOffset;
        const x = cx + rOut * Math.cos(a);
        const y = cy + rOut * Math.sin(a);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = COLORS.ochreFill;
      ctx.fill();
      ctx.strokeStyle = COLORS.ochre;
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Target unit circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * PI);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.35;
    ctx.stroke();

    // Compute inscribed polygon vertices
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (2 * PI * i) / n - PI / 2;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }

    // Inscribed polygon fill
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = COLORS.geoFill;
    ctx.fill();

    // Wedge decomposition & single highlighted triangle
    if (state.showWedges) {
      // Highlight one wedge (between vertex 0 and vertex 1)
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.closePath();
      ctx.fillStyle = COLORS.geoWedge;
      ctx.fill();

      // Radial spokes (only when visually legible, n <= 60)
      if (n <= 60) {
        ctx.strokeStyle = COLORS.geoSpoke;
        ctx.lineWidth = n <= 16 ? 0.95 : 0.6;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          ctx.moveTo(cx, cy);
          ctx.lineTo(pts[i][0], pts[i][1]);
        }
        ctx.stroke();
      }

      // Angle arc & labels on the highlighted wedge for n <= 18
      if (n <= 18) {
        const arcR = Math.min(34, r * 0.28);
        const a0 = -PI / 2;
        const a1 = a0 + (2 * PI) / n;
        ctx.beginPath();
        ctx.arc(cx, cy, arcR, a0, a1);
        ctx.strokeStyle = COLORS.geo;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // θ label
        const midA = (a0 + a1) / 2;
        const lblR = arcR + 14;
        ctx.font = 'italic 12px "Newsreader", Georgia, serif';
        ctx.fillStyle = COLORS.geo;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("θ", cx + lblR * Math.cos(midA), cy + lblR * Math.sin(midA));

        // r = 1 label along the vertical radius
        ctx.font = 'italic 11.5px "Newsreader", Georgia, serif';
        ctx.fillStyle = COLORS.ink2;
        ctx.textAlign = "right";
        ctx.fillText("r = 1", cx - 7, cy - r * 0.52);
      }
    }

    // Inscribed polygon perimeter
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.strokeStyle = COLORS.geo;
    ctx.lineWidth = n > 120 ? 1.5 : 1.9;
    ctx.stroke();

    // Vertex pins (for low n)
    if (n <= 28) {
      ctx.fillStyle = COLORS.paperBright;
      ctx.strokeStyle = COLORS.geo;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(pts[i][0], pts[i][1], 2.7, 0, 2 * PI);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Center pin
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, 2 * PI);
    ctx.fillStyle = COLORS.ink;
    ctx.fill();

    ctx.restore();
  }

  function stopGeoAnim() {
    state.geoPlaying = false;
    if (state.geoAnimRaf) cancelAnimationFrame(state.geoAnimRaf);
    state.geoAnimRaf = null;
    geoPlayBtn.textContent = "Animate";
  }

  function toggleGeoAnim() {
    if (state.geoPlaying) {
      stopGeoAnim();
      return;
    }
    if (state.n >= 1000) setGeoN(3);
    state.geoPlaying = true;
    geoPlayBtn.textContent = "Pause";
    state.geoAnimStart = performance.now();
    state.geoAnimStartSlider = nToSlider(state.n);
    const duration = 6800 * ((1000 - state.geoAnimStartSlider) / 1000);

    function tick(now) {
      if (!state.geoPlaying) return;
      const elapsed = now - state.geoAnimStart;
      const p = duration <= 0 ? 1 : Math.min(1, elapsed / duration);
      // Smooth ease-in-out slightly weighted so early polygons are readable
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const s = state.geoAnimStartSlider + (1000 - state.geoAnimStartSlider) * eased;
      const nextN = sliderToN(s);
      if (nextN !== state.n) setGeoN(nextN);
      else geoSlider.value = Math.round(s);

      if (p >= 1) {
        setGeoN(1000);
        stopGeoAnim();
      } else {
        state.geoAnimRaf = requestAnimationFrame(tick);
      }
    }
    state.geoAnimRaf = requestAnimationFrame(tick);
  }

  // Drag horizontally on the geometry plate to scrub sides
  let geoDragging = false;
  let geoDragStartX = 0;
  let geoDragStartSlider = 0;

  geoFrame.addEventListener("pointerdown", (e) => {
    stopGeoAnim();
    geoDragging = true;
    geoDragStartX = e.clientX;
    geoDragStartSlider = Number(geoSlider.value);
    geoFrame.setPointerCapture(e.pointerId);
    geoCornerBR.textContent = "scrubbing…";
  });

  geoFrame.addEventListener("pointermove", (e) => {
    if (!geoDragging) return;
    const dx = e.clientX - geoDragStartX;
    const nextSlider = Math.max(0, Math.min(1000, geoDragStartSlider + dx * 2.1));
    geoSlider.value = Math.round(nextSlider);
    const nextN = sliderToN(nextSlider);
    if (nextN !== state.n) setGeoN(nextN, false);
  });

  function endGeoDrag() {
    if (!geoDragging) return;
    geoDragging = false;
    geoCornerBR.textContent = "drag ↔ to scrub sides";
  }
  geoFrame.addEventListener("pointerup", endGeoDrag);
  geoFrame.addEventListener("pointercancel", endGeoDrag);

  /* ══════════════════ PLATE II: MONTE CARLO ══════════════════ */
  function getMCPlotBounds(w, h) {
    const pad = Math.round(Math.min(w, h) * 0.085);
    const side = Math.min(w, h) - pad * 2;
    const x0 = (w - side) / 2;
    const y0 = (h - side) / 2;
    return { x0, y0, side };
  }

  function rebuildMCDotLayer() {
    const rect = mcCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);

    state.mcDotCanvas.width = pw;
    state.mcDotCanvas.height = ph;
    state.mcDotW = w;
    state.mcDotH = h;

    const dctx = state.mcDotCanvas.getContext("2d");
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dctx.clearRect(0, 0, w, h);

    const { x0, y0, side } = getMCPlotBounds(w, h);
    const dotR = state.mcStoredCount > 6000 ? 1.0 : 1.35;

    for (let i = 0; i < state.mcStoredCount; i++) {
      const rx = state.mcStoredPts[i * 2];
      const ry = state.mcStoredPts[i * 2 + 1];
      const inside = rx * rx + ry * ry <= 1;
      const px = x0 + ((rx + 1) / 2) * side;
      const py = y0 + ((1 - ry) / 2) * side;
      dctx.fillStyle = inside ? COLORS.mcDotIn : COLORS.mcDotOut;
      dctx.fillRect(px - dotR, py - dotR, dotR * 2, dotR * 2);
    }
  }

  function plotDotOnLayer(rx, ry, inside) {
    const rect = mcCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (state.mcDotW !== w || state.mcDotH !== h || state.mcDotCanvas.width === 0) {
      rebuildMCDotLayer();
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const dctx = state.mcDotCanvas.getContext("2d");
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const { x0, y0, side } = getMCPlotBounds(w, h);
    const px = x0 + ((rx + 1) / 2) * side;
    const py = y0 + ((1 - ry) / 2) * side;
    const dotR = state.mcTotal > 8000 ? 0.95 : 1.3;
    dctx.fillStyle = inside ? COLORS.mcDotIn : COLORS.mcDotOut;
    dctx.fillRect(px - dotR, py - dotR, dotR * 2, dotR * 2);
  }

  function drawMCCanvas() {
    if (state.view === "geo") return;
    const { ctx, w, h } = setupCanvas(mcCanvas);
    ctx.clearRect(0, 0, w, h);

    const { x0, y0, side } = getMCPlotBounds(w, h);
    const cx = x0 + side / 2;
    const cy = y0 + side / 2;
    const r = side / 2;

    // Subtle coordinate axes inside square
    ctx.save();
    ctx.strokeStyle = COLORS.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, cy);
    ctx.lineTo(x0 + side, cy);
    ctx.moveTo(cx, y0);
    ctx.lineTo(cx, y0 + side);
    ctx.stroke();

    // Blit accumulated stippled dot bitmap
    if (state.mcDotCanvas.width > 0) {
      ctx.drawImage(state.mcDotCanvas, 0, 0, w, h);
    }

    // Square boundary [-1, 1]^2
    ctx.strokeStyle = COLORS.ruleMid;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(x0, y0, side, side);

    // Inscribed unit circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * PI);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 1.35;
    ctx.stroke();

    // Coordinate tick annotations
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillStyle = COLORS.ink3;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("-1", x0, y0 + side + 5);
    ctx.fillText("0", cx, y0 + side + 5);
    ctx.fillText("+1", x0 + side, y0 + side + 5);

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("+1", x0 - 6, y0);
    ctx.fillText("0", x0 - 6, cy);
    ctx.fillText("-1", x0 - 6, y0 + side);

    // Highlight single recent dart when stepping manually or running slowly
    if (state.mcLastDart && (performance.now() - state.mcLastDart.time < 900 || state.mcTotal <= 50)) {
      const { rx, ry, inside } = state.mcLastDart;
      const px = x0 + ((rx + 1) / 2) * side;
      const py = y0 + ((1 - ry) / 2) * side;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, 2 * PI);
      ctx.strokeStyle = inside ? COLORS.mc : COLORS.ink2;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, 2 * PI);
      ctx.fillStyle = inside ? COLORS.mc : COLORS.ink2;
      ctx.fill();
    }

    // Interactive hover reticle
    if (state.mcHover) {
      const { rx, ry } = state.mcHover;
      const px = x0 + ((rx + 1) / 2) * side;
      const py = y0 + ((1 - ry) / 2) * side;
      const dist2 = rx * rx + ry * ry;
      const inside = dist2 <= 1;

      ctx.strokeStyle = inside ? "rgba(29, 87, 119, 0.32)" : "rgba(27, 25, 22, 0.22)";
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x0, py);
      ctx.lineTo(x0 + side, py);
      ctx.moveTo(px, y0);
      ctx.lineTo(px, y0 + side);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, 2 * PI);
      ctx.fillStyle = inside ? COLORS.mc : COLORS.ink3;
      ctx.fill();
    }

    ctx.restore();
  }

  function throwDarts(count) {
    const maxStored = state.mcStoredPts.length / 2;
    let lastRx = 0,
      lastRy = 0,
      lastIn = false;

    for (let i = 0; i < count; i++) {
      const rx = Math.random() * 2 - 1;
      const ry = Math.random() * 2 - 1;
      const inside = rx * rx + ry * ry <= 1;
      if (inside) state.mcInside++;
      state.mcTotal++;

      // Store up to 26,000 coordinates for crisp resize replay, and thin drawing after 80k so texture stays visible
      if (state.mcStoredCount < maxStored) {
        state.mcStoredPts[state.mcStoredCount * 2] = rx;
        state.mcStoredPts[state.mcStoredCount * 2 + 1] = ry;
        state.mcStoredCount++;
        plotDotOnLayer(rx, ry, inside);
      } else if (state.mcTotal < 80000 || state.mcTotal % 4 === 0) {
        plotDotOnLayer(rx, ry, inside);
      }

      // Record logarithmically spaced history points for Plate III
      if (state.mcTotal >= state.mcNextLogN) {
        const est = (4 * state.mcInside) / state.mcTotal;
        state.mcHistory.push({
          n: state.mcTotal,
          est,
          err: Math.abs(est - PI),
        });
        state.mcNextLogN =
          state.mcTotal < 30
            ? state.mcTotal + 1
            : state.mcTotal < 200
              ? state.mcTotal + 5
              : Math.max(state.mcTotal + 1, Math.round(state.mcTotal * 1.045));
      }

      lastRx = rx;
      lastRy = ry;
      lastIn = inside;
    }

    const est = (4 * state.mcInside) / state.mcTotal;
    const err = Math.abs(est - PI);
    if (state.mcBest === null || err < Math.abs(state.mcBest - PI)) {
      state.mcBest = est;
      state.mcBestAt = state.mcTotal;
    }

    if (count <= 100) {
      state.mcLastDart = { rx: lastRx, ry: lastRy, inside: lastIn, time: performance.now() };
    } else {
      state.mcLastDart = null;
    }

    updateMCReadout(est, err);
    drawMCCanvas();
    drawConvergenceChart();
  }

  function updateMCReadout(est, err) {
    if (state.mcTotal === 0) {
      mcPiEl.innerHTML = '<span class="digit-miss">-</span>';
      mcTotalEl.textContent = "0";
      mcErrEl.textContent = "-";
      mcCornerTL.textContent = "0 inside · 0 total";
      mcRatioEl.textContent = "-";
      mcBestEl.textContent = "-";
      return;
    }
    mcPiEl.innerHTML = formatMatchedPi(est);
    mcTotalEl.textContent = state.mcTotal.toLocaleString();
    mcErrEl.textContent = err < 0.0001 ? err.toExponential(2) : err.toFixed(6);
    mcCornerTL.textContent = `${state.mcInside.toLocaleString()} inside · ${state.mcTotal.toLocaleString()} total`;
    mcRatioEl.textContent = (state.mcInside / state.mcTotal).toFixed(4);
    mcBestEl.textContent = `${state.mcBest.toFixed(5)} @ ${state.mcBestAt.toLocaleString()}`;
  }

  function stopMC() {
    state.mcRunning = false;
    if (state.mcRaf) cancelAnimationFrame(state.mcRaf);
    state.mcRaf = null;
    mcPlayBtn.textContent = state.mcTotal > 0 ? "Resume" : "Throw darts";
  }

  function toggleMC() {
    if (state.mcRunning) {
      stopMC();
      return;
    }
    if (state.mcTotal >= 1000000) {
      resetMC();
    }
    state.mcRunning = true;
    mcPlayBtn.textContent = "Pause";

    function loop() {
      if (!state.mcRunning) return;
      const remaining = 1000000 - state.mcTotal;
      const batch = Math.min(state.mcSpeed, remaining);
      if (batch > 0) throwDarts(batch);
      if (state.mcTotal >= 1000000) {
        state.mcRunning = false;
        mcPlayBtn.textContent = "Restart";
        return;
      }
      state.mcRaf = requestAnimationFrame(loop);
    }
    state.mcRaf = requestAnimationFrame(loop);
  }

  function resetMC() {
    stopMC();
    state.mcTotal = 0;
    state.mcInside = 0;
    state.mcBest = null;
    state.mcBestAt = 0;
    state.mcLastDart = null;
    state.mcStoredCount = 0;
    state.mcHistory = [];
    state.mcNextLogN = 1;
    rebuildMCDotLayer();
    updateMCReadout(null, null);
    mcPlayBtn.textContent = "Throw darts";
    drawMCCanvas();
    drawConvergenceChart();
  }

  // Hover coordinate readout on dartboard
  mcFrame.addEventListener("pointermove", (e) => {
    const rect = mcCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { x0, y0, side } = getMCPlotBounds(rect.width, rect.height);
    const rx = ((mx - x0) / side) * 2 - 1;
    const ry = 1 - ((my - y0) / side) * 2;
    if (rx >= -1 && rx <= 1 && ry >= -1 && ry <= 1) {
      state.mcHover = { rx, ry };
      const r2 = rx * rx + ry * ry;
      mcCornerBR.textContent = `(${rx.toFixed(2)}, ${ry.toFixed(2)}) · r² = ${r2.toFixed(2)} ${r2 <= 1 ? "≤ 1 in" : "> 1 out"}`;
      drawMCCanvas();
    } else if (state.mcHover) {
      state.mcHover = null;
      mcCornerBR.textContent = "x² + y² ≤ 1";
      drawMCCanvas();
    }
  });

  mcFrame.addEventListener("pointerleave", () => {
    if (state.mcHover) {
      state.mcHover = null;
      mcCornerBR.textContent = "x² + y² ≤ 1";
      drawMCCanvas();
    }
  });

  /* ══════════════════ PLATE III: CONVERGENCE PLOT ══════════════════ */
  function drawConvergenceChart() {
    const { ctx, w, h } = setupCanvas(convCanvas);
    ctx.clearRect(0, 0, w, h);

    const padL = 54;
    const padR = 22;
    const padT = 22;
    const padB = 38;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    if (plotW <= 10 || plotH <= 10) return;

    // Shared Log10(N) horizontal axis: 10^0 (1) to 10^6 (1,000,000)
    const maxLogX = Math.max(4, Math.min(6, Math.ceil(Math.log10(Math.max(10000, state.mcTotal || 10000)))));
    const minLogX = 0; // log10(1)
    const mapX = (n) => padL + ((Math.log10(Math.max(1, n)) - minLogX) / (maxLogX - minLogX)) * plotW;

    ctx.save();

    // Vertical log-decade gridlines
    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let exp = minLogX; exp <= maxLogX; exp++) {
      const val = Math.pow(10, exp);
      const x = mapX(val);
      ctx.strokeStyle = COLORS.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = COLORS.ink3;
      const sup = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶"][exp] || `^${exp}`;
      ctx.fillText(exp === 0 ? "1" : `10${sup}`, x, padT + plotH + 7);
    }

    // X-axis caption
    ctx.fillStyle = COLORS.ink3;
    ctx.textAlign = "right";
    ctx.fillText("effort N (sides or darts, log scale)", padL + plotW, h - 13);

    if (state.chartMode === "value") {
      // ── MODE A: Estimate -> π ──
      const yMin = 1.2;
      const yMax = 4.05;
      const mapY = (v) => padT + ((yMax - Math.max(yMin, Math.min(yMax, v))) / (yMax - yMin)) * plotH;

      // Horizontal gridlines
      const yTicks = [1.5, 2.0, 2.5, 3.0, 3.5, 4.0];
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (const t of yTicks) {
        const y = mapY(t);
        ctx.strokeStyle = COLORS.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
        ctx.fillStyle = COLORS.ink3;
        ctx.fillText(t.toFixed(1), padL - 8, y);
      }

      // Theoretical ±1σ Monte Carlo funnel around π
      ctx.beginPath();
      const envSteps = 120;
      for (let i = 0; i <= envSteps; i++) {
        const logN = minLogX + (i / envSteps) * (maxLogX - minLogX);
        const n = Math.pow(10, logN);
        const se = MC_SE_COEFF / Math.sqrt(n);
        const x = mapX(n);
        const y = mapY(PI + se);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = envSteps; i >= 0; i--) {
        const logN = minLogX + (i / envSteps) * (maxLogX - minLogX);
        const n = Math.pow(10, logN);
        const se = MC_SE_COEFF / Math.sqrt(n);
        ctx.lineTo(mapX(n), mapY(PI - se));
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(29, 87, 119, 0.045)";
      ctx.fill();

      // ±1σ dotted borders
      ctx.strokeStyle = "rgba(27, 25, 22, 0.22)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let i = 0; i <= envSteps; i++) {
          const n = Math.pow(10, minLogX + (i / envSteps) * (maxLogX - minLogX));
          const x = mapX(n);
          const y = mapY(PI + sign * (MC_SE_COEFF / Math.sqrt(n)));
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Exact π horizontal dashed reference
      const piY = mapY(PI);
      ctx.strokeStyle = COLORS.ochre;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, piY);
      ctx.lineTo(padL + plotW, piY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = 'italic 12px "Newsreader", Georgia, serif';
      ctx.fillStyle = COLORS.ochre;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("π ≈ 3.14159", padL + plotW - 4, piY - 4);

      // Circumscribed polygon upper curve if enabled
      if (state.showOuter) {
        ctx.beginPath();
        let started = false;
        for (let n = 4; n <= 1000; n = n < 30 ? n + 1 : Math.round(n * 1.08)) {
          const val = polyAreaOut(n);
          if (val > yMax) continue;
          const x = mapX(n);
          const y = mapY(val);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(139, 106, 30, 0.55)";
        ctx.lineWidth = 1.25;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Inscribed polygon curve (full faint reference + highlighted up to state.n)
      ctx.beginPath();
      for (let n = 3; n <= 1000; n = n < 30 ? n + 1 : Math.round(n * 1.08)) {
        const x = mapX(n);
        const y = mapY(polyAreaIn(n));
        if (n === 3) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(mapX(1000), mapY(polyAreaIn(1000)));
      ctx.strokeStyle = "rgba(184, 58, 36, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Active portion up to current n
      ctx.beginPath();
      for (let n = 3; n <= state.n; n = n < 30 ? n + 1 : Math.min(state.n, Math.round(n * 1.08))) {
        const x = mapX(n);
        const y = mapY(polyAreaIn(n));
        if (n === 3) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        if (n === state.n) break;
      }
      ctx.lineTo(mapX(state.n), mapY(polyAreaIn(state.n)));
      ctx.strokeStyle = COLORS.geo;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Active polygon marker
      const gx = mapX(state.n);
      const gy = mapY(polyAreaIn(state.n));
      ctx.beginPath();
      ctx.arc(gx, gy, 4.2, 0, 2 * PI);
      ctx.fillStyle = COLORS.geo;
      ctx.fill();
      ctx.strokeStyle = COLORS.paperBright;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Monte Carlo trace
      if (state.mcHistory.length > 0) {
        ctx.beginPath();
        state.mcHistory.forEach((pt, idx) => {
          const x = mapX(pt.n);
          const y = mapY(pt.est);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = COLORS.mc;
        ctx.lineWidth = 1.7;
        ctx.stroke();

        const last = state.mcHistory[state.mcHistory.length - 1];
        ctx.beginPath();
        ctx.arc(mapX(last.n), mapY(last.est), 4, 0, 2 * PI);
        ctx.fillStyle = COLORS.mc;
        ctx.fill();
        ctx.strokeStyle = COLORS.paperBright;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else {
      // ── MODE B: Log-Log Error |Δπ| ──
      const minLogE = -5.5;
      const maxLogE = 0.5;
      const mapY = (err) => {
        const le = Math.max(minLogE, Math.min(maxLogE, Math.log10(Math.max(1e-7, err))));
        return padT + ((maxLogE - le) / (maxLogE - minLogE)) * plotH;
      };

      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let e = 0; e >= -5; e--) {
        const y = mapY(Math.pow(10, e));
        ctx.strokeStyle = COLORS.rule;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();

        ctx.fillStyle = COLORS.ink3;
        const sup = { 0: "⁰", "-1": "⁻¹", "-2": "⁻²", "-3": "⁻³", "-4": "⁻⁴", "-5": "⁻⁵" }[String(e)];
        ctx.fillText(e === 0 ? "1" : `10${sup}`, padL - 8, y);
      }

      // Helper for crisp paper-haloed canvas labels so traces never obscure text
      const drawHaloText = (text, x, y, color, align, baseline) => {
        ctx.font = '10.5px "IBM Plex Mono", monospace';
        ctx.textAlign = align;
        ctx.textBaseline = baseline;
        ctx.lineJoin = "round";
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = COLORS.paperBright;
        ctx.strokeText(text, x, y);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
      };

      // Theoretical O(1/√N) reference line: 1.642 / sqrt(N)
      ctx.strokeStyle = "rgba(29, 87, 119, 0.32)";
      ctx.lineWidth = 1.1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(mapX(1), mapY(MC_SE_COEFF));
      ctx.lineTo(mapX(Math.pow(10, maxLogX)), mapY(MC_SE_COEFF / Math.sqrt(Math.pow(10, maxLogX))));
      ctx.stroke();

      // Theoretical O(1/n^2) polygon error slope: 2π^3 / (3 n^2)
      ctx.strokeStyle = "rgba(184, 58, 36, 0.28)";
      ctx.beginPath();
      ctx.moveTo(mapX(3), mapY((2 * Math.pow(PI, 3)) / (3 * 9)));
      ctx.lineTo(mapX(1000), mapY((2 * Math.pow(PI, 3)) / (3 * 1e6)));
      ctx.stroke();
      ctx.setLineDash([]);

      // Full polygon error curve
      ctx.beginPath();
      for (let n = 3; n <= 1000; n = n < 30 ? n + 1 : Math.round(n * 1.08)) {
        const x = mapX(n);
        const y = mapY(Math.abs(PI - polyAreaIn(n)));
        if (n === 3) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(mapX(1000), mapY(Math.abs(PI - polyAreaIn(1000))));
      ctx.strokeStyle = COLORS.geo;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Current n dot
      const gx = mapX(state.n);
      const gy = mapY(Math.abs(PI - polyAreaIn(state.n)));
      ctx.beginPath();
      ctx.arc(gx, gy, 4.2, 0, 2 * PI);
      ctx.fillStyle = COLORS.geo;
      ctx.fill();
      ctx.strokeStyle = COLORS.paperBright;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Monte Carlo error trace
      if (state.mcHistory.length > 0) {
        ctx.beginPath();
        state.mcHistory.forEach((pt, idx) => {
          const x = mapX(pt.n);
          const y = mapY(Math.max(1e-6, pt.err));
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = COLORS.mc;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const last = state.mcHistory[state.mcHistory.length - 1];
        ctx.beginPath();
        ctx.arc(mapX(last.n), mapY(Math.max(1e-6, last.err)), 4, 0, 2 * PI);
        ctx.fillStyle = COLORS.mc;
        ctx.fill();
        ctx.strokeStyle = COLORS.paperBright;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Draw slope annotations LAST with paper halo so traces never collide with text
      drawHaloText(
        "slope −½  (1.64/√N)",
        padL + plotW - 6,
        mapY(MC_SE_COEFF / Math.sqrt(Math.pow(10, maxLogX))) - 10,
        COLORS.mc,
        "right",
        "bottom",
      );
      drawHaloText(
        "slope −2  (O(1/n²))",
        mapX(130),
        mapY((2 * Math.pow(PI, 3)) / (3 * 130 * 130)) + 10,
        COLORS.geo,
        "left",
        "top",
      );
    }

    // Axes frame L-lines
    ctx.strokeStyle = COLORS.ruleMid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    ctx.restore();
  }

  /* ══════════════════ LEDGER TABLE ══════════════════ */
  function renderLedger() {
    const rows = [...new Set([...LANDMARKS, state.n])].sort((a, b) => a - b);
    geoTbody.innerHTML = rows
      .map((k) => {
        const area = polyAreaIn(k);
        const err = Math.abs(PI - area);
        const active = k === state.n ? ' class="active-row"' : "";
        const tag = k === 96 ? '<span class="tag-arch">Archimedes</span>' : "";
        const errTxt = err < 0.0001 ? err.toExponential(2) : err.toFixed(6);
        return `<tr${active} data-n="${k}">
          <td>${shapeLabel(k)}${tag}</td>
          <td>${k.toLocaleString()}</td>
          <td>${area.toFixed(6)}</td>
          <td>${errTxt}</td>
        </tr>`;
      })
      .join("");
  }

  geoTbody.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-n]");
    if (!tr) return;
    stopGeoAnim();
    setGeoN(Number(tr.dataset.n));
  });

  /* ══════════════════ EVENT WIRING ══════════════════ */
  // Layout view switcher
  document.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const view = btn.dataset.view;
      state.view = view;
      spreadEl.className = `spread view-${view}`;
      document.querySelectorAll(".view-btn").forEach((b) => {
        const isAct = b === btn;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-pressed", String(isAct));
      });
      requestAnimationFrame(() => {
        rebuildMCDotLayer();
        drawGeoCanvas();
        drawMCCanvas();
        drawConvergenceChart();
      });
    });
  });

  // Geometry controls
  geoSlider.addEventListener("input", () => {
    stopGeoAnim();
    setGeoN(sliderToN(Number(geoSlider.value)), false);
  });

  $("geo-dec").addEventListener("click", (e) => {
    stopGeoAnim();
    setGeoN(state.n - (e.shiftKey ? 10 : 1));
  });

  $("geo-inc").addEventListener("click", (e) => {
    stopGeoAnim();
    setGeoN(state.n + (e.shiftKey ? 10 : 1));
  });

  document.querySelectorAll(".mile-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopGeoAnim();
      setGeoN(Number(btn.dataset.n));
    });
  });

  geoPlayBtn.addEventListener("click", toggleGeoAnim);
  $("geo-reset").addEventListener("click", () => {
    stopGeoAnim();
    setGeoN(3);
  });

  geoWedgesCb.addEventListener("change", () => {
    state.showWedges = geoWedgesCb.checked;
    drawGeoCanvas();
  });

  geoOuterCb.addEventListener("change", () => {
    state.showOuter = geoOuterCb.checked;
    setGeoN(state.n);
  });

  // Monte Carlo controls
  mcPlayBtn.addEventListener("click", toggleMC);
  $("mc-step1").addEventListener("click", () => throwDarts(1));
  $("mc-step100").addEventListener("click", () => throwDarts(100));
  $("mc-reset").addEventListener("click", resetMC);

  document.querySelectorAll(".rate-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mcSpeed = Number(btn.dataset.speed);
      document.querySelectorAll(".rate-btn").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  // Chart mode toggle
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.chartMode = btn.dataset.chartMode;
      document.querySelectorAll(".mode-btn").forEach((b) => {
        const act = b === btn;
        b.classList.toggle("active", act);
        b.setAttribute("aria-selected", String(act));
      });
      legPi.style.display = state.chartMode === "value" ? "" : "none";
      legExtra.innerHTML =
        state.chartMode === "value"
          ? '<i class="leg-swatch env"></i>±1σ envelope (1.64/√N)'
          : '<i class="leg-swatch env"></i>Theoretical O(1/n²) &amp; O(1/√N) slopes';
      drawConvergenceChart();
    });
  });

  // Responsive redraw on resize & flex box size changes
  let resizeTimer = null;
  const scheduleRedraw = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      rebuildMCDotLayer();
      drawGeoCanvas();
      drawMCCanvas();
      drawConvergenceChart();
    }, 40);
  };
  window.addEventListener("resize", scheduleRedraw);
  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(scheduleRedraw);
    ro.observe(geoFrame);
    ro.observe(mcFrame);
  }

  /* ── Initial Render ── */
  setGeoN(6);
  rebuildMCDotLayer();
  drawMCCanvas();
  drawConvergenceChart();
})();
