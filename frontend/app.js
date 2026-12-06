/**
 * Dynamic SQL-Driven 3D Portfolio Frontend
 * - Fetches live SQL content from GET /api/portfolio
 * - 45% face-crop -> 560ms zoom-out hero reveal (clean portrait without floating tiles)
 * - 1.5s sequential typewriter reveal across the 1st hero column
 * - Contextual white-cutout characters + thought bubbles beside Experience & Projects
 * - Connected sharp-line + outer-circle mandala + multiple smaller satellite mandalas across background
 */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const state = {
  data: null,
  activeSkillCategory: "All",
  zoomCompleted: false,
  parallax: {
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    isPointerActive: false,
    rafId: null,
  },
  mandalaRafId: null,
  formationBursts: [],
  scrollObserver: null,
};
function createEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null && text !== "") {
    el.textContent = text;
  }
  return el;
}
function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}
/**
 * Typewriter reveal returning a Promise so hero column elements can sequence over ~1.5s.
 */
function fastTypeElement(el, durationMs = 300) {
  if (!el) return Promise.resolve();
  const fullText = el.dataset.fullText ?? el.textContent ?? "";
  el.dataset.fullText = fullText;
  if (prefersReducedMotion.matches || fullText.length === 0) {
    el.textContent = fullText;
    el.classList.remove("is-typing");
    return Promise.resolve();
  }
  if (el.dataset.typedDone === "1") return Promise.resolve();
  el.dataset.typedDone = "1";
  return new Promise((resolve) => {
    const start = performance.now();
    el.classList.add("is-typing");
    el.textContent = "";
    const step = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 1.5);
      const charCount = Math.max(1, Math.ceil(eased * fullText.length));
      el.textContent = fullText.slice(0, charCount);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = fullText;
        el.classList.remove("is-typing");
        resolve();
      }
    };
    requestAnimationFrame(step);
  });
}
async function runHeroColumnTypingSequence(elementsWithDurations) {
  if (prefersReducedMotion.matches) {
    for (const [el] of elementsWithDurations) {
      if (el && el.dataset.fullText) {
        el.textContent = el.dataset.fullText;
        el.classList.remove("is-typing");
      }
    }
    return;
  }
  for (const [el, durationMs] of elementsWithDurations) {
    await fastTypeElement(el, durationMs);
  }
}
function renderHero(data) {
  const profile = data.profile;
  if (!profile) return;
  document.title = `${profile.full_name} — ${profile.title}`;
  document.getElementById("nav-brand-text").textContent = profile.full_name;
  const roleBadge = document.getElementById("hero-role-badge");
  const heroName = document.getElementById("hero-name");
  const heroTagline = document.getElementById("hero-tagline");
  const heroBio = document.getElementById("hero-bio");
  roleBadge.textContent = profile.title;
  roleBadge.dataset.fullText = profile.title;
  delete roleBadge.dataset.typedDone;
  heroName.textContent = profile.full_name;
  heroName.dataset.fullText = profile.full_name;
  delete heroName.dataset.typedDone;
  heroTagline.textContent = profile.tagline;
  heroTagline.dataset.fullText = profile.tagline;
  delete heroTagline.dataset.typedDone;
  heroBio.textContent = profile.bio;
  heroBio.dataset.fullText = profile.bio;
    delete heroBio.dataset.typedDone;
  const actionsEl = document.getElementById("hero-actions");
  clearChildren(actionsEl);
  if (profile.email) {
    const mailBtn = createEl("a", "btn btn-primary", "Email Me");
    mailBtn.href = `mailto:${profile.email}`;
    actionsEl.appendChild(mailBtn);
  }
  if (profile.github_url) {
    const ghBtn = createEl("a", "btn btn-secondary", "GitHub");
    ghBtn.href = profile.github_url;
    ghBtn.target = "_blank";
    ghBtn.rel = "noopener noreferrer";
    actionsEl.appendChild(ghBtn);
  }
  if (profile.linkedin_url) {
    const liBtn = createEl("a", "btn btn-secondary", "LinkedIn");
    liBtn.href = profile.linkedin_url;
    liBtn.target = "_blank";
    liBtn.rel = "noopener noreferrer";
    actionsEl.appendChild(liBtn);
  }
  if (profile.resume_url) {
    const resBtn = createEl("a", "btn btn-secondary", "Resume");
    resBtn.href = profile.resume_url;
    resBtn.target = "_blank";
    resBtn.rel = "noopener noreferrer";
    actionsEl.appendChild(resBtn);
  }
  const metricsEl = document.getElementById("hero-metrics");
  clearChildren(metricsEl);
  const metrics = [
    { value: "2,300+", label: "Production Defects Resolved" },
    { value: `${data.projects.length}`, label: "Flagship Backend Systems" },
    { value: `${data.skills.length}`, label: "Verified Technical Skills" },
  ];
  const metricLabelEls = [];
  for (const item of metrics) {
    const chip = createEl("div", "metric-chip");
        const valEl = createEl("span", "metric-value", item.value);
    valEl.dataset.fullText = item.value;
    const lblEl = createEl("span", "metric-label", item.label);
    lblEl.dataset.fullText = item.label;
    chip.appendChild(valEl);
    chip.appendChild(lblEl);
    metricsEl.appendChild(chip);
    metricLabelEls.push([valEl, 120], [lblEl, 160]);
  }
  const avatarMedia = document.getElementById("hero-avatar");
  if (avatarMedia instanceof HTMLImageElement) {
    avatarMedia.alt = `${profile.full_name} portrait`;
    const desiredSrc = profile.avatar_url || "/assets/avatar-placeholder.svg";
    const currentAttr = avatarMedia.getAttribute("src");
    if (currentAttr !== desiredSrc) {
      avatarMedia.src = desiredSrc;
    }
  }
  // Total 1st-column typing sequence completes in ~1.65 seconds
  runHeroZoomOutSequence(avatarMedia, () => {
    runHeroColumnTypingSequence([
      [roleBadge, 200],
      [heroName, 320],
      [heroTagline, 380],
      [heroBio, 560],
      ...metricLabelEls,
    ]);
  });
}
function runHeroZoomOutSequence(avatarMedia, onReveal) {
  const heroContent = document.getElementById("hero-content");
  if (prefersReducedMotion.matches || state.zoomCompleted) {
    avatarMedia.classList.remove("is-cropped");
    heroContent.classList.add("is-revealed");
    state.zoomCompleted = true;
    if (onReveal) onReveal();
    return;
  }
  let revealStarted = false;
  const triggerReveal = () => {
    if (revealStarted) return;
    revealStarted = true;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        avatarMedia.classList.remove("is-cropped");
        heroContent.classList.add("is-revealed");
        if (onReveal) onReveal();
        window.setTimeout(() => {
          state.zoomCompleted = true;
        }, 580);
      });
    });
  };
  const isVideo = avatarMedia instanceof HTMLVideoElement;
  const mediaReady = isVideo
    ? avatarMedia.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    : avatarMedia instanceof HTMLImageElement &&
      avatarMedia.complete &&
      avatarMedia.naturalWidth > 0;
  if (mediaReady) {
    triggerReveal();
  } else {
    avatarMedia.addEventListener(isVideo ? "loadeddata" : "load", triggerReveal, {
      once: true,
    });
    window.setTimeout(triggerReveal, 250);
  }
}
/**
 * Build contextual white-cutout character + animated thought bubble stage
 */
