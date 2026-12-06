const ENGINES = {
  ddg: "https://duckduckgo.com" + "?q=",
  brave: "https://brave.com" + "?q=",
  startpage: "https://startpage.com" + "?query=",
  google: "https://google.com" + "?q="
};
const DEFAULTS = [
  { name: "Google", url: "https://google.com" },
  { name: "YouTube", url: "https://youtube.com" },
  { name: "Proton", url: "https://proton.me" },
  { name: "Discord", url: "https://discord.com" },
  { name: "Extensions", url: "https://google.com" }
];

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
