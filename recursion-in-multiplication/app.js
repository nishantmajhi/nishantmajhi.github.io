/* ==========================================================================
   RECURSION IN MULTIPLICATION: INTERACTIVE ENGINE & RISO UI CONTROLS
   ========================================================================== */

(function () {
  'use strict';

  // Shortest Brauer addition chain for multiples 2..9
  const CHAIN = [
    [0, 0],
    [0, 0],
    [1, 1], // 2 = 1 + 1
    [1, 2], // 3 = 1 + 2
    [2, 2], // 4 = 2 + 2
    [1, 4], // 5 = 1 + 4
    [3, 3], // 6 = 3 + 3
    [1, 6], // 7 = 1 + 6
    [4, 4], // 8 = 4 + 4
    [3, 6], // 9 = 3 + 6
  ];

  // Parse a numeric string into ones-first digit array (e.g. "726" -> [6, 2, 7])
  function toDigits(str) {
    const clean = String(str).replace(/\D/g, '').replace(/^0+(?=\d)/, '') || '0';
    return clean.split('').reverse().map(Number);
  }

  // Format ones-first digit array back to standard string
  function fromDigits(arr) {
    let hi = arr.length - 1;
    while (hi > 0 && arr[hi] === 0) hi--;
    let out = '';
    for (let i = hi; i >= 0; i--) out += String(arr[i]);
    return out;
  }

  // Exact BCD-style add_at: no subtraction, no division, no shifts.
  // Returns exact count of digit additions performed (including carry propagation).
  function addAt(acc, b, off) {
    let carry = 0;
    let adds = 0;
    const bn = b.length;
    for (let i = 0; i < bn || carry; i++) {
      const pos = off + i;
      if (pos >= acc.length) break;
      const s = acc[pos] + (i < bn ? b[i] : 0) + carry;
      adds++;
      if (s >= 10) {
        acc[pos] = (s + 6) & 0x0f;
        carry = 1;
      } else {
        acc[pos] = s;
        carry = 0;
      }
    }
    return adds;
  }

  // Determine which multiples 2..9 are needed for multiplier digits y
  function computeNeeded(yDigits, lazy) {
    const need = new Array(10).fill(false);
    if (!lazy) {
      for (let k = 2; k <= 9; k++) need[k] = true;
      return need;
    }
    for (let j = 0; j < yDigits.length; j++) {
      if (yDigits[j] > 0) need[yDigits[j]] = true;
    }
    for (let k = 9; k >= 2; k--) {
      if (need[k]) {
        need[CHAIN[k][0]] = true;
        need[CHAIN[k][1]] = true;
      }
    }
    return need;
  }

  // Run a full silent simulation to compute exact digit-addition cost
  function simulateCost(xDigits, yDigits, lazy) {
    const xn = xDigits.length;
    const yn = yDigits.length;
    const tn = xn + 1;
    const t = Array.from({ length: 10 }, () => new Array(tn).fill(0));
    for (let i = 0; i < xn; i++) t[1][i] = xDigits[i];

    const need = computeNeeded(yDigits, lazy);
    let totalAdds = 0;

    for (let k = 2; k <= 9; k++) {
      if (!need[k]) continue;
      const [a, b] = CHAIN[k];
      t[k] = t[a].slice();
      totalAdds += addAt(t[k], t[b], 0);
    }

    const out = new Array(xn + yn).fill(0);
    for (let j = 0; j < yn; j++) {
      const d = yDigits[j];
      if (d === 0) continue;
      totalAdds += addAt(out, t[d], j);
    }
    return totalAdds;
  }

  function formatInt(n) {
    return BigInt(n).toLocaleString('en-US');
  }

  // DOM References
  const inA = document.getElementById('inA');
  const inB = document.getElementById('inB');
  const selLazy = document.getElementById('lazy');
  const bStep = document.getElementById('bStep');
  const bRun = document.getElementById('bRun');
  const bReset = document.getElementById('bReset');
  const elPhase = document.getElementById('phase');
  const elChain = document.getElementById('demo-chain');
  const elAcc = document.getElementById('acc');
  const mAdds = document.getElementById('mAdds');
  const mShift = document.getElementById('mShift');
  const mSwap = document.getElementById('mSwap');
  const mNaive = document.getElementById('mNaive');
  const mProd = document.getElementById('mProd');
  const logText = document.getElementById('logText');

  // Machine state
  let state = null;

  function buildInitialState() {
    const cleanA = (inA.value || '').replace(/\D/g, '').slice(0, 9);
    const cleanB = (inB.value || '').replace(/\D/g, '').slice(0, 9);
    const strA = cleanA.replace(/^0+(?=\d)/, '') || '0';
    const strB = cleanB.replace(/^0+(?=\d)/, '') || '0';

    const xDigits = toDigits(strA);
    const yDigits = toDigits(strB);
    const lazy = selLazy.value === '1';
    const xn = xDigits.length;
    const yn = yDigits.length;
    const tn = xn + 1;

    const t = Array.from({ length: 10 }, () => new Array(tn).fill(0));
    for (let i = 0; i < xn; i++) t[1][i] = xDigits[i];

    const need = computeNeeded(yDigits, lazy);
    const built = new Array(10).fill(false);
    built[1] = true;

    // Build ordered step queue
    const steps = [];
    for (let k = 2; k <= 9; k++) {
      if (need[k]) {
        steps.push({ type: 'chain', k, a: CHAIN[k][0], b: CHAIN[k][1] });
      }
    }
    for (let j = 0; j < yn; j++) {
      const d = yDigits[j];
      if (d !== 0) {
        steps.push({ type: 'place', j, d });
      }
    }

    const forwardCost = simulateCost(xDigits, yDigits, lazy);
    const swapCost = simulateCost(yDigits, xDigits, lazy);
    const naiveCost = BigInt(strB) * BigInt(xn);

    state = {
      strA,
      strB,
      xDigits,
      yDigits,
      xn,
      yn,
      tn,
      lazy,
      t,
      need,
      built,
      acc: new Array(xn + yn).fill(0),
      placed: [],
      steps,
      stepIdx: 0,
      activeRow: null,
      adds: 0,
      forwardCost,
      swapCost,
      naiveCost,
      phase: 'idle',
      log: 'Press Step to build the first table entry.',
    };

    if (steps.length === 0) {
      state.phase = 'complete';
      state.log = 'The second number is zero, so no additions are needed.';
    }

    render();
  }

  function executeOneStep() {
    if (!state || state.stepIdx >= state.steps.length) return;

    const step = state.steps[state.stepIdx];
    state.stepIdx++;

    if (step.type === 'chain') {
      const { k, a, b } = step;
      state.t[k] = state.t[a].slice();
      const delta = addAt(state.t[k], state.t[b], 0);
      state.adds += delta;
      state.built[k] = true;
      state.activeRow = k;

      const valStr = fromDigits(state.t[k]);
      state.log = `Chain: t[${k}] = t[${a}] + t[${b}] = ${valStr}`;

      const next = state.steps[state.stepIdx];
      if (!next) {
        state.phase = 'complete';
      } else if (next.type === 'place') {
        state.phase = 'accumulating';
      } else {
        state.phase = 'building';
      }
    } else if (step.type === 'place') {
      const { j, d } = step;
      state.activeRow = null;
      const delta = addAt(state.acc, state.t[d], j);
      state.adds += delta;
      state.placed.push({
        j,
        d,
        digits: state.t[d].slice(),
      });

      state.log = `Place: t[${d}] written at slot ${j}. No shift needed.`;

      if (state.stepIdx >= state.steps.length) {
        state.phase = 'complete';
      } else {
        state.phase = 'accumulating';
      }
    }

    render();
  }

  function runAllSteps() {
    if (!state) return;
    while (state.stepIdx < state.steps.length) {
      executeOneStep();
    }
  }

  function render() {
    if (!state) return;

    // Phase badge
    const phaseLabels = {
      idle: 'idle',
      building: 'building table',
      accumulating: 'accumulating',
      complete: 'complete',
    };
    elPhase.textContent = phaseLabels[state.phase] || state.phase;
    elPhase.setAttribute('data-phase', state.phase);

    // Buttons
    const done = state.phase === 'complete';
    bStep.disabled = done;
    bRun.disabled = done;

    // Multiples pane (#demo-chain)
    elChain.innerHTML = '';
    for (let k = 2; k <= 9; k++) {
      const row = document.createElement('div');
      row.className = 'chainrow';
      if (!state.need[k]) {
        row.classList.add('skip');
      } else if (state.activeRow === k) {
        row.classList.add('active');
      } else if (state.built[k]) {
        row.classList.add('done');
      }

      const [a, b] = CHAIN[k];
      const val = state.built[k] ? fromDigits(state.t[k]) : '-';

      row.innerHTML = `
        <span class="ck">${k}</span>
        <span class="cr">${a}+${b}</span>
        <span class="cv">${val}</span>
      `;
      elChain.appendChild(row);
    }

    // Running total pane (#acc)
    if (state.placed.length === 0) {
      elAcc.innerHTML = `<div class="acc-empty">no partial products placed yet</div>`;
    } else {
      const width = state.xn + state.yn;
      const wrap = document.createElement('div');
      wrap.className = 'acc-rows';

      for (const item of state.placed) {
        const rowEl = document.createElement('div');
        rowEl.className = 'acc-row';

        const lbl = document.createElement('span');
        lbl.className = 'acc-lbl';
        lbl.innerHTML = `${state.strA} × <strong>${item.d}</strong> → index ${item.j}`;

        const cells = document.createElement('div');
        cells.className = 'acc-cells';

        // Trim leading zero of the partial product for clean display while keeping exact column alignment
        let hiDigit = item.digits.length - 1;
        while (hiDigit > 0 && item.digits[hiDigit] === 0) hiDigit--;

        for (let col = width - 1; col >= 0; col--) {
          const idxInRow = col - item.j;
          const cell = document.createElement('span');
          if (idxInRow >= 0 && idxInRow <= hiDigit) {
            cell.className = 'cell pp';
            cell.textContent = String(item.digits[idxInRow]);
          } else {
            cell.className = 'cell blank';
            cell.textContent = '0';
          }
          cells.appendChild(cell);
        }

        rowEl.appendChild(lbl);
        rowEl.appendChild(cells);
        wrap.appendChild(rowEl);
      }

      const rule = document.createElement('div');
      rule.className = 'accrule';
      wrap.appendChild(rule);

      // Accumulator total row
      const sumRow = document.createElement('div');
      sumRow.className = 'acc-row';
      const sumLbl = document.createElement('span');
      sumLbl.className = 'acc-lbl';
      sumLbl.innerHTML = `<strong>accumulator</strong>`;

      const sumCells = document.createElement('div');
      sumCells.className = 'acc-cells';
      let hiAcc = state.acc.length - 1;
      while (hiAcc > 0 && state.acc[hiAcc] === 0) hiAcc--;

      for (let col = width - 1; col >= 0; col--) {
        const cell = document.createElement('span');
        if (col <= hiAcc) {
          cell.className = 'cell sum';
          cell.textContent = String(state.acc[col]);
        } else {
          cell.className = 'cell blank';
          cell.textContent = '0';
        }
        sumCells.appendChild(cell);
      }

      sumRow.appendChild(sumLbl);
      sumRow.appendChild(sumCells);
      wrap.appendChild(sumRow);

      elAcc.innerHTML = '';
      elAcc.appendChild(wrap);
    }

    // 5 Live Meters
    mAdds.textContent = String(state.adds);
    mShift.textContent = '0';

    const swapCheaper = state.swapCost < state.forwardCost;
    mSwap.textContent = swapCheaper ? `${state.swapCost} ↓` : String(state.swapCost);
    mSwap.className = swapCheaper ? 'meter-v hi' : 'meter-v';

    mNaive.textContent = formatInt(state.naiveCost);
    mProd.textContent = done ? fromDigits(state.acc) : '-';

    // Status Log
    logText.textContent = state.log;
  }

  // Event listeners for interactive multiplier
  bStep.addEventListener('click', executeOneStep);
  bRun.addEventListener('click', runAllSteps);
  bReset.addEventListener('click', buildInitialState);
  inA.addEventListener('input', buildInitialState);
  inB.addEventListener('input', buildInitialState);
  selLazy.addEventListener('change', buildInitialState);

  document.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      inA.value = btn.getAttribute('data-a') || '726';
      inB.value = btn.getAttribute('data-b') || '25';
      buildInitialState();
    });
  });

  // Initialize on load
  buildInitialState();

  // ==========================================================================
  // RISO REGISTRATION SHIFT TOGGLE
  // ==========================================================================
  const regToggle = document.getElementById('regToggle');
  if (regToggle) {
    regToggle.addEventListener('click', () => {
      const shifted = document.body.classList.toggle('riso-shift');
      regToggle.setAttribute('aria-pressed', String(shifted));
      regToggle.textContent = shifted ? 'Drum Shift: Heavy' : 'Drum Shift: Normal';
    });
  }

  // ==========================================================================
  // RISO CODE BLOCKS: LINE NUMBERS & SPOT-INK SYNTAX HIGHLIGHTING
  // ==========================================================================
  (function enhanceRisoCode() {
    const KEYWORDS = new Set([
      'static', 'const', 'for', 'if', 'else', 'continue', 'break', 'return', 'sizeof', 'while',
    ]);
    const TYPES = new Set([
      'void', 'int', 'uint8_t', 'size_t', 'char', 'long', 'unsigned',
    ]);

    function escapeHtml(str) {
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function wrapToken(cls, text) {
      return text
        .split('\n')
        .map((part) => (part ? `<span class="${cls}">${escapeHtml(part)}</span>` : ''))
        .join('\n');
    }

    function highlightC(source) {
      const tokenRe =
        /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|(^[ \t]*#[a-zA-Z_]+[^\n]*)|(\b0[xX][0-9a-fA-F]+\b|\b\d+\b)|(\b[A-Za-z_]\w*\b)|([+\-*/%&|^~!=<>?:]+)/gm;
      let html = '';
      let lastIndex = 0;
      let match;

      while ((match = tokenRe.exec(source)) !== null) {
        if (match.index > lastIndex) {
          html += escapeHtml(source.slice(lastIndex, match.index));
        }

        const [full, comment, preproc, num, ident, op] = match;
        if (comment) {
          html += wrapToken('tok-cm', comment);
        } else if (preproc) {
          html += wrapToken('tok-pp', preproc);
        } else if (num) {
          html += wrapToken('tok-num', num);
        } else if (ident) {
          if (KEYWORDS.has(ident)) {
            html += wrapToken('tok-kw', ident);
          } else if (TYPES.has(ident)) {
            html += wrapToken('tok-ty', ident);
          } else {
            const after = source.slice(match.index + full.length);
            if (/^\s*\(/.test(after)) {
              html += wrapToken('tok-fn', ident);
            } else {
              html += escapeHtml(ident);
            }
          }
        } else if (op) {
          html += wrapToken('tok-op', op);
        }

        lastIndex = tokenRe.lastIndex;
      }

      if (lastIndex < source.length) {
        html += escapeHtml(source.slice(lastIndex));
      }

      const lines = html.replace(/\n$/, '').split('\n');
      return lines
        .map((line) => `<span class="code-line">${line || ' '}</span>`)
        .join('');
    }

    document.querySelectorAll('pre.riso-code').forEach((pre) => {
      const code = pre.querySelector('code');
      if (!code) return;
      const raw = code.textContent || '';
      pre.dataset.rawCode = raw;
      code.innerHTML = highlightC(raw);
    });
  })();

  // ==========================================================================
  // COPY CODE BUTTONS
  // ==========================================================================
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy');
      const pre = id ? document.getElementById(id) : null;
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.dataset.rawCode || pre.textContent || '');
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch {
        btn.textContent = 'Select & Copy';
      }
    });
  });

  // ==========================================================================
  // TOC SCROLLSPY
  // ==========================================================================
  const tocLinks = Array.from(document.querySelectorAll('.toc a'));
  const sections = tocLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            tocLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
})();