function createCompanionStage({ imgSrc, altText }) {
  const stage = createEl("aside", "companion-stage");
  const img = createEl("img", "companion-avatar-img");
  img.src = imgSrc;
  img.alt = altText;
  img.decoding = "async";
  stage.appendChild(img);
  return stage;
}
function renderExperience(items) {
  const list = document.getElementById("experience-list");
  clearChildren(list);
  for (const exp of items) {
    const card = createEl("article", "card");
    const header = createEl("div", "exp-header");
    const left = createEl("div");
    const roleEl = createEl("h3", "exp-role type-target", exp.role);
    roleEl.dataset.fullText = exp.role;
    left.appendChild(roleEl);
    const companyLine = exp.location ? `${exp.company} • ${exp.location}` : exp.company;
    left.appendChild(createEl("p", "exp-company", companyLine));
    const periodText = exp.is_current
      ? `${exp.start_date} — Present`
      : `${exp.start_date} — ${exp.end_date}`;
    const periodPill = createEl("span", "exp-period", periodText);
    header.appendChild(left);
    header.appendChild(periodPill);
    card.appendChild(header);
    if (exp.highlights?.length) {
      const ul = createEl("ul", "highlight-list");
      for (const h of exp.highlights) {
        const li = createEl("li", "highlight-item");
        li.appendChild(createEl("span", "highlight-marker"));
        const body = createEl("div");
        if (typeof h === "object" && h !== null) {
          if (h.label) {
            body.appendChild(createEl("span", "highlight-label", `${h.label}: `));
          }
                    body.appendChild(document.createTextNode(h.detail || ""));
        } else {
          body.textContent = String(h);
        }
        li.appendChild(body);
        ul.appendChild(li);
      }
      card.appendChild(ul);
    }
    if (exp.tech_stack?.length) {
      const tags = createEl("div", "tag-row");
      for (const tech of exp.tech_stack) {
        tags.appendChild(createEl("span", "tech-tag", tech));
      }
      card.appendChild(tags);
    }
    list.appendChild(card);
  }
}
function resolveProjectCompanion(proj) {
  const key = `${proj.slug || ""} ${proj.title || ""}`.toLowerCase();
  if (key.includes("convera")) {
    return {
      imgSrc: "/assets/Convera_tg.jpeg",
      altText: "Convera project",
    };
  }
    if (key.includes("vaultify")) {
    return {
      imgSrc: "/assets/vaultifyTg.jpeg",
      altText: "Vaultify project",
    };
  }
  return {
    imgSrc: "/assets/avatar-placeholder.svg",
    altText: `${proj.title} character`,
  };
}
function renderProjects(items) {
  const grid = document.getElementById("projects-grid");
  clearChildren(grid);
  items.forEach((proj, idx) => {
    const row = createEl(
      "div",
      `companion-row ${idx % 2 === 1 ? "companion-row--reverse" : ""}`
    );
    const card = createEl("article", "card project-card");
    const body = createEl("div");
    body.appendChild(createEl("span", "project-index", `PROJECT // 0${idx + 1}`));
    const titleEl = createEl("h3", "project-title type-target", proj.title);
    titleEl.dataset.fullText = proj.title;
    body.appendChild(titleEl);
    body.appendChild(createEl("p", "project-summary", proj.summary));
    if (proj.architecture_details?.length) {
      const ul = createEl("ul", "arch-list");
      for (const detail of proj.architecture_details) {
        const li = createEl("li", "arch-item");
        if (typeof detail === "object" && detail !== null) {
          if (detail.label) {
            li.appendChild(createEl("span", "arch-label", `${detail.label}: `));
          }
                    li.appendChild(document.createTextNode(detail.detail || ""));
        } else {
          li.textContent = String(detail);
        }
        ul.appendChild(li);
      }
      body.appendChild(ul);
    }
    card.appendChild(body);
    const footer = createEl("div");
    if (proj.tech_stack?.length) {
      const tags = createEl("div", "tag-row");
      for (const tech of proj.tech_stack) {
        tags.appendChild(createEl("span", "tech-tag", tech));
      }
      footer.appendChild(tags);
    }
    if (proj.repo_url || proj.live_url) {
      const links = createEl("div", "project-links");
      if (proj.repo_url) {
        const repo = createEl("a", "link-pill", "Source Repository ↗");
        repo.href = proj.repo_url;
        repo.target = "_blank";
        repo.rel = "noopener noreferrer";
        links.appendChild(repo);
      }
      if (proj.live_url) {
        const live = createEl("a", "link-pill", "Live Deployment ↗");
        live.href = proj.live_url;
        live.target = "_blank";
        live.rel = "noopener noreferrer";
        links.appendChild(live);
      }
      footer.appendChild(links);
    }
    card.appendChild(footer);
    const companion = 
    createCompanionStage(resolveProjectCompanion(proj));
    row.appendChild(card);
    row.appendChild(companion);
    grid.appendChild(row);
  });
}
function renderSkills(skills, animateBarsNow = false) {
  const filtersEl = document.getElementById("skill-filters");
  const gridEl = document.getElementById("skills-grid");
  clearChildren(filtersEl);
  clearChildren(gridEl);
  const grouped = new Map();
  for (const skill of skills) {
    if (!grouped.has(skill.category)) {
      grouped.set(skill.category, []);
    }
    grouped.get(skill.category).push(skill);
  }
  const categories = ["All", ...grouped.keys()];
  if (!categories.includes(state.activeSkillCategory)) {
    state.activeSkillCategory = "All";
  }
  for (const cat of categories) {
    const btn = createEl(
      "button",
      `filter-tab ${cat === state.activeSkillCategory ? "is-active" : ""}`,
      cat
    );
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(cat === state.activeSkillCategory));
    btn.addEventListener("click", () => {
      state.activeSkillCategory = cat;
      renderSkills(skills, true);
      bindInteractive3DCards();
    });
    filtersEl.appendChild(btn);
  }
    const visibleEntries =
    state.activeSkillCategory === "All"
      ? [...grouped.entries()]
      : [[state.activeSkillCategory, grouped.get(state.activeSkillCategory) || []]];
  for (const [category, items] of visibleEntries) {
    const card = createEl("article", "card skill-group-card");
    card.appendChild(createEl("h3", "", category));
    const list = createEl("div", "skill-items");
    for (const s of items) {
      const row = createEl("div");
      const head = createEl("div", "skill-row-head");
      head.appendChild(createEl("span", "skill-name", s.name));
      head.appendChild(createEl("span", "skill-pct", `${s.proficiency_level}%`));
      const track = createEl("div", "skill-track");
      const fill = createEl("div", "skill-fill");
      const targetPct = `${Math.max(0, Math.min(100, s.proficiency_level))}%`;
      fill.dataset.level = targetPct;
      if (animateBarsNow || prefersReducedMotion.matches) {
        requestAnimationFrame(() => {
          fill.style.width = targetPct;
        });
      }
      track.appendChild(fill);
      row.appendChild(head);
      row.appendChild(track);
      list.appendChild(row);
    }
    card.appendChild(list);
    gridEl.appendChild(card);
  }
}
function renderEducation(education) {
  const eduList = document.getElementById("education-list");
  clearChildren(eduList);
  for (const ed of education) {
        const card = createEl("article", "card");
    const degreeEl = createEl("h3", "cred-card-title type-target", ed.degree);
    degreeEl.dataset.fullText = ed.degree;
    card.appendChild(degreeEl);
    card.appendChild(createEl("p", "cred-card-sub", ed.institution));
    const meta = createEl("div", "cred-card-meta");
    if (ed.score) meta.appendChild(createEl("span", "", ed.score));
    if (ed.period) meta.appendChild(createEl("span", "", ed.period));
    card.appendChild(meta);
    eduList.appendChild(card);
  }
}
function renderCertifications(certifications) {
  const certList = document.getElementById("certifications-list");
  clearChildren(certList);
  for (const cert of certifications) {
    const card = createEl("article", "card");
    const nameEl = createEl("h3", "cred-card-title type-target", cert.name);
    nameEl.dataset.fullText = cert.name;
    card.appendChild(nameEl);
    card.appendChild(createEl("p", "cred-card-sub", cert.issuer));
    const meta = createEl("div", "cred-card-meta");
    if (cert.issue_date) {
      meta.appendChild(createEl("span", "", `Issued: ${cert.issue_date}`));
    }
    if (cert.credential_url) {
      const link = createEl("a", "link-pill", "Verify ↗");
      link.href = cert.credential_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      meta.appendChild(link);
    }
    card.appendChild(meta);
    certList.appendChild(card);
  }
}
function renderContact(profile) {
      if (!profile) return;
  const contactCard = document.getElementById("contact-card");
  clearChildren(contactCard);
  const left = createEl("div");
  const headingText = `Connect with ${profile.full_name}`;
  const heading = createEl("h2", "contact-heading type-target", headingText);
  heading.dataset.fullText = headingText;
  left.appendChild(heading);
  left.appendChild(
    createEl(
      "p",
      "contact-sub",
      `Open to backend engineering, distributed systems, and high-throughput data pipeline opportunities (${profile.email}).`
    )
  );
  const actions = createEl("div", "contact-actions");
  if (profile.email) {
    const emailBtn = createEl("a", "btn btn-primary", profile.email);
    emailBtn.href = `mailto:${profile.email}`;
    actions.appendChild(emailBtn);
  }
  if (profile.github_url) {
    const ghBtn = createEl("a", "btn btn-secondary", "GitHub ↗");
    ghBtn.href = profile.github_url;
    ghBtn.target = "_blank";
    ghBtn.rel = "noopener noreferrer";
    actions.appendChild(ghBtn);
  }
  if (profile.linkedin_url) {
    const liBtn = createEl("a", "btn btn-secondary", "LinkedIn ↗");
    liBtn.href = profile.linkedin_url;
    liBtn.target = "_blank";
    liBtn.rel = "noopener noreferrer";
    actions.appendChild(liBtn);
  }
  contactCard.appendChild(left);
  contactCard.appendChild(actions);
  document.getElementById("footer-copy").textContent =
    `© ${new Date().getFullYear()} ${profile.full_name} • ${profile.title}`;
}

