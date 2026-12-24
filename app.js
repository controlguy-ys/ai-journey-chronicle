/* AI Infrastructure Chronicle - Bilingual (EN default / KO) Controller & 2.5D Scroll Depth */

(function () {
  "use strict";

  const data = window.CHRONICLE_DATA;
  if (!data) return;

  const STORAGE_KEY = "chronicle_lang";
  const docEl = document.documentElement;
  const params = new URLSearchParams(window.location.search);
  const queryReducedMotion = params.get("reducedMotion") === "1";
  const mediaReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  function isReducedMotion() {
    return queryReducedMotion || mediaReducedMotion.matches;
  }

  if (queryReducedMotion) {
    docEl.classList.add("reduced-motion");
  }

  function normalizeLang(raw) {
    if (!raw) return null;
    const lower = String(raw).trim().toLowerCase();
    return lower === "en" || lower === "ko" ? lower : null;
  }

  function readStoredLang() {
    try {
      return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (_err) {
      return null;
    }
  }

  function writeStoredLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_err) {
      // Ignore storage failures in restricted browsing modes
    }
  }

  function resolveInitialLang() {
    const queryLang = normalizeLang(params.get("lang"));
    if (queryLang) {
      writeStoredLang(queryLang);
      return queryLang;
    }
    return readStoredLang() || "en";
  }

  let currentLang = resolveInitialLang();
  let activeEraId = "all";
  let activeProfileId = data.explorerProfiles.en[0].id;
  const openAutopsies = new Set(["era-3:2"]);

  // Safe DOM creation helper
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function getStrings(lang) {
    return data.i18n[lang] || data.i18n.en;
  }

  // =========================================================================
  // 1. Static i18n, Metadata, Chart SVG Swapping & Language Switcher
  // =========================================================================
  const langButtons = Array.prototype.slice.call(document.querySelectorAll(".lang-btn[data-lang]"));

  function applyStaticI18n(lang) {
    const strings = getStrings(lang);

    docEl.lang = lang;
    if (strings.pageTitle) {
      document.title = strings.pageTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && strings.pageDescription) {
      metaDesc.setAttribute("content", strings.pageDescription);
    }

    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      const key = node.getAttribute("data-i18n");
      if (key && Object.prototype.hasOwnProperty.call(strings, key)) {
        node.textContent = strings[key];
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
      const key = node.getAttribute("data-i18n-aria");
      if (key && Object.prototype.hasOwnProperty.call(strings, key)) {
        node.setAttribute("aria-label", strings[key]);
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (node) {
      const key = node.getAttribute("data-i18n-alt");
      if (key && Object.prototype.hasOwnProperty.call(strings, key)) {
        node.setAttribute("alt", strings[key]);
      }
    });

    document.querySelectorAll("img[data-svg-en][data-svg-ko]").forEach(function (img) {
      const nextSrc = lang === "ko" ? img.getAttribute("data-svg-ko") : img.getAttribute("data-svg-en");
      if (nextSrc && img.getAttribute("src") !== nextSrc) {
        img.setAttribute("src", nextSrc);
      }
    });

    langButtons.forEach(function (btn) {
      const active = btn.getAttribute("data-lang") === lang;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function wireLanguageSwitcher() {
    langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextLang = normalizeLang(btn.getAttribute("data-lang"));
        if (!nextLang || nextLang === currentLang) return;
        setLanguage(nextLang, true);
      });
    });
  }

  // =========================================================================
  // 2. Render Chronological Era Tabs & War-Story Ledger
  // =========================================================================
  const eraTablist = document.getElementById("era-tablist");
  const eraStack = document.getElementById("era-stack");

  function buildEraTabs() {
    const strings = getStrings(currentLang);
    const eras = data.eras[currentLang] || data.eras.en;
    eraTablist.textContent = "";

    const tabs = [{ id: "all", label: strings.eraAllTab }].concat(
      eras.map(function (era) {
        return { id: era.id, label: era.tabLabel };
      })
    );

    tabs.forEach(function (item) {
      const btn = el("button", "segment-tab", item.label);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", item.id === activeEraId ? "true" : "false");
      btn.setAttribute("tabindex", item.id === activeEraId ? "0" : "-1");
      btn.dataset.eraFilter = item.id;
      btn.addEventListener("click", function () {
        selectEra(item.id);
      });
      eraTablist.appendChild(btn);
    });
  }

  function buildEraBlocks() {
    const strings = getStrings(currentLang);
    const eras = data.eras[currentLang] || data.eras.en;
    eraStack.textContent = "";

    eras.forEach(function (era) {
      const block = el("div", "era-block");
      block.dataset.eraId = era.id;
      block.hidden = activeEraId !== "all" && era.id !== activeEraId;

      if (era.plate) {
        const plateClasses = ["era-plate"];
        plateClasses.push(
          era.plate.pocket === "right" ? "era-plate--pocket-right" : "era-plate--pocket-left"
        );
        if (era.plate.theme === "light-stone") {
          plateClasses.push("era-plate--light-stone");
        }
        const plate = el("div", plateClasses.join(" "));
        const img = el("img", "era-plate-media");
        img.src = era.plate.src;
        img.alt = era.plate.alt;
        img.width = 1344;
        img.height = 756;
        img.dataset.plateParallax = "1";
        plate.appendChild(img);

        const content = el("div", "era-plate-content");
        const copy = el("div", "era-plate-copy");
        copy.appendChild(el("h3", "", era.title));
        copy.appendChild(el("p", "era-meta-line", era.period));
        copy.appendChild(el("p", "", era.summary));
        content.appendChild(copy);
        plate.appendChild(content);
        block.appendChild(plate);
      } else {
        const header = el("div", "era-header-plain");
        header.appendChild(el("h3", "", era.title));
        header.appendChild(el("p", "era-meta-line", era.period));
        header.appendChild(el("p", "", era.summary));
        block.appendChild(header);
      }

      const ledger = el("div", "story-ledger");
      era.stories.forEach(function (story, idx) {
        const storyKey = era.id + ":" + idx;
        const row = el("article", "story-row");

        const aside = el("div", "story-aside");
        aside.appendChild(el("span", "story-date", story.date));
        aside.appendChild(el("span", "story-stack", story.stack));
        aside.appendChild(el("span", "story-impact-inline", story.impact));
        row.appendChild(aside);

        const main = el("div", "story-main");
        main.appendChild(el("h4", "", story.title));
        main.appendChild(el("p", "story-summary", story.summary));

        const details = el("details", "autopsy-details");
        if (openAutopsies.has(storyKey)) {
          details.open = true;
        }
        details.addEventListener("toggle", function () {
          if (details.open) {
            openAutopsies.add(storyKey);
          } else {
            openAutopsies.delete(storyKey);
          }
        });

        const summary = el("summary", "autopsy-summary", strings.autopsyToggle);
        details.appendChild(summary);

        const grid = el("dl", "autopsy-grid");
        const steps = [
          { key: "symptom", label: strings.autopsySymptom, mod: "autopsy-step--symptom" },
          { key: "rootCause", label: strings.autopsyRootCause, mod: "" },
          { key: "breakthrough", label: strings.autopsyBreakthrough, mod: "" },
          { key: "measuredImpact", label: strings.autopsyImpact, mod: "autopsy-step--impact" }
        ];

        steps.forEach(function (step) {
          const wrap = el("div", "autopsy-step" + (step.mod ? " " + step.mod : ""));
          wrap.appendChild(el("dt", "", step.label));
          wrap.appendChild(el("dd", "tabular", story.autopsy[step.key]));
          grid.appendChild(wrap);
        });

        details.appendChild(grid);
        main.appendChild(details);

        if (era.id === "era-3" && idx === 2) {
          const deepLinkWrap = el("div", "");
          deepLinkWrap.style.marginTop = "0.875rem";
          const deepLink = el("a", "hf-link", strings.storyDeepLink);
          deepLink.href = "./deepseek-qb2.html";
          deepLinkWrap.appendChild(deepLink);
          main.appendChild(deepLinkWrap);
        }

        row.appendChild(main);
        ledger.appendChild(row);
      });

      block.appendChild(ledger);
      eraStack.appendChild(block);
    });
  }

  function selectEra(eraId) {
    activeEraId = eraId;
    const tabs = eraTablist.querySelectorAll('[role="tab"]');
    tabs.forEach(function (tab) {
      const selected = tab.dataset.eraFilter === eraId;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });

    const blocks = eraStack.querySelectorAll(".era-block");
    blocks.forEach(function (block) {
      block.hidden = eraId !== "all" && block.dataset.eraId !== eraId;
    });
  }

  // =========================================================================
  // 3. Render Interactive Architecture & Benchmark Explorer
  // =========================================================================
  const explorerTablist = document.getElementById("explorer-tablist");
  const explorerPanel = document.getElementById("explorer-panel");

  function buildExplorerTabs() {
    const profiles = data.explorerProfiles[currentLang] || data.explorerProfiles.en;
    explorerTablist.textContent = "";

    profiles.forEach(function (profile) {
      const btn = el("button", "segment-tab", profile.tabLabel);
      btn.type = "button";
      btn.id = "tab-" + profile.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-controls", "explorer-panel");
      btn.setAttribute("aria-selected", profile.id === activeProfileId ? "true" : "false");
      btn.setAttribute("tabindex", profile.id === activeProfileId ? "0" : "-1");
      btn.dataset.profileId = profile.id;
      btn.addEventListener("click", function () {
        selectExplorerProfile(profile.id);
      });
      explorerTablist.appendChild(btn);
    });
  }

  function selectExplorerProfile(profileId) {
    const profiles = data.explorerProfiles[currentLang] || data.explorerProfiles.en;
    activeProfileId = profileId;
    const profile =
      profiles.find(function (p) {
        return p.id === profileId;
      }) || profiles[0];

    const tabs = explorerTablist.querySelectorAll('[role="tab"]');
    tabs.forEach(function (tab) {
      const selected = tab.dataset.profileId === profile.id;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });

    explorerPanel.setAttribute("aria-labelledby", "tab-" + profile.id);
    explorerPanel.textContent = "";

    const left = el("div", "explorer-overview");
    left.appendChild(el("h3", "explorer-headline", profile.headline));
    left.appendChild(el("p", "explorer-desc", profile.description));

    const dl = el("dl", "explorer-specs");
    profile.specs.forEach(function (spec) {
      const row = el("div", "explorer-spec-row");
      row.appendChild(el("dt", "", spec.label));
      row.appendChild(el("dd", "tabular", spec.value));
      dl.appendChild(row);
    });
    left.appendChild(dl);

    const right = el("div", "explorer-metrics");
    profile.metrics.forEach(function (metric) {
      const row = el("div", "metric-row");
      row.appendChild(el("span", "metric-label", metric.label));
      row.appendChild(el("span", "metric-value", metric.value));

      const track = el("div", "metric-bar-track");
      const fill = el("div", "metric-bar-fill");
      fill.style.width = Math.max(8, Math.min(100, metric.barPct)) + "%";
      track.appendChild(fill);
      row.appendChild(track);

      row.appendChild(el("span", "metric-note tabular", metric.note));
      right.appendChild(row);
    });

    explorerPanel.appendChild(left);
    explorerPanel.appendChild(right);
  }

  // =========================================================================
  // 4. Render Verified Hugging Face Portfolio & References
  // =========================================================================
  function buildHuggingFaceSection() {
    const strings = getStrings(currentLang);
    const profileBar = document.getElementById("hf-profile-bar");
    const ledger = document.getElementById("hf-ledger");
    const hf = data.huggingface;
    const hfLocalized = hf[currentLang] || hf.en;

    profileBar.textContent = "";
    ledger.textContent = "";

    const info = el("div", "hf-profile-info");
    info.appendChild(el("h3", "", strings.hfProfileTitle));
    info.appendChild(el("p", "", hfLocalized.summary));
    profileBar.appendChild(info);

    const profileLink = el("a", "btn-primary", strings.hfProfileBtn);
    profileLink.href = hf.profileUrl;
    profileLink.target = "_blank";
    profileLink.rel = "noopener noreferrer";
    profileBar.appendChild(profileLink);

    hfLocalized.repos.forEach(function (repo) {
      const entry = el("article", "hf-entry");

      const top = el("div");
      top.appendChild(
        el("div", "hf-entry-meta", repo.date + " / " + repo.era + " / " + repo.hardware)
      );
      top.appendChild(el("h3", "", hf.handle + "/" + repo.name));
      top.appendChild(el("p", "tabular", repo.role));
      entry.appendChild(top);

      const linkRow = el("div", "");
      linkRow.style.display = "flex";
      linkRow.style.flexWrap = "wrap";
      linkRow.style.alignItems = "center";
      linkRow.style.gap = "0.5rem 1.5rem";

      const link = el("a", "hf-link", strings.hfCardLink);
      link.href = repo.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      linkRow.appendChild(link);

      if (repo.name === "DeepSeek-V4.1-Flash-1214-GSQ-RCO-QB2") {
        const simLink = el("a", "hf-link", strings.hfSimLink);
        simLink.href = "./deepseek-qb2.html";
        linkRow.appendChild(simLink);
      }

      entry.appendChild(linkRow);
      ledger.appendChild(entry);
    });
  }

  function buildReferences() {
    const list = document.getElementById("ref-list");
    list.textContent = "";
    data.references.forEach(function (ref) {
      const li = el("li");
      const a = el("a", "", ref.label);
      a.href = ref.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  // Accessible keyboard arrow navigation for tablists
  function wireTabKeyboard(tablist, onActivate) {
    tablist.addEventListener("keydown", function (event) {
      const tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
      const currentIdx = tabs.indexOf(document.activeElement);
      if (currentIdx === -1) return;

      let nextIdx = -1;
      if (event.key === "ArrowRight") nextIdx = (currentIdx + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIdx = 0;
      else if (event.key === "End") nextIdx = tabs.length - 1;

      if (nextIdx !== -1) {
        event.preventDefault();
        tabs[nextIdx].focus();
        onActivate(tabs[nextIdx]);
      }
    });
  }

  function setLanguage(lang, persist) {
    currentLang = lang;
    if (persist) {
      writeStoredLang(lang);
    }
    applyStaticI18n(lang);
    buildEraTabs();
    buildEraBlocks();
    buildExplorerTabs();
    selectExplorerProfile(activeProfileId);
    buildHuggingFaceSection();
    scheduleFrame();
  }

  // =========================================================================
  // 5. Scroll-Driven 2.5D Depth Parallax, Header Surface & Active Nav
  // =========================================================================
  const header = document.getElementById("site-header");
  const hero = document.getElementById("hero");
  const heroScene = document.querySelector("[data-parallax-scene]");
  const heroFg = document.querySelector("[data-parallax-fg]");
  const heroCopy = document.querySelector("[data-parallax-copy]");
  const navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
  const sections = navLinks
    .map(function (a) {
      const href = a.getAttribute("href");
      return href && href.charAt(0) === "#" ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  let pointerX = 0;
  let pointerY = 0;
  let rafScheduled = false;

  function updateVisualFrame() {
    rafScheduled = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const heroH = hero ? hero.offsetHeight : window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > Math.max(80, heroH - 120));
    }

    let currentSectionId = "";
    const probeY = scrollY + 140;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= probeY) {
        currentSectionId = sec.id;
      }
    });
    navLinks.forEach(function (link) {
      const matches = link.getAttribute("href") === "#" + currentSectionId;
      link.classList.toggle("is-active", matches);
    });

    if (isReducedMotion()) {
      if (heroScene) heroScene.style.transform = "";
      if (heroFg) heroFg.style.transform = "";
      if (heroCopy) {
        heroCopy.style.transform = "";
        heroCopy.style.opacity = "";
      }
      return;
    }

    if (hero && scrollY <= heroH * 1.25) {
      const p = Math.max(0, Math.min(1, scrollY / Math.max(1, heroH)));
      const sceneShiftY = p * 36;
      const fgShiftY = -p * 34;
      const fgScale = 1 + p * 0.055;
      const copyShiftY = p * 28;
      const copyOpacity = Math.max(0, 1 - p * 1.25);

      const pxScene = pointerX * -6;
      const pyScene = pointerY * -4;
      const pxFg = pointerX * 12;
      const pyFg = Math.max(-8, Math.min(12, pointerY * 8));

      if (heroScene) {
        heroScene.style.transform =
          "translate3d(" + pxScene.toFixed(1) + "px, " + (sceneShiftY + pyScene).toFixed(1) + "px, 0)";
      }
      if (heroFg) {
        heroFg.style.transform =
          "translate3d(" +
          pxFg.toFixed(1) +
          "px, " +
          (fgShiftY + pyFg).toFixed(1) +
          "px, 0) scale(" +
          fgScale.toFixed(3) +
          ")";
      }
      if (heroCopy) {
        heroCopy.style.transform = "translate3d(0, " + copyShiftY.toFixed(1) + "px, 0)";
        heroCopy.style.opacity = copyOpacity.toFixed(3);
      }
    }

    const plates = document.querySelectorAll("[data-plate-parallax]");
    const viewH = window.innerHeight || 900;
    const enablePlateParallax = (window.innerWidth || 1440) > 900;
    plates.forEach(function (img) {
      if (!enablePlateParallax) {
        img.style.transform = "";
        return;
      }
      const parent = img.parentElement;
      if (!parent || parent.offsetParent === null) return;
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewH) return;
      const centerRatio = (rect.top + rect.height * 0.5 - viewH * 0.5) / viewH;
      const offset = Math.max(-18, Math.min(18, centerRatio * -22));
      img.style.transform = "translate3d(0, " + offset.toFixed(1) + "px, 0)";
    });
  }

  function scheduleFrame() {
    if (!rafScheduled) {
      rafScheduled = true;
      window.requestAnimationFrame(updateVisualFrame);
    }
  }

  function initMotion() {
    window.addEventListener("scroll", scheduleFrame, { passive: true });
    window.addEventListener("resize", scheduleFrame, { passive: true });

    if (!isCoarsePointer) {
      window.addEventListener(
        "pointermove",
        function (event) {
          if (isReducedMotion()) return;
          const w = window.innerWidth || 1440;
          const h = window.innerHeight || 900;
          pointerX = (event.clientX / w - 0.5) * 2;
          pointerY = (event.clientY / h - 0.5) * 2;
          scheduleFrame();
        },
        { passive: true }
      );
    }

    if (!isReducedMotion() && "IntersectionObserver" in window) {
      docEl.classList.add("js-ready");
      const targets = document.querySelectorAll("[data-reveal]");
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
      );
      targets.forEach(function (node) {
        observer.observe(node);
      });
    }

    scheduleFrame();
  }

  // Boot sequence
  wireTabKeyboard(eraTablist, function (tabEl) {
    selectEra(tabEl.dataset.eraFilter);
  });
  wireTabKeyboard(explorerTablist, function (tabEl) {
    selectExplorerProfile(tabEl.dataset.profileId);
  });
  wireLanguageSwitcher();
  buildReferences();
  setLanguage(currentLang, false);
  initMotion();

  // Re-align deep-link hash targets after dynamic content renders
  if (window.location.hash && window.location.hash.length > 1) {
    const hashTarget = document.getElementById(window.location.hash.slice(1));
    if (hashTarget) {
      window.requestAnimationFrame(function () {
        hashTarget.scrollIntoView({ behavior: "auto", block: "start" });
        scheduleFrame();
      });
    }
  }
})();
