/* =========================================================
   Shared layout and rendering. Builds the header, footer,
   info bar, cards and detail pages from data.js.
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page || "";
  const svc = (slug) => SERVICES.find((s) => s.slug === slug);
  const proj = (id) => PROJECTS.find((p) => p.id === id);
  const phone1 = SITE.phones[0];
  /* Every phone number shown as text opens a WhatsApp chat; the phone-icon buttons still place a call */
  const waHref = (p) => `https://wa.me/${p.href.replace(/\D/g, "")}?text=${encodeURIComponent(SITE.whatsappText)}`;
  const waAttrs = (p) => `href="${waHref(p)}" target="_blank" rel="noopener" aria-label="WhatsApp ${p.label}"`;
  // version tag from this script's own ?v= (set by tools/pages.py), reused for map assets
  const ASSET_V = (() => { try { const v = new URL(document.currentScript.src).searchParams.get("v"); return v ? `?v=${v}` : ""; } catch (e) { return ""; } })();

  /* ---------- Interactive map (Leaflet + OpenStreetMap, loaded only where a map is shown) ---------- */
  const LEAFLET = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/";
  const loadLeaflet = (done) => {
    if (window.L) return done();
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = LEAFLET + "leaflet.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = LEAFLET + "leaflet.js"; js.onload = done; js.onerror = () => {}; // keep the SVG map on failure
    document.head.appendChild(js);
  };
  const initMap = async (wrap) => {
    const box = wrap.querySelector("#live-map");
    let shapes = null;
    try { shapes = await (await fetch(`assets/data/served-countries.geojson${ASSET_V}`)).json(); } catch (e) { /* map still works without shading */ }
    const map = L.map(box, { scrollWheelZoom: false, zoomSnap: 0.25, attributionControl: true });
    map.fitBounds([[-11.8, 28.5], [15.2, 51.5]], { padding: [10, 10] }); // view must exist before vector layers are added
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    if (shapes) L.geoJSON(shapes, {
      interactive: false,
      style: (f) => ({ color: "#1d2bd8", weight: 1.5, fillColor: f.properties.hq ? "#9b1c1f" : "#1d2bd8", fillOpacity: f.properties.hq ? 0.18 : 0.12 }),
    }).addTo(map);
    const markers = MAP_PINS.map((p) => {
      const m = L.circleMarker([p.lat, p.lon], { radius: p.hq ? 9 : 6, color: "#fff", weight: 2, fillColor: "#9b1c1f", fillOpacity: 1 }).addTo(map);
      m.bindTooltip(p.name, { permanent: !!p.label, direction: p.dir || "right", offset: [p.dir === "left" ? -8 : 8, 0], className: "map-tip" + (p.hq ? " hq" : "") });
      m.bindPopup(`<strong>${p.name}</strong><br>${p.note}`);
      return m;
    });
    box.classList.add("ready");
    wrap.querySelectorAll(".pin-link").forEach((b) => b.addEventListener("click", () => {
      const p = MAP_PINS[+b.dataset.pin];
      map.flyTo([p.lat, p.lon], p.hq ? 11 : 10, { duration: 1.2 });
      markers[+b.dataset.pin].openPopup();
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }));
  };

  const logo = (cls = "") => `
    <a href="index.html" class="logo ${cls}" aria-label="${SITE.legalName} – home">
      <img class="logo-mark" src="assets/img/logo-mark.webp" alt="" width="36" height="48">
      <img class="logo-word" src="assets/img/wordmark.png" alt="VisCote' Engineering Solutions Limited" width="190" height="48">
    </a>`;

  /* ---------- Header ---------- */
  const navItems = [
    { key: "home", label: "Home", href: "index.html" },
    { key: "about", label: "About Us", href: "about.html" },
    { key: "services", label: "Services", href: "services.html", children: SERVICES.map((s) => ({ label: s.title, href: `${s.slug}.html` })) },
    { key: "projects", label: "Projects", href: "projects.html" },
    { key: "contact", label: "Contact", href: "contact.html" },
  ];
  const navHTML = navItems.map((n) => {
    const active = n.key === page ? " active" : "";
    if (!n.children) return `<li><a href="${n.href}" class="nav-link${active}"${active ? ' aria-current="page"' : ""}>${n.label}</a></li>`;
    return `<li class="has-sub">
      <a href="${n.href}" class="nav-link${active}">${n.label}</a>
      <button class="sub-toggle" type="button" aria-expanded="false" aria-label="Show ${n.label} menu"><i class="bi bi-chevron-down"></i></button>
      <ul class="sub-menu">${n.children.map((c) => `<li><a href="${c.href}">${c.label}</a></li>`).join("")}</ul>
    </li>`;
  }).join("");

  const header = $("#header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container-xl header-inner">
        ${logo()}
        <nav class="main-nav" aria-label="Main"><ul>${navHTML}</ul></nav>
        <div class="header-contact">
          <a ${waAttrs(phone1)} class="hc-phone"><i class="bi bi-whatsapp"></i><span>${phone1.label}</span></a>
          <a href="mailto:${SITE.email}" class="hc-email"><i class="bi bi-send-fill"></i><span>${SITE.email}</span></a>
          <a href="contact.html" class="btn-brand btn-sm d-none d-xl-inline-flex">Get a Quote</a>
        </div>
        <a href="tel:${phone1.href}" class="call-mini" aria-label="Call ${phone1.label}"><i class="bi bi-telephone-fill"></i></a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu"><span>Menu</span><i class="bi bi-list"></i></button>
      </div>
      <div class="mobile-menu" id="mobile-menu" hidden>
        <ul>${navHTML}</ul>
        <div class="mobile-menu-contact">
          ${SITE.phones.map((p) => `<a ${waAttrs(p)}><i class="bi bi-whatsapp"></i> ${p.label}</a>`).join("")}
          <a href="mailto:${SITE.email}"><i class="bi bi-send-fill"></i> ${SITE.email}</a>
        </div>
      </div>`;
  }

  /* ---------- Callback / quote card ---------- */
  const serviceOptions = SERVICES.map((s) => `<option>${s.title}</option>`).join("") + "<option>Other / not sure</option>";
  /* Keep the Contact page's quote form list in step with SERVICES (so a new service always appears) */
  const cService = document.getElementById("c-service");
  if (cService) cService.innerHTML = `<option value="">Service needed *</option>${serviceOptions}`;
  const callbackCard = (variant = "light") => `
    <div class="callback-card cb-${variant}">
      <div class="callback-head">
        <span class="callback-icon"><img src="assets/img/logo-mark.webp" alt="" width="30" height="40"></span>
        <h2 class="callback-title">Have a Project for Us?</h2>
        <p>Talk to our experts today</p>
        <a ${waAttrs(phone1)} class="callback-link"><i class="bi bi-whatsapp"></i> ${phone1.label}</a>
      </div>
      <form class="site-form" data-type="callback" data-subject="New callback request" novalidate>
        <label class="visually-hidden" for="cb-name-${variant}">Your name</label>
        <input id="cb-name-${variant}" name="name" type="text" placeholder="Your Name *" autocomplete="name" required>
        <label class="visually-hidden" for="cb-phone-${variant}">Phone number</label>
        <input id="cb-phone-${variant}" name="phone" type="tel" placeholder="Phone Number *" autocomplete="tel" required pattern="[0-9\\s+\\-\\(\\)]{7,}">
        <label class="visually-hidden" for="cb-email-${variant}">Email</label>
        <input id="cb-email-${variant}" name="email" type="email" placeholder="Email Address" autocomplete="email">
        <label class="visually-hidden" for="cb-service-${variant}">Service</label>
        <select id="cb-service-${variant}" name="service"><option value="">Service needed</option>${serviceOptions}</select>
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button type="submit" class="btn-brand w-100">Get a Callback</button>
        <p class="form-status" role="status"></p>
        <p class="form-note">By submitting, you agree to be contacted about your enquiry.</p>
      </form>
    </div>`;
  $$("[data-render='callback']").forEach((el) => (el.innerHTML = callbackCard(el.dataset.variant || "light")));

  /* ---------- Cards ---------- */
  const serviceCard = (s, i) => `
    <div class="col-xl-3 col-md-6" data-aos="fade-up" data-aos-delay="${(i % 4) * 100}">
      <article class="service-card">
        <a href="${s.slug}.html" class="card-img" tabindex="-1" aria-hidden="true"><img src="${s.image}" alt="" loading="lazy"></a>
        <p class="eyebrow">${s.short}</p>
        <h3><a href="${s.slug}.html">${s.title}</a></h3>
        <p>${s.summary}</p>
        <a href="${s.slug}.html" class="btn-brand">View This Service <i class="bi bi-arrow-right"></i></a>
      </article>
    </div>`;

  const projectCard = (p, i, cols = "col-lg-4 col-md-6", withText = false) => `
    <div class="${cols} project-item" data-cat="${p.cat}" data-aos="fade-up" data-aos-delay="${(i % 3) * 100}">
      <article class="project-card">
        <a href="${p.image}" class="glightbox card-img" data-gallery="projects" data-title="${p.title}" data-description="${p.place} · ${p.demand}">
          <img src="${p.image}" alt="${p.title}" loading="lazy">
          <span class="loc-pill"><i class="bi bi-geo-alt-fill"></i> ${p.place}</span>
          <span class="zoom" aria-hidden="true"><i class="bi bi-arrows-angle-expand"></i></span>
          ${p.stock ? '<span class="stock-note">Illustrative photo</span>' : ""}
          ${p.gallery ? `<span class="more-photos mono">+${p.gallery.length} photo${p.gallery.length > 1 ? "s" : ""}</span>` : ""}
        </a>
        ${(p.gallery || []).map((g) => `<a href="${g}" class="glightbox" data-gallery="projects" data-title="${p.title}" data-description="${p.place}" hidden aria-hidden="true" tabindex="-1"></a>`).join("")}
        <div class="project-body">
          <span class="tag mono">${p.tag}</span>
          <h3>${p.title}</h3>
          <dl class="record-dl"><dt class="mono">Challenge</dt><dd>${p.demand}</dd><dt class="mono">Our solution</dt><dd>${p.text}</dd></dl>
        </div>
      </article>
    </div>`;

  /* Engineering cross-section for a service */
  const anatomy = (s) => `
    <div class="build">
      <figure class="stack" aria-label="Cross-section of a typical ${s.title.toLowerCase()} build-up">
        ${s.layers.map((l, i) => `<div class="layer l${s.layers.length - i}"><b>${l[0]}</b><em>${l[1]}</em></div>`).join("")}
        <figcaption class="dim mono"><span>Section A–A</span><span>Not to scale</span></figcaption>
      </figure>
      <div>
        <ol class="steps">${s.steps.map((st) => `<li><div><h3>${st[0]}</h3><p>${st[1]}</p></div></li>`).join("")}</ol>
        <p class="fine">Typical build-up shown. The final system is specified for each site.</p>
      </div>
    </div>`;

  const ctaBand = () => `
    <section class="cta-band" data-bar="band">
      <div class="container-xl text-center" data-aos="fade-up">
        <p class="eyebrow light slogan">${SITE.slogan}</p>
        <h2>${SERVICES.map((s) => s.band || s.title).join(" · ")}</h2>
        <a href="contact.html" class="btn-white">Get in Touch With Us <i class="bi bi-arrow-right"></i></a>
        <div class="cta-links">
          <a href="mailto:${SITE.email}"><i class="bi bi-send-fill"></i> ${SITE.email}</a>
          <a ${waAttrs(phone1)}><i class="bi bi-whatsapp"></i> WhatsApp ${phone1.label}</a>
        </div>
      </div>
    </section>`;

  /* Hero slideshow: crossfade every 5 s, each slide with its own slow camera move.
     Stays on the first image when the visitor prefers reduced motion; pauses while the tab is hidden. */
  const startHeroSlides = (root) => {
    const slides = [...root.querySelectorAll(".hero-slide")];
    const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (slides.length < 2 || still) return;
    slides.slice(1).forEach((sl) => { const im = new Image(); im.src = getComputedStyle(sl).getPropertyValue("--img").replace(/^url\(['"]?|['"]?\)$/g, ""); });
    let i = 0;
    const show = (n) => {
      const prev = slides[i];
      prev.classList.remove("is-active"); prev.classList.add("was-active");
      setTimeout(() => prev.classList.remove("was-active"), 1600);
      i = n % slides.length;
      slides[i].classList.remove("was-active"); void slides[i].offsetWidth; slides[i].classList.add("is-active");
    };
    let timer = setInterval(() => show(i + 1), 5000);
    document.addEventListener("visibilitychange", () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(() => show(i + 1), 5000);
    });
  };

  /* ---------- Renderers ---------- */
  const R = {
    "hero": (el) => {
      const h = HOME.hero;
      el.className = "photo-hero";
      const abs = (u) => new URL(u, location.href).href;
      const slides = HOME.heroSlides && HOME.heroSlides.length ? HOME.heroSlides : [{ label: "", wide: HOME.heroImage, tall: HOME.heroImageTall || HOME.heroImage }];
      el.innerHTML = `
        <div class="hero-slides" aria-hidden="true">${slides.map((sl, i) => `<div class="hero-slide${i ? "" : " is-active"}" style="--img:url('${abs(sl.wide)}');--img-tall:url('${abs(sl.tall || sl.wide)}');--pos:${sl.pos || "center"};--tall-pos:${sl.tallPos || "center"}"></div>`).join("")}</div>
        <div class="photo-hero-sheen" aria-hidden="true"></div>
        <div class="container-xl photo-hero-inner">
          <div class="photo-hero-copy">
            <p class="kicker mono">${h.kicker}</p>
            <h1>${h.title}</h1>
            <p class="hero-lead">${h.lead}</p>
            <p class="hero-sub">${h.sub}</p>
            <div class="hero-actions">
              <a href="contact.html" class="btn-brand">Talk To An Engineer <i class="bi bi-arrow-right"></i></a>
              <a href="projects.html" class="btn-outline-light">View Our Projects</a>
            </div>
          </div>
        </div>
        `;
      startHeroSlides(el);
    },
    "finder": (el) => {
      el.innerHTML = `
        <div class="finder">
          <div class="finder-options" role="radiogroup" aria-label="What needs protecting?">
            ${FINDER.map((f, i) => `<button type="button" role="radio" aria-checked="${i === 0}" class="finder-opt${i === 0 ? " on" : ""}" data-i="${i}"><i class="bi ${f.icon}" aria-hidden="true"></i><span>${f.label}</span></button>`).join("")}
          </div>
          <div class="finder-result" aria-live="polite"></div>
        </div>`;
      const out = el.querySelector(".finder-result");
      const show = (i) => {
        const f = FINDER[i], s = svc(f.service), p = f.project && proj(f.project);
        out.innerHTML = `
          <p class="mono finder-k">Recommended service</p>
          <h3>${s.title}</h3>
          <p class="finder-sys"><i class="bi bi-check2-circle"></i> ${f.system}</p>
          ${p ? `<div class="finder-proof">${p.stock ? "" : `<img src="${p.image}" alt="" loading="lazy">`}<div><span class="mono">We've done this</span><strong>${p.title}</strong><small>${p.place}</small></div></div>` : ""}
          <div class="finder-actions">
            <a class="btn-brand" href="contact.html?service=${encodeURIComponent(s.title)}&need=${encodeURIComponent(f.label)}">Request a site survey <i class="bi bi-arrow-right"></i></a>
            <a class="link-arrow" href="${s.slug}.html">About this service <i class="bi bi-arrow-right"></i></a>
          </div>
          <p class="fine">Every site is assessed before a system is specified.</p>`;
      };
      el.querySelectorAll(".finder-opt").forEach((b) => b.addEventListener("click", () => {
        el.querySelectorAll(".finder-opt").forEach((o) => { o.classList.toggle("on", o === b); o.setAttribute("aria-checked", String(o === b)); });
        show(+b.dataset.i);
      }));
      show(0);
    },
    "facts": (el) => {
      const f = HOME.facts, count = (v) => {
        const m = String(v).match(/^(\d+)(.*)$/);
        return `<strong class="fact-num" data-count="${m[1]}" data-suffix="${m[2]}">${v}</strong>`;
      };
      el.innerHTML = `
        <div class="container-xl">
          <h2 data-aos="fade-up">${f.title}</h2>
          <div class="facts-grid">
            <article class="fact fact-reach" data-aos="fade-up">
              ${count(SITE.countries.length)}
              <h3>East African countries</h3>
              <ul>${SITE.countries.map((c) => `<li>${c}</li>`).join("")}</ul>
            </article>
            <article class="fact fact-services" data-aos="fade-up" data-aos-delay="100">
              ${count(SERVICES.length)}
              <h3>Specialist domains</h3>
              <ul>${SERVICES.map((x) => `<li><a href="${x.slug}.html"><i class="bi ${x.icon}" aria-hidden="true"></i> ${x.band}</a></li>`).join("")}</ul>
            </article>
            <article class="fact" data-aos="fade-up">${count(f.experience[0])}<h3>${f.experience[1]}</h3><p>${f.experience[2]}</p></article>
            <article class="fact" data-aos="fade-up" data-aos-delay="100">${count(PROJECTS.length)}<h3>${f.projects[0]}</h3><p>${f.projects[1]}</p></article>
            <article class="fact" data-aos="fade-up" data-aos-delay="200">${count(f.founded[0])}<h3>${f.founded[1]}</h3><p>${f.founded[2]}</p></article>
          </div>
        </div>`;
    },
    "anatomy": (el) => (el.innerHTML = anatomy(svc(el.dataset.service) || SERVICES[0])),
    "coverage": (el) => {
      // Live, zoomable OpenStreetMap (Leaflet) with the six countries shaded and verified pins.
      // The pre-drawn SVG map shows first and stays if the map library or tiles can't load.
      el.innerHTML = `
        <div class="live-map" id="live-map" role="region" aria-label="Interactive map of VisCote' head office and project sites">
          <img class="map-fallback" src="assets/img/coverage-map.svg${ASSET_V}" alt="Map of East Africa with Kenya, Uganda, Tanzania, Rwanda, Somalia and Ethiopia highlighted and VisCote' sites marked" loading="lazy">
        </div>
        <div>
          <ul class="legend">${MAP_PINS.map((p, i) => `<li><button type="button" class="pin-link" data-pin="${i}"><span class="dot ${p.hq ? "hq" : ""}"></span><span><strong>${p.name}</strong><small>${p.note}</small></span></button></li>`).join("")}</ul>
          <p class="map-countries mono">Active in ${SITE.countries.join(" · ")}</p>
        </div>`;
      loadLeaflet(() => initMap(el));
    },
    "project-groups": (el) => {
      el.innerHTML = PROJECT_SECTORS.map((g) => {
        const items = PROJECTS.filter((p) => p.sector === g.key);
        return `
        <section class="sector-panel" data-sector="${g.key}" aria-labelledby="sec-${g.key}">
          <header class="sector-head"><h2 id="sec-${g.key}">${g.title}</h2><i class="bi ${g.icon}" aria-hidden="true"></i></header>
          <div class="row g-4">${items.map((p, i) => projectCard(p, i, "col-md-6", true)).join("")}</div>
        </section>`;
      }).join("");
    },
    "capabilities": (el) => (el.innerHTML = `
      <div class="cap-card">
        <h2 class="mono"><i class="bi bi-layers"></i> Systems we apply</h2>
        <ul>${SERVICES.map((s) => `<li><a href="${s.slug}.html">${s.title}</a><span>${s.short}</span></li>`).join("")}
          <li><a href="resin-flooring.html">Antistatic / ESD flooring</a><span>Laboratories & sensitive equipment</span></li>
          <li><a href="paint-works.html">Sports court coating</a><span>Courts & line marking</span></li>
        </ul>
        <div class="cap-cta"><p>Need a system specified for your floor, roof or structure?</p><a href="contact.html" class="btn-brand w-100"><i class="bi bi-clipboard-check"></i> Request a site survey</a></div>
      </div>`),
    "intro": (el) => (el.innerHTML = `<h2>${HOME.introTitle}</h2><p class="lead-text">${HOME.introText}</p>`),
    "feature": (el) => {
      const f = HOME.feature;
      el.innerHTML = `
        <div class="col-lg-6" data-aos="fade-up">
          <h2>${f.title}</h2>
          <p class="lead-text">${f.text}</p>
          <a href="${f.slug}.html" class="btn-brand">Learn More <i class="bi bi-arrow-right"></i></a>
        </div>
        <div class="col-lg-6" data-aos="fade-up" data-aos-delay="150"><figure class="photo-fig"><div class="media-frame"><img src="${f.image}" alt="Self-levelling blue epoxy floor at SPIRO Headquarters, Mombasa Road, Nairobi" loading="lazy"></div><figcaption class="photo-cap">Self-levelling blue epoxy floor at SPIRO Headquarters, Mombasa Road, Nairobi</figcaption></figure></div>`;
    },
    "stats": (el) => (el.innerHTML = HOME.stats.map((s) => `
      <div class="col-6 col-lg-3"><div class="stat"><span class="stat-num" data-count="${s.value}" data-suffix="${s.suffix}">${s.value}${s.suffix}</span><span class="stat-label">${s.label}</span></div></div>`).join("")),
    "services": (el) => {
      const limit = +el.dataset.limit || SERVICES.length;
      const skip = el.dataset.skip;
      el.innerHTML = SERVICES.filter((s) => s.slug !== skip).slice(0, limit).map(serviceCard).join("");
    },
    "projects": (el) => {
      const limit = +el.dataset.limit || PROJECTS.length;
      el.innerHTML = PROJECTS.slice(0, limit).map((p, i) => projectCard(p, i)).join("");
    },
    "project-filters": (el) => {
      el.innerHTML = `<button type="button" class="active" data-filter="*" aria-pressed="true">All Projects</button>` +
        PROJECT_FILTERS.filter((f) => PROJECTS.some((p) => p.cat === f.key)).map((f) => `<button type="button" data-filter="${f.key}" aria-pressed="false">${f.label}</button>`).join("");
    },
    "band": (el) => {
      const b = HOME.band;
      el.innerHTML = `
        <div class="container-xl">
          <div class="row g-5 align-items-center">
            <div class="col-lg-7" data-aos="fade-up">
              <p class="eyebrow light">Our Vision & Philosophy</p>
              <h2 class="display-title">${b.title}</h2>
              <p class="band-lead">${b.text}</p>
              <span class="divider"></span>
              <blockquote><p>“${b.quote}”</p><footer>${b.author}</footer></blockquote>
            </div>
            <div class="col-lg-5" data-aos="fade-up" data-aos-delay="150">${callbackCard("band")}</div>
          </div>
        </div>`;
    },
    "partners": (el) => (el.innerHTML = PARTNERS.map((p) => `<li>${p}</li>`).join("")),
    "countries": (el) => (el.innerHTML = SITE.countries.map((c) => `<li><i class="bi bi-geo-alt-fill"></i> ${c}</li>`).join("")),
    "directors": (el) => (el.innerHTML = DIRECTORS.map((d, i) => `
      <div class="col-lg-6" data-aos="fade-up" data-aos-delay="${i * 100}">
        <article class="director">
          <div><h3>${d.name}</h3><p class="role">${d.role}</p><p>${d.bio}</p></div>
        </article>
      </div>`).join("")),
    "service-blocks": (el) => (el.innerHTML = SERVICES.map((s, i) => `
      <div class="row g-5 align-items-center service-block ${i % 2 ? "flex-lg-row-reverse" : ""}" id="${s.slug}">
        <div class="col-lg-6" data-aos="fade-up"><div class="media-frame"><img src="${s.image}" alt="${s.title}" loading="lazy"></div></div>
        <div class="col-lg-6" data-aos="fade-up" data-aos-delay="100">
          <p class="eyebrow"><i class="bi ${s.icon}"></i> ${s.short}</p>
          <h2>${s.title}</h2>
          <p class="lead-text">${s.intro[0]}</p>
          <ul class="check-list">${s.benefits.slice(0, 4).map((b) => `<li><i class="bi bi-check2-circle"></i> ${b[0]}</li>`).join("")}</ul>
          <a href="${s.slug}.html" class="btn-brand">View This Service <i class="bi bi-arrow-right"></i></a>
        </div>
      </div>`).join("")),
    "contact-info": (el) => (el.innerHTML = `
      <li><span class="ci-icon"><i class="bi bi-whatsapp"></i></span><div><strong>WhatsApp us</strong>${SITE.phones.map((p) => `<a ${waAttrs(p)}>${p.label}</a>`).join("")}</div></li>
      <li><span class="ci-icon"><i class="bi bi-send-fill"></i></span><div><strong>Email us</strong><a href="mailto:${SITE.email}">${SITE.email}</a></div></li>
      <li><span class="ci-icon"><i class="bi bi-geo-alt-fill"></i></span><div><strong>Visit us</strong><span>${SITE.office.join("<br>")}</span><span class="muted">${SITE.postal}</span></div></li>${SITE.linkedin ? `
      <li><span class="ci-icon"><i class="bi bi-linkedin"></i></span><div><strong>Follow us</strong><a href="${SITE.linkedin}" target="_blank" rel="noopener">VisCote' on LinkedIn</a></div></li>` : ""}${SITE.hours ? `
      <li><span class="ci-icon"><i class="bi bi-clock-fill"></i></span><div><strong>Working hours</strong><span>${SITE.hours}</span></div></li>` : ""}`),
    "cta-band": (el) => (el.outerHTML = ctaBand()),
  };

  /* Service detail pages (resin-flooring.html, waterproofing.html, ...) */
  const detail = $("[data-render='service-detail']");
  if (detail) {
    const s = svc(detail.dataset.slug) || SERVICES[0]; // title and description are in the page itself
    $$(".nav-link").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "services.html"));
    const rel = (s.projects || []).map(proj).filter(Boolean);
    detail.innerHTML = `
      <section class="section detail-intro">
        <div class="container-xl">
          <div class="row g-5 align-items-center">
            <div class="col-lg-6" data-aos="fade-up"><figure class="photo-fig"><div class="media-frame tall"><img src="${s.image}" alt="${s.imageCaption || s.title}"></div>${s.imageCaption ? `<figcaption class="photo-cap">${s.imageCaption}</figcaption>` : ""}</figure></div>
            <div class="col-lg-6" data-aos="fade-up" data-aos-delay="100">
              <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <i class="bi bi-chevron-right"></i> <a href="services.html">Services</a> <i class="bi bi-chevron-right"></i> <span>${s.title}</span></nav>
              <p class="eyebrow"><i class="bi ${s.icon}"></i> ${s.short}</p>
              <h1>${s.heading}</h1>
              ${s.intro.map((p) => `<p class="lead-text">${p}</p>`).join("")}
              <a href="contact.html" class="btn-brand">Request a Quote <i class="bi bi-arrow-right"></i></a>
            </div>
          </div>
        </div>
      </section>
      <div data-render="info-bar"></div>
      <section class="section text-center" data-bar="services">
        <div class="container-xl narrow" data-aos="fade-up"><h2>${s.subTitle}</h2><p class="lead-text">${s.subText}</p></div>
        ${s.wide ? `<div class="container-xl mt-5" data-aos="fade-up"><div class="media-frame wide"><img src="${s.wide}" alt="" loading="lazy"></div></div>` : ""}
      </section>
      <section class="section pt-0 anatomy-wrap">
        <div class="container-xl">
          <div class="split-head" data-aos="fade-up"><div><span class="eyebrow">How we build it</span><h2>Anatomy of a ${s.anatomyTitle || "system"}</h2></div><p>“${s.quote}”</p></div>
          <div data-aos="fade-up">${anatomy(s)}</div>
        </div>
      </section>
      <section class="section pt-0">
        <div class="container-xl">
          <div class="row g-5 align-items-center">
            ${s.side ? `<div class="col-lg-5" data-aos="fade-up"><figure class="photo-fig"><div class="media-frame"><img src="${s.side}" alt="${s.sideCaption || ""}" loading="lazy"></div>${s.sideCaption ? `<figcaption class="photo-cap">${s.sideCaption}</figcaption>` : ""}</figure></div>` : ""}
            <div class="${s.side ? "col-lg-7" : "col-lg-9"}" data-aos="fade-up" data-aos-delay="100">
              <h2 class="h-md">${s.benefitsTitle}</h2>
              <p>${s.benefitsIntro}</p>
              <ol class="num-list">${s.benefits.map((b) => `<li><strong>${b[0]}:</strong> ${b[1]}</li>`).join("")}</ol>
              <a href="contact.html" class="btn-brand">Talk To An Expert <i class="bi bi-arrow-right"></i></a>
            </div>
          </div>
        </div>
      </section>
      ${rel.length ? `<section class="section soft" data-bar="projects">
        <div class="container-xl">
          <div class="section-head" data-aos="fade-up"><h2>Related Projects</h2><a href="projects.html" class="link-arrow">All projects <i class="bi bi-arrow-right"></i></a></div>
          <div class="row g-4 justify-content-center">${rel.map((p, i) => projectCard(p, i)).join("")}</div>
        </div>
      </section>` : ""}
      <section class="section">
        <div class="container-xl">
          <div class="section-head" data-aos="fade-up"><h2>Other Services</h2></div>
          <div class="row g-4 justify-content-center" data-render="services" data-skip="${s.slug}"></div>
        </div>
      </section>
      <div data-render="cta-band"></div>`;
  }

  // run renderers (the detail template above adds its own hooks first)
  Object.keys(R).forEach((k) => $$(`[data-render='${k}']`).forEach((el) => R[k](el)));

  /* ---------- Floating info bar ---------- */
  $$("[data-render='info-bar']").forEach((el) => {
    el.removeAttribute("data-render");
    el.className = "info-bar-wrap";
    el.innerHTML = `
      <div class="container-xl">
        <div class="info-bar">
          <div class="info-badge">
            <span class="badge-mark"><img src="assets/img/logo-mark.webp" alt="" width="22" height="29"></span>
            <span><strong>Since ${SITE.founded.split(" ")[1]}</strong><small>Nairobi, Kenya</small></span>
          </div>
          <p class="info-msg" aria-live="polite">${BAR_MESSAGES.default}</p>
          <a ${waAttrs(phone1)} class="btn-brand"><i class="bi bi-whatsapp"></i> ${phone1.label}</a>
        </div>
      </div>`;
  });

  /* Simple text fills: <span data-site="email"></span> */
  $$("[data-site]").forEach((el) => {
    const v = SITE[el.dataset.site];
    if (v !== undefined) el.textContent = Array.isArray(v) ? v.join(", ") : v;
  });
  $$("iframe[data-map]").forEach((f) => (f.src = SITE.mapEmbed));
  $$("a[data-map-link]").forEach((a) => (a.href = SITE.mapLink));

  /* ---------- Footer ---------- */
  const footer = $("#footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container-xl">
        <div class="row g-5 footer-top">
          <div class="col-lg-4">
            ${logo("footer-logo")}
            <p class="footer-tagline">${SITE.tagline}</p>
            <div class="footer-icons">
              <a href="mailto:${SITE.email}" aria-label="Email us"><i class="bi bi-envelope-fill"></i></a>
              <a href="tel:${phone1.href}" aria-label="Call us"><i class="bi bi-telephone-fill"></i></a>
              <a ${waAttrs(phone1)}><i class="bi bi-whatsapp"></i></a>
              <a href="${SITE.mapLink}" aria-label="Find us on the map" target="_blank" rel="noopener"><i class="bi bi-geo-alt-fill"></i></a>
              ${SITE.linkedin ? `<a href="${SITE.linkedin}" aria-label="VisCote' on LinkedIn" target="_blank" rel="noopener"><i class="bi bi-linkedin"></i></a>` : ""}
            </div>
          </div>
          <div class="col-lg-3 col-md-4">
            <h4>Head Office</h4>
            <p>${SITE.office.join("<br>")}<br><span class="muted">${SITE.postal}</span></p>
          </div>
          <div class="col-lg-3 col-md-4">
            <h4>Services</h4>
            <ul>${SERVICES.map((s) => `<li><a href="${s.slug}.html">${s.title}</a></li>`).join("")}</ul>
          </div>
          <div class="col-lg-2 col-md-4">
            <h4>Company</h4>
            <ul>${navItems.filter((n) => n.key !== "services").map((n) => `<li><a href="${n.href}"${n.key === page ? ' class="active"' : ""}>${n.label}</a></li>`).join("")}</ul>
          </div>
        </div>
        <div class="footer-bottom">
          <a href="mailto:${SITE.email}">${SITE.email}</a>
          <span>WhatsApp ${SITE.phones.map((p) => `<a ${waAttrs(p)}>${p.label}</a>`).join(" / ")}</span>
          <span>${SITE.office[0]}, Nairobi</span>
          <span>© ${new Date().getFullYear()} ${SITE.legalName}</span>
        </div>
      </div>`;
  }

  // floating WhatsApp chat (first number); shows only the icon on phones
  document.body.insertAdjacentHTML("beforeend", `<a href="${waHref(phone1)}" class="wa-chat" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><i class="bi bi-whatsapp"></i><span>Chat on WhatsApp</span></a>`);

  // back-to-top
  document.body.insertAdjacentHTML("beforeend", `<a href="#" class="to-top" aria-label="Back to top"><i class="bi bi-arrow-up-short"></i></a>`);
})();
