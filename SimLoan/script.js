/**
 * SimLoan — Loan Payment Simulator
 * app.js — Core logic: EMI calculation, chart rendering, amortization table
 */

"use strict";

/* ── Chart state ──────────────────────────────────────────── */
let lastSchedule = null; // what the chart is currently drawing
let chartState = {
  labels: [],
  princArr: [],
  intArr: [],
  bars: [],
  plot: null,
  hoverIndex: -1,
  initialized: false,
  tooltipEl: null,
};

/* ── Calculation Mode ─────────────────────────────────────── */
let calcMode = "tenure"; // "emi" | "tenure"

/**
 * Switch between "Find EMI" and "Find Tenure" modes.
 * @param {"emi"|"tenure"} mode
 */
function setMode(mode) {
  calcMode = mode;

  const tenureField = document.getElementById("tenureField");
  const emiInputField = document.getElementById("emiInputField");
  const mTenureCard = document.getElementById("mTenureCard");
  const btnEMI = document.getElementById("modeEMI");
  const btnTenure = document.getElementById("modeTenure");

  if (mode === "tenure") {
    tenureField.style.display = "none";
    emiInputField.style.display = "block";
    mTenureCard.style.display = "flex";
    btnTenure.classList.add("active");
    btnEMI.classList.remove("active");
    document.getElementById("mEMICard").style.display = "none";
  } else {
    tenureField.style.display = "block";
    emiInputField.style.display = "none";
    mTenureCard.style.display = "none";
    btnEMI.classList.add("active");
    btnTenure.classList.remove("active");
    document.getElementById("mEMICard").style.display = "flex";
  }

  compute();
}

/**
 * Calculate loan tenure (months) given principal, annual rate, and fixed EMI.
 * Formula: n = -log(1 - P*r/EMI) / log(1+r)
 * Returns null if the EMI is too low to cover even the first month's interest.
 * @param {number} principal
 * @param {number} annualRate
 * @param {number} emi
 * @returns {number|null}
 */
function calcTenure(principal, annualRate, emi) {
  const r = annualRate / (12 * 100);
  let n;
  if (r === 0) {
    n = principal / emi;
  } else {
    const minEMI = principal * r; // interest-only payment
    if (emi <= minEMI) return null; // EMI too low — loan never repays
    n = -Math.log(1 - (principal * r) / emi) / Math.log(1 + r);
  }
  // An EMI that fits a whole number of months exactly comes out a hair over
  // it in floating point; without the tolerance that is an extra month.
  return Math.ceil(n - 1e-9);
}

/* ── Number Formatting ────────────────────────────────────── */
/**
 * Format a number in Indian numbering system with रू prefix.
 * Converts large numbers to lakh/crore shorthand.
 * @param {number} n
 * @param {boolean} [short=false] - Use lakh/crore shorthand
 * @returns {string}
 */
function fmt(n, short = false) {
  if (short) {
    if (n >= 10000000) return "रू " + (n / 10000000).toFixed(2) + " Cr";
    if (n >= 100000) return "रू " + (n / 100000).toFixed(2) + " L";
  }
  return "रू " + Math.round(n).toLocaleString("en-IN");
}

/** Short version for table / chart labels */
function fmtS(n) {
  if (n >= 10000000) return "रू " + (n / 10000000).toFixed(1) + "Cr";
  if (n >= 100000) return "रू " + (n / 100000).toFixed(1) + "L";
  return "रू " + Math.round(n).toLocaleString("en-IN");
}

/* ── Tenure Dial (custom rotary control) ──────────────────────
 * Replaces the old <input type="range"> for tenure. Sweeps 270°
 * (leaving a 90° gap at the bottom), draggable + keyboard accessible.
 */
const DIAL_MIN = 1;
const DIAL_MAX = 360;
const DIAL_START_ANGLE = -135; // degrees, 0 = top, clockwise positive
const DIAL_SWEEP = 270;
const DIAL_R = 82;
const DIAL_CX = 100;
const DIAL_CY = 100;
const DIAL_ARC_LENGTH = (DIAL_SWEEP / 360) * 2 * Math.PI * DIAL_R;

let tenureMonths = 60;
let dialDragging = false;
let dialComputeRaf = null;

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180; // -90 so 0deg = top
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  if (endAngle - startAngle >= 359.99) endAngle = startAngle + 359.99;
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

function scheduleDialCompute() {
  if (dialComputeRaf !== null) return;
  dialComputeRaf = requestAnimationFrame(() => {
    dialComputeRaf = null;
    compute();
  });
}

