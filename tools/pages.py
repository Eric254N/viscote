"""Builds every HTML page from one shared head and script block.

Run from the site folder:  python tools/pages.py
Text, services, projects and contact details live in assets/js/data.js;
the header, footer, cards and service pages are rendered by assets/js/layout.js.
"""
import re
import json
from pathlib import Path
import hashlib

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://viscoteengineering.co.ke"  # update after the first deploy / when a custom domain is added
NAME = "VisCote' Engineering Solutions Limited"  # full name shown by Google next to the logo

# Version tag for CSS/JS links. Assets are cached for a week (vercel.json), so the tag
# changes whenever their contents change and returning visitors get the new files.
_assets = ["assets/css/style.css", "assets/js/data.js", "assets/js/layout.js", "assets/js/main.js",
           "assets/img/coverage-map.svg", "assets/data/served-countries.geojson", "tools/build_dist.py"]
V = hashlib.sha1(b"".join((ROOT / a).read_bytes() for a in _assets)).hexdigest()[:8]

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#0c1e3a">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{name}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{site}/assets/img/share-card-v4.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/img/icon-192.png">
  <link rel="apple-touch-icon" href="/assets/img/icon-192.png">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap-grid.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/glightbox@3.3.1/dist/css/glightbox.min.css" rel="stylesheet">
  <link href="assets/css/style.css?v={v}" rel="stylesheet">
{extra_head}</head>
"""

TAIL = """
  <footer id="footer">
    <!-- Plain links for search engines; layout.js replaces them with the full footer -->
    <nav aria-label="Pages"><a href="index.html">Home</a> <a href="about.html">About Us</a> <a href="services.html">Services</a> <a href="projects.html">Projects</a> <a href="contact.html">Contact</a></nav>
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/aos@2.3.4/dist/aos.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/glightbox@3.3.1/dist/js/glightbox.min.js"></script>
  <script src="assets/js/data.js?v={v}"></script>
  <script src="assets/js/layout.js?v={v}"></script>
  <script src="assets/js/main.js?v={v}"></script>
</body>
</html>
""".replace("{v}", V)

# Tells Google the site name, logo and business details (home page only, as Google asks).
# Proves to Google Search Console that Eric's account owns the site. Keep it: removing it ends his access.
GOOGLE_VERIFY = '  <meta name="google-site-verification" content="eSh6PZqf25hyb8-ZfOhOmXiNbWGIYYuFaHO8duS2Tik">\n'
SCHEMA = '  <script type="application/ld+json">\n' + json.dumps({"@context": "https://schema.org", "@graph": [
    {"@type": "WebSite", "@id": f"{SITE_URL}/#website", "url": f"{SITE_URL}/", "name": NAME,
     "alternateName": ["VisCote Engineering Solutions Limited", "VisCote' Engineering Solutions", "VisCote", "viscoteengineering.co.ke"],
     "publisher": {"@id": f"{SITE_URL}/#company"}},
    {"@type": "GeneralContractor", "@id": f"{SITE_URL}/#company", "name": NAME, "alternateName": "VisCote",
     "url": f"{SITE_URL}/", "logo": f"{SITE_URL}/assets/img/logo-full.png", "image": f"{SITE_URL}/assets/img/share-card-v4.jpg",
     "slogan": "Engineering reimagined", "foundingDate": "2023-07", "email": "info@viscoteengineering.co.ke",
     "telephone": ["+254707324537", "+254705360851"],
     "sameAs": ["https://www.linkedin.com/company/viscote-engineering-solutions-limited/"],
     "address": {"@type": "PostalAddress", "streetAddress": "Vision Plaza, Mombasa Road", "addressLocality": "Nairobi", "addressCountry": "KE"},
     "areaServed": ["Kenya", "Uganda", "Tanzania", "Rwanda", "Somalia", "Ethiopia"]},
]}, indent=1) + "\n  </script>\n"

FILTERS = """
          <div class="filter-bar" data-target="#project-grid" data-render="project-filters" role="group" aria-label="Filter projects"></div>"""

PAGES = {
"index": ("home", NAME,
  "VisCote' Engineering Solutions Limited delivers resin flooring, industrial concrete flooring and special screeds, waterproofing systems and premium paint works across Kenya and East Africa.",
  """
    <section data-render="hero" aria-label="Introduction"></section>

    <section class="section facts-section" data-render="facts"></section>

    <div data-render="info-bar"></div>

    <section class="section" id="services" data-bar="services">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">What we do</span><h2>Four specialist domains</h2></div>
          <p>Highly advanced technical applications in construction chemicals, delivered to international best practice.</p>
        </div>
        <div class="row g-5 justify-content-center" data-render="services"></div>
      </div>
    </section>

    <section class="section" id="finder" data-bar="services">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">System finder</span><h2>What needs protecting?</h2></div>
          <p>Pick the area and see which VisCote' service fits, with a project where we have done it before.</p>
        </div>
        <div data-render="finder" data-aos="fade-up"></div>
      </div>
    </section>

    <section class="section soft" data-bar="services">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">How we build it</span><h2>Anatomy of a resin floor</h2></div>
          <p>A floor is only as good as the layer beneath it. Every VisCote' system starts with surface preparation, then is built up coat by coat.</p>
        </div>
        <div data-render="anatomy" data-service="resin-flooring" data-aos="fade-up"></div>
      </div>
    </section>

    <section class="section" id="projects" data-bar="projects">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">Project records</span><h2>Proven where failure is not an option</h2></div>
          <p>From VisCote's own portfolio, with the conditions each system had to meet. <a href="projects.html" class="link-arrow">All projects <i class="bi bi-arrow-right"></i></a></p>
        </div>
        <div class="row g-4 justify-content-center" data-render="projects" data-limit="6"></div>
      </div>
    </section>

    <section class="section coverage" data-bar="team">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">Where we work</span><h2>From Nairobi across East Africa</h2></div>
          <p>Our operations director leads cross-border delivery into five other East African countries.</p>
        </div>
        <div class="map" data-render="coverage" data-aos="fade-up"></div>
      </div>
    </section>

    <section class="band" data-render="band" data-bar="band"></section>

    <section class="partners" aria-labelledby="partners-title">
      <div class="container-xl">
        <div class="section-title" data-aos="fade-up">
          <p class="eyebrow">Key Stakeholders & Partners</p>
          <h2 id="partners-title" class="h-md">We Work With Top-Tier Manufacturers</h2>
          <p>Our work relies on leading material manufacturers and regulatory authorities to guarantee quality.</p>
        </div>
        <ul class="partner-list" data-render="partners" data-aos="fade-up"></ul>
      </div>
    </section>