/**
 * Interactive 3D Card & Companion Stage Tilt + Cursor Spotlight
 */
function bindInteractive3DCards() {
  if (prefersReducedMotion.matches) return;
  const elements = document.querySelectorAll(".card, .companion-stage");
  elements.forEach((el) => {
    if (el.dataset.tiltBound === "1") return;
    el.dataset.tiltBound = "1";
    el.addEventListener("mousemove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const normX = (x / Math.max(1, rect.width) - 0.5) * 2;
      const normY = (y / Math.max(1, rect.height) - 0.5) * 2;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
      el.style.setProperty("--card-ry", `${(normX * 6.5).toFixed(2)}deg`);
      el.style.setProperty("--card-rx", `${(-normY * 5.5).toFixed(2)}deg`);
    });
    el.addEventListener("mouseleave", () => {
      el.style.setProperty("--card-ry", "0deg");
      el.style.setProperty("--card-rx", "0deg");
    });
  });
}
function triggerMandalaFormationBurst(sectionEl) {
  if (prefersReducedMotion.matches) return;
  const cards = sectionEl.querySelectorAll(".card");
  if (!cards.length) return;
  const now = performance.now();
  const particles = [];
  cards.forEach((card) => {
    const r = card.getBoundingClientRect();
        const perimeterPts = 22;
    for (let i = 0; i < perimeterPts; i++) {
      const side = i % 4;
      const u = (i / perimeterPts + Math.random() * 0.12) % 1;
      let tx = r.left + r.width * 0.5;
      let ty = r.top + r.height * 0.5;
      if (side === 0) {
        tx = r.left + r.width * u;
        ty = r.top;
      } else if (side === 1) {
        tx = r.right;
        ty = r.top + r.height * u;
      } else if (side === 2) {
        tx = r.left + r.width * u;
        ty = r.bottom;
      } else {
        tx = r.left;
        ty = r.top + r.height * u;
      }
      const angle = Math.atan2(ty - window.innerHeight * 0.5, tx - window.innerWidth * 0.5);
      const startDist = 140 + Math.random() * 190;
      particles.push({
        sx: tx + Math.cos(angle + 0.7) * startDist,
        sy: ty + Math.sin(angle + 0.7) * startDist,
        tx,
        ty,
        ex: tx + Math.cos(angle - 0.5) * (startDist * 1.1),
        ey: ty + Math.sin(angle - 0.5) * (startDist * 1.1),
        size: 1.4 + Math.random() * 1.6,
      });
    }
  });
  state.formationBursts.push({
    start: now,
    duration: 780,
    particles,
  });
}
function observeScrollSections() {
      const sections = document.querySelectorAll(".reveal-section");
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    sections.forEach((sec) => {
      sec.classList.add("is-in-view");
      sec.querySelectorAll(".skill-fill").forEach((bar) => {
        if (bar.dataset.level) bar.style.width = bar.dataset.level;
      });
    });
    return;
  }
  if (state.scrollObserver) {
    state.scrollObserver.disconnect();
  }
  const revealSection = (sec) => {
    if (sec.classList.contains("is-in-view")) return;
    sec.classList.add("is-in-view");
    const cards = sec.querySelectorAll(".card, .companion-stage");
    cards.forEach((card, idx) => {
      card.style.transitionDelay = `${idx * 65}ms`;
      window.setTimeout(() => {
        card.style.transitionDelay = "0ms";
      }, 480 + idx * 65);
    });
    if (sec.dataset.reveal === "mandala-form") {
      triggerMandalaFormationBurst(sec);
    }
    const typeTargets = sec.querySelectorAll(".type-target");
    typeTargets.forEach((el, idx) => {
      window.setTimeout(() => {
        fastTypeElement(el, idx === 0 ? 240 : 280);
      }, idx * 55);
    });
    sec.querySelectorAll(".skill-fill").forEach((bar, idx) => {
      if (bar.dataset.level) {
        window.setTimeout(() => {
                      bar.style.width = bar.dataset.level;
        }, 120 + idx * 14);
      }
    });
  };
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealSection(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  sections.forEach((sec) => {
    const rect = sec.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      revealSection(sec);
    } else {
      observer.observe(sec);
    }
  });
  state.scrollObserver = observer;
}
/**
 * Hero + Global Cursor 3D Parallax Engine
 */