function flushDialCompute() {
  if (dialComputeRaf !== null) {
    cancelAnimationFrame(dialComputeRaf);
    dialComputeRaf = null;
    compute();
  }
}

function valueToAngle(value) {
  const clamped = Math.min(DIAL_MAX, Math.max(DIAL_MIN, value));
  return (
    DIAL_START_ANGLE +
    ((clamped - DIAL_MIN) / (DIAL_MAX - DIAL_MIN)) * DIAL_SWEEP
  );
}

function angleFromPointer(clientX, clientY, svgEl) {
  const rect = svgEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  let angle = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = top, clockwise
  if (angle < DIAL_START_ANGLE) angle += 360;
  const endAngle = DIAL_START_ANGLE + DIAL_SWEEP;
  if (angle > endAngle) {
    // Snap to nearer end when dragging past the gap
    const distToStart = Math.abs(angle - 360 - DIAL_START_ANGLE);
    const distToEnd = Math.abs(angle - endAngle);
    angle = distToStart < distToEnd ? DIAL_START_ANGLE : endAngle;
  }
  return Math.max(DIAL_START_ANGLE, Math.min(endAngle, angle));
}

function setTenure(value, skipCompute, force = false) {
  const nextMonths = Math.round(Math.min(DIAL_MAX, Math.max(DIAL_MIN, value)));
  if (!force && nextMonths === tenureMonths) return;
  tenureMonths = nextMonths;

  const progress = document.getElementById("dialProgress");
  const thumb = document.getElementById("dialThumb");
  const dial = document.getElementById("tenureDial");

  const ratio = (tenureMonths - DIAL_MIN) / (DIAL_MAX - DIAL_MIN);
  const valueAngle = valueToAngle(tenureMonths);

  if (progress) {
    if (ratio <= 0) {
      progress.style.visibility = "hidden";
      progress.setAttribute("stroke-dasharray", `0 ${DIAL_ARC_LENGTH + 20}`);
    } else {
      progress.style.visibility = "";
      const filled =
        ratio >= 1 ? DIAL_ARC_LENGTH + 1 : ratio * DIAL_ARC_LENGTH;
      progress.setAttribute(
        "stroke-dasharray",
        `${filled} ${DIAL_ARC_LENGTH + 20}`,
      );
    }
  }

  if (thumb) {
    const pos = polarToCartesian(DIAL_CX, DIAL_CY, DIAL_R, valueAngle);
    thumb.setAttribute("cx", pos.x);
    thumb.setAttribute("cy", pos.y);
  }

  if (dial) {
    dial.setAttribute("aria-valuenow", tenureMonths);
    dial.setAttribute("aria-valuetext", tenureMonths + " months");
  }

  const center = document.getElementById("dialCenter");
  if (center) {
    if (tenureMonths > 12) {
      const years = Math.floor(tenureMonths / 12);
      const rem = tenureMonths % 12;
      const monthsRow = rem
        ? `<div class="dial-split-row">
             <span class="dial-value-sm">${rem}</span>
             <span class="dial-unit">${rem === 1 ? "month" : "months"}</span>
           </div>`
        : "";
      center.innerHTML = `
        <div class="dial-split-row">
          <span class="dial-value-sm">${years}</span>
          <span class="dial-unit">${years === 1 ? "year" : "years"}</span>
        </div>${monthsRow}`;

      if (rem) {
        centerYearsRow();
      } else {
        center.style.transform = ""; // only row left — plain centering already lands it dead-center
      }
    } else {
      center.style.transform = ""; // revert to plain CSS centering
      center.innerHTML = `
        <span class="dial-value" id="tenureDisplay">${tenureMonths}</span>
        <span class="dial-unit">${tenureMonths === 1 ? "month" : "months"}</span>`;
    }
  }

  if (!skipCompute) {
    if (dialDragging) {
      scheduleDialCompute();
    } else {
      compute();
    }
  }
}

/**
 * Pins the vertical center of the "years" row to the dial's true
 * geometric center (the widest point of the circular arc), rather
 * than the center of the whole two-row text block. The offset only
 * depends on fixed font sizes/line-heights, so it's measured once
 * and cached.
 */
let yearsCenterOffsetPx = null;

