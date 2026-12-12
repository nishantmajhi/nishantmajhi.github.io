/* ═══════════════════════════════════════════════════════════════
   MATHEMATICAL FIGURES & COVER ILLUSTRATION
   All canvases size to their container at full devicePixelRatio.
   ═══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  function getColors() {
    const dark = document.documentElement.dataset.theme === "dark";
    return {
      bg: dark ? "#171b21" : "#fdfbf7",
      grid: dark ? "#222832" : "#eee8dc",
      axis: dark ? "#4a5464" : "#b8b0a0",
      text: dark ? "#b0aba0" : "#57534a",
      accent: dark ? "#f0884a" : "#b84a1e",    // sienna — primary curve
      secondary: dark ? "#5ea0f8" : "#1e5aa8", // cobalt — axes / asymptotes / ellipse
      mark: dark ? "#f56565" : "#c53030",      // crimson — foci / hyperbola
      quat: dark ? "#48bb78" : "#1f6f43",      // forest — circle / 3rd curve
    };
  }

  function setupCanvas(id) {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    const host = canvas.parentElement;
    // Layout size, not on-screen size: the book may be scaled down (book.js).
    const box = host || canvas;
    const W = Math.max(Math.round(box.offsetWidth), 240);
    const H = Math.max(Math.round(box.offsetHeight), 130);
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W, H };
  }

  function drawGrid(ctx, W, H, ox, oy, sc, c, clipX0 = 0, clipX1 = W) {
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 0.7;
    const nX = Math.ceil(Math.max(ox - clipX0, clipX1 - ox) / sc) + 1;
    const nY = Math.ceil(Math.max(oy, H - oy) / sc) + 1;
    for (let i = -nX; i <= nX; i++) {
      const px = ox + i * sc;
      if (px > clipX0 && px < clipX1) {
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, H);
        ctx.stroke();
      }
    }
    for (let i = -nY; i <= nY; i++) {
      const py = oy - i * sc;
      if (py > 0 && py < H) {
        ctx.beginPath();
        ctx.moveTo(clipX0, py);
        ctx.lineTo(clipX1, py);
        ctx.stroke();
      }
    }
  }

  function drawAxes(ctx, W, H, ox, oy, sc, c, x0 = 14, x1 = W - 14, yTop = 14) {
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, oy);
    ctx.lineTo(x1, oy);
    ctx.moveTo(ox, H - 14);
    ctx.lineTo(ox, yTop);
    ctx.stroke();

    ctx.lineWidth = 0.6;
    const nX = Math.ceil(Math.max(ox - x0, x1 - ox) / sc);
    const nY = Math.ceil(Math.max(oy - yTop, H - 14 - oy) / sc);
    for (let i = -nX; i <= nX; i++) {
      if (i === 0) continue;
      const px = ox + i * sc;
      if (px > x0 + 6 && px < x1 - 6) {
        ctx.beginPath();
        ctx.moveTo(px, oy - 3);
        ctx.lineTo(px, oy + 3);
        ctx.stroke();
      }
    }
    for (let i = -nY; i <= nY; i++) {
      if (i === 0) continue;
      const py = oy - i * sc;
      if (py > yTop + 6 && py < H - 20) {
        ctx.beginPath();
        ctx.moveTo(ox - 3, py);
        ctx.lineTo(ox + 3, py);
        ctx.stroke();
      }
    }
    ctx.fillStyle = c.text;
    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("x", x1 - 2, oy - 6);
    ctx.textAlign = "left";
    ctx.fillText("y", ox + 6, yTop + 8);
  }

  function dot(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ── Cover Art: geometric conics composition on dark cloth ── */
  function drawCoverArt() {
    const r = setupCanvas("coverCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    ctx.clearRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.52;
    const sc = Math.min(W, H) * 0.145;

    const isDark = document.documentElement.dataset.theme === "dark";
    const gold = isDark ? "rgba(216, 167, 92, 0.88)" : "rgba(232, 192, 120, 0.92)";
    const goldSoft = isDark ? "rgba(216, 167, 92, 0.34)" : "rgba(232, 192, 120, 0.36)";
    const cream = isDark ? "rgba(244, 239, 228, 0.72)" : "rgba(248, 240, 227, 0.78)";
    const creamFaint = isDark ? "rgba(244, 239, 228, 0.14)" : "rgba(248, 240, 227, 0.16)";
    const parabolaStroke = isDark ? "rgba(240, 146, 92, 0.88)" : "rgba(246, 214, 152, 0.92)";

    // Subtle coordinate crosshairs + 45° rotated axes
    ctx.strokeStyle = creamFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - sc * 3.4, cy);
    ctx.lineTo(cx + sc * 3.4, cy);
    ctx.moveTo(cx, cy - sc * 2.9);
    ctx.lineTo(cx, cy + sc * 2.9);
    ctx.stroke();

    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = goldSoft;
    ctx.beginPath();
    ctx.moveTo(cx - sc * 2.4, cy + sc * 2.4);
    ctx.lineTo(cx + sc * 2.4, cy - sc * 2.4);
    ctx.moveTo(cx - sc * 2.2, cy - sc * 2.2);
    ctx.lineTo(cx + sc * 2.2, cy + sc * 2.2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Circle
    ctx.strokeStyle = creamFaint;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, sc * 1.55, 0, Math.PI * 2);
    ctx.stroke();

    // Tilted ellipse (30°)
    const th = Math.PI / 6;
    const ct = Math.cos(th), st = Math.sin(th);
    const ae = 2.55, be = 1.38;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let t = 0; t <= Math.PI * 2 + 0.02; t += 0.03) {
      const X = ae * Math.cos(t), Y = be * Math.sin(t);
      const px = cx + (X * ct - Y * st) * sc;
      const py = cy - (X * st + Y * ct) * sc;
      t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Hyperbola branches
    ctx.strokeStyle = cream;
    ctx.lineWidth = 1.4;
    const ah = 1.35, bh = 1.05;
    [1, -1].forEach((s) => {
      ctx.beginPath();
      let first = true;
      for (let t = -1.55; t <= 1.55; t += 0.03) {
        const px = cx + s * ah * Math.cosh(t) * sc;
        const py = cy - bh * Math.sinh(t) * sc;
        if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });

    // Parabola opening right
    ctx.strokeStyle = parabolaStroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    let first = true;
    for (let t = -2.6; t <= 2.6; t += 0.03) {
      const px = cx - sc * 0.8 + ((t * t) / 3.4) * sc;
      const py = cy - t * sc;
      if (px < W - 12 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    // Foci dots along tilted ellipse
    const ce = Math.sqrt(ae * ae - be * be);
    [ce, -ce].forEach((f) => {
      dot(ctx, cx + f * ct * sc, cy - f * st * sc, 3.5, gold);
    });
    dot(ctx, cx, cy, 2.5, cream);
  }

  /* ── Figure 1: Translation & Rotation overview ── */
  function drawTransformCanvas() {
    const r = setupCanvas("transformCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    const mid = W * 0.5;
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mid, 12);
    ctx.lineTo(mid, H - 12);
    ctx.stroke();

    // Left panel: Translation by (h, k)
    {
      const x0 = 10, x1 = mid - 8;
      const ox = (x0 + x1) * 0.44, oy = H * 0.58;
      const sc = Math.min((x1 - x0) * 0.14, H * 0.145);
      drawGrid(ctx, W, H, ox, oy, sc, c, x0, x1);
      drawAxes(ctx, W, H, ox, oy, sc, c, x0, x1, 28);

      // Dashed circle at origin
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(ox, oy, sc * 1.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shifted circle at (h, k)
      const h = 1.25, k = 0.95;
      const nx = ox + h * sc, ny = oy - k * sc;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(nx, ny, sc * 1.1, 0, Math.PI * 2);
      ctx.stroke();

      // Shift vector arrow
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      dot(ctx, ox, oy, 3, c.axis);
      dot(ctx, nx, ny, 4, c.mark);

      ctx.font = "11px Inter, sans-serif";
      ctx.fillStyle = c.accent;
      ctx.textAlign = "center";
      ctx.fillText("Translation by (h, k)", (x0 + x1) / 2, 16);
      ctx.textAlign = "left";
      ctx.fillStyle = c.mark;
      ctx.fillText("(h, k)", nx + 6, ny - 5);
    }

    // Right panel: Rotation by θ
    {
      const x0 = mid + 8, x1 = W - 10;
      const ox = (x0 + x1) * 0.5, oy = H * 0.54;
      const sc = Math.min((x1 - x0) * 0.145, H * 0.145);
      const th = Math.PI / 6;
      const ct = Math.cos(th), st = Math.sin(th);
      drawGrid(ctx, W, H, ox, oy, sc, c, x0, x1);
      drawAxes(ctx, W, H, ox, oy, sc, c, x0, x1, 28);

      // Dashed horizontal ellipse
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.ellipse(ox, oy, 1.85 * sc, 1.05 * sc, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rotated axes
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ox - sc * 2.3 * ct, oy + sc * 2.3 * st);
      ctx.lineTo(ox + sc * 2.3 * ct, oy - sc * 2.3 * st);
      ctx.stroke();
      ctx.setLineDash([]);

      // Rotated ellipse
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.ellipse(ox, oy, 1.85 * sc, 1.05 * sc, -th, 0, Math.PI * 2);
      ctx.stroke();

      // Angle arc
      ctx.strokeStyle = c.secondary;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(ox, oy, sc * 0.65, -th, 0);
      ctx.stroke();

      ctx.font = "11px Inter, sans-serif";
      ctx.fillStyle = c.secondary;
      ctx.fillText("θ", ox + sc * 0.74, oy - sc * 0.12);
      ctx.fillStyle = c.accent;
      ctx.textAlign = "center";
      ctx.fillText("Rotation by θ", (x0 + x1) / 2, 16);
      ctx.textAlign = "left";
    }
  }

  /* ── Figure 2: 45° rotation geometry ── */
  function drawRotCanvas() {
    const r = setupCanvas("rotCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.42, oy = H * 0.58, sc = Math.min(W, H) * 0.175;
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 4]);
    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(ox - sc * 2.5, oy + sc * 2.5);
    ctx.lineTo(ox + sc * 2.8, oy - sc * 2.8);
    ctx.stroke();

    ctx.strokeStyle = c.secondary;
    ctx.beginPath();
    ctx.moveTo(ox - sc * 2.2, oy - sc * 2.2);
    ctx.lineTo(ox + sc * 2.2, oy + sc * 2.2);
    ctx.stroke();

    const px0 = 1.9, py0 = 1.3;
    const Px = ox + px0 * sc, Py = oy - py0 * sc;

    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(Px, Py); ctx.lineTo(Px, oy);
    ctx.moveTo(Px, Py); ctx.lineTo(ox, Py);
    ctx.stroke();

    const dotX = (px0 + py0) / 2;
    const dotY = (py0 - px0) / 2;
    const Xfx = ox + dotX * sc, Xfy = oy - dotX * sc;
    const Yfx = ox - dotY * sc, Yfy = oy - dotY * sc;

    ctx.strokeStyle = c.accent;
    ctx.beginPath(); ctx.moveTo(Px, Py); ctx.lineTo(Xfx, Xfy); ctx.stroke();
    ctx.strokeStyle = c.secondary;
    ctx.beginPath(); ctx.moveTo(Px, Py); ctx.lineTo(Yfx, Yfy); ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.arc(ox, oy, sc * 0.55, -Math.PI / 4, 0);
    ctx.stroke();

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.accent;
    ctx.fillText("45°", ox + sc * 0.62, oy - sc * 0.12);
    ctx.fillText("X (y=x)", ox + sc * 1.9, oy - sc * 2.1);
    ctx.fillStyle = c.secondary;
    ctx.fillText("Y (y=−x)", ox - sc * 2.1, oy - sc * 1.75);
    ctx.fillStyle = c.text;
    ctx.fillText("x", Px - 3, oy + 14);
    ctx.fillText("y", ox - 14, Py + 3);

    dot(ctx, Px, Py, 4.5, c.mark);
    ctx.fillStyle = c.mark;
    ctx.font = '600 12px "STIX Two Text", serif';
    ctx.fillText("P(x, y)", Px + 7, Py - 6);
  }

  /* ── Figure 2: general angle θ ── */
  function drawRotGen() {
    const r = setupCanvas("rotGenCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.42, oy = H * 0.58, sc = Math.min(W, H) * 0.175;
    const th = (28 * Math.PI) / 180;
    const ct = Math.cos(th), st = Math.sin(th);

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 4]);
    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(ox - sc * 3 * ct, oy + sc * 3 * st);
    ctx.lineTo(ox + sc * 3 * ct, oy - sc * 3 * st);
    ctx.stroke();

    ctx.strokeStyle = c.secondary;
    ctx.beginPath();
    ctx.moveTo(ox + sc * 2.4 * st, oy + sc * 2.4 * ct);
    ctx.lineTo(ox - sc * 2.4 * st, oy - sc * 2.4 * ct);
    ctx.stroke();

    const px0 = 2.1, py0 = 1.1;
    const Px = ox + px0 * sc, Py = oy - py0 * sc;
    const Xc = px0 * ct + py0 * st;
    const Yc = -px0 * st + py0 * ct;

    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = c.axis;
    ctx.beginPath();
    ctx.moveTo(Px, Py); ctx.lineTo(Px, oy);
    ctx.moveTo(Px, Py); ctx.lineTo(ox, Py);
    ctx.stroke();

    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(Px, Py); ctx.lineTo(ox + Xc * ct * sc, oy - Xc * st * sc);
    ctx.stroke();

    ctx.strokeStyle = c.secondary;
    ctx.beginPath();
    ctx.moveTo(Px, Py); ctx.lineTo(ox - Yc * st * sc, oy - Yc * ct * sc);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.beginPath();
    ctx.arc(ox, oy, sc * 0.55, -th, 0);
    ctx.stroke();

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.accent;
    ctx.fillText("θ", ox + sc * 0.62, oy - sc * 0.1);
    ctx.fillText("X", ox + sc * 2.75 * ct, oy - sc * 2.75 * st - 6);
    ctx.fillStyle = c.secondary;
    ctx.fillText("Y", ox - sc * 2.2 * st + 6, oy - sc * 2.2 * ct + 4);

    dot(ctx, Px, Py, 4.5, c.mark);
    ctx.fillStyle = c.mark;
    ctx.font = '600 12px "STIX Two Text", serif';
    ctx.fillText("P", Px + 7, Py - 6);
  }

  /* ── Figure 3: parabola definition ── */
  function drawParDef() {
    const r = setupCanvas("parDefCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.36, oy = H * 0.5, sc = Math.min(W * 0.13, H * 0.17);
    const p = 1.15;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    // Directrix
    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(ox - p * sc, 14);
    ctx.lineTo(ox - p * sc, H - 14);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = c.secondary;
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("x = −p", ox - p * sc + 5, 22);

    // Parabola
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    let first = true;
    for (let t = -3; t <= 3; t += 0.02) {
      const px = ox + ((t * t) / (4 * p)) * sc;
      const py = oy - t * sc;
      if (px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    // Point P + equal distances
    const t0 = 1.55;
    const px0 = ox + ((t0 * t0) / (4 * p)) * sc;
    const py0 = oy - t0 * sc;

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px0, py0); ctx.lineTo(ox + p * sc, oy);
    ctx.moveTo(px0, py0); ctx.lineTo(ox - p * sc, py0);
    ctx.stroke();
    ctx.setLineDash([]);

    dot(ctx, ox + p * sc, oy, 4.5, c.mark);
    dot(ctx, px0, py0, 4.5, c.secondary);
    dot(ctx, ox, oy, 3.5, c.accent);

    ctx.fillStyle = c.mark;
    ctx.font = '12px "STIX Two Text", serif';
    ctx.fillText("F", ox + p * sc + 6, oy - 6);
    ctx.fillStyle = c.secondary;
    ctx.fillText("P", px0 - 15, py0 - 7);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("PF", (px0 + ox + p * sc) / 2 + 5, (py0 + oy) / 2 - 4);
    ctx.fillText("d(P, ℓ)", (px0 + ox - p * sc) / 2 - 18, py0 - 6);
    ctx.fillStyle = c.accent;
    ctx.fillText("V", ox + 5, oy + 14);
  }

  /* ── Figure 4: standard parabola, varying p ── */
  function drawParStd() {
    const r = setupCanvas("parStdCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.25, oy = H * 0.5, sc = Math.min(W * 0.11, H * 0.15);

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    const cols = [c.accent, c.secondary, c.quat];
    [0.8, 1.5, 2.5].forEach((p, i) => {
      ctx.strokeStyle = cols[i];
      ctx.lineWidth = i === 0 ? 2.2 : 1.6;
      ctx.beginPath();
      let first = true;
      for (let t = -3.4; t <= 3.4; t += 0.02) {
        const px = ox + ((t * t) / (4 * p)) * sc;
        const py = oy - t * sc;
        if (px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });
    dot(ctx, ox, oy, 3.5, c.accent);

    ctx.font = "11px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillStyle = c.accent; ctx.fillText("p = 0.8", W - 14, 22);
    ctx.fillStyle = c.secondary; ctx.fillText("p = 1.5", W - 14, 37);
    ctx.fillStyle = c.quat; ctx.fillText("p = 2.5", W - 14, 52);
    ctx.textAlign = "left";
  }

  /* ── Figure 5: translated parabola ── */
  function drawParTrans() {
    const r = setupCanvas("parTransCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.36, oy = H * 0.56, sc = Math.min(W * 0.12, H * 0.15);
    const h = 1.1, k = 0.85, p = 1.1;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    // Original dashed
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    let first = true;
    for (let t = -3.2; t <= 3.2; t += 0.02) {
      const px = ox + ((t * t) / (4 * p)) * sc;
      const py = oy - t * sc;
      if (px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    // Axis y = k
    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(14, oy - k * sc);
    ctx.lineTo(W - 14, oy - k * sc);
    ctx.stroke();
    ctx.setLineDash([]);

    // Translated curve
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    first = true;
    for (let t = -3.2; t <= 3.2; t += 0.02) {
      const px = ox + (h + (t * t) / (4 * p)) * sc;
      const py = oy - (k + t) * sc;
      if (px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    const vx = ox + h * sc, vy = oy - k * sc;
    dot(ctx, vx, vy, 4.5, c.accent);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.accent;
    ctx.fillText("(h, k)", vx + 7, vy - 7);
    ctx.fillStyle = c.secondary;
    ctx.textAlign = "right";
    ctx.fillText("y = k", W - 16, oy - k * sc - 5);
    ctx.textAlign = "left";
  }

  /* ── Figure 6: parabola opening upward ── */
  function drawParUp() {
    const r = setupCanvas("parUpCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.48, oy = H * 0.65, sc = Math.min(W * 0.12, H * 0.155);
    const h = 0.7, k = -0.65, p = 1.05;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    let first = true;
    for (let t = -3.4; t <= 3.4; t += 0.02) {
      const px = ox + t * sc, py = oy - ((t * t) / (4 * p)) * sc;
      if (px > 10 && px < W - 10 && py > 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ox + h * sc, H - 14);
    ctx.lineTo(ox + h * sc, 14);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    first = true;
    for (let t = -3.4; t <= 3.4; t += 0.02) {
      const px = ox + (h + t) * sc;
      const py = oy - (k + (t * t) / (4 * p)) * sc;
      if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    const vx = ox + h * sc, vy = oy - k * sc;
    dot(ctx, vx, vy, 4, c.accent);
    dot(ctx, vx, vy - p * sc, 4, c.mark);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("x = h", vx + 6, 24);
    ctx.fillStyle = c.mark;
    ctx.fillText("F", vx + 7, vy - p * sc - 4);
    ctx.fillStyle = c.accent;
    ctx.fillText("(h, k)", vx + 7, vy + 14);
  }

  /* ── Figure 7: all four standard parabolas ── */
  function drawParFour() {
    const r = setupCanvas("parFourCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.5, sc = Math.min(W, H) * 0.135;
    const p = 1.4;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    const curves = [
      { fn: (t) => [ox + ((t * t) / (4 * p)) * sc, oy - t * sc], col: c.accent, lbl: "y² = 4px", x: W - 12, y: oy - sc * 0.5, align: "right" },
      { fn: (t) => [ox - ((t * t) / (4 * p)) * sc, oy - t * sc], col: c.secondary, lbl: "y² = −4px", x: 12, y: oy - sc * 0.5, align: "left" },
      { fn: (t) => [ox + t * sc, oy - ((t * t) / (4 * p)) * sc], col: c.quat, lbl: "x² = 4py", x: W - 12, y: 20, align: "right" },
      { fn: (t) => [ox + t * sc, oy + ((t * t) / (4 * p)) * sc], col: c.mark, lbl: "x² = −4py", x: 12, y: H - 10, align: "left" },
    ];
    curves.forEach(({ fn, col, lbl, x, y, align }) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      let first = true;
      for (let t = -3.8; t <= 3.8; t += 0.02) {
        const [px, py] = fn(t);
        if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = "11px Inter, sans-serif";
      ctx.textAlign = align;
      ctx.fillText(lbl, x, y);
    });
    ctx.textAlign = "left";
  }

  /* ── Figure 8: 45° parabola ── */
  function drawPar45() {
    const r = setupCanvas("par45Canvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.48, oy = H * 0.56, sc = Math.min(W, H) * 0.145;
    const p = 0.9, sq2 = Math.sqrt(2);

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = c.secondary;
    ctx.beginPath();
    ctx.moveTo(ox - sc * 3.5, oy + sc * 3.5);
    ctx.lineTo(ox + sc * 3.5, oy - sc * 3.5);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    let first = true;
    for (let t = -3.2; t <= 3.2; t += 0.02) {
      const X = (t * t) / (4 * p), Y = t;
      const px = ox + ((X - Y) / sq2) * sc;
      const py = oy - ((X + Y) / sq2) * sc;
      if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    dot(ctx, ox, oy, 4, c.accent);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("axis y = x", ox + sc * 1.4, oy - sc * 2.0);
  }

  /* ── Figure 9: parabola, general axis ── */
  function drawParGen() {
    const r = setupCanvas("parGenCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.52, oy = H * 0.58, sc = Math.min(W, H) * 0.14;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    const A = 1, B = 2, C = 2, p = 0.55;
    const norm = Math.hypot(A, B);
    const tHat = [-B / norm, A / norm];
    const nHat = [A / norm, B / norm];
    const foot = [(A * C) / (norm * norm), (B * C) / (norm * norm)];

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ox + (foot[0] - 4 * tHat[0]) * sc, oy - (foot[1] - 4 * tHat[1]) * sc);
    ctx.lineTo(ox + (foot[0] + 4 * tHat[0]) * sc, oy - (foot[1] + 4 * tHat[1]) * sc);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    let first = true;
    for (let s = -2.4; s <= 2.4; s += 0.02) {
      const P = (s * s) / (4 * p), Q = s;
      const X = foot[0] + P * tHat[0] + Q * nHat[0];
      const Y = foot[1] + P * tHat[1] + Q * nHat[1];
      const px = ox + X * sc, py = oy - Y * sc;
      if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    dot(ctx, ox + foot[0] * sc, oy - foot[1] * sc, 4, c.accent);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("x + 2y = 2", 14, 22);
    ctx.fillStyle = c.accent;
    ctx.fillText("V", ox + foot[0] * sc + 7, oy - foot[1] * sc + 14);
  }

  /* ── Figure 10: ellipse definition ── */
  function drawEllDef() {
    const r = setupCanvas("ellDefCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.52, sc = Math.min(W * 0.145, H * 0.2);
    const a = 2.4, b = 1.5, ce = Math.sqrt(a * a - b * b);

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ox, oy, a * sc, b * sc, 0, 0, Math.PI * 2);
    ctx.stroke();

    const f1x = ox - ce * sc, f2x = ox + ce * sc;
    const ang = Math.PI / 3.4;
    const Px = ox + a * Math.cos(ang) * sc, Py = oy - b * Math.sin(ang) * sc;

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(Px, Py); ctx.lineTo(f1x, oy);
    ctx.moveTo(Px, Py); ctx.lineTo(f2x, oy);
    ctx.stroke();
    ctx.setLineDash([]);

    dot(ctx, f1x, oy, 4.5, c.mark);
    dot(ctx, f2x, oy, 4.5, c.mark);
    dot(ctx, Px, Py, 4.5, c.secondary);

    ctx.font = '12px "STIX Two Text", serif';
    ctx.fillStyle = c.mark;
    ctx.fillText("F₁", f1x - 7, oy + 16);
    ctx.fillText("F₂", f2x - 7, oy + 16);
    ctx.fillStyle = c.secondary;
    ctx.fillText("P", Px + 6, Py - 5);
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("PF₁", (Px + f1x) / 2 - 18, (Py + oy) / 2 - 5);
    ctx.fillText("PF₂", (Px + f2x) / 2 + 5, (Py + oy) / 2 - 5);
  }

  /* ── Figure 11: standard ellipse, labelled a, b, c ── */
  function drawEllStd() {
    const r = setupCanvas("ellStdCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.52, sc = Math.min(W * 0.14, H * 0.2);
    const a = 2.5, b = 1.45, ce = Math.sqrt(a * a - b * b);

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ox, oy, a * sc, b * sc, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(ox, oy); ctx.lineTo(ox + a * sc, oy);
    ctx.moveTo(ox, oy); ctx.lineTo(ox, oy - b * sc);
    ctx.stroke();
    ctx.setLineDash([]);

    [[a, 0], [-a, 0], [0, b], [0, -b]].forEach(([x, y]) =>
      dot(ctx, ox + x * sc, oy - y * sc, 3, c.accent)
    );
    dot(ctx, ox - ce * sc, oy, 4.5, c.mark);
    dot(ctx, ox + ce * sc, oy, 4.5, c.mark);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("a", ox + (a * sc) * 0.52, oy - 6);
    ctx.fillText("b", ox + 6, oy - (b * sc) * 0.48);
    ctx.fillStyle = c.mark;
    ctx.fillText("(−c, 0)", ox - ce * sc - 20, oy + 16);
    ctx.fillText("(c, 0)", ox + ce * sc - 14, oy + 16);
  }

  /* ── Figure 12: circle as limiting case ── */
  function drawCircle() {
    const r = setupCanvas("circleCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.52, sc = Math.min(W, H) * 0.175;
    const a = 2.05;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    [1.7, 1.15, 0.55].forEach((cv) => {
      const b = Math.sqrt(a * a - cv * cv);
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(ox, oy, a * sc, b * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, ox - cv * sc, oy, 2.5, c.mark);
      dot(ctx, ox + cv * sc, oy, 2.5, c.mark);
    });

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(ox, oy, a * sc, 0, Math.PI * 2);
    ctx.stroke();
    dot(ctx, ox, oy, 3.8, c.mark);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.text;
    ctx.fillText("c → 0", 14, 22);
    ctx.fillStyle = c.accent;
    ctx.fillText("c = 0 (circle)", 14, 37);
  }

  /* ── Figure 13: vertical ellipse after 90° + translation ── */
  function drawEllVert() {
    const r = setupCanvas("ellVertCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.44, oy = H * 0.56, sc = Math.min(W, H) * 0.145;
    const h = 0.8, k = -0.35, a = 2.15, b = 1.25;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(ox, oy, a * sc, b * sc, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ox + h * sc, 14);
    ctx.lineTo(ox + h * sc, H - 14);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ox + h * sc, oy - k * sc, b * sc, a * sc, 0, 0, Math.PI * 2);
    ctx.stroke();

    const ce = Math.sqrt(a * a - b * b);
    dot(ctx, ox + h * sc, oy - k * sc, 3.5, c.accent);
    dot(ctx, ox + h * sc, oy - (k + ce) * sc, 4, c.mark);
    dot(ctx, ox + h * sc, oy - (k - ce) * sc, 4, c.mark);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.accent;
    ctx.fillText("(h, k)", ox + h * sc + 7, oy - k * sc + 4);
    ctx.fillStyle = c.secondary;
    ctx.fillText("x = h", ox + h * sc + 7, 24);
  }

  /* ── Figure 14: 45° ellipse ── */
  function drawEll45() {
    const r = setupCanvas("ell45Canvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.5, sc = Math.min(W, H) * 0.16;
    const a = 2.3, b = 1.3;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(ox - sc * 3, oy + sc * 3);
    ctx.lineTo(ox + sc * 3, oy - sc * 3);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ox, oy, a * sc, b * sc, -Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();
    dot(ctx, ox, oy, 3.5, c.accent);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("y = x", ox + sc * 1.6, oy - sc * 1.9);
  }

  /* ── Figure 15: ellipse, general axis ── */
  function drawEllGen() {
    const r = setupCanvas("ellGenCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.54, sc = Math.min(W, H) * 0.145;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    const A = 1, B = 2, C = 1.5, a = 2.2, b = 1.25;
    const norm = Math.hypot(A, B);
    const tHat = [-B / norm, A / norm];
    const nHat = [A / norm, B / norm];
    const foot = [(A * C) / (norm * norm), (B * C) / (norm * norm)];

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ox + (foot[0] - 3.6 * tHat[0]) * sc, oy - (foot[1] - 3.6 * tHat[1]) * sc);
    ctx.lineTo(ox + (foot[0] + 3.6 * tHat[0]) * sc, oy - (foot[1] + 3.6 * tHat[1]) * sc);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let th = 0; th <= Math.PI * 2 + 0.02; th += 0.03) {
      const P = a * Math.cos(th), Q = b * Math.sin(th);
      const X = foot[0] + P * tHat[0] + Q * nHat[0];
      const Y = foot[1] + P * tHat[1] + Q * nHat[1];
      th === 0 ? ctx.moveTo(ox + X * sc, oy - Y * sc) : ctx.lineTo(ox + X * sc, oy - Y * sc);
    }
    ctx.closePath();
    ctx.stroke();

    const ce = Math.sqrt(a * a - b * b);
    [ce, -ce].forEach((fp) => {
      dot(ctx, ox + (foot[0] + fp * tHat[0]) * sc, oy - (foot[1] + fp * tHat[1]) * sc, 4, c.mark);
    });
    dot(ctx, ox + foot[0] * sc, oy - foot[1] * sc, 3.5, c.accent);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("x + 2y = 1.5", 14, 22);
  }

  /* ── Figure 16: hyperbola definition ── */
  function drawHypDef() {
    const r = setupCanvas("hypDefCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.5, sc = Math.min(W * 0.13, H * 0.165);
    const a = 1.35, b = 1.05, ch = Math.hypot(a, b);
    const slope = b / a;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ox - sc * 3.5, oy + sc * 3.5 * slope);
    ctx.lineTo(ox + sc * 3.5, oy - sc * 3.5 * slope);
    ctx.moveTo(ox - sc * 3.5, oy - sc * 3.5 * slope);
    ctx.lineTo(ox + sc * 3.5, oy + sc * 3.5 * slope);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    [1, -1].forEach((s) => {
      ctx.beginPath();
      let first = true;
      for (let t = -2.6; t <= 2.6; t += 0.02) {
        const px = ox + s * a * Math.cosh(t) * sc;
        const py = oy - b * Math.sinh(t) * sc;
        if (px > 12 && px < W - 12 && py > 12 && py < H - 12) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });

    const f1x = ox - ch * sc, f2x = ox + ch * sc;
    const tp = 0.72;
    const Px = ox + a * Math.cosh(tp) * sc;
    const Py = oy - b * Math.sinh(tp) * sc;

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(Px, Py); ctx.lineTo(f1x, oy);
    ctx.moveTo(Px, Py); ctx.lineTo(f2x, oy);
    ctx.stroke();
    ctx.setLineDash([]);

    dot(ctx, f1x, oy, 4.5, c.mark);
    dot(ctx, f2x, oy, 4.5, c.mark);
    dot(ctx, Px, Py, 4.5, c.secondary);

    ctx.font = '12px "STIX Two Text", serif';
    ctx.fillStyle = c.mark;
    ctx.fillText("F₁", f1x - 7, oy + 16);
    ctx.fillText("F₂", f2x - 7, oy + 16);
    ctx.fillStyle = c.secondary;
    ctx.fillText("P", Px + 6, Py - 5);
  }

  /* ── Figure 17: standard hyperbola, labelled a, b, c ── */
  function drawHypStd() {
    const r = setupCanvas("hypStdCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.5, sc = Math.min(W * 0.13, H * 0.17);
    const a = 1.4, b = 1.15, ch = Math.hypot(a, b);
    const slope = b / a;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(ox - sc * 3.5, oy + sc * 3.5 * slope);
    ctx.lineTo(ox + sc * 3.5, oy - sc * 3.5 * slope);
    ctx.moveTo(ox - sc * 3.5, oy - sc * 3.5 * slope);
    ctx.lineTo(ox + sc * 3.5, oy + sc * 3.5 * slope);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    [1, -1].forEach((s) => {
      ctx.beginPath();
      let first = true;
      for (let t = -2.5; t <= 2.5; t += 0.02) {
        const px = ox + s * a * Math.cosh(t) * sc;
        const py = oy - b * Math.sinh(t) * sc;
        if (px > 12 && px < W - 12 && py > 12 && py < H - 12) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });

    dot(ctx, ox + a * sc, oy, 3.5, c.accent);
    dot(ctx, ox - a * sc, oy, 3.5, c.accent);
    dot(ctx, ox - ch * sc, oy, 4.5, c.mark);
    dot(ctx, ox + ch * sc, oy, 4.5, c.mark);

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.text;
    ctx.fillText("a", ox + (a * sc) * 0.5, oy - 6);
    ctx.fillStyle = c.mark;
    ctx.fillText("F₁", ox - ch * sc - 7, oy + 16);
    ctx.fillText("F₂", ox + ch * sc - 7, oy + 16);
    ctx.fillStyle = c.secondary;
    ctx.textAlign = "right";
    ctx.fillText("y = ±(b/a)x", W - 14, 22);
    ctx.textAlign = "left";
  }

  /* ── Figure 18: hyperbola, both orientations ── */
  function drawHypBoth() {
    const r = setupCanvas("hypBothCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    const mid = W * 0.5;
    // Divider line
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mid, 10);
    ctx.lineTo(mid, H - 10);
    ctx.stroke();

    [
      { ox: W * 0.25, oy: H * 0.54, horiz: true, x0: 10, x1: mid - 8, col: c.accent, lbl: "x²/a² − y²/b² = 1" },
      { ox: W * 0.75, oy: H * 0.54, horiz: false, x0: mid + 8, x1: W - 10, col: c.secondary, lbl: "y²/a² − x²/b² = 1" },
    ].forEach(({ ox, oy, horiz, x0, x1, col, lbl }) => {
      const sc = Math.min((x1 - x0) * 0.16, H * 0.16);
      const a = 1.15, b = 0.9;
      drawGrid(ctx, W, H, ox, oy, sc, c, x0, x1);
      drawAxes(ctx, W, H, ox, oy, sc, c, x0, x1, 28);

      ctx.strokeStyle = col;
      ctx.lineWidth = 2.1;
      [1, -1].forEach((s) => {
        ctx.beginPath();
        let first = true;
        for (let t = -2.2; t <= 2.2; t += 0.02) {
          const px = horiz ? ox + s * a * Math.cosh(t) * sc : ox + b * Math.sinh(t) * sc;
          const py = horiz ? oy - b * Math.sinh(t) * sc : oy - s * a * Math.cosh(t) * sc;
          if (px > x0 + 4 && px < x1 - 4 && py > 28 && py < H - 10) {
            first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
            first = false;
          }
        }
        ctx.stroke();
      });

      ctx.fillStyle = col;
      ctx.font = "11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(lbl, ox, 16);
      ctx.textAlign = "left";
    });
  }

  /* ── Figure 19: rectangular hyperbola xy = k ── */
  function drawHypRect() {
    const r = setupCanvas("hypRectCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.5, sc = Math.min(W, H) * 0.15;
    const k = 1.6;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    // Parent x^2 - y^2 = 2k (dashed)
    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    const a = Math.sqrt(2 * k);
    [1, -1].forEach((s) => {
      ctx.beginPath();
      let first = true;
      for (let t = -2.2; t <= 2.2; t += 0.02) {
        const px = ox + s * a * Math.cosh(t) * sc;
        const py = oy - a * Math.sinh(t) * sc;
        if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // xy = k (solid, Q1 & Q3)
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    [1, -1].forEach((s) => {
      ctx.beginPath();
      let first = true;
      for (let x = 0.2; x <= 4.5; x += 0.02) {
        const y = k / x;
        const px = ox + s * x * sc, py = oy - s * y * sc;
        if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.accent;
    ctx.textAlign = "right";
    ctx.fillText("xy = k", W - 14, 22);
    ctx.textAlign = "left";
    ctx.fillStyle = c.secondary;
    ctx.fillText("x² − y² = 2k", 14, 22);
  }

  /* ── Figure 20: hyperbola, general axis ── */
  function drawHypGen() {
    const r = setupCanvas("hypGenCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.5, oy = H * 0.54, sc = Math.min(W, H) * 0.14;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    const A = 1, B = 2, C = 1.5, a = 1.25, b = 1.0;
    const norm = Math.hypot(A, B);
    const tHat = [-B / norm, A / norm];
    const nHat = [A / norm, B / norm];
    const foot = [(A * C) / (norm * norm), (B * C) / (norm * norm)];

    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(ox + (foot[0] - 4 * tHat[0]) * sc, oy - (foot[1] - 4 * tHat[1]) * sc);
    ctx.lineTo(ox + (foot[0] + 4 * tHat[0]) * sc, oy - (foot[1] + 4 * tHat[1]) * sc);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    [1, -1].forEach((s) => {
      ctx.beginPath();
      let first = true;
      for (let t = -2.1; t <= 2.1; t += 0.02) {
        const P = s * a * Math.cosh(t), Q = b * Math.sinh(t);
        const X = foot[0] + P * tHat[0] + Q * nHat[0];
        const Y = foot[1] + P * tHat[1] + Q * nHat[1];
        const px = ox + X * sc, py = oy - Y * sc;
        if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });

    const ch = Math.hypot(a, b);
    [ch, -ch].forEach((fp) => {
      dot(ctx, ox + (foot[0] + fp * tHat[0]) * sc, oy - (foot[1] + fp * tHat[1]) * sc, 4, c.mark);
    });

    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = c.secondary;
    ctx.fillText("x + 2y = 1.5", 14, 22);
  }

  /* ── Figure 21: all four conics together ── */
  function drawAllConics() {
    const r = setupCanvas("allConicsCanvas");
    if (!r) return;
    const { ctx, W, H } = r;
    const c = getColors();
    const ox = W * 0.46, oy = H * 0.54, sc = Math.min(W * 0.13, H * 0.145);

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    drawGrid(ctx, W, H, ox, oy, sc, c);
    drawAxes(ctx, W, H, ox, oy, sc, c);

    // Parabola
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    let first = true;
    for (let t = -3.4; t <= 3.4; t += 0.02) {
      const px = ox + ((t * t) / 4.8) * sc, py = oy - t * sc;
      if (px < W - 10 && py > 10 && py < H - 10) {
        first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        first = false;
      }
    }
    ctx.stroke();

    // Ellipse
    ctx.strokeStyle = c.secondary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ox, oy, 2.5 * sc, 1.45 * sc, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Circle
    ctx.strokeStyle = c.quat;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(ox, oy, 1.8 * sc, 0, Math.PI * 2);
    ctx.stroke();

    // Hyperbola
    ctx.strokeStyle = c.mark;
    ctx.lineWidth = 2.2;
    [1, -1].forEach((s) => {
      ctx.beginPath();
      first = true;
      for (let t = -2.2; t <= 2.2; t += 0.02) {
        const px = ox + s * 1.15 * Math.cosh(t) * sc;
        const py = oy - 0.9 * Math.sinh(t) * sc;
        if (px > 10 && px < W - 10 && py > 10 && py < H - 10) {
          first ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          first = false;
        }
      }
      ctx.stroke();
    });

    // Compact legend top-left
    const items = [
      [c.accent, "Parabola"],
      [c.secondary, "Ellipse"],
      [c.quat, "Circle"],
      [c.mark, "Hyperbola"],
    ];
    ctx.font = "11px Inter, sans-serif";
    items.forEach(([col, lbl], idx) => {
      const y = 20 + idx * 17;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(14, y - 4);
      ctx.lineTo(28, y - 4);
      ctx.stroke();
      ctx.fillStyle = c.text;
      ctx.fillText(lbl, 34, y);
    });
  }

  const DRAWERS = [
    drawCoverArt,
    drawTransformCanvas,
    drawRotCanvas,
    drawRotGen,
    drawParDef,
    drawParStd,
    drawParTrans,
    drawParUp,
    drawParFour,
    drawPar45,
    drawParGen,
    drawEllDef,
    drawEllStd,
    drawCircle,
    drawEllVert,
    drawEll45,
    drawEllGen,
    drawHypDef,
    drawHypStd,
    drawHypBoth,
    drawHypRect,
    drawHypGen,
    drawAllConics,
  ];

  window.ConicFigures = {
    drawAll() {
      DRAWERS.forEach((fn) => fn());
    },
  };
})();
