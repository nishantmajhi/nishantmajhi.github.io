document.addEventListener("DOMContentLoaded", function () {
  var input = document.getElementById("equation");
  var btn = document.getElementById("check-btn");

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      run();
    }
  });

  btn.addEventListener("click", run);

  // Tab switching
  document.querySelectorAll(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (t) {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      document.querySelectorAll("[role='tabpanel']").forEach(function (p) {
        p.hidden = true;
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      var panelId = tab.getAttribute("aria-controls");
      document.getElementById(panelId).hidden = false;
    });
  });
});

function run() {
  var input = document.getElementById("equation");
  var value = input.value.trim();

  if (!value) {
    showInputError(input, "Please enter an equation.");
    return;
  }
  if (!value.includes("=")) {
    showInputError(
      input,
      'Equation must contain "=" - e.g. sin(x)^2 + cos(x)^2 = 1',
    );
    return;
  }

  var parts = value.split("=");
  var lhs = parts[0].trim();
  var rhs = parts.slice(1).join("=").trim();

  if (!lhs || !rhs) {
    showInputError(input, 'Both sides of the "=" must be non-empty.');
    return;
  }

  clearInputError(input);

  // Parse each side once; a typo is reported up front, not as 34 "Error" rows.
  var lhsFn, rhsFn;
  try {
    lhsFn = Trig.compile(lhs);
  } catch (e) {
    showInputError(input, "Left side: " + e.message);
    return;
  }
  try {
    rhsFn = Trig.compile(rhs);
  } catch (e) {
    showInputError(input, "Right side: " + e.message);
    return;
  }

  var standardAngles = [
    0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330,
    360,
  ];
  var randomAngles = getRandomAngles(standardAngles.length);

  var stdResults = fillTable("standard", standardAngles, lhsFn, rhsFn);
  var rndResults = fillTable("random", randomAngles, lhsFn, rhsFn);

  updateSummary(stdResults, rndResults);
  showResults();
}

// ── Table filling ─────────────────────────────────────────────────────────────

function fillTable(tableId, angles, lhs, rhs) {
  var tbody = document.querySelector("#" + tableId + " tbody");
  tbody.innerHTML = "";

  var passCount = 0;

  angles.forEach(function (angle, i) {
    var result = testExpression(angle, lhs, rhs);
    if (result.pass) passCount++;

    var row = document.createElement("tr");
    row.style.setProperty("--i", i);

    var lhsDisplay = formatValue(result.lhs);
    var rhsDisplay = formatValue(result.rhs);
    var isError = result.lhs === "Error";

    row.innerHTML =
      "<td>" +
      (i + 1) +
      "</td>" +
      "<td>" +
      formatAngle(angle) +
      "</td>" +
      '<td class="' +
      (isError ? "error-cell" : "") +
      '">' +
      lhsDisplay +
      "</td>" +
      '<td class="' +
      (isError ? "error-cell" : "") +
      '">' +
      rhsDisplay +
      "</td>" +
      '<td><span class="' +
      (result.pass ? "pass-cell" : "fail-cell") +
      '" ' +
      'aria-label="' +
      (result.pass ? "Pass" : "Fail") +
      '">' +
      (result.pass ? "Pass" : "Fail") +
      "</span></td>";

    tbody.appendChild(row);
  });

  return { pass: passCount, total: angles.length };
}

// ── Summary & visibility ───────────────────────────────────────────────────────

