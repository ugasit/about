(function () {
  "use strict";

  const data = window.SITE_DATA;
  if (!data) return;

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);

  const safeUrl = (url) => {
    const value = String(url ?? "").trim();
    return /^(https?:\/\/|mailto:)/i.test(value) ? value : "";
  };

  const ICONS = {
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/>',
    code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    arrow: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>'
  };

  const icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.link}</svg>`;

  const $ = (id) => document.getElementById(id);

  /* Базовые данные */
  document.title = `${data.name} — ${data.role}`;
  $("brand-name").textContent = data.name;
  $("hero-name").textContent = data.name;
  $("hero-role").textContent = data.role;
  $("hero-tagline").textContent = data.tagline;
  $("hero-status").textContent = data.status || "";
  if (!data.status) $("hero-status").remove();

  const avatar = $("hero-avatar");
  if (data.avatar) {
    avatar.src = data.avatar;
    avatar.alt = `Аватар: ${data.name}`;
  }
  /* О себе */
  $("about-text").innerHTML = (data.about || [])
    .map((p) => `<p>${esc(p)}</p>`)
    .join("");

  const facts = data.facts || [];
  $("about-facts").innerHTML = facts
    .map(
      (f) =>
        `<div class="fact"><span class="fact-value">${esc(f.value)}</span><span class="fact-label">${esc(f.label)}</span></div>`
    )
    .join("");
  if (!facts.length) document.querySelector(".facts").remove();

  $("about-skills").innerHTML = (data.skills || [])
    .map((s) => `<li>${esc(s)}</li>`)
    .join("");

  if (data.location) {
    $("about-location").innerHTML = `${icon("pin")}<span>${esc(data.location)}</span>`;
  } else {
    $("about-location").remove();
  }

  /* Проекты + фильтр по тегам */
  const projects = data.projects || [];
  const allTags = [...new Set(projects.flatMap((p) => p.tags || []))];
  let activeTag = "Все";

  function renderFilters() {
    const tags = ["Все", ...allTags];
    $("project-filters").innerHTML = tags
      .map(
        (tag) =>
          `<button class="filter-btn${tag === activeTag ? " is-active" : ""}" type="button" data-tag="${esc(tag)}" aria-pressed="${tag === activeTag}">${esc(tag)}</button>`
      )
      .join("");
  }

  function renderProjects() {
    const visible = projects.filter(
      (p) => activeTag === "Все" || (p.tags || []).includes(activeTag)
    );

    $("projects-grid").innerHTML = visible
      .map((p, i) => {
        const demo = safeUrl(p.demo);
        const repo = safeUrl(p.repo);
        const channel = safeUrl(p.TGCh);
        const links = [
          demo ? `<a class="icon-link" href="${esc(demo)}" target="_blank" rel="noopener noreferrer" title="Открыть демо" aria-label="${esc(p.title)}: открыть демо">${icon("external")}</a>` : "",
          repo ? `<a class="icon-link" href="${esc(repo)}" target="_blank" rel="noopener noreferrer" title="Исходный код" aria-label="${esc(p.title)}: исходный код">${icon("github")}</a>` : "",
          channel ? `<a class="icon-link" href="${esc(channel)}" target="_blank" rel="noopener noreferrer" title="Канал проекта" aria-label="${esc(p.title)}: канал проекта">${icon("send")}</a>` : ""
        ].join("");

        return `<article class="project-card">
          <div class="project-top">
            <span class="project-num">${String(projects.indexOf(p) + 1).padStart(2, "0")}</span>
            <div class="project-links">${links}</div>
          </div>
          <h3 class="project-title">${esc(p.title)}</h3>
          <p class="project-desc">${esc(p.description)}</p>
          <ul class="project-tags">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        </article>`;
      })
      .join("");
  }

  renderFilters();
  renderProjects();

  $("project-filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeTag = btn.dataset.tag;
    renderFilters();
    renderProjects();
  });

  /* Прочие ссылки */
  $("links-grid").innerHTML = (data.links || [])
    .map((l) => {
      const url = safeUrl(l.url);
      if (!url) return "";
      return `<a class="link-card" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
        <span class="link-icon">${icon(l.icon)}</span>
        <span class="link-body">
          <span class="link-label">${esc(l.label)}</span>
          <span class="link-note">${esc(l.note || "")}</span>
        </span>
        <span class="link-arrow">${icon("arrow")}</span>
      </a>`;
    })
    .join("");

  /* Контакты */
  const email = String(data.email || "").trim();
  if (email) {
    $("contact-mail").href = `mailto:${email}`;
    const copyBtn = $("copy-email");
    copyBtn.dataset.email = email;
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        showToast("Адрес скопирован");
      } catch {
        showToast(email);
      }
    });
  } else {
    $("contact-mail").remove();
    $("copy-email").remove();
  }

  $("footer-text").textContent = `${data.footer || ""} · ${new Date().getFullYear()}`;

  /* Уведомление */
  let toastTimer;
  function showToast(text) {
    const toast = $("toast");
    toast.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  /* Плавное появление секций */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* Подсветка активного пункта меню */
  const navLinks = [...document.querySelectorAll(".nav a")];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) =>
            a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`)
          );
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => navObserver.observe(s));
  }
})();
