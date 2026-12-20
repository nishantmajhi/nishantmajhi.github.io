const STORAGE_KEYS = {
  engine: "betterhome:engine",
  draft: "betterhome:draft",
};

const SEARCH_ENGINES = {
  brave: (query) =>
    `https://search.brave.com/search?q=${encodeURIComponent(query)}`,
  duckduckgo: (query) =>
    `https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
  mojeek: (query) =>
    `https://www.mojeek.com/search?q=${encodeURIComponent(query)}`,
};

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

function applySavedEngine(engine) {
  if (!engine || !Object.prototype.hasOwnProperty.call(SEARCH_ENGINES, engine)) {
    return;
  }
  const radio = document.querySelector(
    `input[name="company"][value="${engine}"]`
  );
  if (radio) {
    radio.checked = true;
  }
}

function setOfflineNotice(message) {
  const notice = document.getElementById("offline-notice");
  if (!notice) {
    return;
  }
  if (message) {
    notice.textContent = message;
    notice.hidden = false;
  } else {
    notice.textContent = "";
    notice.hidden = true;
  }
}

function registerPwa() {
  const isSecureOrLocal =
    window.location.protocol === "https:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  if ("serviceWorker" in navigator && isSecureOrLocal) {
    const registerSw = () => {
      navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .catch(() => {
          // Registration failed (e.g., unsupported context)
        });
    };
    if (document.readyState === "complete") {
      registerSw();
    } else {
      window.addEventListener("load", registerSw);
    }
  }

  if (navigator.storage && typeof navigator.storage.persist === "function") {
    navigator.storage.persisted().then((alreadyPersisted) => {
      if (!alreadyPersisted) {
        return navigator.storage.persist();
      }
      return true;
    }).catch(() => {
      // Ignore permission or unsupported errors
    });
  }
}

function restoreLocalState() {
  const savedEngine = readStorage(STORAGE_KEYS.engine);
  if (savedEngine) {
    applySavedEngine(savedEngine);
  }

  const queryInput = document.getElementById("query_string");
  if (queryInput) {
    const savedDraft = readStorage(STORAGE_KEYS.draft);
    queryInput.value = savedDraft || "";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  registerPwa();
  restoreLocalState();

  const searchEngineSpans = document.querySelectorAll(".search_engines");
  searchEngineSpans.forEach((span) => {
    const radio = span.querySelector('input[type="radio"]');
    const image = span.querySelector("img");

    if (radio) {
      radio.addEventListener("change", () => {
        if (radio.checked) {
          writeStorage(STORAGE_KEYS.engine, radio.value);
        }
      });
    }

    if (image && radio) {
      image.addEventListener("click", () => {
        radio.checked = true;
        writeStorage(STORAGE_KEYS.engine, radio.value);
      });
    }
  });

  const queryInput = document.getElementById("query_string");
  if (queryInput) {
    queryInput.addEventListener("input", () => {
      const value = queryInput.value;
      if (value) {
        writeStorage(STORAGE_KEYS.draft, value);
      } else {
        removeStorage(STORAGE_KEYS.draft);
      }
      setOfflineNotice("");
    });
  }

  const form = document.querySelector("form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      search();
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEYS.engine && event.newValue) {
      applySavedEngine(event.newValue);
    }
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      restoreLocalState();
      setOfflineNotice("");
    }
  });

  window.addEventListener("online", () => {
    setOfflineNotice("");
  });
});

function search() {
  const queryInput = document.getElementById("query_string");
  const query = queryInput ? queryInput.value : "";
  if (query.trim() === "") {
    return;
  }

  const selected = document.querySelector('input[name="company"]:checked');
  const engine = selected ? selected.value : "brave";
  const buildUrl = SEARCH_ENGINES[engine] || SEARCH_ENGINES.brave;

  writeStorage(STORAGE_KEYS.engine, engine);

  if (!navigator.onLine) {
    writeStorage(STORAGE_KEYS.draft, query);
    setOfflineNotice(
      "You're offline — your query is saved locally until you're back online."
    );
    return;
  }

  removeStorage(STORAGE_KEYS.draft);
  setOfflineNotice("");
  window.location.href = buildUrl(query);
}
