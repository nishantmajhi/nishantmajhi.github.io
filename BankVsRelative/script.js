const $ = (id) => document.getElementById(id);
const inr = (n) => "रु " + Math.round(n).toLocaleString("en-IN");
const inrSigned = (n) =>
  (n >= 0 ? "+" : "−") +
  "रु " +
  Math.abs(Math.round(n)).toLocaleString("en-IN");

// ---- Wiggly (Material 3 Expressive) slider rendering ----
function wavePathStr(width) {
  const yMid = 9,
    amp = 3.4,
    wl = 9;
  if (width <= 0) return `M0,${yMid}`;
  let d = `M0,${yMid}`;
  let x = 0,
    dir = 1;
  while (x < width - 0.001) {
    const half = wl / 2;
    const x2 = Math.min(x + half, width);
    const midX = (x + x2) / 2;
    const scale = (x2 - x) / half;
    d += ` Q${midX.toFixed(2)},${(yMid + dir * amp * scale).toFixed(2)} ${x2.toFixed(2)},${yMid}`;
    dir *= -1;
    x = x2;
  }
  return d;
}

function setupWiggly() {
  document
    .querySelectorAll("input[type=range]:not(#nmonths)")
    .forEach((inp) => {
      const wrap = document.createElement("div");
      wrap.className = "wiggly-slider";
      inp.parentNode.insertBefore(wrap, inp);
      wrap.appendChild(inp);
      const svgEl = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg",
      );
      svgEl.setAttribute("viewBox", "0 0 100 18");
      svgEl.setAttribute("preserveAspectRatio", "none");
      svgEl.innerHTML = `<path class="track-bg"></path><path class="track-fill"></path>`;
      wrap.appendChild(svgEl);
      const thumb = document.createElement("div");
      thumb.className = "wiggly-thumb";
      wrap.appendChild(thumb);
      const bubble = document.createElement("div");
      bubble.className = "wiggly-bubble";
      wrap.appendChild(bubble);
      inp._svg = svgEl;
      inp._thumb = thumb;
      inp._wrap = wrap;
      inp._bubble = bubble;
      inp.addEventListener("pointerdown", () =>
        wrap.classList.add("active"),
      );
      inp.addEventListener("pointerup", () =>
        wrap.classList.remove("active"),
      );
      window.addEventListener("pointerup", () =>
        wrap.classList.remove("active"),
      );
    });
}

function bubbleText(inp) {
  if (inp.id === "rbank" || inp.id === "rrel")
    return (+inp.value).toFixed(1) + "%";
  if (inp.id === "nmonths") return inp.value + " mo";
  return inr(+inp.value);
}

function updateAllWiggly() {
  document
    .querySelectorAll("input[type=range]:not(#nmonths)")
    .forEach((inp) => {
      if (!inp._svg) return;
      const min = +inp.min,
        max = +inp.max,
        val = +inp.value;
      const percent =
        max > min
          ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100))
          : 0;
      if (!inp._bgD) inp._bgD = wavePathStr(100);
      inp._svg.querySelector(".track-bg").setAttribute("d", inp._bgD);
      inp._svg
        .querySelector(".track-fill")
        .setAttribute("d", wavePathStr(percent));
      inp._thumb.style.left = percent + "%";
      inp._bubble.style.left = percent + "%";
      inp._bubble.textContent = bubbleText(inp);
    });
}

// ---- Ripple effect on all md-btn / fab ----
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".md-btn, .fab, .chip");
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.5;
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = e.clientX - rect.left - size / 2 + "px";
  ripple.style.top = e.clientY - rect.top - size / 2 + "px";
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

function bounce(el) {
  el.classList.remove("bounce");
  void el.offsetWidth;
  el.classList.add("bounce");
}

const ids = ["principal", "rbank", "monthly", "nmonths", "rrel", "lent"];
let linkRrel = true;

function parseNum(str) {
  const n = +String(str).replace(/[^0-9.]/g, "");
  return isFinite(n) ? n : 0;
}

