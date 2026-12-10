const usedCodes = new Set();

function renderStrip(units, decided) {
  const strip = document.getElementById("strip");
  strip.innerHTML = "";
  if (!units.length) {
    strip.innerHTML = '<span class="empty-hint">Type a first name</span>';
    return;
  }
  decided.forEach((u) => {
    const head = document.createElement("span");
    head.className = "tile " + (u.keep ? "kept" : "dropped");
    head.textContent = u.raw[0];
    strip.appendChild(head);
    if (u.raw.length > 1) {
      const tail = document.createElement("span");
      tail.className = "tile merged";
      tail.textContent = u.raw.slice(1);
      strip.appendChild(tail);
    }
  });
}

function codeCardHTML(code, label, isPrimary) {
  const taken = usedCodes.has(code);
  return `
    <div class="code-card ${isPrimary ? "is-primary" : ""}">
      <div class="label"><span>${label}</span><span class="status ${taken ? "taken" : "available"}">${taken ? "Taken" : "Available"}</span></div>
      <div class="code">${code}</div>
      <button class="use-btn" data-code="${code}" ${taken ? "disabled" : ""}>${taken ? "Already assigned" : "Use this code"}</button>
    </div>`;
}

function renderOutput(primary, secondary) {
  const out = document.getElementById("output");
  out.innerHTML =
    codeCardHTML(primary, "To", true) +
    (secondary ? codeCardHTML(secondary, "Alt", false) : "");
  out.querySelectorAll(".use-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      usedCodes.add(btn.dataset.code);
      renderDirectory();
      compute();
    });
  });
  document
    .getElementById("hint")
    .classList.toggle("show", !/[AEIOU]/.test(primary));
}

function renderDirectory() {
  const chips = document.getElementById("chips");
  document.getElementById("takenCount").textContent = usedCodes.size;
  chips.innerHTML = "";
  if (!usedCodes.size) {
    chips.innerHTML =
      '<span class="chips-empty"><i></i><i></i><i></i></span>';
    return;
  }
  [...usedCodes].sort().forEach((code) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    const label = document.createElement("span");
    label.textContent = code;
    chip.appendChild(label);
    const x = document.createElement("button");
    x.textContent = "×";
    x.title = "Remove";
    x.addEventListener("click", () => {
      usedCodes.delete(code);
      renderDirectory();
      compute();
    });
    chip.appendChild(x);
    chips.appendChild(chip);
  });
}

function compute() {
  const first = document.getElementById("firstName").value.trim();
  const { units, decided, primary, secondary } = buildCandidates(first);
  renderStrip(units, decided);

  if (!units.length) {
    document.getElementById("output").innerHTML = "";
    document.getElementById("hint").classList.remove("show");
    return;
  }

  renderOutput(primary, secondary);
}

document.getElementById("firstName").addEventListener("input", compute);

document.getElementById("dirAdd").addEventListener("click", addDirCode);
document.getElementById("dirInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") addDirCode();
});
function addDirCode() {
  const input = document.getElementById("dirInput");
  const raw = input.value.trim();
  if (!raw) return;
  raw
    .split(/[,\s]+/)
    .filter(Boolean)
    .forEach((code) => usedCodes.add(code.toUpperCase()));
  input.value = "";
  renderDirectory();
  compute();
}

renderDirectory();
compute();