function centerYearsRow() {
  const circle = document.querySelector(".dial-circle");
  const center = document.getElementById("dialCenter");
  const yearsRow = center && center.querySelector(".dial-split-row:first-child");
  if (!circle || !center || !yearsRow) return;

  if (yearsCenterOffsetPx === null) {
    center.style.transform = ""; // measure against plain, un-shifted centering first
    const circleRect = circle.getBoundingClientRect();
    if (circleRect.height === 0) return;
    const yearsRect = yearsRow.getBoundingClientRect();
    const circleCenterY = circleRect.top + circleRect.height / 2;
    const yearsCenterY = yearsRect.top + yearsRect.height / 2;
    yearsCenterOffsetPx = circleCenterY - yearsCenterY;
  }

  center.style.transform = `translate(-50%, calc(-50% + ${yearsCenterOffsetPx}px))`;
}

function dialValueFromEvent(e) {
  const dial = document.getElementById("tenureDial");
  const angle = angleFromPointer(e.clientX, e.clientY, dial);
  const ratio = (angle - DIAL_START_ANGLE) / DIAL_SWEEP;
  return DIAL_MIN + ratio * (DIAL_MAX - DIAL_MIN);
}

function initDial() {
  const dial = document.getElementById("tenureDial");
  if (!dial) return;

  const track = document.getElementById("dialTrack");
  const progress = document.getElementById("dialProgress");
  const fullArc = describeArc(
    DIAL_CX,
    DIAL_CY,
    DIAL_R,
    DIAL_START_ANGLE,
    DIAL_START_ANGLE + DIAL_SWEEP,
  );
  if (track) track.setAttribute("d", fullArc);
  if (progress) progress.setAttribute("d", fullArc);

  const onMove = (e) => {
    if (!dialDragging) return;
    setTenure(dialValueFromEvent(e));
    e.preventDefault();
  };
  const onUp = () => {
    dialDragging = false;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    flushDialCompute();
  };

  dial.addEventListener("pointerdown", (e) => {
    dialDragging = true;
    setTenure(dialValueFromEvent(e));
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    e.preventDefault();
  });

  dial.addEventListener("keydown", (e) => {
    const bigStep = 12;
    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        setTenure(tenureMonths + 1);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        setTenure(tenureMonths - 1);
        break;
      case "PageUp":
        setTenure(tenureMonths + bigStep);
        break;
      case "PageDown":
        setTenure(tenureMonths - bigStep);
        break;
      case "Home":
        setTenure(DIAL_MIN);
        break;
      case "End":
        setTenure(DIAL_MAX);
        break;
      default:
        return;
    }
    e.preventDefault();
  });

  setTenure(tenureMonths, true, true);
}

/* ── Core EMI Calculation ─────────────────────────────────── */
/**
 * Calculates Equated Monthly Installment (EMI).
 * Formula: EMI = P × r × (1+r)^n / ((1+r)^n − 1)
 * @param {number} principal  - Loan amount
 * @param {number} annualRate - Annual interest rate in %
 * @param {number} months     - Tenure in months
 * @returns {{emi: number, totalPayable: number, totalInterest: number}}
 */
function calcEMI(principal, annualRate, months) {
  const r = annualRate / (12 * 100);
  let emi;
  if (r === 0) {
    emi = principal / months;
  } else {
    const pow = Math.pow(1 + r, months);
    emi = (principal * r * pow) / (pow - 1);
  }
  const totalPayable = emi * months;
  const totalInterest = totalPayable - principal;
  return { emi, totalPayable, totalInterest };
}

/**
 * Builds the full amortization schedule row by row. No month pays more than
 * is owed, so when the tenure was rounded up to whole months the last
 * payment is the part-EMI that clears the balance.
 * @param {number} principal
 * @param {number} annualRate
 * @param {number} months
 * @param {number} emi
 * @returns {Array<{month, emi, interest, principal, balance, pctPaid}>}
 */
function buildSchedule(principal, annualRate, months, emi) {
  const r = annualRate / (12 * 100);
  const rows = [];
  let balance = principal;

  for (let i = 1; i <= months; i++) {
    const interest = balance * r;
    const payment = i === months ? balance + interest : Math.min(emi, balance + interest);
    const prinPaid = payment - interest;
    balance = Math.max(0, balance - prinPaid);
    const pctPaid = Math.min(100, ((principal - balance) / principal) * 100);

    rows.push({
      month: i,
      emi: payment,
      interest: interest,
      principal: prinPaid,
      balance: balance,
      pctPaid: pctPaid,
    });
  }
  return rows;
}