function updateSummary(std, rnd) {
  var totalPass = std.pass + rnd.pass;
  var totalTests = std.total + rnd.total;
  var allPass = totalPass === totalTests;

  var banner = document.getElementById("summary-banner");
  var icon = document.getElementById("summary-icon");
  var text = document.getElementById("summary-text");

  banner.className = "panel summary-banner " + (allPass ? "pass" : "fail");
  icon.setAttribute("aria-hidden", "true");
  // Hanko stamp: 合格 = "passed", 不合格 = "failed"
  icon.textContent = allPass ? "合格" : "不合格";
  // SFX: ドドン = dramatic boom, ガーン = shock
  document.getElementById("summary-sfx").textContent = allPass
    ? "ドドン!"
    : "ガーン!";

  // Restart the stamp / SFX animations on every check
  [icon, document.getElementById("summary-sfx")].forEach(function (el) {
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  });
  text.textContent = allPass
    ? totalPass +
      " / " +
      totalTests +
      " tests passed - equation verified across all angles."
    : totalPass +
      " / " +
      totalTests +
      " tests passed - equation fails for some angles. Check the table for details.";

  // Update tab badges
  document.getElementById("badge-standard").textContent =
    std.pass + "/" + std.total;
  document.getElementById("badge-random").textContent =
    rnd.pass + "/" + rnd.total;

  // Announce to screen readers
  var live = document.getElementById("live-announce");
  live.textContent = "";
  setTimeout(function () {
    live.textContent =
      (allPass ? "Equation verified. " : "Equation failed. ") +
      totalPass +
      " of " +
      totalTests +
      " tests passed.";
  }, 50);
}

function showResults() {
  // Results and the intro (empty state + footer note) are mutually exclusive
  document.getElementById("empty-state").hidden = true;
  document.getElementById("footer-note").hidden = true;
  document.getElementById("results").hidden = false;

  // Reset to standard tab
  document.getElementById("tab-standard").click();
}

// ── Math evaluation (uses trig.js) ────────────────────────────────────────────

function testExpression(angle, lhsFn, rhsFn) {
  try {
    var rad = (angle * Math.PI) / 180;
    var lhsVal = lhsFn(rad);
    var rhsVal = rhsFn(rad);
    return { lhs: lhsVal, rhs: rhsVal, pass: numbersAgree(lhsVal, rhsVal) };
  } catch (e) {
    return { lhs: "Error", rhs: "Error", pass: false };
  }
}

// Past this size a value is an asymptote that floating point could not reach:
// tan(90°) comes out as 1.6e16, not Infinity.
var UNDEFINED_BEYOND = 1e10;

function isUndefinedValue(val) {
  return !isFinite(val) || Math.abs(val) > UNDEFINED_BEYOND;
}

// Equal to within a relative tolerance, so that two sides of an identity
// agree near an asymptote too, where the values are large and their last
// digits differ. Both sides undefined at an angle (tan(2x) at 45°, say)
// counts as agreeing; only one of them undefined does not.
function numbersAgree(a, b) {
  var aUndef = isUndefinedValue(a);
  var bUndef = isUndefinedValue(b);
  if (aUndef || bUndef) return aUndef && bUndef;
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getRandomAngles(count) {
  var result = [];
  for (var i = 0; i < count; i++) {
    result.push(parseFloat((Math.random() * 360).toFixed(2)));
  }
  return result;
}

function formatAngle(angle) {
  // Show integers cleanly, decimals to 2dp
  return (Number.isInteger(angle) ? angle : angle.toFixed(2)) + "°";
}

function formatValue(val) {
  if (val === "Error") return "Error";
  if (isNaN(val)) return "undefined";
  if (isUndefinedValue(val)) return val > 0 ? "+∞" : "−∞";
  // Round to 8 significant figures to avoid floating-point noise
  return parseFloat(val.toPrecision(8)).toString();
}

// ── Input error helpers ───────────────────────────────────────────────────────

function showInputError(input, msg) {
  clearInputError(input);
  input.classList.add("has-error");
  var err = document.createElement("p");
  err.id = "input-error";
  err.className = "error-bubble";
  err.setAttribute("role", "alert");
  err.textContent = msg;
  input.closest(".input-section").appendChild(err);
  input.setAttribute("aria-describedby", "input-error");
  input.focus();
}

function clearInputError(input) {
  input.classList.remove("has-error");
  input.removeAttribute("aria-describedby");
  var existing = document.getElementById("input-error");
  if (existing) existing.remove();
}