function readInputs() {
  return {
    principal: parseNum($("principal").value),
    rbank: +$("rbank").value / 100,
    monthly: parseNum($("monthly").value),
    nmonths: +$("nmonths").value,
    rrel: +$("rrel").value / 100,
    lent: Math.min(
      parseNum($("lent").value),
      parseNum($("monthly").value),
    ),
  };
}

// ---- M3 text fields: format-on-blur, raw digits while editing ----
function setupTextFields() {
  ["principal", "monthly", "lent"].forEach((id) => {
    const el = $(id);
    el.addEventListener("focus", () => {
      el.value = String(parseNum(el.value) || "");
      el.select();
    });
    el.addEventListener("blur", () => {
      el.value = parseNum(el.value).toLocaleString("en-IN");
    });
    el.addEventListener("input", () => {
      const cleaned = el.value.replace(/[^0-9]/g, "");
      if (cleaned !== el.value) el.value = cleaned;
    });
  });
}

// ---- Circular dial for "Months relative holds it" ----
function setupDial() {
  const dial = $("nmonthsDial");
  const track = $("dialTrack");
  const progress = $("dialProgress");
  const knob = $("dialKnob");
  const ticksG = $("dialTicks");
  const valueEl = $("dialValue");
  const input = $("nmonths");
  const svgNS = "http://www.w3.org/2000/svg";
  const cx = 90,
    cy = 90,
    r = 64;
  const startAngle = -150,
    endAngle = 150;
  const min = +input.min,
    max = +input.max;

  function polar(angleDeg, radius) {
    const a = (angleDeg * Math.PI) / 180;
    return { x: cx + radius * Math.sin(a), y: cy - radius * Math.cos(a) };
  }

  // Wavy arc path - ripples the stroke radius in a sine wave as it
  // sweeps from a0 to a1, the same "jiggly" treatment M3 Expressive
  // uses on its circular loading indicator, wrapped around the dial.
  const WAVELEN = 45;
  function waveArcPath(a0, a1, amp, phase) {
    const span = a1 - a0;
    if (Math.abs(span) < 0.01) {
      const p = polar(a0, r);
      return `M ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    }
    const arcLen = Math.abs(span) * (Math.PI / 180) * r;
    const steps = Math.max(2, Math.round(arcLen / 3));
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = a0 + span * t;
      const dist = t * arcLen;
      const rr =
        r + amp * Math.sin((dist / WAVELEN) * Math.PI * 2 + phase);
      const p = polar(ang, rr);
      d += (i === 0 ? "M" : "L") + p.x.toFixed(2) + " " + p.y.toFixed(2) + " ";
    }
    return d;
  }

  for (let v = min; v <= max; v += 3) {
    const ang =
      startAngle + ((v - min) / (max - min)) * (endAngle - startAngle);
    const p1 = polar(ang, r + 10),
      p2 = polar(ang, r + 16);
    const t = document.createElementNS(svgNS, "line");
    t.setAttribute("x1", p1.x.toFixed(2));
    t.setAttribute("y1", p1.y.toFixed(2));
    t.setAttribute("x2", p2.x.toFixed(2));
    t.setAttribute("y2", p2.y.toFixed(2));
    t.setAttribute("class", "dial-tick");
    ticksG.appendChild(t);
  }

  function angleForValue(v) {
    return (
      startAngle + ((v - min) / (max - min)) * (endAngle - startAngle)
    );
  }
  function valueForAngle(a) {
    return Math.round(
      min + ((a - startAngle) / (endAngle - startAngle)) * (max - min),
    );
  }

  let phase = 0;
  const idleAmp = 2.5;
  let curAmp = idleAmp;

  function renderDial() {
    const v = +input.value;
    const ang = angleForValue(v);
    track.setAttribute(
      "d",
      waveArcPath(startAngle, endAngle, curAmp * 0.5, phase),
    );
    progress.setAttribute(
      "d",
      waveArcPath(startAngle, ang, curAmp, phase),
    );
    const arcLen = Math.abs(ang - startAngle) * (Math.PI / 180) * r;
    const rr =
      r + curAmp * Math.sin((arcLen / WAVELEN) * Math.PI * 2 + phase);
    const kp = polar(ang, rr);
    knob.setAttribute("cx", kp.x.toFixed(2));
    knob.setAttribute("cy", kp.y.toFixed(2));
    valueEl.textContent = v;
  }
  function syncDial() {
    renderDial();
  }
  syncDial();
  input.addEventListener("input", syncDial);

  // Keep the wave rippling continuously, like the M3 Expressive
  // spinner - it jiggles a bit at rest and jiggles more while dragging.
  (function jiggleLoop() {
    curAmp = idleAmp;
    phase += dial.classList.contains("active") ? 0.1 : 0.04;
    renderDial();
    requestAnimationFrame(jiggleLoop);
  })();

  function angleFromEvent(e) {
    const rect = dial.getBoundingClientRect();
    const px = e.clientX - rect.left - rect.width / 2;
    const py = e.clientY - rect.top - rect.height / 2;
    let ang = (Math.atan2(px, -py) * 180) / Math.PI;
    if (ang > endAngle && ang <= 180) ang = endAngle;
    if (ang < startAngle && ang >= -180) ang = startAngle;
    return ang;
  }

  function moveTo(e) {
    const ang = angleFromEvent(e);
    const v = Math.min(max, Math.max(min, valueForAngle(ang)));
    if (+input.value !== v) {
      input.value = v;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  let dragging = false;
  dial.addEventListener("pointerdown", (e) => {
    dragging = true;
    dial.classList.add("active");
    dial.setPointerCapture(e.pointerId);
    moveTo(e);
  });
  dial.addEventListener("pointermove", (e) => {
    if (dragging) moveTo(e);
  });
  dial.addEventListener("pointerup", () => {
    dragging = false;
    dial.classList.remove("active");
  });
  dial.addEventListener("pointercancel", () => {
    dragging = false;
    dial.classList.remove("active");
  });
}

function drawChart(A, B, principal) {
  const W = 1000,
    H = 380,
    padL = 70,
    padR = 20,
    padT = 20,
    padB = 40;
  const months = A.length;
  const maxBal =
    Math.max(
      principal,
      ...A.map((d) => d.balance),
      ...B.map((d) => d.balance),
    ) * 1.05;
  const x = (m) =>
    padL + (W - padL - padR) * (months <= 1 ? 0 : (m - 1) / (months - 1));
  const y = (v) => padT + (H - padT - padB) * (1 - v / maxBal);

  function path(data) {
    return data
      .map(
        (d, idx) =>
          (idx === 0 ? "M" : "L") +
          x(d.month).toFixed(1) +
          "," +
          y(d.balance).toFixed(1),
      )
      .join(" ");
  }

  let gridlines = "";
  const gridCount = 5;
  for (let g = 0; g <= gridCount; g++) {
    const v = (maxBal * g) / gridCount;
    const yy = y(v);
    gridlines += `<line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="#2c3037" stroke-width="1"/>`;
    gridlines += `<text x="${padL - 10}" y="${yy + 4}" text-anchor="end" font-family="Roboto Mono, monospace" font-size="11" fill="#8e9099">${Math.round(v / 1000)}k</text>`;
  }
  let xlabels = "";
  const step = Math.max(1, Math.ceil(months / 10));
  for (let m = 1; m <= months; m += step) {
    xlabels += `<text x="${x(m)}" y="${H - padB + 20}" text-anchor="middle" font-family="Roboto Mono, monospace" font-size="11" fill="#8e9099">${m}</text>`;
  }
  xlabels += `<text x="${(padL + W - padR) / 2}" y="${H - 4}" text-anchor="middle" font-family="Roboto Mono, monospace" font-size="11" fill="#c4c6cf">Month</text>`;

  const svg = `
    <defs>
      <linearGradient id="fillA" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#86d6c4" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#86d6c4" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${gridlines}
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#43474f" stroke-width="1.2"/>
    <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="#43474f" stroke-width="1.2"/>
    ${xlabels}
    <path d="${path(A)} L${x(A[A.length - 1].month)},${H - padB} L${x(A[0].month)},${H - padB} Z" fill="url(#fillA)" stroke="none"/>
    <path d="${path(A)}" fill="none" stroke="#86d6c4" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="${path(B)}" fill="none" stroke="#ffb4a8" stroke-width="2.6" stroke-dasharray="7,5" stroke-linejoin="round" stroke-linecap="round"/>
    ${A.map((d) => `<circle cx="${x(d.month)}" cy="${y(d.balance)}" r="3" fill="#0e1116" stroke="#86d6c4" stroke-width="1.6"/>`).join("")}
    ${B.map((d) => `<circle cx="${x(d.month)}" cy="${y(d.balance)}" r="3" fill="#0e1116" stroke="#ffb4a8" stroke-width="1.6"/>`).join("")}
  `;
  $("chart").innerHTML = svg;
}

function fillTable(A, B, nmonths) {
  let rows = "";
  for (let idx = 0; idx < A.length; idx++) {
    const a = A[idx],
      b = B[idx];
    const mark = a.month === nmonths ? ' class="markrow"' : "";
    rows += `<tr${mark}>
      <td>${a.month}</td>
      <td>${inr(a.payment)}</td>
      <td>${inr(a.balance)}</td>
      <td>${inr(b.payment)}</td>
      <td>${inr(b.balance)}</td>
      <td style="text-align:left;font-family:Roboto,sans-serif;font-style:italic;color:var(--md-on-surface-variant);">${b.note || ""}</td>
    </tr>`;
  }
  $("tbody").innerHTML = rows;
}

function render() {
  const p = readInputs();

  $("v_rbank").textContent = (p.rbank * 100).toFixed(1) + "%";
  $("v_rrel").textContent = (p.rrel * 100).toFixed(1) + "%";
  if (
    parseNum($("lent").value) > p.monthly &&
    document.activeElement !== $("lent")
  ) {
    $("lent").value = p.monthly.toLocaleString("en-IN");
  }

  const { A, B } = simulate(p, p.lent);
  drawChart(A, B, p.principal);
  fillTable(A, B, p.nmonths);

  const balA = A[p.nmonths - 1].balance;
  const balB = B[p.nmonths - 1].balance;
  const diff = balB - balA;

  $("statA").textContent = inr(balA);
  $("statB").textContent = inr(balB);
  $("statDiff").textContent = inrSigned(diff);
  $("statDiff").style.color =
    diff < -1
      ? "var(--md-secondary)"
      : diff > 1
        ? "var(--md-error)"
        : "var(--md-on-surface)";
  document.querySelectorAll(".stat").forEach(bounce);

  updateAllWiggly();

  const verdict = $("verdict");
  if (p.lent === 0) {
    verdict.className = "verdict";
    $("verdictBig").textContent = "No lending - scenarios are identical";
    $("verdictText").textContent =
      'Set "Amount lent to relative" above zero to compare.';
  } else if (Math.abs(diff) < Math.max(1, p.monthly * 0.001)) {
    verdict.className = "verdict";
    $("verdictBig").textContent = "Break-even";
    $("verdictText").textContent =
      `Lending रु ${Math.round(p.lent).toLocaleString("en-IN")} for ${p.nmonths} month(s) leaves the bank balance essentially unchanged compared to paying the bank only - the relative's higher rate exactly offsets the compound interest you missed paying down.`;
  } else if (diff < 0) {
    verdict.className = "verdict good";
    $("verdictBig").textContent = `Lending wins by ${inr(-diff)}`;
    $("verdictText").textContent =
      `By month ${p.nmonths}, the loan balance is ${inr(-diff)} lower than if you'd paid the bank every month in full. The relative's simple interest more than compensates for the extra compound interest the bank charged while you waited.`;
  } else {
    verdict.className = "verdict bad";
    $("verdictBig").textContent = `Paying the bank wins by ${inr(diff)}`;
    $("verdictText").textContent =
      `By month ${p.nmonths}, lending leaves the loan balance ${inr(diff)} higher than if you'd paid the bank every month in full. The compound interest accrued on the unpaid portion outweighed what the relative's simple interest brought back.`;
  }
  if (verdict.dataset.last !== $("verdictBig").textContent) {
    bounce(verdict);
    verdict.dataset.last = $("verdictBig").textContent;
  }

  document.querySelectorAll("#lentChips .chip").forEach((chip) => {
    const frac = +chip.dataset.frac;
    chip.classList.toggle(
      "picked",
      Math.abs(p.lent - p.monthly * frac) < 1,
    );
  });
}

ids.forEach((id) => {
  $(id).addEventListener("input", () => {
    if (id === "rbank" && linkRrel) {
      $("rrel").value = Math.min(80, +$("rbank").value * 4);
    }
    if (id === "rrel") {
      linkRrel = false;
      $("linkToggle").setAttribute("aria-checked", false);
    }
    render();
  });
});

$("linkToggle").addEventListener("click", () => {
  linkRrel = !linkRrel;
  $("linkToggle").setAttribute("aria-checked", linkRrel);
  if (linkRrel) {
    $("rrel").value = Math.min(80, +$("rbank").value * 4);
    render();
  }
});

document.querySelectorAll("#lentChips .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const frac = +chip.dataset.frac;
    const monthly = parseNum($("monthly").value);
    $("lent").value = Math.round(monthly * frac).toLocaleString("en-IN");
    bounce(chip);
    render();
  });
});

