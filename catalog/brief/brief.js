const TABS = [
  { id: "phase", label: "Phase" },
  { id: "size", label: "Size" },
  { id: "decisions", label: "Decisions" },
  { id: "remaining", label: "Remaining", mark: "!" },
  { id: "screens", label: "Screens" },
  { id: "architecture", label: "Architecture" },
];

const THUMB_LIMIT = 4;

const state = {
  tab: "remaining",
  brief: null,
  galleryOpen: false,
  galleryIndex: 0,
};

const els = {
  root: document.documentElement,
  name: document.querySelector("#product-name"),
  badge: document.querySelector("#phase-badge span"),
  identity: document.querySelector("#identity"),
  nav: document.querySelector("#nav"),
  view: document.querySelector("#view"),
  chip: document.querySelector("#remaining-chip"),
  cta: document.querySelector("#cta"),
  light: document.querySelector("#theme-light"),
  dark: document.querySelector("#theme-dark"),
  gallery: document.querySelector("#gallery"),
  galleryStage: document.querySelector("#gallery-stage"),
  galleryCaption: document.querySelector("#gallery-caption"),
  galleryCount: document.querySelector("#gallery-count"),
  galleryPrev: document.querySelector("#gallery-prev"),
  galleryNext: document.querySelector("#gallery-next"),
  galleryClose: document.querySelector("#gallery-close"),
  galleryCloseBg: document.querySelector("#gallery-close-bg"),
};

async function loadBrief() {
  const mod = await import("./data.js");
  return mod.brief;
}

function setTheme(theme) {
  els.root.dataset.theme = theme;
  els.light.setAttribute("aria-pressed", String(theme === "light"));
  els.dark.setAttribute("aria-pressed", String(theme === "dark"));
  localStorage.setItem("mmdup-brief-theme", theme);
}

function initTheme(preferred) {
  const saved = localStorage.getItem("mmdup-brief-theme");
  setTheme(saved || preferred || "light");
}

function screenFrame(screen) {
  if (screen.src) {
    return `<img src="${escapeAttr(screen.src)}" alt="${escapeAttr(screen.title)}">`;
  }
  return `<div class="phone-fallback fa"><strong>${escapeHtml(screen.title)}</strong><span>${escapeHtml(screen.caption || "")}</span></div>`;
}

function renderNav() {
  els.nav.innerHTML = TABS.map(
    (tab) => `
    <button type="button" class="en" data-tab="${tab.id}" aria-selected="${tab.id === state.tab}">
      ${tab.label}${tab.mark ? `<span class="mark">${tab.mark}</span>` : ""}
    </button>`
  ).join("");
}

function renderIdentity(data) {
  const brand = data.brand || {};
  const letter = (data.name || "?").trim().charAt(0).toUpperCase();
  const logo = brand.logo
    ? `<img src="${escapeAttr(brand.logo)}" alt="${escapeAttr(data.name || "logo")}">`
    : `<span class="letter en">${escapeHtml(letter)}</span>`;

  const chips = (brand.personality || [])
    .map((item) => `<span class="chip fa">${escapeHtml(item)}</span>`)
    .join("");

  const swatches = (brand.colors || [])
    .map(
      (c) => `<span class="swatch en"><i style="background:${escapeAttr(c.hex)}"></i>${escapeHtml(c.name)} · ${escapeHtml(c.hex)}</span>`
    )
    .join("");

  els.identity.innerHTML = `
    <div class="logo-mark">${logo}</div>
    <div class="identity-main">
      <h2 class="en">${escapeHtml(data.name || "Product")}</h2>
      <p class="tagline fa">${escapeHtml(brand.tagline || "")}</p>
    </div>
    <div class="identity-meta">
      <div class="chips">${chips}</div>
      <p class="voice-box fa"><strong>لحن:</strong> ${escapeHtml(brand.voice || "—")}</p>
      <p class="about-box fa"><strong>برند:</strong> ${escapeHtml(brand.about || "—")}</p>
      <div class="swatches">${swatches}</div>
      <div class="brand-rules">
        <div class="fa"><h4>انجام بده</h4><p>${escapeHtml(brand.do || "—")}</p></div>
        <div class="fa"><h4>انجام نده</h4><p>${escapeHtml(brand.dont || "—")}</p></div>
      </div>
    </div>`;
}

