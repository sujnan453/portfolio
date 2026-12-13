/* =========================================================
   Sujnan Acharya — portfolio interactions
   Vanilla JS, no dependencies.
   ========================================================= */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Walks up from a node to the first opaque background and reports whether it is dark.
  function darkBehind(node) {
    let el = node;
    while (el && el.nodeType === 1) {
      const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) {
        const c = m[1].split(",").map(Number);
        const alpha = c.length > 3 ? c[3] : 1;
        if (alpha > 0.5) {
          return (c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255 < 0.55;
        }
      }
      el = el.parentElement;
    }
    return false;
  }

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

  /* ---------------- pointer: precision cursor ---------------- */
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer && !reduced) {
    const root = document.documentElement;
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.append(dot, ring);

    const TARGETS = "a, button, summary, label, input, textarea, select, [role='button']";
    const FIELDS = "input, textarea, select";
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    let px = innerWidth / 2;
    let py = innerHeight / 2;
    let hovered = null;
    let pressed = false;

    function paint() {
      dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;

      const field = !!hovered && hovered.matches(FIELDS);
      let ox = 0;
      let oy = 0;
      let scale = 0.4;

      if (hovered && !field) {
        const r = hovered.getBoundingClientRect();
        scale = 1.6;
        if (r.width <= 340 && r.height <= 180) {
          ox = clamp((r.left + r.width / 2 - px) * 0.25, -14, 14);
          oy = clamp((r.top + r.height / 2 - py) * 0.25, -14, 14);
        }
      }

      if (pressed && hovered) scale *= 0.8;

      ring.style.transform = `translate3d(${px + ox}px, ${py + oy}px, 0) scale(${scale})`;
      ring.style.opacity = hovered && !field ? "1" : "0";
    }

    function onDark(node) {
      return darkBehind(node);
    }

    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;

      px = e.clientX;
      py = e.clientY;

      const el = e.target instanceof Element ? e.target.closest(TARGETS) : null;
      if (el !== hovered) {
        hovered = el;
        ring.classList.toggle("is-on-dark", el ? onDark(el) : false);
      }
      paint();

      const field = !!el && el.matches(FIELDS);
      root.classList.toggle("has-cursor", !field);
      dot.style.opacity = field ? "0" : "1";
    }, { passive: true });

    addEventListener("pointerdown", () => {
      pressed = true;
      paint();
    });

    addEventListener("pointerup", () => {
      pressed = false;
      paint();
    });

    document.addEventListener("mouseleave", () => {
      hovered = null;
      pressed = false;
      root.classList.remove("has-cursor");
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    });
  }

  /* ---------------- click burst ---------------- */
  if (!reduced) {
    const canvas = document.createElement("canvas");
    canvas.className = "burst-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    let vw = 0;
    let vh = 0;
    let frameId = 0;
    let lastTime = 0;
    const bits = [];

    const fit = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      vw = innerWidth;
      vh = innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
    };
    fit();
    addEventListener("resize", fit, { passive: true });

    const easeOut = (u) => 1 - Math.pow(1 - u, 3);

    function frame(now) {
      const dt = Math.min(now - lastTime || 16, 40);
      lastTime = now;
      ctx.clearRect(0, 0, vw, vh);

      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.age += dt;
        const u = b.age / b.life;
        if (u >= 1) {
          bits.splice(i, 1);
          continue;
        }

        const e = easeOut(u);
        const alpha = 1 - u;
        ctx.globalAlpha = alpha;

        if (b.kind === "ring") {
          ctx.globalAlpha = alpha * 0.55;
          ctx.strokeStyle = b.ink;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 5 + 13 * e, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = b.ink;
          ctx.lineWidth = 2;
          ctx.lineCap = "round";
          const near = 6 + b.reach * e;
          const far = near + b.len * (0.45 + 0.55 * e);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.a);
          ctx.beginPath();
          ctx.moveTo(0, -near);
          ctx.lineTo(0, -far);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;

      if (bits.length) {
        frameId = requestAnimationFrame(frame);
      } else {
        frameId = 0;
        ctx.clearRect(0, 0, vw, vh);
      }
    }

    function burst(x, y, dark) {
      if (bits.length > 44) return;
      const ink = dark ? "#ffffff" : "#29166f";

      bits.push({ kind: "ring", x, y, ink, age: 0, life: 460 });

      for (let i = 0; i < 10; i++) {
        const long = i % 2 === 0;
        bits.push({
          kind: "ray",
          x,
          y,
          ink,
          a: (i / 10) * Math.PI * 2,
          len: long ? 13 : 7,
          reach: long ? 31 : 21,
          age: 0,
          life: 400,
        });
      }

      if (!frameId) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(frame);
      }
    }

    addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      burst(e.clientX, e.clientY, darkBehind(e.target));
    }, { passive: true });
  }

  console.log("%cSujnan Acharya — portfolio", "font:700 14px Inter;color:#29166f");
})();
