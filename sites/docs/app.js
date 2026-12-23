const INDEX_URL = "https://cdn.jsdelivr.net/gh/SoraichCore/tag@main/wuthering-waves/index.json";

const byId = id => document.getElementById(id);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

let characters = [];

function renderCharacters() {
  const query = byId("character-search").value.trim().toLowerCase();
  const filtered = characters.filter(item =>
    `${item.name} ${item.slug} ${item.element ?? ""} ${item.weaponType ?? ""}`.toLowerCase().includes(query));

  byId("result-count").textContent = `${filtered.length} of ${characters.length}`;
  byId("character-list").innerHTML = filtered.map(item => {
    const meta = [item.rarity && `${item.rarity}★`, item.element, item.status].filter(Boolean).join(" · ");
    return `<a class="character-row" href="${escapeHtml(item.dataUrl)}" target="_blank" rel="noreferrer">
      <span>${escapeHtml(item.name)}</span><small>${escapeHtml(meta)}</small></a>`;
  }).join("") || '<p class="empty">No characters match your search.</p>';
}

async function loadIndex() {
  try {
    const response = await fetch(INDEX_URL);
    if (!response.ok) throw new Error(`Index request failed (${response.status})`);
    const index = await response.json();
    characters = Array.isArray(index.characters) ? index.characters : [];

    byId("total-count").textContent = index.totalCharacters ?? characters.length;
    byId("released-count").textContent = characters.filter(item => item.status === "Released").length;
    byId("upcoming-count").textContent = characters.filter(item => item.status === "Upcoming").length;
    if (index.updatedAt) {
      byId("updated-at").textContent = new Date(index.updatedAt).toLocaleDateString("en-GB",
        { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
    }
    renderCharacters();
  } catch (error) {
    byId("result-count").textContent = "Unavailable";
    byId("character-list").innerHTML =
      `<p class="empty">Unable to load the live index. ${escapeHtml(error.message)}</p>`;
  }
}

function setupCopyButtons() {
  document.querySelectorAll("[data-copy], [data-copy-text]").forEach(button => {
    const label = button.textContent;
    button.addEventListener("click", async () => {
      const text = button.dataset.copyText ?? byId(button.dataset.copy).textContent;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Copy failed";
      }
      setTimeout(() => button.textContent = label, 1200);
    });
  });
}

// Marks the nav link of the section currently being read.
function setupScrollSpy() {
  const links = [...document.querySelectorAll(".side-nav a")];
  const update = () => {
    const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
    let current = atBottom ? links.at(-1) : links[0];
    if (!atBottom) {
      for (const link of links) {
        if (document.querySelector(link.hash).getBoundingClientRect().top <= 120) current = link;
      }
    }
    links.forEach(link => link === current
      ? link.setAttribute("aria-current", "location")
      : link.removeAttribute("aria-current"));
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

byId("character-search").addEventListener("input", renderCharacters);
window.hljs?.highlightAll();
setupCopyButtons();
setupScrollSpy();
loadIndex();
