/* =========================================================
   Page behaviour: header, menus, info bar, filters, lightbox,
   counters, animations and forms.
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header: shadow once scrolled, hides on scroll down and returns on scroll up */
  const header = $(".site-header");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    body.classList.toggle("scrolled", y > 20);
    const menuOpen = body.classList.contains("menu-open");
    if (!menuOpen) body.classList.toggle("header-hidden", y > 400 && y > lastY + 2);
    if (y < lastY - 2 || y < 400) body.classList.remove("header-hidden");
    lastY = y;
    const top = $(".to-top");
    if (top) top.classList.toggle("show", y > 600);
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const toggle = $(".menu-toggle");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    if (!toggle || !menu) return;
    body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector("i").className = open ? "bi bi-x-lg" : "bi bi-list";
    menu.hidden = !open;
  };
  if (toggle) toggle.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth >= 1200) setMenu(false); });

  /* Sub-menus: hover on desktop (CSS), button toggle on touch / mobile */
  $$(".sub-toggle").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const li = btn.closest(".has-sub");
      const open = !li.classList.contains("open");
      li.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    })
  );

  /* Info bar message follows the section in view */
  const msgs = $$(".info-msg");
  if (msgs.length && window.IntersectionObserver) {
    let current = "default";
    const set = (key) => {
      if (key === current) return;
      current = key;
      msgs.forEach((m) => {
        m.classList.add("swap");
        setTimeout(() => { m.textContent = BAR_MESSAGES[key] || BAR_MESSAGES.default; m.classList.remove("swap"); }, 180);
      });
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) set(en.target.dataset.bar); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    $$("[data-bar]").forEach((s) => io.observe(s));
  }

  /* Project filter */
  $$(".filter-bar").forEach((bar) => {
    const grid = $(bar.dataset.target);
    if (!grid) return;
    const apply = (key) => {
      $$("button", bar).forEach((b) => { const on = b.dataset.filter === key; b.classList.toggle("active", on); b.setAttribute("aria-pressed", String(on)); });
      $$(".project-item", grid).forEach((it) => it.classList.toggle("is-hidden", key !== "*" && it.dataset.cat !== key));
      // sector panels with nothing left to show are hidden too
      $$(".sector-panel", grid).forEach((g) => (g.hidden = !$(".project-item:not(.is-hidden)", g)));
      // cards that move up into view must be re-measured, or scroll animations leave them invisible
      if (window.AOS) { $$(".project-item", grid).forEach((it) => it.classList.add("aos-animate")); AOS.refresh(); }
      const empty = $(".empty-note", grid.parentElement);
      if (empty) empty.hidden = $$(".project-item:not(.is-hidden)", grid).length > 0;
    };
    bar.addEventListener("click", (e) => { const b = e.target.closest("button[data-filter]"); if (b) apply(b.dataset.filter); });
    const hash = location.hash.replace("#", "");
    if (hash && $(`button[data-filter="${hash}"]`, bar)) apply(hash);
  });

  /* Lightbox */
  if (window.GLightbox) GLightbox({ selector: ".glightbox", touchNavigation: true, loop: true });

  /* Count-up numbers */
  const counters = $$("[data-count]").filter((c) => +c.dataset.count < 1000); // years aren't counted up
  if (counters.length && window.IntersectionObserver && !reduceMotion) {
    const run = (el) => {
      const target = +el.dataset.count, suffix = el.dataset.suffix || "", t0 = performance.now();
      const step = (t) => { const p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.5 });
    counters.forEach((c) => io.observe(c));
  }

  /* Scroll animations */
  if (window.AOS) AOS.init({ duration: 700, easing: "ease-out-cubic", once: true, offset: 60, disable: reduceMotion });

  /* Back to top */
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".to-top");
    if (t) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); }
  });

  /* Quote form pre-filled from the System Finder (contact.html?service=…&need=…) */
  (() => {
    const q = new URLSearchParams(location.search);
    const service = q.get("service"), need = q.get("need");
    const sel = $("#c-service"), msg = $("#c-message");
    if (sel && service) {
      const opt = [...sel.options].find((o) => o.text.toLowerCase().startsWith(service.toLowerCase().split(" ")[0]));
      if (opt) sel.value = opt.value || opt.text;
    }
    if (msg && need && !msg.value) msg.value = `Area to protect: ${need}.\nSize (approx. m²): \nLocation: \nCurrent condition: `;
  })();

  /* Forms: our own sender (functions/api/enquiry.js) first, Web3Forms if that fails,
     otherwise open the visitor's email app pre-filled */
  $$(".site-form").forEach((form) => {
    const status = $(".form-status", form);
    const say = (msg, type) => { if (status) { status.textContent = msg; status.className = `form-status ${type || ""}`; } };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      say("");
      // validation
      let firstBad = null;
      $$("input, select, textarea", form).forEach((f) => {
        if (f.classList.contains("hp")) return;
        const bad = !f.checkValidity();
        f.classList.toggle("invalid", bad);
        f.setAttribute("aria-invalid", String(bad));
        if (bad && !firstBad) firstBad = f;
      });
      if (firstBad) { say("Please fill in the highlighted fields.", "error"); firstBad.focus(); return; }
      if ($(".hp", form) && $(".hp", form).checked) return; // bot

      const data = new FormData(form);
      data.delete("botcheck");
      // e.g. "New quote request: Waterproofing Systems (Jane Doe)"
      const field = (k) => String(data.get(k) || "").replace(/\s+/g, " ").trim().slice(0, 60);
      const subject = (form.dataset.subject || "New website enquiry")
        + (field("service") ? `: ${field("service")}` : "") + (field("name") ? ` (${field("name")})` : "");
      const btn = $("button[type=submit]", form);
      const label = btn.innerHTML;

      if (SITE.web3formsKey) {
        btn.disabled = true; btn.innerHTML = "Sending…";
        try {
          data.append("form_type", form.dataset.type || "");
          let sent = false;
          try {
            const own = await fetch("/api/enquiry", { method: "POST", body: data });
            sent = own.ok && (await own.json()).success === true;
          } catch { /* fall through to the backup */ }
          if (!sent) {
            data.delete("form_type");
            data.append("access_key", SITE.web3formsKey);
            data.append("subject", subject);
            data.append("from_name", SITE.legalName);
            const r = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data, headers: { Accept: "application/json" } });
            const j = await r.json();
            if (!j.success) throw new Error(j.message || "Could not send");
          }
          form.reset();
          say("Thank you! Your message has been sent. We will get back to you shortly.", "success");
        } catch (err) {
          say(`Sorry, the message could not be sent. Please call ${SITE.phones[0].label} or email ${SITE.email}.`, "error");
        } finally { btn.disabled = false; btn.innerHTML = label; }
      } else {
        const lines = [];
        data.forEach((v, k) => { if (String(v).trim()) lines.push(`${k[0].toUpperCase() + k.slice(1)}: ${v}`); });
        const href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
        window.location.href = href;
        say(`Your email app should open with the message ready to send. If it doesn't, email ${SITE.email} or call ${SITE.phones[0].label}.`, "success");
      }
    });
    $$("input, select, textarea", form).forEach((f) => f.addEventListener("input", () => { if (f.checkValidity()) { f.classList.remove("invalid"); f.removeAttribute("aria-invalid"); } }));
  });
})();