$("solveBtn").addEventListener("click", () => {
  const p = readInputs();
  const rel = $("rrel");
  // Any amount gives the same rate, so with nothing lent yet use the
  // monthly payment.
  const result = findBreakevenRate(
    p,
    p.lent || p.monthly || 1,
    +rel.min / 100,
    +rel.max / 100,
  );
  const bankPct = (p.rbank * 100).toFixed(1);
  if (result.rate === null) {
    $("verdict").className = "verdict bad";
    $("verdictBig").textContent = "No break-even rate in range";
    $("verdictText").textContent =
      result.winner === "lend"
        ? `Over ${p.nmonths} month(s) at a bank rate of ${bankPct}%, lending comes out ahead even at ${rel.min}% - the money is back before the bank's interest on it outweighs what the relative pays.`
        : result.winner === "bank"
          ? `Over ${p.nmonths} month(s) at a bank rate of ${bankPct}%, paying the bank comes out ahead even at ${rel.max}% - the bank's compound interest on the shortfall outweighs anything the relative pays.`
          : `The loan is paid off by month ${p.nmonths} either way, so lending makes no difference at any rate.`;
    bounce($("verdict"));
  } else {
    const pct = (result.rate * 100).toFixed(2);
    rel.value = result.rate * 100;
    // As if the slider had been dragged: unlinks it from the bank rate
    // and re-renders.
    rel.dispatchEvent(new Event("input", { bubbles: true }));
    $("verdict").className = "verdict";
    $("verdictBig").textContent = `Break-even relative rate: ${pct}%`;
    $("verdictText").textContent =
      `Charging the relative ${pct}% a year for ${p.nmonths} month(s) leaves the same loan balance at month ${p.nmonths} as paying the bank in full every month, whatever amount you lend. Charge more and lending to the relative wins; charge less and paying the bank directly wins. (The slider moves in steps of ${rel.step}%, so it is set to the nearest one.)`;
    bounce($("verdict"));
  }
});

function resetAll() {
  $("principal").value = (1000000).toLocaleString("en-IN");
  $("rbank").value = 9;
  $("monthly").value = (50000).toLocaleString("en-IN");
  $("nmonths").value = 6;
  $("rrel").value = 36;
  $("lent").value = (25000).toLocaleString("en-IN");
  $("nmonths").dispatchEvent(new Event("input", { bubbles: true }));
  linkRrel = true;
  $("linkToggle").setAttribute("aria-checked", true);
  render();
}
$("resetBtn").addEventListener("click", resetAll);

setupWiggly();
setupTextFields();
setupDial();
render();