/* ── Chart Rendering (lightweight stacked bar chart) ──────── */
function calcNiceScale(maxVal, targetTicks = 5) {
  if (maxVal <= 0) return { max: 1, step: 1, ticks: [0, 1] };
  const rawStep = maxVal / targetTicks;
  const pow10 = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const frac = rawStep / pow10;
  let niceFrac;
  if (frac <= 1) niceFrac = 1;
  else if (frac <= 2) niceFrac = 2;
  else if (frac <= 2.5) niceFrac = 2.5;
  else if (frac <= 5) niceFrac = 5;
  else niceFrac = 10;
  const step = niceFrac * pow10;
  const max = Math.ceil(maxVal / step) * step;
  const ticks = [];
  for (let v = 0; v <= max + step * 0.001; v += step) {
    ticks.push(Math.round(v * 1e6) / 1e6);
  }
  return { max, step, ticks };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  if (w <= 0 || h <= 0) return;
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

function updateChartTooltip(idx) {
  const tip = chartState.tooltipEl;
  const canvas = document.getElementById("loanChart");
  if (!tip || !canvas) return;

  if (idx < 0 || idx >= chartState.bars.length) {
    tip.classList.remove("visible");
    return;
  }

  const bar = chartState.bars[idx];
  const label = chartState.labels[idx];
  const princ = chartState.princArr[idx];
  const intr = chartState.intArr[idx];

  tip.innerHTML =
    `<div class="chart-tooltip-title">${label}</div>` +
    `<div class="chart-tooltip-row"><span class="chart-tooltip-dot" style="background:#185FA5"></span>Interest: ${fmtS(intr)}</div>` +
    `<div class="chart-tooltip-row"><span class="chart-tooltip-dot" style="background:#1D9E75"></span>Principal: ${fmtS(princ)}</div>`;
  tip.classList.add("visible");

  const wrapW = canvas.clientWidth;
  const wrapH = canvas.clientHeight;
  const tipW = tip.offsetWidth;
  const tipH = tip.offsetHeight;
  const gap = 10;

  let left = bar.cx + gap;
  if (left + tipW > wrapW - 4) {
    left = bar.cx - tipW - gap;
  }
  left = Math.max(4, Math.min(wrapW - tipW - 4, left));

  let top = bar.topY;
  if (top + tipH > wrapH - 4) {
    top = wrapH - tipH - 4;
  }
  top = Math.max(4, top);

  tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
}

function initChartInteractions() {
  if (chartState.initialized) return;
  const canvas = document.getElementById("loanChart");
  if (!canvas) return;
  chartState.initialized = true;

  const wrap = canvas.parentElement;
  if (wrap) {
    const tip = document.createElement("div");
    tip.className = "chart-tooltip";
    wrap.appendChild(tip);
    chartState.tooltipEl = tip;

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => {
        if (chartState.labels.length) drawLoanChart();
      }).observe(wrap);
    } else {
      window.addEventListener("resize", () => {
        if (chartState.labels.length) drawLoanChart();
      });
    }
  }

  const handlePointer = (e) => {
    const plot = chartState.plot;
    if (!plot || !chartState.bars.length) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let nextIdx = -1;
    if (
      x >= plot.left &&
      x <= plot.left + plot.width &&
      y >= plot.top &&
      y <= plot.top + plot.height
    ) {
      const slotW = plot.width / chartState.bars.length;
      nextIdx = Math.min(
        chartState.bars.length - 1,
        Math.max(0, Math.floor((x - plot.left) / slotW)),
      );
    }

    if (nextIdx !== chartState.hoverIndex) {
      chartState.hoverIndex = nextIdx;
      drawLoanChart();
    }
    updateChartTooltip(nextIdx);
  };

  const clearHover = () => {
    if (chartState.hoverIndex !== -1) {
      chartState.hoverIndex = -1;
      drawLoanChart();
    }
    updateChartTooltip(-1);
  };

  canvas.addEventListener("pointermove", handlePointer);
  canvas.addEventListener("pointerdown", handlePointer);
  canvas.addEventListener("pointerleave", clearHover);
  canvas.addEventListener("pointercancel", clearHover);
}

