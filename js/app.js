/* ==========================================================================
   TAB | Take Away Bibliographies — Application Logic
   - Hash router across all sections & individual project/zine pages
   - Bilingual ITA / ENG switching persisted in localStorage
   - Automatic dark <-> Risograph paper theme switching for ZINEs
   - Dynamic draggable + clickable editorial collage on Home
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.TAB_DATA;
  const appEl = document.getElementById("app");
  const navEl = document.getElementById("main-nav");
  const drawerEl = document.getElementById("sidebar-drawer") || navEl;
  const brandLink = document.getElementById("brand-link");
  const menuBtn = document.getElementById("menu-toggle");

  let lang = localStorage.getItem("tab_lang") || "it";
  if (lang !== "it" && lang !== "en") lang = "it";

  let collageState = null;
  let topZ = 20;

  function t(val) {
    if (val === null || val === undefined) return "";
    if (typeof val === "string") return val;
    return val[lang] || val.it || val.en || "";
  }

  function ui() {
    return DATA.ui[lang];
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Theme management (matte black vs. Risograph zine paper)
     ------------------------------------------------------------------------ */
  function setDefaultTheme() {
    document.body.classList.remove("theme-paper");
    document.body.style.removeProperty("--zine-bg");
    document.body.style.removeProperty("--zine-texture");
  }

  function setPaperTheme(bgColor, texturePath) {
    document.body.classList.add("theme-paper");
    document.body.style.setProperty("--zine-bg", bgColor || "#d5a8b3");
    if (texturePath) {
      const cssUrl = texturePath.startsWith("assets/") ? `../${texturePath}` : texturePath;
      document.body.style.setProperty("--zine-texture", `url("${cssUrl}")`);
    } else {
      document.body.style.removeProperty("--zine-texture");
    }
  }

  /* ------------------------------------------------------------------------
     Header & Footer synchronization
     ------------------------------------------------------------------------ */
  function updateChrome(activeKey) {
    const u = ui();
    document.documentElement.lang = lang;

    const brandSub = document.getElementById("brand-sub");
    if (brandSub) brandSub.textContent = u.brandSub;

    if (brandLink) {
      if (activeKey === "home") {
        brandLink.setAttribute("aria-current", "page");
      } else {
        brandLink.removeAttribute("aria-current");
      }
    }

    document.querySelectorAll("[data-nav]").forEach((link) => {
      const key = link.getAttribute("data-nav");
      link.textContent = u.nav[key];
      link.classList.toggle("is-active", key === activeKey);
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang") === lang);
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    if (menuBtn && drawerEl) {
      const isOpen = drawerEl.classList.contains("is-open");
      menuBtn.textContent = isOpen ? u.menuClose : u.menuOpen;
    }

    const footerLoc = document.getElementById("footer-location");
    if (footerLoc) footerLoc.textContent = u.footerLocation;

    const footerStatuto = document.getElementById("footer-statuto");
    if (footerStatuto && u.footerStatuto) footerStatuto.textContent = u.footerStatuto;
  }

  /* ------------------------------------------------------------------------
     Interactive Slideshow Renderer & Controller (with photo credits)
     ------------------------------------------------------------------------ */
  function renderSlideshowsHtml(item) {
    const u = ui();
    let groups = [];
    if (Array.isArray(item.slideshows) && item.slideshows.length) {
      groups = item.slideshows.filter((s) => s && Array.isArray(s.images) && s.images.length);
    } else if (Array.isArray(item.gallery) && item.gallery.length) {
      groups = [{ images: item.gallery, credit: item.photoCredits || "" }];
    }
    if (!groups.length) return "";

    return `
      <div class="detail-slideshows">
        <p class="eyebrow">${esc(u.galleryLabel)}</p>
        ${groups
          .map((grp, gIdx) => {
            const total = grp.images.length;
            const pad2 = (n) => String(n).padStart(2, "0");
            const titleStr = grp.title ? t(grp.title) : "";
            const creditStr = grp.credit ? t(grp.credit) : "";
            const multi = total > 1;

            return `
              <div class="slideshow" data-slideshow="${gIdx}" tabindex="0" aria-roledescription="carousel" aria-label="${esc(titleStr || item.title)}">
                ${titleStr ? `<h2 class="slideshow-title">${esc(titleStr)}</h2>` : ""}
                <div class="slideshow-stage">
                  ${grp.images
                    .map(
                      (src, idx) => `
                    <figure class="slideshow-slide${idx === 0 ? " is-active" : ""}" data-slide="${idx}" aria-hidden="${idx === 0 ? "false" : "true"}">
                      <img src="${esc(src)}" alt="${esc(titleStr || item.title)} (${idx + 1}/${total})" loading="${idx === 0 ? "eager" : "lazy"}" draggable="false" />
                    </figure>`
                    )
                    .join("")}
                  ${
                    multi
                      ? `<button type="button" class="slideshow-nav slideshow-prev" data-dir="-1" aria-label="${esc(u.slidePrev)}">←</button>
                         <button type="button" class="slideshow-nav slideshow-next" data-dir="1" aria-label="${esc(u.slideNext)}">→</button>`
                      : ""
                  }
                </div>
                <div class="slideshow-bar">
                  <span class="slideshow-credit">${creditStr ? esc(creditStr) : ""}</span>
                  ${
                    multi
                      ? `<div class="slideshow-meta">
                           <div class="slideshow-dots" role="tablist">
                             ${grp.images
                               .map(
                                 (_, idx) =>
                                   `<button type="button" class="slideshow-dot${idx === 0 ? " is-active" : ""}" data-go="${idx}" aria-label="Slide ${idx + 1}"></button>`
                               )
                               .join("")}
                           </div>
                           <span class="slideshow-counter"><span class="slideshow-cur">01</span> / ${pad2(total)}</span>
                         </div>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function bindSlideshows() {
    document.querySelectorAll(".slideshow").forEach((root) => {
      const slides = Array.from(root.querySelectorAll(".slideshow-slide"));
      if (slides.length <= 1) return;

      const dots = Array.from(root.querySelectorAll(".slideshow-dot"));
      const curEl = root.querySelector(".slideshow-cur");
      const stage = root.querySelector(".slideshow-stage");
      let current = 0;

      function goTo(nextIdx) {
        current = ((nextIdx % slides.length) + slides.length) % slides.length;
        slides.forEach((s, i) => {
          const active = i === current;
          s.classList.toggle("is-active", active);
          s.setAttribute("aria-hidden", active ? "false" : "true");
        });
        dots.forEach((d, i) => d.classList.toggle("is-active", i === current));
        if (curEl) curEl.textContent = String(current + 1).padStart(2, "0");
      }

      root.querySelectorAll("[data-dir]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          goTo(current + Number(btn.getAttribute("data-dir")));
        });
      });

      dots.forEach((dot) => {
        dot.addEventListener("click", () => {
          goTo(Number(dot.getAttribute("data-go")));
        });
      });

      if (stage) {
        let startX = null;
        stage.addEventListener("pointerdown", (e) => {
          if (e.target.closest("button")) return;
          startX = e.clientX;
        });
        stage.addEventListener("pointerup", (e) => {
          if (e.target.closest("button") || startX === null) return;
          const dx = e.clientX - startX;
          startX = null;
          if (Math.abs(dx) > 36) {
            goTo(current + (dx < 0 ? 1 : -1));
          } else {
            const rect = stage.getBoundingClientRect();
            const relX = e.clientX - rect.left;
            goTo(current + (relX < rect.width * 0.42 ? -1 : 1));
          }
        });
      }

      root.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(current - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(current + 1);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     View Renderers
     ------------------------------------------------------------------------ */
  function renderHome() {
    setDefaultTheme();
    const u = ui();

    const items = collageState || DATA.collage.map((it) => ({ ...it }));
    collageState = items;

    const collageHtml = items
      .map(
        (item) => `
      <div
        class="collage-item"
        data-id="${esc(item.id)}"
        data-route="${esc(item.route)}"
        role="button"
        tabindex="0"
        aria-label="${esc(item.title)} (${esc(item.year)})"
        style="left:${item.x}%; top:${item.y}%; width:${item.w}%; transform:rotate(${item.r}deg); z-index:${item.z};"
      >
        <img src="${esc(item.img)}" alt="${esc(item.title)}" loading="eager" draggable="false" />
        <div class="collage-item-caption">
          <span class="collage-caption-title">${esc(item.title)}</span>
          <span class="collage-caption-year">${esc(item.year)}</span>
        </div>
      </div>`
      )
      .join("");

    const indexHtml = u.homeIndex
      .map(
        (card) => `
      <a class="index-card" href="${esc(card.route)}">
        <span class="index-card-num">${esc(card.num)}</span>
        <h2 class="index-card-title">${esc(card.title)}</h2>
        <p class="index-card-desc">${esc(card.desc)}</p>
      </a>`
      )
      .join("");

    appEl.innerHTML = `
      <section class="view home-stage">
        <div class="home-header-band">
          <h1 class="home-manifesto-line">${esc(u.homeHeadline)}</h1>
          <div class="collage-controls">
            <span class="collage-hint">${esc(u.collageHint)}</span>
            <button type="button" class="collage-ctrl-btn" id="collage-shuffle">${esc(u.collageShuffle)}</button>
            <button type="button" class="collage-ctrl-btn" id="collage-reset">${esc(u.collageReset)}</button>
          </div>
        </div>
        <div class="collage-canvas" id="collage-canvas">
          ${collageHtml}
        </div>
        <div class="home-index-strip">
          ${indexHtml}
        </div>
      </section>
    `;

    bindCollageInteractions();
  }

  function bindCollageInteractions() {
    const canvas = document.getElementById("collage-canvas");
    if (!canvas) return;

    const shuffleBtn = document.getElementById("collage-shuffle");
    const resetBtn = document.getElementById("collage-reset");

    if (shuffleBtn) {
      shuffleBtn.addEventListener("click", () => {
        collageState = DATA.collage.map((item, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          return {
            ...item,
            x: Math.max(2, Math.min(76, col * 23 + (Math.random() * 10 - 5))),
            y: Math.max(2, Math.min(70, row * 28 + (Math.random() * 12 - 6))),
            r: +(Math.random() * 10 - 5).toFixed(1),
            z: Math.floor(Math.random() * 15) + 1
          };
        });
        renderHome();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        collageState = DATA.collage.map((it) => ({ ...it }));
        renderHome();
      });
    }

    const items = canvas.querySelectorAll(".collage-item");
    items.forEach((el) => {
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let origLeftPx = 0;
      let origTopPx = 0;
      let moved = false;

      const isMobile = () => window.matchMedia("(max-width: 720px)").matches;

      el.addEventListener("pointerdown", (e) => {
        if (isMobile()) return;
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        const rect = el.getBoundingClientRect();
        const cRect = canvas.getBoundingClientRect();
        origLeftPx = rect.left - cRect.left;
        origTopPx = rect.top - cRect.top;

        topZ += 1;
        el.style.zIndex = String(topZ);
        el.classList.add("is-dragging");
        el.setPointerCapture(e.pointerId);
      });

      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 6) moved = true;

        const cRect = canvas.getBoundingClientRect();
        const newLeftPct = ((origLeftPx + dx) / cRect.width) * 100;
        const newTopPct = ((origTopPx + dy) / cRect.height) * 100;
        const clampedX = Math.max(-8, Math.min(88, newLeftPct));
        const clampedY = Math.max(-6, Math.min(82, newTopPct));

        el.style.left = `${clampedX.toFixed(2)}%`;
        el.style.top = `${clampedY.toFixed(2)}%`;

        const id = el.getAttribute("data-id");
        const stateObj = collageState.find((x) => x.id === id);
        if (stateObj) {
          stateObj.x = clampedX;
          stateObj.y = clampedY;
          stateObj.z = topZ;
        }
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove("is-dragging");
        try {
          el.releasePointerCapture(e.pointerId);
        } catch (_) {}
        if (!moved) {
          const route = el.getAttribute("data-route");
          if (route) window.location.hash = route;
        }
      };

      el.addEventListener("pointerup", endDrag);
      el.addEventListener("pointercancel", endDrag);

      // Mobile click + keyboard activation
      el.addEventListener("click", () => {
        if (isMobile()) {
          const route = el.getAttribute("data-route");
          if (route) window.location.hash = route;
        }
      });

      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const route = el.getAttribute("data-route");
          if (route) window.location.hash = route;
        }
      });
    });
  }

  function renderAbout() {
    setDefaultTheme();
    const u = ui();
    const a = DATA.about;

    appEl.innerHTML = `
      <section class="view container section-pad">
        <p class="eyebrow">${esc(t(a.eyebrow))}</p>
        <h1 class="display-title">${esc(a.title)}</h1>

        <div class="about-grid">
          <div>
            <p class="lead">${esc(t(a.lead))}</p>
            ${t(a.paragraphs)
              .map((p) => `<p class="prose">${esc(p)}</p>`)
              .join("")}
          </div>
          <div>
            <p class="eyebrow">${esc(u.questionsTitle)}</p>
            <ul class="questions-list">
              ${t(a.questions)
                .map((q) => `<li>${esc(q)}</li>`)
                .join("")}
            </ul>
          </div>
        </div>

        <div class="docs-bar">
          <div>
            <p class="eyebrow" style="margin-bottom:4px;">${esc(u.docsTitle)}</p>
            <span class="mono-meta">${esc(t(a.files[0].label))} · ${esc(a.files[0].size)}</span>
          </div>
          <a class="btn" href="${esc(a.files[0].url)}" download target="_blank" rel="noopener">
            ${esc(u.downloadStatuto || u.downloadManifesto)} ↗
          </a>
        </div>

        <div style="margin-top: clamp(48px, 6vw, 80px);">
          <p class="eyebrow">${esc(u.teamTitle)}</p>
          <div class="team-grid">
            ${a.team
              .map(
                (m) => `
              <article class="team-member">
                <h2 class="team-name">${esc(m.name)}</h2>
                <p class="team-role">${esc(t(m.role))}</p>
                <p class="team-bio">${esc(t(m.bio))}</p>
              </article>`
              )
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderZinesList() {
    setDefaultTheme();
    const u = ui();

    const slabsHtml = DATA.zines
      .map(
        (z) => `
      <article class="zine-slab" style="--slab-bg:${esc(z.bgColor)}; --slab-tex:url('../${esc(z.texture)}');">
        <div>
          <p class="zine-slab-num">${esc(z.num)} — ${esc(t(z.date))}</p>
          <h2 class="zine-slab-title">${esc(z.title)}</h2>
          <p class="zine-slab-meta">${z.contributors.map((c) => esc(c)).join(" · ")}</p>
          <div class="zine-slab-actions">
            <a class="btn" href="#/zines/${esc(z.slug)}">${esc(u.openProject)} →</a>
            ${
              z.pdf
                ? `<a class="btn" href="${esc(z.pdf.url)}" download target="_blank" rel="noopener">${esc(u.downloadPdf)} (${esc(z.pdf.size)}) ↗</a>`
                : `<span class="mono-meta" style="align-self:center; color:rgba(20,20,20,0.68);">${esc(u.pdfPending)}</span>`
            }
          </div>
        </div>
        <a class="zine-slab-media" href="#/zines/${esc(z.slug)}">
          <img src="${esc(z.cover)}" alt="${esc(z.num)} ${esc(z.title)}" loading="lazy" />
        </a>
      </article>`
      )
      .join("");

    appEl.innerHTML = `
      <section class="view">
        <div class="container section-pad zines-intro">
          <p class="eyebrow">${esc(u.zinesEyebrow)}</p>
          <h1 class="display-title">ZINEs</h1>
          <p class="lead">${esc(u.zinesIntroLead)}</p>
          <p class="prose">${esc(u.zinesIntroBody)}</p>
          <div class="process-steps">
            ${u.zinesSteps
              .map(
                (step, i) => `
              <div class="process-step">
                <div class="process-step-num">0${i + 1}</div>
                <div class="process-step-label">${esc(step)}</div>
              </div>`
              )
              .join("")}
          </div>
        </div>
        <div class="zine-slabs">
          ${slabsHtml}
        </div>
      </section>
    `;
  }

  function renderZineDetail(slug) {
    const z = DATA.zines.find((item) => item.slug === slug);
    if (!z) {
      renderZinesList();
      return;
    }
    setPaperTheme(z.bgColor, z.texture);
    const u = ui();

    appEl.innerHTML = `
      <section class="view container section-pad">
        <a class="detail-back" href="#/zines">← ${esc(u.backToList)}</a>
        <div class="detail-hero">
          <div>
            <p class="eyebrow">${esc(z.num)} — ${esc(t(z.date))}</p>
            <h1 class="display-title">${esc(z.title)}</h1>
            <p class="lead">${esc(t(z.description))}</p>
            <p class="prose">${esc(t(z.credits))}</p>
            <div style="margin-top:28px; display:flex; flex-wrap:wrap; gap:12px;">
              ${
                z.pdf
                  ? `<a class="btn" href="${esc(z.pdf.url)}" download target="_blank" rel="noopener">${esc(t(z.pdf.label))} (${esc(z.pdf.size)}) ↗</a>`
                  : `<span class="mono-meta">${esc(u.pdfPending)}</span>`
              }
            </div>
            <div class="detail-contributors">
              <p class="eyebrow">${esc(u.contributorsLabel)}</p>
              <ul class="contributors-list">
                ${z.contributors.map((c) => `<li>${esc(c)}</li>`).join("")}
              </ul>
            </div>
          </div>
          <div class="detail-cover">
            <img src="${esc(z.cover)}" alt="${esc(z.num)} ${esc(z.title)}" />
          </div>
        </div>
        ${renderSlideshowsHtml(z)}
      </section>
    `;
    bindSlideshows();
  }

  function renderZinesWList() {
    setDefaultTheme();
    const u = ui();

    const cards = DATA.zinesW
      .map(
        (z) => `
      <a class="project-card" href="#/zines-w/${esc(z.slug)}">
        <div class="project-card-media">
          <img src="${esc(z.cover)}" alt="${esc(z.title)}" loading="lazy" />
        </div>
        <div class="project-card-date">
          <span class="paper-swatch" style="background:${esc(z.bgColor)};"></span>${esc(t(z.date))}
        </div>
        <h2 class="project-card-title">${esc(z.title)}</h2>
        <p class="project-card-place">${esc(z.place)}</p>
      </a>`
      )
      .join("");

    appEl.innerHTML = `
      <section class="view container section-pad">
        <p class="eyebrow">${esc(u.zinesWEyebrow)}</p>
        <h1 class="display-title">ZINEs w/</h1>
        <p class="lead">${esc(u.zinesWIntro)}</p>
        <div class="editorial-grid">${cards}</div>
      </section>
    `;
  }

  function renderZineWDetail(slug) {
    const z = DATA.zinesW.find((item) => item.slug === slug);
    if (!z) {
      renderZinesWList();
      return;
    }
    setPaperTheme(z.bgColor, z.texture);
    const u = ui();

    const listsHtml = [];
    if (z.worksBy) {
      listsHtml.push(`
        <div class="detail-contributors">
          <p class="eyebrow">${esc(u.worksLabel)}</p>
          <ul class="contributors-list">${z.worksBy.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        </div>
      `);
    }
    if (z.textsBy) {
      listsHtml.push(`
        <div class="detail-contributors">
          <p class="eyebrow">${esc(u.textsLabel)}</p>
          <ul class="contributors-list">${z.textsBy.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        </div>
      `);
    }
    if (z.contributors) {
      listsHtml.push(`
        <div class="detail-contributors">
          <p class="eyebrow">${esc(u.contributorsLabel)}</p>
          <ul class="contributors-list">${z.contributors.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
        </div>
      `);
    }

    appEl.innerHTML = `
      <section class="view container section-pad">
        <a class="detail-back" href="#/zines-w">← ${esc(u.backToList)}</a>
        <div class="detail-hero">
          <div>
            <p class="eyebrow">${esc(t(z.date))} · ${esc(z.place)}</p>
            <h1 class="display-title">${esc(z.title)}</h1>
            ${t(z.paragraphs).map((p) => `<p class="prose">${esc(p)}</p>`).join("")}
            <p class="mono-meta" style="margin-top:20px;">${esc(t(z.credits))}</p>
            ${
              z.pdf
                ? `<div style="margin-top:24px;">
                     <a class="btn" href="${esc(z.pdf.url)}" download target="_blank" rel="noopener">${esc(t(z.pdf.label))} (${esc(z.pdf.size)}) ↗</a>
                   </div>`
                : ""
            }
            ${listsHtml.join("")}
          </div>
          <div class="detail-cover">
            <img src="${esc(z.cover)}" alt="${esc(z.title)}" />
          </div>
        </div>
        ${renderSlideshowsHtml(z)}
      </section>
    `;
    bindSlideshows();
  }

  function getCollectionMeta(kind) {
    const u = ui();
    if (kind === "workshop") {
      return {
        items: DATA.workshops,
        prefix: "#/workshop/",
        backHref: "#/workshop",
        eyebrow: u.workshopEyebrow,
        title: u.workshopTitle || u.nav.workshop,
        intro: u.workshopIntro
      };
    }
    if (kind === "special-projects") {
      return {
        items: DATA.specialProjects || [],
        prefix: "#/special-projects/",
        backHref: "#/special-projects",
        eyebrow: u.specialProjectsEyebrow,
        title: u.specialProjectsTitle || u.nav.specialProjects,
        intro: u.specialProjectsIntro
      };
    }
    return {
      items: DATA.projects,
      prefix: "#/projects/",
      backHref: "#/projects",
      eyebrow: u.projectsEyebrow,
      title: u.projectsTitle || u.nav.projects,
      intro: u.projectsIntro
    };
  }

  function renderCollectionList(kind) {
    setDefaultTheme();
    const meta = getCollectionMeta(kind);

    const cards = meta.items
      .map(
        (item) => `
      <a class="project-card" href="${meta.prefix}${esc(item.slug)}">
        <div class="project-card-media">
          <img src="${esc(item.cover)}" alt="${esc(item.title)}" loading="lazy"${
            item.coverPos ? ` style="object-position:${esc(item.coverPos)};"` : ""
          } />
        </div>
        <div class="project-card-date">${esc(t(item.date))}</div>
        <h2 class="project-card-title">${esc(item.title)}</h2>
        <p class="project-card-place">${esc(item.place)}</p>
      </a>`
      )
      .join("");

    appEl.innerHTML = `
      <section class="view container section-pad">
        <p class="eyebrow">${esc(meta.eyebrow)}</p>
        <h1 class="display-title">${esc(meta.title)}</h1>
        <p class="lead">${esc(meta.intro)}</p>
        <div class="editorial-grid">${cards}</div>
      </section>
    `;
  }

  function renderCollectionDetail(kind, slug) {
    setDefaultTheme();
    const u = ui();
    const meta = getCollectionMeta(kind);
    const item = meta.items.find((x) => x.slug === slug);
    if (!item) {
      renderCollectionList(kind);
      return;
    }

    const actionButtons = [];
    if (item.pdf) {
      actionButtons.push(
        `<a class="btn" href="${esc(item.pdf.url)}" download target="_blank" rel="noopener">${esc(t(item.pdf.label))} (${esc(item.pdf.size)}) ↗</a>`
      );
    }
    if (item.links && item.links.length) {
      item.links.forEach((lnk) => {
        actionButtons.push(
          `<a class="btn" href="${esc(t(lnk.url))}" target="_blank" rel="noopener">${esc(t(lnk.label))} ↗</a>`
        );
      });
    }

    appEl.innerHTML = `
      <section class="view container section-pad">
        <a class="detail-back" href="${meta.backHref}">← ${esc(u.backToList)}</a>
        <div class="detail-hero">
          <div>
            <p class="eyebrow">${esc(t(item.date))} · ${esc(item.place)}</p>
            <h1 class="display-title" style="${item.subtitle ? "margin-bottom:10px;" : ""}">${esc(item.title)}</h1>
            ${item.subtitle ? `<p class="mono-meta" style="margin:0 0 24px; letter-spacing:0.08em;">${esc(t(item.subtitle))}</p>` : ""}
            ${t(item.paragraphs).map((p) => `<p class="prose">${esc(p)}</p>`).join("")}
            ${
              actionButtons.length
                ? `<div style="margin-top:24px; display:flex; flex-wrap:wrap; gap:12px;">${actionButtons.join("")}</div>`
                : ""
            }
            ${
              item.activities
                ? `<div class="detail-contributors">
                    <p class="eyebrow">${esc(u.activitiesLabel)}</p>
                    <ul class="contributors-list">
                      ${t(item.activities).map((act) => `<li>${esc(act)}</li>`).join("")}
                    </ul>
                   </div>`
                : ""
            }
            ${
              item.partners
                ? `<div class="detail-contributors">
                    <p class="eyebrow">${esc(u.partnersLabel)}</p>
                    <ul class="contributors-list">
                      ${item.partners.map((pt) => `<li>${esc(pt)}</li>`).join("")}
                    </ul>
                   </div>`
                : ""
            }
            ${
              item.participants
                ? `<div class="detail-contributors">
                    <p class="eyebrow">Partecipanti / Participants</p>
                    <ul class="contributors-list">
                      ${t(item.participants).map((p) => `<li>${esc(p)}</li>`).join("")}
                    </ul>
                   </div>`
                : ""
            }
            ${item.credits ? `<p class="mono-meta" style="margin-top:24px;">${esc(t(item.credits))}</p>` : ""}
          </div>
          <div class="detail-cover">
            <img src="${esc(item.cover)}" alt="${esc(item.title)}" />
          </div>
        </div>
        ${renderSlideshowsHtml(item)}
      </section>
    `;
    bindSlideshows();
  }

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */
  function route() {
    const raw = (window.location.hash || "#/").replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    const section = parts[0] || "";
    const slug = parts[1] || "";

    if (drawerEl) drawerEl.classList.remove("is-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");

    if (!section) {
      updateChrome("home");
      renderHome();
    } else if (section === "about") {
      updateChrome("about");
      renderAbout();
    } else if (section === "zines") {
      updateChrome("zines");
      if (slug) renderZineDetail(slug);
      else renderZinesList();
    } else if (section === "zines-w") {
      updateChrome("zinesW");
      if (slug) renderZineWDetail(slug);
      else renderZinesWList();
    } else if (section === "workshop") {
      updateChrome("workshop");
      if (slug) renderCollectionDetail("workshop", slug);
      else renderCollectionList("workshop");
    } else if (section === "projects") {
      updateChrome("projects");
      if (slug) renderCollectionDetail("projects", slug);
      else renderCollectionList("projects");
    } else if (section === "special-projects") {
      updateChrome("specialProjects");
      if (slug) renderCollectionDetail("special-projects", slug);
      else renderCollectionList("special-projects");
    } else {
      updateChrome("home");
      renderHome();
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ------------------------------------------------------------------------
     Global listeners
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-lang");
      if (next && next !== lang) {
        lang = next;
        localStorage.setItem("tab_lang", lang);
        route();
      }
    });
  });

  if (menuBtn && drawerEl) {
    menuBtn.addEventListener("click", () => {
      const open = drawerEl.classList.toggle("is-open");
      menuBtn.textContent = open ? ui().menuClose : ui().menuOpen;
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawerEl.classList.contains("is-open")) {
        drawerEl.classList.remove("is-open");
        menuBtn.textContent = ui().menuOpen;
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  window.addEventListener("hashchange", route);
  route();
})();