function screensStrip(data) {
  const screens = data.screens || [];
  if (!screens.length) {
    return `<p class="empty fa">اسکرینی نیست. مسیرهای مهم را از اپ اسکرین بگیر و در data.js بگذار.</p>`;
  }

  const visible = screens.slice(0, THUMB_LIMIT);
  const extra = screens.length - visible.length;

  const thumbs = visible
    .map((s, index) => {
      const inner = s.src
        ? `<img src="${escapeAttr(s.src)}" alt="${escapeAttr(s.title)}">`
        : `<span class="thumb-fallback fa">${escapeHtml(s.title)}</span>`;
      return `<button type="button" class="thumb" data-gallery-index="${index}" aria-label="${escapeAttr(s.title)}">${inner}</button>`;
    })
    .join("");

  const more =
    extra > 0
      ? `<button type="button" class="thumb thumb-more en" data-gallery-index="${THUMB_LIMIT}" aria-label="بقیه صفحه‌ها">+${extra}</button>`
      : "";

  return `
    <h3 class="fa">اسکرین‌ها</h3>
    <p class="screens-hint fa">برای دیدن بزرگ، روی یک صفحه بزن. گالری باز می‌شود — صفحه اسکرول نمی‌خورد.</p>
    <div class="screens-strip">${thumbs}${more}</div>`;
}

function viewFor(tab, data) {
  switch (tab) {
    case "phase":
      return `
        <h3 class="en">${escapeHtml(data.phase?.key || "Phase")} · ${escapeHtml(data.phase?.label || "")}</h3>
        <div class="plain-block fa">
          <p>${escapeHtml(data.phaseDetail?.summary || "")}</p>
          <p><strong>انجام شده:</strong> ${escapeHtml(data.phaseDetail?.done || "—")}</p>
          <p><strong>مانده:</strong> ${escapeHtml(data.phaseDetail?.open || "—")}</p>
          <p><strong>چرا مهم است:</strong> ${escapeHtml(data.phaseDetail?.whyItMatters || "—")}</p>
        </div>`;
    case "size":
      return `
        <h3 class="fa">حجم پروژه</h3>
        <div class="stat"><span class="big en">${escapeHtml(data.size?.scale || "?")}</span>
        <span class="fa">${escapeHtml(data.size?.summary || "")}</span></div>
        <div class="plain-block fa"><p>${escapeHtml(data.size?.detail || "")}</p></div>`;
    case "decisions":
      return `
        <h3 class="fa">تصمیم‌های اصلی</h3>
        <ul class="decision-list">
          ${(data.decisions || [])
            .map(
              (d) => `<li class="fa"><h4>${escapeHtml(d.title)}</h4><p>${escapeHtml(d.why)}</p>${
                d.when ? `<div class="when en">${escapeHtml(d.when)}</div>` : ""
              }</li>`
            )
            .join("") || `<li class="empty fa">هنوز تصمیم ثبت‌شده‌ای نیست.</li>`}
        </ul>`;
    case "architecture":
      return `
        <h3 class="fa">معماری به زبان ساده</h3>
        <div class="plain-block fa"><p>${escapeHtml(data.architecture?.summary || "")}</p></div>
        <ul class="layers" style="margin-top:14px">
          ${(data.architecture?.layers || [])
            .map(
              (layer) => `<li class="fa"><strong class="en">${escapeHtml(layer.name)}</strong><span>${escapeHtml(layer.plain)}</span></li>`
            )
            .join("") || `<li class="empty fa">هنوز لایه‌ای ثبت نشده.</li>`}
        </ul>`;
    case "screens":
      return screensStrip(data);
    case "remaining":
    default:
      return `
        <h3 class="fa">چی مانده</h3>
        <div class="plain-block fa" style="margin-bottom:14px">
          <p>این‌ها مانع پیشرفت یا تجربهٔ کاربرند — به زبان آدم، نه تیکت فنی.</p>
        </div>
        <ul class="issue-list">
          ${(data.remaining || [])
            .map((item) => {
              const important = item.priority !== "wait";
              return `<li class="issue fa">
                <div class="icon" aria-hidden="true">!</div>
                <div>
                  <h4>${escapeHtml(item.title)}</h4>
                  <p>${escapeHtml(item.body)}</p>
                </div>
                <span class="badge ${important ? "important" : "wait"}">${important ? "مهم" : "می‌تواند صبر کند"}</span>
              </li>`;
            })
            .join("") || `<li class="empty fa">مورد باز مهمی نیست.</li>`}
        </ul>`;
  }
}

