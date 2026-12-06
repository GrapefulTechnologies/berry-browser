const ENGINES = {
  ddg: "https://duckduckgo.com" + "?q=",
  brave: "https://brave.com" + "?q=",
  startpage: "https://startpage.com" + "?query=",
  google: "https://google.com" + "?q="
};
const DEFAULTS = [];
if (!localStorage.getItem("berry_cleared_defaults_v1")) { localStorage.removeItem("berry_tiles"); localStorage.setItem("berry_cleared_defaults_v1", "1"); }

const eng = document.getElementById("engine");
const savedEng = localStorage.getItem("berry_engine");
if (savedEng) eng.value = savedEng;
eng.addEventListener("change", () => localStorage.setItem("berry_engine", eng.value));

function runSearch() {
  const q = document.getElementById("q").value.trim();
  if (!q) return;
  if (q.includes(".") && !q.includes(" ")) {
    window.location.href = q.startsWith("http") ? q : "https://" + q;
  } else {
    window.location.href = (ENGINES[eng.value] || ENGINES.ddg) + encodeURIComponent(q);
  }
}

document.getElementById("sform").addEventListener("submit", (e) => {
  e.preventDefault();
  runSearch();
});

function getTiles() {
  try {
    const raw = localStorage.getItem("berry_tiles");
    if (!raw) return [...DEFAULTS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULTS];
  } catch {
    return [...DEFAULTS];
  }
}

function render() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  const tiles = getTiles();
  tiles.forEach((t, idx) => {
    const a = document.createElement("a");
    a.className = "tile";
    a.href = t.url;
    a.innerHTML = `<div class="del" title="Remove">✕</div><div class="dot">${t.name.slice(0, 1).toUpperCase()}</div><span>${t.name}</span>`;
    a.querySelector(".del").addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      tiles.splice(idx, 1);
      localStorage.setItem("berry_tiles", JSON.stringify(tiles));
      render();
    });
    grid.appendChild(a);
  });

  const add = document.createElement("div");
  add.className = "tile";
  add.innerHTML = `<div class="dot" style="background:#334155;">+</div><span>Add Shortcut</span>`;
  add.addEventListener("click", () => {
    const name = prompt("Shortcut Name (e.g. Reddit):");
    if (!name) return;
    let url = prompt("Website URL (e.g. reddit.com):");
    if (!url) return;
    if (!url.startsWith("http")) url = "https://" + url;
    tiles.push({ name: name.trim(), url: url.trim() });
    localStorage.setItem("berry_tiles", JSON.stringify(tiles));
    render();
  });
  grid.appendChild(add);
}

function tick() {
  const now = new Date();
  document.getElementById("clock").textContent =
    now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) +
    " • " +
    now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}

tick();
setInterval(tick, 10000);
render();

const nbToggle = document.getElementById("nbToggle");
const nbBox = document.getElementById("nbBox");
const nbText = document.getElementById("nbText");
const nbStatus = document.getElementById("nbStatus");
if (nbToggle && nbBox && nbText) {
  nbText.value = localStorage.getItem("grapeful_notebook") || "";
  nbToggle.addEventListener("click", () => nbBox.classList.toggle("open"));
  nbText.addEventListener("input", () => {
    localStorage.setItem("grapeful_notebook", nbText.value);
    nbStatus.textContent = "Saved";
  });
  document.getElementById("nbCopy").addEventListener("click", () => {
    navigator.clipboard.writeText(nbText.value);
    nbStatus.textContent = "Copied!";
    setTimeout(() => nbStatus.textContent = "Saved", 1500);
  });
  document.getElementById("nbClear").addEventListener("click", () => {
    if (confirm("Clear all notes in The Grapeful Notebook?")) {
      nbText.value = "";
      localStorage.setItem("grapeful_notebook", "");
      nbStatus.textContent = "Cleared";
    }
  });
}

const accToggle = document.getElementById("accToggle");
const accBox = document.getElementById("accBox");
const accLabel = document.getElementById("accLabel");
const accTitle = document.getElementById("accTitle");
const accNameInput = document.getElementById("accNameInput");
const accSaveBtn = document.getElementById("accSaveBtn");
const accSignOutBtn = document.getElementById("accSignOutBtn");

function refreshAccount() {
  const user = localStorage.getItem("grapeful_user") || "";
  const sub = document.querySelector(".sub");
  if (user) {
    accLabel.textContent = user;
    accTitle.textContent = "Welcome back, " + user;
    accNameInput.value = user;
    accSignOutBtn.style.display = "inline-block";
    if (sub) sub.textContent = "Grapeful Technologies • Welcome back, " + user;
  } else {
    accLabel.textContent = "Grapeful Account (Optional)";
    accTitle.textContent = "Optional Grapeful Account";
    accNameInput.value = "";
    accSignOutBtn.style.display = "none";
    if (sub) sub.textContent = "Grapeful Technologies • Fast, Private & Yours";
  }
}

if (accToggle && accBox) {
  accToggle.addEventListener("click", () => accBox.classList.toggle("open"));
  accSaveBtn.addEventListener("click", () => {
    const val = accNameInput.value.trim();
    if (!val) return;
    localStorage.setItem("grapeful_user", val);
    refreshAccount();
    accBox.classList.remove("open");
  });
  accSignOutBtn.addEventListener("click", () => {
    localStorage.removeItem("grapeful_user");
    refreshAccount();
  });
  document.getElementById("accExportBtn").addEventListener("click", () => {
    const data = {
      user: localStorage.getItem("grapeful_user") || "",
      engine: localStorage.getItem("berry_engine") || "ddg",
      tiles: JSON.parse(localStorage.getItem("berry_tiles") || "[]"),
      notebook: localStorage.getItem("grapeful_notebook") || ""
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "grapeful-account-backup.json";
    a.click();
  });
  const accFile = document.getElementById("accFile");
  document.getElementById("accImportBtn").addEventListener("click", () => accFile.click());
  accFile.addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.user) localStorage.setItem("grapeful_user", data.user);
        if (data.engine) localStorage.setItem("berry_engine", data.engine);
        if (Array.isArray(data.tiles)) localStorage.setItem("berry_tiles", JSON.stringify(data.tiles));
        if (typeof data.notebook === "string") localStorage.setItem("grapeful_notebook", data.notebook);
        location.reload();
      } catch { alert("Invalid Grapeful backup file."); }
    };
    reader.readAsText(f);
  });
  refreshAccount();
}
