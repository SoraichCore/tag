const INDEX_URL = "https://cdn.jsdelivr.net/gh/SoraichCore/tag@main/wuthering-waves/index.json";
let characters = [];
const byId = id => document.getElementById(id);

function setActiveSection(id) {
  document.querySelectorAll(".side-nav a").forEach(link => {
    const active = link.hash === `#${id}`;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function setupScrollSpy() {
  const links = [...document.querySelectorAll(".side-nav a[href^='#']")];
  const sections = links.map(link => document.querySelector(link.hash)).filter(Boolean);
  if (!sections.length || !("IntersectionObserver" in window)) return;

  const updateActive = () => {
    const activationLine = 120;
    const candidates = sections
      .map(section => ({section, rect: section.getBoundingClientRect()}))
      .filter(({rect}) => rect.top <= activationLine && rect.bottom > activationLine)
      .sort((a, b) => b.rect.top - a.rect.top);

    if (candidates.length) setActiveSection(candidates[0].section.id);
    else if (window.scrollY < 80) setActiveSection(sections[0].id);
  };

  const observer = new IntersectionObserver(updateActive, {
    rootMargin: "-120px 0px -65% 0px",
    threshold: 0
  });
  sections.forEach(section => observer.observe(section));
  window.addEventListener("scroll", updateActive, {passive: true});
  window.addEventListener("resize", updateActive);
  updateActive();
}

async function loadIndex() {
  const list = byId("character-list");
  try {
    const response = await fetch(INDEX_URL);
    if (!response.ok) throw new Error(`Index request failed (${response.status})`);
    const index = await response.json();
    characters = Array.isArray(index.characters) ? index.characters : [];
    const released = characters.filter(item => item.status === "Released").length;
    const upcoming = characters.filter(item => item.status === "Upcoming").length;
    byId("total-count").textContent = index.totalCharacters ?? characters.length;
    byId("released-count").textContent = released;
    byId("upcoming-count").textContent = upcoming;
    byId("updated-at").textContent = index.updatedAt ? new Date(index.updatedAt).toLocaleDateString(undefined, {year:"numeric",month:"short",day:"numeric",timeZone:"UTC"}) : "—";
    renderCharacters();
  } catch (error) {
    list.innerHTML = `<div class="loading">Unable to load the live index. Try again later. <span class="muted">${escapeHtml(error.message)}</span></div>`;
    byId("result-count").textContent = "Unavailable";
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[char]);
}

function highlightExamples() {
  const tokenPattern = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|await|async|return|new|throw|if|else|function)\b|\b(?:true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*(?=\s*\()|\b[A-Za-z_$][\w$]*(?=\s*:)|[{}[\]();,.])/g;
  document.querySelectorAll(".code-card pre code").forEach(code => {
    const source = code.textContent;
    code.innerHTML = source.replace(tokenPattern, (token, _match, offset, full) => {
      let type = "";
      if (token.startsWith("//")) type = "comment";
      else if (/^["'`]/.test(token)) type = /^\s*:$/.test(full.slice(offset + token.length, offset + token.length + 2).trim()) ? "attr" : "string";
      else if (/^(const|let|var|await|async|return|new|throw|if|else|function)$/.test(token)) type = "keyword";
      else if (/^(true|false|null|undefined)$/.test(token)) type = "literal";
      else if (/^\d/.test(token)) type = "number";
      else if (/^[A-Za-z_$]/.test(token) && /\($/.test(full.slice(offset + token.length).match(/^\s*\(/)?.[0] ?? "")) type = "title function_";
      else if (/^[A-Za-z_$]/.test(token) && /^\s*:/.test(full.slice(offset + token.length))) type = "attr";
      else if (/^[{}[\]();,.]$/.test(token)) type = "punctuation";
      return type ? `<span class="hljs-${type}">${escapeHtml(token)}</span>` : escapeHtml(token);
    });
  });
}

function renderCharacters() {
  const query = byId("character-search").value.trim().toLowerCase();
  const filtered = characters.filter(item => `${item.name} ${item.slug} ${item.element ?? ""} ${item.weaponType ?? ""}`.toLowerCase().includes(query));
  byId("result-count").textContent = `${filtered.length} of ${characters.length}`;
  byId("character-list").innerHTML = filtered.map(item => `<a class="character-row" href="${escapeHtml(item.dataUrl)}" target="_blank" rel="noreferrer"><span>${escapeHtml(item.name)}<span class="character-meta">${item.rarity ? ` · ${item.rarity}★` : ""}${item.element ? ` · ${escapeHtml(item.element)}` : ""}</span></span><span class="character-status">${escapeHtml(item.status ?? "Listed")} ↗</span></a>`).join("") || '<div class="loading">No characters match your search.</div>';
}

byId("character-search").addEventListener("input", renderCharacters);
byId("menu-button").addEventListener("click", () => byId("sidebar").classList.toggle("open"));
document.querySelectorAll(".side-nav a").forEach(link => link.addEventListener("click", () => byId("sidebar").classList.remove("open")));
document.querySelectorAll(".side-nav a").forEach(link => link.addEventListener("click", () => setActiveSection(link.hash.slice(1))));
document.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", async () => {
  const source = byId(button.dataset.copy);
  if (!source) return;
  await navigator.clipboard.writeText(source.innerText);
  const previous = button.textContent;
  button.textContent = "Copied";
  setTimeout(() => button.textContent = previous, 1200);
}));
document.querySelectorAll("[data-copy-text]").forEach(button => button.addEventListener("click", async () => {
  await navigator.clipboard.writeText(button.dataset.copyText);
  const previous = button.textContent;
  button.textContent = "Copied";
  setTimeout(() => button.textContent = previous, 1200);
}));
loadIndex();
setupScrollSpy();
highlightExamples();