function openGallery(index) {
  const screens = state.brief?.screens || [];
  if (!screens.length) return;
  state.galleryOpen = true;
  state.galleryIndex = Math.max(0, Math.min(index, screens.length - 1));
  els.gallery.hidden = false;
  document.body.style.overflow = "hidden";
  renderGallery();
  animateGallery(true);
}

function closeGallery() {
  state.galleryOpen = false;
  els.gallery.hidden = true;
  document.body.style.overflow = "";
}

function renderGallery() {
  const screens = state.brief?.screens || [];
  const screen = screens[state.galleryIndex];
  if (!screen) return;
  els.galleryStage.innerHTML = screenFrame(screen);
  els.galleryCaption.innerHTML = `<strong>${escapeHtml(screen.title)}</strong><br>${escapeHtml(screen.caption || "")}`;
  els.galleryCount.textContent = `${state.galleryIndex + 1} / ${screens.length}`;
}

function animateGallery(opening) {
  if (typeof gsap === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (opening) {
    gsap.fromTo(
      ".gallery-sheet",
      { autoAlpha: 0, y: 24, scale: 0.98 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: "power3.out" }
    );
  }
}

function render() {
  const data = state.brief;
  els.name.textContent = data.name || "Product";
  els.badge.textContent = data.phase?.key || "Phase";
  document.title = `mmdup · ${data.name || "Product"}`;
  renderIdentity(data);
  els.view.innerHTML = viewFor(state.tab, data);
  const count = data.remaining?.length || 0;
  els.chip.innerHTML = `<i></i><span>${count ? `${toFa(count)} مورد مانده` : "مورد باز مهمی نیست"}</span>`;
  els.cta.innerHTML = `${escapeHtml(data.nextStep?.label || "قدم بعدی")}${
    data.nextStep?.command ? ` <small class="en" dir="ltr">${escapeHtml(data.nextStep.command)}</small>` : ""
  }`;

  [...els.nav.querySelectorAll("[data-tab]")].forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.tab === state.tab));
  });
}

function animateIn() {
  if (typeof gsap === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.from([".top", ".identity", ".nav", "#view", ".foot"], {
    autoAlpha: 0,
    y: 18,
    duration: 0.55,
    ease: "power3.out",
    stagger: 0.06,
  });
}

function animateTab() {
  if (typeof gsap === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.fromTo(
    "#view",
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }
  );
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#39;");
}

function toFa(num) {
  return String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

function bind() {
  els.nav.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-tab]");
    if (!btn) return;
    state.tab = btn.dataset.tab;
    render();
    animateTab();
  });

  els.view.addEventListener("click", (event) => {
    const thumb = event.target.closest("[data-gallery-index]");
    if (!thumb) return;
    openGallery(Number(thumb.dataset.galleryIndex));
  });

  els.galleryPrev.addEventListener("click", () => {
    const total = state.brief?.screens?.length || 0;
    if (!total) return;
    state.galleryIndex = (state.galleryIndex - 1 + total) % total;
    renderGallery();
  });

  els.galleryNext.addEventListener("click", () => {
    const total = state.brief?.screens?.length || 0;
    if (!total) return;
    state.galleryIndex = (state.galleryIndex + 1) % total;
    renderGallery();
  });

  els.galleryClose.addEventListener("click", closeGallery);
  els.galleryCloseBg.addEventListener("click", closeGallery);

  document.addEventListener("keydown", (event) => {
    if (!state.galleryOpen) return;
    if (event.key === "Escape") closeGallery();
    if (event.key === "ArrowLeft") els.galleryNext.click();
    if (event.key === "ArrowRight") els.galleryPrev.click();
  });

  els.light.addEventListener("click", () => setTheme("light"));
  els.dark.addEventListener("click", () => setTheme("dark"));

  els.cta.addEventListener("click", () => {
    const command = state.brief?.nextStep?.command;
    if (command) {
      navigator.clipboard?.writeText(command).catch(() => {});
    }
  });
}

const data = await loadBrief();
state.brief = data;
initTheme(data.themeDefault || "light");
renderNav();
bind();
render();
animateIn();