function startParallaxEngine() {
  if (prefersReducedMotion.matches || state.parallax.rafId !== null) return;
  const rootStyle = document.documentElement.style;
  const handleMove = (event) => {
    const normX = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const normY = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    state.parallax.targetX = Math.max(-1, Math.min(1, normX));
    state.parallax.targetY = Math.max(-1, Math.min(1, normY));
    state.parallax.isPointerActive = true;
  };
    const handleLeave = () => {
    state.parallax.isPointerActive = false;
  };
  window.addEventListener("mousemove", handleMove);
  document.addEventListener("mouseleave", handleLeave);
  const tick = (timeMs) => {
    const t = timeMs * 0.0012;
    const idleX = Math.sin(t) * 0.18;
    const idleY = Math.cos(t * 0.85) * 0.15;
    const goalX = state.parallax.isPointerActive ? state.parallax.targetX : idleX;
    const goalY = state.parallax.isPointerActive ? state.parallax.targetY : idleY;
    const factor = state.zoomCompleted ? 1 : 0.15;
    state.parallax.currentX += (goalX * factor - state.parallax.currentX) * 0.09;
    state.parallax.currentY += (goalY * factor - state.parallax.currentY) * 0.09;
    const cx = state.parallax.currentX;
    const cy = state.parallax.currentY;
    rootStyle.setProperty("--ry", `${(cx * 12.5).toFixed(2)}deg`);
    rootStyle.setProperty("--rx", `${(-cy * 9.5).toFixed(2)}deg`);
    rootStyle.setProperty("--px", `${(cx * 17).toFixed(2)}px`);
    rootStyle.setProperty("--py", `${(cy * 14).toFixed(2)}px`);
    rootStyle.setProperty("--grid-tx", `${(-cx * 18).toFixed(2)}px`);
    rootStyle.setProperty("--grid-ty", `${(-cy * 16).toFixed(2)}px`);
    rootStyle.setProperty("--spot-x", `${(50 + cx * 26).toFixed(1)}%`);
    rootStyle.setProperty("--spot-y", `${(35 + cy * 24).toFixed(1)}%`);
    state.parallax.rafId = requestAnimationFrame(tick);
  };
  state.parallax.rafId = requestAnimationFrame(tick);
}
/**
 * Connected Sharp-Line + Outer-Circle Mandala Engine
 * - Outermost circumference is a pure circle connected via straight radial spokes
 *  *   and sharp diagonal chords directly to the inner last polygon pattern
 * - Renders 1 primary centerpiece mandala + 6 smaller satellite mandalas across the background
 */
