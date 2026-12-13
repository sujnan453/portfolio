/* =========================================================
   Sujnan Acharya — portfolio interactions
   Vanilla JS, no dependencies.
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- header ---------------- */
  const header = $("#siteHeader");
  const onScroll = () => header?.classList.toggle("is-stuck", scrollY > 8);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- mobile nav ---------------- */
  const navToggle = $("#navToggle");
  const mobileNav = $("#mobileNav");
  const closeNav = () => {
    if (!mobileNav) return;
    mobileNav.hidden = true;
    navToggle?.setAttribute("aria-expanded", "false");
  };
  navToggle?.addEventListener("click", () => {
    const open = mobileNav.hidden;
    mobileNav.hidden = !open;
    navToggle.setAttribute("aria-expanded", String(open));
  });
  $$("a", mobileNav || document.createElement("div")).forEach((a) =>
    a.addEventListener("click", closeNav)
  );

  /* ---------------- toast ---------------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  /* ---------------- tabs (skills) ---------------- */
  const tabs = $$(".tab[data-track]");
  const cards = $$(".track-card[data-track]");
  const empty = $("#tabsEmpty");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-pressed", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-pressed", "true");

      const track = tab.dataset.track;
      let shown = 0;
      cards.forEach((card) => {
        const match = track === "all" || card.dataset.track === track;
        card.classList.toggle("is-hidden", !match);
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

  /* ---------------- FAQ ---------------- */
  $$(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const faq = btn.closest(".faq");
      const open = faq.classList.contains("is-open");
      $$(".faq").forEach((f) => {
        f.classList.remove("is-open");
        $(".faq-q", f)?.setAttribute("aria-expanded", "false");
        const ans = f.querySelector(".faq-a");
        if (ans) ans.hidden = true;
      });
      if (!open) {
        faq.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        const ans = faq.querySelector(".faq-a");
        if (ans) ans.hidden = false;
      }
    });
  });

  /* ---------------- résumé bar ---------------- */
  const newsletter = $("#newsletter");
  const NL_KEY = "sa-resume-bar-dismissed";
  try {
    if (sessionStorage.getItem(NL_KEY) === "1" && newsletter) newsletter.hidden = true;
  } catch { /* ignore */ }
  $("#newsletterClose")?.addEventListener("click", () => {
    if (newsletter) newsletter.hidden = true;
    try { sessionStorage.setItem(NL_KEY, "1"); } catch { /* ignore */ }
  });

  /* ---------------- contact modal ---------------- */
  const modal = $("#modal");
  const form = $("#contactForm");
  const nameInput = $("#cName");
  const emailInput = $("#cEmail");
  const msgInput = $("#cMsg");
  let lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => nameInput?.focus(), 60);
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    lastFocus?.focus?.();
  }

  $$("[data-modal]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      closeNav();
      openModal();
    });
  });
  $$("[data-close]", modal || document.createElement("div")).forEach((b) =>
    b.addEventListener("click", closeModal)
  );

  /* ---------------- update popup ---------------- */
  const updatePopup = $("#updatePopup");
  const UPDATE_KEY = "sa-update-seen";
  const updateBox = $(".update-modal", updatePopup || document.createElement("div"));
  let updateLastFocus = null;

  function openUpdate() {
    if (!updatePopup || !updatePopup.hidden) return;
    if (modal && !modal.hidden) return;
    updateLastFocus = document.activeElement;
    updatePopup.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => updateBox?.focus(), 60);
  }

  function closeUpdate() {
    if (!updatePopup || updatePopup.hidden) return;
    updatePopup.hidden = true;
    document.body.style.overflow = "";
    try { sessionStorage.setItem(UPDATE_KEY, "1"); } catch { /* ignore */ }
    if (updateLastFocus && updateLastFocus !== document.body) updateLastFocus.focus?.();
  }

  $$("[data-update-close]", updatePopup || document.createElement("div")).forEach((b) =>
    b.addEventListener("click", closeUpdate)
  );

  let updateSeen = false;
  try { updateSeen = sessionStorage.getItem(UPDATE_KEY) === "1"; } catch { /* ignore */ }
  if (!updateSeen) setTimeout(openUpdate, 700);

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = msgInput.value.trim();

    if (!name || !email || !message) {
      toast("Please fill in your name, email and a short message");
      (!name ? nameInput : !email ? emailInput : msgInput).focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast("That email address doesn't look right");
      emailInput.focus();
      return;
    }

    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`Hi Sujnan,\n\n${message}\n\n— ${name}\n${email}`);
    toast("Opening your email app…");
    closeModal();
    window.location.href = `mailto:sujnan453@gmail.com?subject=${subject}&body=${body}`;
  });

  /* ---------------- reveal ---------------- */
  const revealEls = $$(
    ".block .pill, .section-title, .section-lede, .stats-band, .track-grid, .project-grid, .timeline, .cert-row, .safety-head, .safety-card, .faq-list, .cta-band"
  );
  revealEls.forEach((el) => el.classList.add("reveal"));

  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const obs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          o.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => obs.observe(el));
  }

  /* ---------------- stat counters ---------------- */
  const counters = $$("[data-count]");
  const animate = (el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    const dur = 1100;
    const start = performance.now();
    const fmt = (n) => n.toLocaleString("en-IN");
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!reduced && "IntersectionObserver" in window) {
    const cObs = new IntersectionObserver(
      (entries, o) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          o.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => cObs.observe(c));
  }

  /* ---------------- keyboard ---------------- */
  function activeDialog() {
    if (updatePopup && !updatePopup.hidden) return updatePopup;
    if (modal && !modal.hidden) return modal;
    return null;
  }

  function getModalFocusables(dialog) {
    if (!dialog) return [];
    return [...dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
    )].filter((el) => el.offsetParent !== null);
  }

  addEventListener("keydown", (e) => {
    const dialog = activeDialog();
    if (e.key === "Escape") {
      if (dialog === updatePopup) closeUpdate();
      else if (dialog === modal) closeModal();
      closeNav();
      return;
    }
    if (e.key === "Tab" && dialog) {
      const focusables = getModalFocusables(dialog);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------------- click splash ---------------- */
  const splash = $("#splash");

  if (splash && !reduced) {
    const ctx = splash.getContext("2d");
    let w = 0;
    let h = 0;
    let running = false;
    const parts = [];

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      splash.width = Math.round(w * ratio);
      splash.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
    };
    resize();
    addEventListener("resize", resize);

    function tick() {
      ctx.clearRect(0, 0, w, h);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= p.decay;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }

        if (p.type === "frame") {
          p.w += p.vw;
          p.h += p.vh;
          ctx.globalAlpha = Math.max(0, p.life) * p.alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.lw;
          ctx.strokeRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
        } else {
          p.vy += 0.16;
          p.vx *= 0.95;
          p.vy *= 0.98;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vr;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;

      if (parts.length) {
        requestAnimationFrame(tick);
      } else {
        running = false;
        ctx.clearRect(0, 0, w, h);
      }
    }

    function splashAt(x, y) {
      if (parts.length > 240) return;

      parts.push({
        type: "frame",
        x, y,
        w: 8, h: 5,
        vw: 6.4, vh: 4,
        lw: 2.4,
        alpha: 0.85,
        life: 1,
        decay: 0.036,
        color: "#0b0b0d",
      });

      parts.push({
        type: "frame",
        x, y,
        w: 2, h: 1.2,
        vw: 3.4, vh: 2.1,
        lw: 1.3,
        alpha: 0.45,
        life: 1,
        decay: 0.022,
        color: "#0b0b0d",
      });

      const count = 8 + Math.floor(Math.random() * 4);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4.2;
        parts.push({
          type: "shard",
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1,
          w: 4 + Math.random() * 4,
          h: 2 + Math.random() * 2,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.5,
          life: 1,
          decay: 0.02 + Math.random() * 0.014,
          color: "#0b0b0d",
        });
      }

      if (!running) {
        running = true;
        requestAnimationFrame(tick);
      }
    }

    addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      splashAt(e.clientX, e.clientY);
    }, { passive: true });
  }

  console.log("%cSujnan Acharya — portfolio", "font:700 14px Inter;color:#29166f");
})();
