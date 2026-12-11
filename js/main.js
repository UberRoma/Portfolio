/* ==========================================================================
   Portfolio: renders data/projects.json
   ========================================================================== */

const DATA_URL = "data/projects.json";

const state = {
  owner: null,
  projects: [],
  activeTag: "Усі",
};

const elements = {
  siteName: document.getElementById("site-name"),
  bio: document.getElementById("bio"),
  role: document.getElementById("role"),
  mail: document.getElementById("mail"),
  count: document.getElementById("count"),
  filters: document.getElementById("filters"),
  grid: document.getElementById("grid"),
  caseOverlay: document.getElementById("case"),
  caseContent: document.getElementById("case-content"),
  caseClose: document.getElementById("case-close"),
  themeToggle: document.getElementById("theme-toggle"),
  cursor: document.querySelector(".cursor"),
};

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function isSafeUrl(url) {
  return /^https?:\/\//.test(url || "");
}

function padIndex(number) {
  return String(number).padStart(2, "0");
}

/* --------------------------------------------------------------------------
   Rendering
   -------------------------------------------------------------------------- */

function renderOwner() {
  elements.siteName.textContent = state.owner.name;
  elements.bio.textContent = state.owner.bio;
  elements.role.textContent = state.owner.role;
  elements.mail.textContent = state.owner.email;
  elements.mail.href = `mailto:${state.owner.email}`;
  document.title = `${state.owner.name} — ${state.owner.role}`;
}

function getTags() {
  const tags = state.projects.flatMap((project) => project.tags || []);
  return ["Усі", ...new Set(tags)];
}

function renderFilters() {
  const tags = getTags();

  if (tags.length <= 1) {
    elements.filters.innerHTML = "";
    return;
  }

  elements.filters.innerHTML = tags
    .map((tag) => {
      const isActive = tag === state.activeTag ? " is-active" : "";
      return `<button class="chip${isActive}" type="button" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
    })
    .join("");
}

function getVisibleProjects() {
  if (state.activeTag === "Усі") {
    return state.projects;
  }

  return state.projects.filter((project) => (project.tags || []).includes(state.activeTag));
}

function renderCard(project, index) {
  const sizeClass = index % 2 === 0 ? "card--wide" : "card--narrow";
  const delay = (index % 2) * 120;
  const media = project.cover
    ? `<img src="${escapeHtml(project.cover)}" alt="${escapeHtml(project.title)}" loading="lazy">`
    : `<div class="card__placeholder">${padIndex(index + 1)}</div>`;
  const tags = (project.tags || [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");

  return `
    <article class="card ${sizeClass}" data-id="${escapeHtml(project.id)}" style="--delay: ${delay}ms">
      <div class="card__media">${media}</div>
      <div class="card__head">
        <span class="mono">${padIndex(index + 1)}</span>
        <h3 class="card__title">${escapeHtml(project.title)}</h3>
        <span class="mono">${escapeHtml(project.year)}</span>
      </div>
      <div class="tags">${tags}</div>
    </article>
  `;
}

function renderGrid() {
  const visible = getVisibleProjects();

  elements.count.textContent = `(${padIndex(state.projects.length)}) проєктів`;

  if (visible.length === 0) {
    elements.grid.innerHTML = `<p class="mono">Проєктів поки немає. Додай їх у data/projects.json.</p>`;
    return;
  }

  elements.grid.innerHTML = visible.map(renderCard).join("");
  observeCards();
}

function renderAll() {
  renderOwner();
  renderFilters();
  renderGrid();
}

/* --------------------------------------------------------------------------
   Case overlay
   -------------------------------------------------------------------------- */

function openCase(projectId) {
  const index = state.projects.findIndex((project) => project.id === projectId);
  const project = state.projects[index];

  if (!project) {
    return;
  }

  const cover = project.cover
    ? `<div class="case__media"><img src="${escapeHtml(project.cover)}" alt="${escapeHtml(project.title)}"></div>`
    : "";
  const actions = isSafeUrl(project.link)
    ? `<div class="case__actions"><a class="btn" href="${escapeHtml(project.link)}" target="_blank" rel="noopener">Відкрити проєкт ↗</a></div>`
    : "";
  const tags = (project.tags || [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");

  elements.caseContent.innerHTML = `
    <p class="mono">Кейс ${padIndex(index + 1)} · ${escapeHtml(project.year)} · ${escapeHtml(project.role || "")}</p>
    <h2>${escapeHtml(project.title)}</h2>
    ${cover}
    <div class="case__body">
      <div class="tags">${tags}</div>
      <div>
        <p>${escapeHtml(project.description).replace(/\n/g, "<br>")}</p>
        ${actions}
      </div>
    </div>
  `;

  elements.caseOverlay.classList.add("is-open");
  elements.caseOverlay.setAttribute("aria-hidden", "false");
  elements.caseClose.classList.add("is-visible");
  elements.caseOverlay.scrollTop = 0;
  document.body.style.overflow = "hidden";
}

function closeCase() {
  elements.caseOverlay.classList.remove("is-open");
  elements.caseOverlay.setAttribute("aria-hidden", "true");
  elements.caseClose.classList.remove("is-visible");
  document.body.style.overflow = "";
}

/* --------------------------------------------------------------------------
   Interactions
   -------------------------------------------------------------------------- */

function observeCards() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".card").forEach((card) => observer.observe(card));
}

function bindEvents() {
  elements.filters.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");

    if (!chip) {
      return;
    }

    state.activeTag = chip.dataset.tag;
    renderFilters();
    renderGrid();
  });

  elements.grid.addEventListener("click", (event) => {
    const card = event.target.closest(".card[data-id]");

    if (card) {
      openCase(card.dataset.id);
    }
  });

  elements.caseClose.addEventListener("click", closeCase);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCase();
    }
  });

  elements.themeToggle.addEventListener("click", toggleTheme);

  if (window.matchMedia("(pointer: fine)").matches) {
    bindCursor();
  }
}

function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;

  root.dataset.theme = isDark ? "light" : "dark";
}

function bindCursor() {
  window.addEventListener("pointermove", (event) => {
    elements.cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
  });

  document.addEventListener("pointerover", (event) => {
    const isOverCard = Boolean(event.target.closest(".card[data-id]"));
    elements.cursor.classList.toggle("is-active", isOverCard);
  });
}

/* --------------------------------------------------------------------------
   Init
   -------------------------------------------------------------------------- */

async function loadData() {
  const response = await fetch(DATA_URL, { cache: "no-cache" });

  if (!response.ok) {
    throw new Error(`Не вдалося завантажити ${DATA_URL}: ${response.status}`);
  }

  return response.json();
}

async function init() {
  try {
    const data = await loadData();
    state.owner = data.owner;
    state.projects = data.projects || [];
  } catch (error) {
    console.error(error);
    state.owner = { name: "Портфоліо", role: "", email: "", bio: "" };
    state.projects = [];
  }

  renderAll();
  bindEvents();
}

init();
