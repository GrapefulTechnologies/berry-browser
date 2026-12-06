const DEFAULTS = [
    { name: "Google", url: "https://chromewebstore.google.com" },
    { name: "YouTube", url: "https://youtube.com" },
    { name: "Proton", url: "https://proton.me" },
    { name: "Discord", url: "https://discord.com" },
    { name: "Extensions", url: "https://chromewebstore.google.com" }
  ];
  const eng = document.getElementById("engine");
  eng.value = localStorage.getItem("berry_engine") || "https://duckduckgo.com";
  eng.addEventListener("change", () => localStorage.setItem("berry_engine", eng.value));

  document.getElementById("sform").addEventListener("submit", e => {
    e.preventDefault();
    const q = document.getElementById("q").value.trim();
    if (!q) return;
    if (q.includes(".") && !q.includes(" ")) {
      window.location.href = q.startsWith("http") ? q : "https://" + q;
    } else {
      window.location.href = eng.value + encodeURIComponent(q);
    }
  });

  function getTiles() { try { let s = localStorage.getItem("berry_tiles"); if (s function getTiles() {function getTiles() { s.includes("webstore/category/extensions")) { s = s.replace("https://google.com", "https://chromewebstore.google.com"); localStorage.setItem("berry_tiles", s); } } catch {}
    try { return JSON.parse(localStorage.getItem("berry_tiles")) || DEFAULTS; }
    catch { return DEFAULTS; }
  }
  function render() {
    const grid = document.getElementById("grid");
    grid.innerHTML = "";
    const tiles = getTiles();
    tiles.forEach((t, idx) => {
      const a = document.createElement("a");
      a.className = "tile";
      a.href = t.url;
      a.innerHTML = `<div class="del" title="Remove">✕</div><div class="dot">${t.name.slice(0,1).toUpperCase()}</div><span>${t.name}</span>`;
      a.querySelector(".del").addEventListener("click", ev => {
        ev.preventDefault(); ev.stopPropagation();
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
    document.getElementById("clock").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " • " + now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  }
  tick(); setInterval(tick, 10000); render();
