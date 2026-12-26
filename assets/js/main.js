/* Peng Jiang Research Group — client-side interactions & JSON data rendering */
(function () {
  "use strict";

  /* ---------- Theme Toggle ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      if (themeBtn) themeBtn.textContent = "☀";
    } else {
      root.removeAttribute("data-theme");
      if (themeBtn) themeBtn.textContent = "☾";
    }
  }

  const savedTheme = localStorage.getItem("pj-theme");
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next =
        root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem("pj-theme", next);
      applyTheme(next);
    });
  }

  /* ---------- Mobile Menu ---------- */
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  /* ---------- Copy-to-clipboard Buttons ---------- */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-copy") || "";
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(() => {
        const prev = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = prev;
        }, 1400);
      });
    });
  });

  /* ---------- Helper ---------- */
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function loadJSON(path) {
    try {
      const res = await fetch(path);
      if (!res.ok) return [];
      return await res.json();
    } catch (_) {
      return [];
    }
  }

  /* ---------- Publications ---------- */
  async function initPublications() {
    const listEl = document.getElementById("pub-list");
    const pillsEl = document.getElementById("pub-filters");
    const searchEl = document.getElementById("pub-search");
    if (!listEl) return;

    const pubs = await loadJSON("data/publications.json");
    if (!pubs.length) {
      listEl.innerHTML =
        '<div class="pub-item"><p class="pub-authors">Publication entries can be added in <code>data/publications.json</code>.</p></div>';
      return;
    }

    const topics = ["All", ...new Set(pubs.flatMap((p) => p.topics || []))];
    let activeTopic = "All";
    let query = "";

    function renderPills() {
      if (!pillsEl) return;
      pillsEl.innerHTML = topics
        .map(
          (t) =>
            `<button type="button" class="pill${
              t === activeTopic ? " active" : ""
            }" data-topic="${esc(t)}">${esc(t)}</button>`
        )
        .join("");
      pillsEl.querySelectorAll(".pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTopic = btn.getAttribute("data-topic") || "All";
          renderPills();
          renderList();
        });
      });
    }

    function renderList() {
      const q = query.trim().toLowerCase();
      const filtered = pubs.filter((p) => {
        const topicOk =
          activeTopic === "All" || (p.topics || []).includes(activeTopic);
        if (!topicOk) return false;
        if (!q) return true;
        const hay = `${p.title} ${p.authors} ${p.venue} ${p.year} ${(
          p.topics || []
        ).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });

      if (!filtered.length) {
        listEl.innerHTML =
          '<div class="pub-item"><p class="pub-authors">No matching publications found.</p></div>';
        return;
      }

      listEl.innerHTML = filtered
        .map((p) => {
          const tags = (p.topics || [])
            .map((t) => `<span class="tag">${esc(t)}</span>`)
            .join("");
          const links = [];
          if (p.doi) {
            links.push(
              `<a href="${esc(p.doi)}" target="_blank" rel="noopener">DOI</a>`
            );
          }
          if (p.arxiv) {
            links.push(
              `<a href="${esc(p.arxiv)}" target="_blank" rel="noopener">arXiv</a>`
            );
          }
          if (p.code) {
            links.push(
              `<a href="${esc(p.code)}" target="_blank" rel="noopener">Code</a>`
            );
          }
          return `
            <article class="pub-item">
              <p class="pub-title">${esc(p.title)}</p>
              <p class="pub-authors">${esc(p.authors)}</p>
              <div class="pub-meta">
                <span class="pub-venue">${esc(p.venue)}</span>
                <span class="tag tag-accent">${esc(p.year)}</span>
                ${tags}
                ${links.join(" &middot; ")}
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        query = e.target.value || "";
        renderList();
      });
    }

    renderPills();
    renderList();
  }

  /* ---------- Members ---------- */
  async function initMembers() {
    const grid = document.getElementById("members-grid");
    if (!grid) return;
    const members = await loadJSON("data/members.json");
    if (!members.length) return;
    grid.innerHTML = members
      .map(
        (m) => `
        <div class="card">
          <div class="member-role">${esc(m.role)}</div>
          <h3>${esc(m.name)}</h3>
          <p>${esc(m.focus)}</p>
        </div>
      `
      )
      .join("");
  }

  /* ---------- News & Notes ---------- */
  async function initNews() {
    const list = document.getElementById("news-list");
    if (!list) return;
    const items = await loadJSON("data/news.json");
    if (!items.length) return;
    list.innerHTML = items
      .map((item) => {
        const link = item.url
          ? ` <a href="${esc(item.url)}" target="_blank" rel="noopener">[Link]</a>`
          : "";
        return `
          <div class="news-item">
            <div class="news-date">${esc(item.date)}</div>
            <div class="news-body"><strong>${esc(item.title)}</strong> — ${esc(
          item.summary
        )}${link}</div>
          </div>
        `;
      })
      .join("");
  }

  /* ---------- Year in Footer ---------- */
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initPublications();
  initMembers();
  initNews();
})();