function drawLoanChart() {
  const canvas = document.getElementById("loanChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const dpr = window.devicePixelRatio || 1;
  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const { labels, princArr, intArr, hoverIndex } = chartState;
  const count = labels.length;
  if (!count) return;

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const gridColor = isDark ? "rgba(255,255,240,0.08)" : "rgba(30,30,20,0.07)";
  const hoverBg = isDark ? "rgba(255,255,240,0.05)" : "rgba(30,30,20,0.04)";
  const tickColor = "#888780";
  const font =
    '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

  let maxTotal = 0;
  for (let i = 0; i < count; i++) {
    const total = princArr[i] + intArr[i];
    if (total > maxTotal) maxTotal = total;
  }
  const scale = calcNiceScale(maxTotal, 5);

  ctx.font = font;
  let maxYLabelW = 0;
  for (const t of scale.ticks) {
    const w = ctx.measureText(fmtS(t)).width;
    if (w > maxYLabelW) maxYLabelW = w;
  }

  let maxXLabelW = 0;
  for (const lbl of labels) {
    const w = ctx.measureText(lbl).width;
    if (w > maxXLabelW) maxXLabelW = w;
  }

  const padTop = 10;
  const padRight = 8;
  const padLeft = Math.ceil(maxYLabelW) + 12;
  const plotW = Math.max(10, width - padLeft - padRight);
  const slotW = plotW / count;
  const rotateX = maxXLabelW + 6 > slotW;
  const padBottom = rotateX ? Math.ceil(maxXLabelW * 0.72) + 14 : 22;
  const plotH = Math.max(10, height - padTop - padBottom);

  chartState.plot = {
    left: padLeft,
    top: padTop,
    width: plotW,
    height: plotH,
  };

  /* Horizontal gridlines + Y-axis labels */
  ctx.font = font;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 1;

  for (const val of scale.ticks) {
    const y = padTop + plotH - (val / scale.max) * plotH;
    const crispY = Math.round(y) + 0.5;

    ctx.strokeStyle = gridColor;
    ctx.beginPath();
    ctx.moveTo(padLeft, crispY);
    ctx.lineTo(padLeft + plotW, crispY);
    ctx.stroke();

    ctx.fillStyle = tickColor;
    ctx.fillText(fmtS(val), padLeft - 8, y);
  }

  /* Bars */
  const barW = Math.max(2, Math.min(slotW * 0.72, 56));
  const bars = [];

  for (let i = 0; i < count; i++) {
    const slotX = padLeft + i * slotW;
    const cx = slotX + slotW / 2;
    const barX = cx - barW / 2;

    if (i === hoverIndex) {
      ctx.fillStyle = hoverBg;
      ctx.fillRect(slotX, padTop, slotW, plotH);
    }

    const pH = (princArr[i] / scale.max) * plotH;
    const iH = (intArr[i] / scale.max) * plotH;
    const baseY = padTop + plotH;
    const pY = baseY - pH;
    const iY = pY - iH;

    if (pH > 0) {
      ctx.fillStyle = "#1D9E75";
      drawRoundedRect(ctx, barX, pY, barW, pH, 2);
    }
    if (iH > 0) {
      ctx.fillStyle = "#185FA5";
      drawRoundedRect(ctx, barX, iY, barW, iH, 2);
    }

    bars.push({ cx, topY: Math.min(pY, iY) });
  }
  chartState.bars = bars;

  /* X-axis labels */
  const labelEvery = rotateX ? Math.max(1, Math.ceil(14 / slotW)) : 1;
  ctx.font = font;
  ctx.fillStyle = tickColor;

  for (let i = 0; i < count; i += labelEvery) {
    const cx = padLeft + (i + 0.5) * slotW;
    const baseY = padTop + plotH + 8;

    if (rotateX) {
      ctx.save();
      ctx.translate(cx, baseY);
      ctx.rotate(-Math.PI / 4);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(labels[i], 0, 0);
      ctx.restore();
    } else {
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(labels[i], cx, baseY - 2);
    }
  }
}

function renderChart(rows) {
  initChartInteractions();

  const n = rows.length;
  const step = n <= 24 ? 1 : n <= 60 ? 3 : n <= 120 ? 6 : 12;

  const labels = [];
  const princArr = [];
  const intArr = [];

  for (let i = 0; i < n; i += step) {
    const r = rows[i];
    labels.push("M" + r.month);
    princArr.push(Math.round(r.principal));
    intArr.push(Math.round(r.interest));
  }

  chartState.labels = labels;
  chartState.princArr = princArr;
  chartState.intArr = intArr;
  if (chartState.hoverIndex >= labels.length) {
    chartState.hoverIndex = -1;
    updateChartTooltip(-1);
  }

  drawLoanChart();
}

/* ── Table Rendering ──────────────────────────────────────── */
function renderTable(rows, principal) {
  const tbody = document.getElementById("schedBody");
  const rowCount = document.getElementById("rowCount");
  rowCount.textContent = rows.length + " payments";

  const fragment = document.createDocumentFragment();

  rows.forEach((r) => {
    const pct = Math.round(r.pctPaid);
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td class="muted">${r.month}</td>
      <td>${fmtS(r.emi)}</td>
      <td class="blue">${fmtS(r.interest)}</td>
      <td class="green">${fmtS(r.principal)}</td>
      <td>${fmtS(r.balance)}</td>
      <td>
        <div class="progress-wrap">
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <span class="progress-pct">${pct}%</span>
        </div>
      </td>`;

    fragment.appendChild(tr);
  });

  tbody.innerHTML = "";
  tbody.appendChild(fragment);
}

/* ── Main Compute Function ────────────────────────────────── */
function compute() {
  const principal = parseFloat(document.getElementById("loanAmt").value) || 0;
  const annualRate =
    parseFloat(document.getElementById("rateSlider").value) || 0;

  if (!principal || !annualRate) return;

  let months, emi;

  if (calcMode === "tenure") {
    /* Reverse mode: user sets EMI, we find tenure */
    emi = parseFloat(document.getElementById("emiAmt").value) || 0;
    if (!emi) return;

    const result = calcTenure(principal, annualRate, emi);
    const hint = document.getElementById("emiHint");

    if (result === null || result > 1200) {
      // EMI too low
      const minEMI = (principal * annualRate) / (12 * 100);
      hint.textContent =
        "EMI must be above " +
        fmt(minEMI, true) +
        " to cover monthly interest.";
      hint.style.color = "var(--amber)";
      document.getElementById("mEMI").textContent = "-";
      document.getElementById("mInt").textContent = "-";
      document.getElementById("mTotal").textContent = "-";
      document.getElementById("mRatio").textContent = "-";
      document.getElementById("mTenure").textContent = "-";
      return;
    }

    months = result;
    hint.textContent = "";

    const years = Math.floor(months / 12);
    const rem = months % 12;
    const tenureLabel =
      (years > 0 ? years + " yr" + (years > 1 ? "s" : "") : "") +
      (rem > 0 ? (years > 0 ? " " : "") + rem + " mo" : "");

    document.getElementById("mTenure").textContent = tenureLabel;
  } else {
    /* Normal mode: user sets tenure, we find EMI */
    months = tenureMonths || 0;
    if (!months) return;
    const result = calcEMI(principal, annualRate, months);
    emi = result.emi;
  }

  const schedule = buildSchedule(principal, annualRate, months, emi);
  const totalPayable = schedule.reduce((sum, row) => sum + row.emi, 0);
  const totalInterest = totalPayable - principal;
  const ratio = ((totalInterest / principal) * 100).toFixed(1);

  /* Update metric cards */
  document.getElementById("mEMI").textContent = fmt(emi, true) + "/mo";
  document.getElementById("mInt").textContent = fmt(totalInterest, true);
  document.getElementById("mTotal").textContent = fmt(totalPayable, true);
  document.getElementById("mRatio").textContent = ratio + "%";

  lastSchedule = schedule;
  renderChart(schedule);
  renderTable(schedule, principal);
}

/* ── Theme Toggle ─────────────────────────────────────────── */
function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.getAttribute("data-theme") === "dark";
  const newMode = isDark ? "light" : "dark";

  root.setAttribute("data-theme", newMode);

  /* Re-render the chart on screen with updated grid colors */
  if (lastSchedule) renderChart(lastSchedule);

  /* Persist preference */
  try {
    localStorage.setItem("simloan-theme", newMode);
  } catch (e) {}
}

/* ── Restore Saved Theme ──────────────────────────────────── */
(function restoreTheme() {
  try {
    const saved = localStorage.getItem("simloan-theme");
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const useDark = saved ? saved === "dark" : prefersDark;

    if (useDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch (e) {}
})();

/* ── Smooth Nav Link Highlighting ─────────────────────────── */
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document
      .querySelectorAll(".nav-link")
      .forEach((l) => l.classList.remove("active"));
    link.classList.add("active");
  });
});

/* ── Init on DOM Ready ────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initDial();
  setMode("tenure");
});

/* Expose globally for inline oninput handlers */
window.compute = compute;
window.toggleTheme = toggleTheme;
window.setMode = setMode;