function startMandalaEngine() {
  const canvas = document.getElementById("mandala-canvas");
  if (!canvas || state.mandalaRafId !== null) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const SYMMETRIES = [
    { sides: 6, starStep: 2 },
    { sides: 8, starStep: 3 },
    { sides: 12, starStep: 5 },
    { sides: 10, starStep: 3 },
  ];
  const PRIMARY_TIERS = [
    { rFrac: 0.16, speed: 0.34, dotsPerEdge: 5, dotSize: 1.35 },
    { rFrac: 0.32, speed: -0.24, dotsPerEdge: 7, dotSize: 1.5 },
    { rFrac: 0.5, speed: 0.17, dotsPerEdge: 9, dotSize: 1.55 },
    { rFrac: 0.68, speed: -0.12, dotsPerEdge: 10, dotSize: 1.4 },
    { rFrac: 0.84, speed: 0.08, dotsPerEdge: 11, dotSize: 1.35 },
  ];
  const SATELLITE_TIERS = [
    { rFrac: 0.28, speed: -0.3, dotsPerEdge: 3, dotSize: 1.05 },
    { rFrac: 0.56, speed: 0.22, dotsPerEdge: 4, dotSize: 1.15 },
    { rFrac: 0.82, speed: -0.14, dotsPerEdge: 5, dotSize: 1.1 },
  ];
  const SATELLITE_SPECS = [
    { xFrac: 0.12, yFrac: 0.17, sizeFrac: 0.17, phaseOffset: 0.22, alphaScale: 0.68 },
    { xFrac: 0.88, yFrac: 0.16, sizeFrac: 0.15, phaseOffset: 0.48, alphaScale: 0.64 },
    { xFrac: 0.09, yFrac: 0.54, sizeFrac: 0.2, phaseOffset: 0.71, alphaScale: 0.72 },
    { xFrac: 0.91, yFrac: 0.58, sizeFrac: 0.18, phaseOffset: 0.12, alphaScale: 0.68 },
    { xFrac: 0.17, yFrac: 0.87, sizeFrac: 0.16, phaseOffset: 0.36, alphaScale: 0.66 },
    { xFrac: 0.84, yFrac: 0.86, sizeFrac: 0.19, phaseOffset: 0.84, alphaScale: 0.7 },
  ];
  let width = 0;
  let height = 0;
  let dpr = 1;
    const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);
  const smoothstep = (v) => v * v * (3 - 2 * v);
  const projectPoint = (rx, ry, cx, cy, tiltX, tiltSkew) => ({
    x: cx + rx + ry * tiltSkew,
    y: cy + ry * tiltX,
  });
  function drawMandalaInstance({
    t,
    centerX,
    centerY,
    maxRadius,
    tiers,
    outerDotsCount,
    phaseOffset,
    alphaScale,
    tiltX,
    tiltSkew,
  }) {
    const cycleDuration = 13.0;
    const totalCycle = t / cycleDuration + phaseOffset;
    const cycleIdx = Math.floor(totalCycle);
    const phase = totalCycle - cycleIdx;
    const sym = SYMMETRIES[cycleIdx % SYMMETRIES.length];
    let coherence = 1;
    if (phase < 0.28) {
      coherence = smoothstep(phase / 0.28);
    } else if (phase < 0.58) {
              coherence = 1;
    } else if (phase < 0.86) {
      coherence = 1 - smoothstep((phase - 0.58) / 0.28);
    } else {
      coherence = 0;
    }
    const deformFactor = 1 - coherence;
    const outerRadius = maxRadius * 0.98 * (1 + deformFactor * 0.14);
    // 1. Outermost pure circle + inner circle guides
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.transform(1, 0, tiltSkew, tiltX, 0, 0);
    ctx.beginPath();
    ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${((0.1 + coherence * 0.26) * alphaScale).toFixed(3)})`;
    ctx.lineWidth = maxRadius > 180 ? 1.1 : 0.85;
    ctx.stroke();
    for (const tier of tiers) {
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * tier.rFrac, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${((0.03 + coherence * 0.09) * alphaScale).toFixed(3)})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
    ctx.restore();
    // Outer circle perimeter white dots
    for (let i = 0; i < outerDotsCount; i++) {
      const a = (i / outerDotsCount) * Math.PI * 2 + t * 0.05;
      const radialDrift = deformFactor * Math.sin(t * 1.5 + i * 0.7) * (maxRadius * 0.12);
      const r = outerRadius + radialDrift;
      const p = projectPoint(Math.cos(a) * r, Math.sin(a) * r, centerX, centerY, tiltX, tiltSkew);
      const alpha = (0.16 + coherence * 0.42) * alphaScale;
      ctx.beginPath();
      ctx.arc(p.x, p.y, i % 6 === 0 ? 1.75 : 1.0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
        // 2. Inner sharp straight-line polygrams + vertices
    const tierVertices = [];
    const tierAngles = [];
    tiers.forEach((tier, tIdx) => {
      const n = sym.sides;
      const r = maxRadius * tier.rFrac;
      const spin = t * tier.speed;
      const verts = [];
      const angles = [];
      for (let v = 0; v < n; v++) {
        const baseA = (v / n) * Math.PI * 2 + spin + (tIdx % 2 === 1 ? Math.PI / n : 0);
        const scatterAngle =
          baseA + deformFactor * ((v % 2 === 0 ? 1 : -1) * 0.55 + Math.sin(t + v) * 0.3);
        const scatterR = r * (1 + deformFactor * (((v * 7 + tIdx * 3) % 5) - 2) * 0.18);
        const p = projectPoint(
          Math.cos(scatterAngle) * scatterR,
          Math.sin(scatterAngle) * scatterR,
          centerX,
          centerY,
          tiltX,
          tiltSkew
        );
        verts.push(p);
        angles.push(scatterAngle);
      }
      tierVertices.push(verts);
      tierAngles.push(angles);
      if (coherence > 0.14) {
        const lineAlpha = (coherence - 0.14) * (tIdx % 2 === 0 ? 0.25 : 0.19) * alphaScale;
        ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        verts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
                  });
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        for (let v = 0; v < n; v++) {
          const p1 = verts[v];
          const p2 = verts[(v + sym.starStep) % n];
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
        }
        ctx.stroke();
      }
      for (let v = 0; v < n; v++) {
        const p1 = verts[v];
        const p2 = verts[(v + 1) % n];
        const pStar = verts[(v + sym.starStep) % n];
        for (let s = 0; s < tier.dotsPerEdge; s++) {
          const u = s / tier.dotsPerEdge;
          const x = p1.x + (p2.x - p1.x) * u;
          const y = p1.y + (p2.y - p1.y) * u;
          const alpha = (0.2 + coherence * 0.56) * alphaScale;
          ctx.beginPath();
          ctx.arc(x, y, s === 0 ? tier.dotSize * 1.38 : tier.dotSize, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.fill();
          if (s % 2 === 1) {
            const sx = p1.x + (pStar.x - p1.x) * u;
            const sy = p1.y + (pStar.y - p1.y) * u;
            ctx.beginPath();
            ctx.arc(sx, sy, tier.dotSize * 0.78, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.72).toFixed(3)})`;
            ctx.fill();
          }
        }
      }
    });
        // 3. Sharp straight radial spokes connecting inner tiers AND connecting the
    //    inner LAST pattern directly to the outermost circle circumference!
    if (coherence > 0.16 && tierVertices.length > 0) {
      const spokeAlpha = (coherence - 0.16) * 0.22 * alphaScale;
      ctx.strokeStyle = `rgba(255, 255, 255, ${spokeAlpha.toFixed(3)})`;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let tIdx = 0; tIdx < tierVertices.length - 1; tIdx++) {
        const cur = tierVertices[tIdx];
        const next = tierVertices[tIdx + 1];
        for (let v = 0; v < cur.length; v++) {
          ctx.moveTo(cur[v].x, cur[v].y);
          ctx.lineTo(next[v].x, next[v].y);
        }
      }
      // Connect inner LAST pattern directly to the outer circumference circle
      const lastVerts = tierVertices[tierVertices.length - 1];
      const lastAngles = tierAngles[tierAngles.length - 1];
      const n = lastVerts.length;
      const outerAnchors = [];
      for (let v = 0; v < n; v++) {
        const a = lastAngles[v];
        const outerPt = projectPoint(
          Math.cos(a) * outerRadius,
          Math.sin(a) * outerRadius,
          centerX,
          centerY,
          tiltX,
          tiltSkew
        );
        outerAnchors.push(outerPt);
        // Straight radial connection from last inner vertex to outer circle circumference
        ctx.moveTo(lastVerts[v].x, lastVerts[v].y);
        ctx.lineTo(outerPt.x, outerPt.y);
        // Sharp straight V-strut connecting adjacent outer anchor for geometric lock
        const midAngle = a + Math.PI / n;
        const outerMidPt = projectPoint(
                      Math.cos(midAngle) * outerRadius,
          Math.sin(midAngle) * outerRadius,
          centerX,
          centerY,
          tiltX,
          tiltSkew
        );
        ctx.moveTo(lastVerts[v].x, lastVerts[v].y);
        ctx.lineTo(outerMidPt.x, outerMidPt.y);
        ctx.moveTo(lastVerts[(v + 1) % n].x, lastVerts[(v + 1) % n].y);
        ctx.lineTo(outerMidPt.x, outerMidPt.y);
      }
      ctx.stroke();
      // Highlight white anchor dots right on the outer circumference joints
      const jointAlpha = (0.25 + coherence * 0.65) * alphaScale;
      ctx.fillStyle = `rgba(255, 255, 255, ${jointAlpha.toFixed(3)})`;
      for (const anchor of outerAnchors) {
        ctx.beginPath();
        ctx.arc(anchor.x, anchor.y, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const renderFrame = (timeMs) => {
    const t = timeMs * 0.001;
    ctx.clearRect(0, 0, width, height);
    const cxOffset = state.parallax.currentX * -24;
    const cyOffset = state.parallax.currentY * -18;
    const baseTiltX = 0.89 + Math.sin(t * 0.28) * 0.055 - state.parallax.currentY * 0.06;
    const baseTiltSkew = state.parallax.currentX * 0.085;
    const minDim = Math.min(width, height);
    // Draw smaller satellite mandalas distributed all around the background
    for (const sat of SATELLITE_SPECS) {
      drawMandalaInstance({
        t,
        centerX: width * sat.xFrac + cxOffset * 0.6,
        centerY: height * sat.yFrac + cyOffset * 0.6,
        maxRadius: minDim * sat.sizeFrac,
                tiers: SATELLITE_TIERS,
        outerDotsCount: 54,
        phaseOffset: sat.phaseOffset,
        alphaScale: sat.alphaScale,
        tiltX: baseTiltX,
        tiltSkew: baseTiltSkew,
      });
    }
    // Draw main centerpiece mandala
    drawMandalaInstance({
      t,
      centerX: (width > 960 ? width * 0.62 : width * 0.5) + cxOffset,
      centerY: height * 0.5 + cyOffset,
      maxRadius: minDim * 0.57,
      tiers: PRIMARY_TIERS,
      outerDotsCount: 144,
      phaseOffset: 0,
      alphaScale: 1.0,
      tiltX: baseTiltX,
      tiltSkew: baseTiltSkew,
    });
    // Render temporary Mandala-Dot Card Formation Bursts on scroll
    for (let b = state.formationBursts.length - 1; b >= 0; b--) {
      const burst = state.formationBursts[b];
      const elapsed = timeMs - burst.start;
      const p = elapsed / burst.duration;
      if (p >= 1) {
        state.formationBursts.splice(b, 1);
        continue;
      }
      for (const pt of burst.particles) {
        let x;
        let y;
        let alpha;
        if (p < 0.52) {
          const k = smoothstep(p / 0.52);
          x = pt.sx + (pt.tx - pt.sx) * k;
          y = pt.sy + (pt.ty - pt.sy) * k;
          alpha = 0.25 + k * 0.7;
        } else {
                      const k = smoothstep((p - 0.52) / 0.48);
          x = pt.tx + (pt.ex - pt.tx) * k;
          y = pt.ty + (pt.ey - pt.ty) * k;
          alpha = 0.95 * (1 - k);
        }
        ctx.beginPath();
        ctx.arc(x, y, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }
    if (!prefersReducedMotion.matches) {
      state.mandalaRafId = requestAnimationFrame(renderFrame);
    }
  };
  if (prefersReducedMotion.matches) {
    renderFrame(4200);
  } else {
    state.mandalaRafId = requestAnimationFrame(renderFrame);
  }
}
async function loadPortfolio(isManualRefresh = false) {
  const syncBtn = document.getElementById("refresh-data-btn");
  const syncLabel = document.getElementById("sql-sync-label");
  const errorBanner = document.getElementById("error-banner");
  syncBtn.classList.add("is-loading");
  syncLabel.textContent = isManualRefresh ? "Syncing..." : "Loading SQL...";
  errorBanner.hidden = true;
  try {
    const res = await fetch(`/api/portfolio?_ts=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    state.data = data;
        renderHero(data);
    renderExperience(data.experience || []);
    renderProjects(data.projects || []);
    renderSkills(data.skills || [], false);
    renderEducation(data.education || []);
    renderCertifications(data.certifications || []);
    renderContact(data.profile);
    startParallaxEngine();
    startMandalaEngine();
    bindInteractive3DCards();
    observeScrollSections();
    syncLabel.textContent = "SQL Live";
  } catch (err) {
    syncLabel.textContent = "Sync Error";
    errorBanner.textContent = `Could not load portfolio data from /api/portfolio (${err.message}).`;
    errorBanner.hidden = false;
  } finally {
    syncBtn.classList.remove("is-loading");
  }
}
document.getElementById("refresh-data-btn").addEventListener("click", () => {
  loadPortfolio(true);
});
loadPortfolio(false);