"""),

"about": ("about", f"About Us | {NAME}",
  "Founded in July 2023, VisCote' Engineering Solutions is led by Eng. Erick Ngesa and Nicholas Omondi and operates across six East African countries.",
  """
    <section class="page-head">
      <div class="container-xl" data-aos="fade-up">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <i class="bi bi-chevron-right"></i> <span>About Us</span></nav>
        <p class="eyebrow">Who We Are</p>
        <h1>About VisCote' Engineering Solutions Limited</h1>
        <p class="page-sub">Engineering reimagined for East Africa</p>
      </div>
    </section>

    <section class="section pt-0" data-bar="default">
      <div class="container-xl">
        <div class="row g-5 align-items-center">
          <div class="col-lg-6" data-aos="fade-up">
            <p class="lead-text"><strong>VisCote' Engineering Solutions Limited</strong> was founded in July 2023 by two partners, Eng. Erick Ngesa and Mr. Nicholas Omondi.</p>
            <p class="lead-text">We push the limits of engineering in the construction chemical industry through rigorous adherence to international best practice, robust field application techniques and ongoing research and innovation. Guided by our slogan, <em>Engineering reimagined</em>, we approach every challenge with creative, high-performance solutions.</p>
            <div class="vision-box mt-4">
              <h3>Our Vision & Philosophy</h3>
              <p>To redefine expectations in the construction chemical field by delivering flawless specialised applications, building enduring stakeholder trust, and engineering resilient solutions that withstand the test of time and environment.</p>
            </div>
          </div>
          <div class="col-lg-6" data-aos="fade-up" data-aos-delay="150"><figure class="photo-fig"><div class="media-frame collage"><img src="assets/img/about-process-v2.webp" width="1600" height="900" alt="Four stages of floor coating work: grinding around a column, sealing an edge by brush, machine grinding a concrete floor, and rolling on a dark glossy coating"></div><figcaption class="photo-cap">From preparation to finish: edge grinding, brush sealing, floor grinding and rolling on the coating (illustrative photos)</figcaption></figure></div>
        </div>
      </div>
    </section>

    <div data-render="info-bar"></div>

    <section class="section facts-section" data-render="facts"></section>

    <section class="section" data-bar="team">
      <div class="container-xl">
        <div class="section-title" data-aos="fade-up">
          <p class="eyebrow">Leadership</p>
          <h2>Company Directors</h2>
          <p>Experienced engineers and industry specialists who lead every project personally.</p>
        </div>
        <div class="row g-4" data-render="directors"></div>
      </div>
    </section>

    <section class="section soft" data-bar="services">
      <div class="container-xl">
        <div class="section-title" data-aos="fade-up">
          <p class="eyebrow">How We Work</p>
          <h2>What Sets Us Apart</h2>
        </div>
        <div class="row g-4">
          <div class="col-lg-4 col-md-6" data-aos="fade-up"><div class="value-card"><i class="bi bi-patch-check"></i><h3>International Best Practice</h3><p>Every system is specified and applied to recognised international standards and manufacturer guidelines.</p></div></div>
          <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="100"><div class="value-card"><i class="bi bi-tools"></i><h3>Robust Field Application</h3><p>Robust field application techniques, careful surface preparation and close supervision on site.</p></div></div>
          <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="200"><div class="value-card"><i class="bi bi-lightbulb"></i><h3>Research & Innovation</h3><p>We keep up with new materials and methods so clients get solutions that perform for longer.</p></div></div>
        </div>
      </div>
    </section>

    <section class="section coverage" data-bar="team">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">Where we work</span><h2>From Nairobi across East Africa</h2></div>
          <p>Our operations director leads cross-border delivery into five neighbouring countries.</p>
        </div>
        <div class="map" data-render="coverage" data-aos="fade-up"></div>
      </div>
    </section>

    <section class="partners" aria-labelledby="partners-title">
      <div class="container-xl">
        <div class="section-title" data-aos="fade-up">
          <p class="eyebrow">Key Stakeholders & Partners</p>
          <h2 id="partners-title" class="h-md">Trusted Manufacturers & Authorities</h2>
        </div>
        <ul class="partner-list" data-render="partners" data-aos="fade-up"></ul>
      </div>
    </section>

    <div data-render="cta-band"></div>
