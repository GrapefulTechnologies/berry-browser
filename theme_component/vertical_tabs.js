async function renderTabs() {
  const list = document.getElementById("tabs");
  const tabs = await chrome.tabs.query({ currentWindow: true });
  list.innerHTML = "";
  tabs.forEach(t => {
    const row = document.createElement("div");
    row.className = "tab" + (t.active ? " active" : "");
    const icon = document.createElement("img");
    icon.src = t.favIconUrl || "data:image/svg+xml,<svg xmlns='http://w3.org' viewBox='0 0 16 16'><circle cx='8' cy='8' r='7' fill='%239333ea'/></svg>";
    const title = document.createElement("span");
    title.textContent = t.title || t.url || "New Tab";
    const close = document.createElement("button");
    close.className = "close";
    close.textContent = "✕";
    close.onclick = (e) => { e.stopPropagation(); chrome.tabs.remove(t.id); };
    row.onclick = () => chrome.tabs.update(t.id, { active: true });
    row.append(icon, title, close);
    list.appendChild(row);
  });
}
document.getElementById("newTab").onclick = () => chrome.tabs.create({});
["onCreated","onRemoved","onUpdated","onActivated","onMoved"].forEach(ev => chrome.tabs[ev].addListener(renderTabs));
renderTabs();