"""),

"services": ("services", f"Our Services | {NAME}",
  "Resin flooring, industrial concrete flooring and special screeds, waterproofing systems and premium paint works for industrial, commercial and infrastructure projects.",
  """
    <section class="page-head">
      <div class="container-xl" data-aos="fade-up">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <i class="bi bi-chevron-right"></i> <span>Services</span></nav>
        <p class="eyebrow">What We Do</p>
        <h1>Our Services</h1>
        <p class="page-sub">Specialist Construction Chemical Applications</p>
        <p class="lead-text">We provide highly advanced technical applications across four core domains, for industry, institutions and public infrastructure.</p>
      </div>
    </section>

    <div data-render="info-bar"></div>

    <section class="section pt-4" data-bar="services">
      <div class="container-xl" data-render="service-blocks"></div>
    </section>

    <section class="section soft" id="finder" data-bar="services">
      <div class="container-xl">
        <div class="split-head" data-aos="fade-up">
          <div><span class="eyebrow">System finder</span><h2>What needs protecting?</h2></div>
          <p>Pick the area and see which VisCote' service fits, with a project where we have done it before.</p>
        </div>
        <div data-render="finder" data-aos="fade-up"></div>
      </div>
    </section>


    <section class="section soft" data-bar="projects">
      <div class="container-xl">
        <div class="section-head" data-aos="fade-up">
          <div><p class="eyebrow">Featured Projects</p><h2>See Our Work</h2></div>
          <a href="projects.html" class="link-arrow">All projects <i class="bi bi-arrow-right"></i></a>
        </div>
        <div class="row g-4 justify-content-center" data-render="projects" data-limit="3"></div>
      </div>
    </section>

    <div data-render="cta-band"></div>
"""),

"service": ("services", f"Services | {NAME}",
  "Specialist resin flooring, concrete floors and screeds, waterproofing and paint works by VisCote' Engineering Solutions.",
  """
    <section class="section"><div class="container-xl"><h1>Our Services</h1><p class="lead-text">This page has moved. <a href="services.html">See all services</a>.</p></div></section>
"""),

"projects": ("projects", f"Projects | {NAME}",
  "Flooring, deck coating and waterproofing projects by VisCote' for hospitals, factories, laboratories, showrooms and bridges across East Africa.",
  """
    <section class="page-head">
      <div class="container-xl" data-aos="fade-up">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <i class="bi bi-chevron-right"></i> <span>Projects</span></nav>
        <p class="eyebrow">Featured Work</p>
        <h1>Our Projects</h1>
        <p class="page-sub">Proven In Hospitals, Factories, Labs &amp; Bridges</p>
        <p class="lead-text">A selection of flooring, waterproofing and coating projects delivered for public, institutional and private clients.</p>
      </div>
    </section>

    <div data-render="info-bar"></div>

    <section class="section pt-4" data-bar="projects">
      <div class="container-xl">""" + FILTERS + """
        <div class="projects-layout">
          <div id="project-grid" data-render="project-groups"></div>
          <aside data-render="capabilities" aria-label="Project capabilities"></aside>
        </div>
        <p class="empty-note text-center muted" hidden>No projects in this category yet.</p>
      </div>
    </section>

    <div data-render="cta-band"></div>
"""),

"contact": ("contact", f"Contact Us | {NAME}",
  "Call +254 707 324 537 or +254 705 360 851, email info@viscoteengineering.co.ke, or visit us at Vision Plaza, Mombasa Road, Nairobi.",
  """
    <section class="section">
      <div class="container-xl">
        <div class="row g-5">
          <div class="col-lg-5" data-aos="fade-up">
            <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> <i class="bi bi-chevron-right"></i> <span>Contact</span></nav>
            <p class="eyebrow">Get In Touch</p>
            <h1>Contact Us</h1>
            <p class="page-sub">Let's Talk</p>
            <p class="lead-text">Tell us about your floor, roof, basement or facade. We respond quickly with expert advice and a clear quotation.</p>
            <ul class="contact-list" data-render="contact-info"></ul>
          </div>
          <div class="col-lg-7" data-aos="fade-up" data-aos-delay="150">
            <div class="contact-form-card">
              <h2>Request a Quote</h2>
              <p class="muted">Fields marked * are required.</p>
              <form class="site-form" data-type="quote" data-subject="New quote request" novalidate>
                <div><label class="visually-hidden" for="c-name">Your name</label><input id="c-name" name="name" type="text" placeholder="Your Name *" autocomplete="name" required></div>
                <div><label class="visually-hidden" for="c-company">Company</label><input id="c-company" name="company" type="text" placeholder="Company / Organisation" autocomplete="organization"></div>
                <div><label class="visually-hidden" for="c-email">Email</label><input id="c-email" name="email" type="email" placeholder="Email Address *" autocomplete="email" required></div>
                <div><label class="visually-hidden" for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" placeholder="Phone Number *" autocomplete="tel" required pattern="[0-9\\s+\\-\\(\\)]{7,}"></div>
                <div><label class="visually-hidden" for="c-service">Service</label>
                  <select id="c-service" name="service" required>
                    <option value="">Service needed *</option>
                    <option>Resin & Cementitious Flooring</option>
                    <option>Industrial Concrete Flooring & Special Screeds</option>
                    <option>Waterproofing Systems</option>
                    <option>Premium Paint Works</option>
                    <option>Other / not sure</option>
                  </select></div>
                <div><label class="visually-hidden" for="c-location">Project location</label><input id="c-location" name="location" type="text" placeholder="Project Location"></div>
                <div class="full"><label class="visually-hidden" for="c-message">Message</label><textarea id="c-message" name="message" placeholder="Tell us about your project (area, timeline, current condition) *" required minlength="10"></textarea></div>
                <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
                <div class="full"><button type="submit" class="btn-brand w-100">Send Message <i class="bi bi-send"></i></button></div>
                <p class="form-status full" role="status"></p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section pt-0">
      <div class="container-xl" data-aos="fade-up">
        <div class="map-frame"><iframe data-map title="Map showing Vision Plaza, Mombasa Road, Nairobi" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
        <p class="mt-3 muted"><i class="bi bi-geo-alt-fill"></i> Vision Plaza, Mombasa Road, Nairobi · <a data-map-link href="#" target="_blank" rel="noopener">Open larger map</a></p>
      </div>
    </section>
"""),

"404": ("", f"Page Not Found | {NAME}", "The page you are looking for could not be found.",
  """
    <section class="section text-center">
      <div class="container-xl narrow">
        <p class="eyebrow">Error 404</p>
        <h1>We Couldn't Find That Page</h1>
        <p class="lead-text">The link may be broken or the page may have moved.</p>
        <a href="index.html" class="btn-brand">Back to Home <i class="bi bi-arrow-right"></i></a>
      </div>
    </section>
"""),
}

# One real page per service, so each can appear in Google under its own address.
# The heading and text here are what a crawler sees first; layout.js then draws the full page from data.js.
SERVICE_PAGES = {
    "resin-flooring": ("Epoxy & Resin Flooring in Kenya", "Cementitious & Resin Flooring Systems",
        "Self-levelling epoxy, polyurethane and antistatic floors for factories, warehouses, laboratories, pharmaceutical plants and showrooms in Kenya and East Africa."),
    "concrete-flooring": ("Industrial Concrete Flooring in Kenya", "Industrial Concrete Flooring & Special Screeds",
        "Power-floated industrial concrete floors, levelling screeds and special screeds for warehouses, factories and commercial buildings in Kenya and East Africa."),
    "waterproofing": ("Waterproofing Systems in Kenya", "Waterproofing Systems For Every Structure",
        "Waterproofing for bridge decks, basements, roof slabs and water or chemical tanks in Kenya and East Africa, by VisCote' Engineering Solutions."),
    "paint-works": ("Paint Works in Kenya", "Premium Paint Works & Protective Coatings",
        "Commercial, structural, protective and decorative paint works, plus sports court coating and line marking, in Kenya and East Africa."),
}
_slugs = re.findall(r'^    slug: "([^"]+)"', (ROOT / "assets/js/data.js").read_text(encoding="utf-8"), re.M)
assert set(_slugs) == set(SERVICE_PAGES), "SERVICES in data.js and SERVICE_PAGES must list the same services"
for slug, (title, heading, desc) in SERVICE_PAGES.items():
    PAGES[slug] = ("services", f"{title} | {NAME}", desc, f"""
    <div data-render="service-detail" data-slug="{slug}">
      <section class="section"><div class="container-xl"><h1>{heading}</h1><p class="lead-text">{desc}</p></div></section>
    </div>
""")

# Old links such as service?s=waterproofing go to the new page; the old address itself stays out of Google.
OLD_SERVICE = """
  <meta name="robots" content="noindex">
  <script>
    (function () {
      var s = new URLSearchParams(location.search).get("s"), ok = %s;
      location.replace(ok.indexOf(s) > -1 ? s + ".html" : "services.html");
    })();
  </script>""" % json.dumps(list(SERVICE_PAGES))

# Breadcrumb labels for Google: the same path the visitor sees at the top of each page.
CRUMBS = {"about": "About Us", "services": "Our Services", "projects": "Our Projects", "contact": "Contact Us"}
def breadcrumbs(key):
    if key in CRUMBS:
        path = [(key, CRUMBS[key])]
    elif key in SERVICE_PAGES:
        path = [("services", CRUMBS["services"]), (key, SERVICE_PAGES[key][1])]
    else:
        return ""
    items = [{"@type": "ListItem", "position": n, "name": name, "item": f"{SITE_URL}/{slug}"}
             for n, (slug, name) in enumerate([("", "Home"), *path], 1)]
    data = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items}
    return '  <script type="application/ld+json">' + json.dumps(data) + "</script>\n"

for key, (nav, title, desc, body) in PAGES.items():
    url = SITE_URL + ("/" if key == "index" else f"/{key}")
    head = HEAD.format(title=title.replace('"', "&quot;"), desc=desc.replace('"', "&quot;"), url=url, name=NAME,
                       site=SITE_URL, v=V, extra_head=GOOGLE_VERIFY + SCHEMA if key == "index" else OLD_SERVICE if key == "service" else breadcrumbs(key))
    html = f'{head}<body data-page="{nav}">\n  <a class="skip-link" href="#main">Skip to content</a>\n  <header id="header"></header>\n\n  <main id="main">\n{body}\n  </main>\n{TAIL}'
    (ROOT / f"{key}.html").write_text(html, encoding="utf-8")
    print("wrote", f"{key}.html")

# sitemap + robots for search engines
pages = [k for k in PAGES if k not in ("404", "service")]
links = "\n".join(f"  <url><loc>{SITE_URL}/{'' if k == 'index' else k}</loc></url>" for k in pages)
(ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{links}\n</urlset>\n', encoding="utf-8")
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n", encoding="utf-8")
print("wrote sitemap.xml, robots.txt")
