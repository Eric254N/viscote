# VisCote' Engineering Solutions website: project report

**Date:** 13 December 2026
**Folder:** `construction-website/`
**Status:** live.
- **Website (Cloudflare Pages):** https://viscoteengineering.co.ke. It moved from Vercel on 19 Dec 2026; see section 11.
- **Hugging Face Space:** https://huggingface.co/spaces/joe254h/viscote-engineering (displays the live site)

---

## 1. What was asked

1. Build a website for **VisCote' Engineering Solutions Limited** whose look and structure follow https://heruli.co.ke, but improved.
2. Use the real company information from *VisCote' Company Profile.pdf*.
3. Make it work properly: forms, menus, maps and links.
4. Make it look professional, not like a generic template.
5. Host it for free, or for no more than $20, using Hugging Face, Vercel and anything else that helps.
6. Finish with a report explaining what was done and why. This is that report.

## 2. Where the content came from

| Source | What was used |
|---|---|
| Company profile, pages 1–6 | Name, slogan "Engineering Reimagined", July 2023 founding date, both phone numbers, company email, *Who We Are*, *Vision & Philosophy*, the three services, all 7 featured projects, both directors' bios and photos, partner list, and the countries of operation |
| Company profile, the logo | Cut out of the PDF and made transparent (`logo-mark.png`, `logo-full.png`, `favicon.png`, and the search icon `icon-192.png`). The brand colours were sampled from it: red `#9b1c1f`, blue `#1d2bd8`, with navy `#0c1e3a` taken from the profile's headings |
| Company profile, project photos | Seven real job-site photos: Dongo Kundu bridge, Dedan Kimathi lab, Piston Pharma, Kasarani stadium and court, Chwele market, SPIRO HQ. Frames and "Galaxy A14" phone watermarks were cropped off |
| KRA / registry certificates | **Only** the business address: *Vision Plaza, Mombasa Road, South B* and *P.O. Box 52683-00100*. This is the company's registered office, which is public |
| heruli.co.ke | Layout ideas only. **No** Heruli text, logo, photos, phone numbers or address were copied |

**Left out on purpose (privacy):** the directors' national ID numbers, KRA PINs, dates of birth, home addresses and personal email addresses, and the CV references with their phone numbers. Those pages of the PDF are registration and HR documents, not website content. Publishing them would expose the directors to identity fraud.

## 3. What was built

| Page | Contents |
|---|---|
| **Home** (`index.html`) | Hero with the "Have a Project for Us?" callback card; welcome text; floating info bar; flooring feature; key-figures strip; 3 service cards; 6 featured projects; dark *Vision & Philosophy* band with a second callback card; partners |
| **About Us** | Who we are, vision box, key figures, both **directors** with photos and bios, "What sets us apart", countries of operation, partners |
| **Services** | One section for each of the three services, with key applications, plus featured projects |
| **Service pages** (`service.html?s=…`) | One template that fills itself from the data: intro, info bar, wide photo, quote, numbered benefits list, **related projects** and other services |
| **Projects** | All 7 projects with filters (Resin Flooring / Waterproofing / Sports / Paint Works) and a full-screen photo lightbox |
| **Contact** | Phones, email, office, hours, a full **quote form** (service picker, location, message) and a Google map pinned on Vision Plaza |
| **404** | A branded "page not found" page |

### Design elements taken from Heruli, and how each was improved

| Heruli element | VisCote version |
|---|---|
| Big DM Sans headings, generous spacing | Kept. Font sizes now scale smoothly with screen width, so text in narrow tablet columns no longer gets oversized (a visible flaw on Heruli) |
| Callback card floating over the hero | Kept. Added a "service needed" choice, proper labels for screen readers, error messages and a bot trap |
| Sticky info bar whose message changes as you scroll | Kept. On Heruli it covers content; here the header hides when you scroll down and comes back when you scroll up, and the bar moves with it |
| Square yellow buttons next to rounded inputs | Buttons now share the inputs' 10px rounding, in VisCote **red** |
| Body text set as headings; two `h1`s on one page | Exactly one `h1` per page, and descriptions are normal paragraphs (better for Google and for screen readers) |
| Copyright year stuck at 2015 | Year updates automatically |
| Yellow text links on white (hard to read) | Dark text with red icons. Every text colour passes the WCAG AA contrast minimum of 4.5:1 |
| No project gallery | Filterable projects page with a lightbox, and related projects on every service page |
| Contact page with no form | A full quote form next to the contact details |

## 4. Design review and fixes

A structured design review was run (the `web-review` checklist) by looking at the rendered site on a **phone (390px), a tablet (820px) and a desktop (1280–1440px)**, with contrast measured in the browser.

| # | Finding | Priority | Fix |
|---|---|---|---|
| 1 | Consent text under the forms had a contrast ratio of 3.92:1 (fails WCAG AA) | Must | Darkened to 5.9:1 |
| 2 | "Skip to content" link never appeared for keyboard users | Must | Now appears on focus |
| 3 | Bridge, lab and pharma photos are only 258–384px wide, so they look soft on 422px cards | Must | **Needs the original photos from VisCote** (see section 7) |
| 4 | Hero used a stock warehouse photo; generic and off-brand | Should | Now uses VisCote's own SPIRO floor photo under navy, with the blue and red diagonal from the profile's banner |
| 5 | Purple gradient icon on the callback card; a template default | Should | Replaced with the VisCote "V" mark |
| 6 | "3 core domains" figure was filler | Should | Replaced with "2023, year founded" |
| 7 | Partner names in grey boxes looked like placeholders | Should | Now a clean row of names with dividers |
| 8 | No call button in the phone header | Should | Added a red tap-to-call button |
| 9 | Logo file was 43 KB for a 42px image | Nice | Resized to 14 KB |

Bugs found and fixed during testing:
- The hero image path broke because CSS resolved it from the stylesheet's folder.
- The phone-number check used a regex that current Chrome rejects.
- A CSS class clash made the dark band's form card turn navy.
- The back-to-top button overlapped the footer.

**Final checks (all passed):**
- All 8 pages load with no console errors.
- No page scrolls sideways at 390px.
- Every page has exactly one `h1`.
- The mobile menu and its Services submenu open and close.
- The project filter shows the right items (Resin Flooring shows 4).
- Form validation rejects bad input and accepts `+254 705-360 851`.
- Form submission works.
- The map shows Vision Plaza.

## 5. Technology, and why

| Choice | Why |
|---|---|
| **Plain HTML, CSS and JavaScript, no build step** | Loads very fast, works on every free host, has nothing to break or update, and is easy for anyone to edit |
| **All content in one file** (`assets/js/data.js`) | Change a phone number, project or bio once and every page updates |
| **Page generator** (`tools/pages.py`) | One shared head (SEO tags, fonts, scripts) for every page, so they can never drift apart |
| Bootstrap 5.3 *grid only*, Bootstrap Icons, AOS, GLightbox | Small, well-maintained libraries. Only the grid part of Bootstrap is loaded, to keep pages light |
| SEO | Unique titles and descriptions per page, social-share tags, `LocalBusiness` structured data (so Google can show the phone, address and area served), `sitemap.xml` and `robots.txt` |
| Accessibility | Labelled form fields, visible focus, skip link, `aria` states on menus and filters, and animations switch off for people who turn motion off on their device |

## 6. Hosting plan: $0 a month

| Service | Role | Cost |
|---|---|---|
| **GitHub** | Stores the code and its history | Free |
| **Vercel** (Hobby plan) | Main live site: global CDN, free HTTPS, and a new deploy every time code is pushed | Free |
| **Hugging Face Space** (static) | Second copy of the site, kept in sync automatically by `.github/workflows/sync-to-hf.yml` | Free (also covered by your Pro plan) |
| **Web3Forms** | Sends form messages to `info@viscoteengineering.co.ke` | Free, up to 250 messages a month |
| Custom domain (optional) | e.g. `viscote.co.ke` (~KES 1,000–1,500 a year) or `viscote.com` (~$10–15 a year) | **Only cost, within the $20 limit** |

The setup files are already in the folder: `vercel.json` (clean URLs, caching, security headers), the Hugging Face front matter at the top of `README.md`, and the GitHub Action.

## 7. What is still needed from VisCote

1. **Original, full-size project photos**, especially the bridge deck, Dedan Kimathi lab and Piston Pharma ones. That card currently uses a stock photo marked "Illustrative photo".
2. **Better director headshots**: the ones in the PDF are small and have a soft oval mask.
3. **A Web3Forms key** (2 minutes, free) so forms send email directly instead of opening the visitor's email app.
4. **Confirmation that Vision Plaza is still the office address** and that both numbers may be shown publicly. Also say if either number is on WhatsApp; a WhatsApp button is ready to switch on.
5. **Permission to show partner names.** They are listed as text only, with no third-party logos, to avoid trademark issues.

## 8. How it was published (13 Dec 2026)

1. **Vercel:** deployed with the Vercel command-line tool, signed in to joe254h's account in the Terminal panel. The live site is the `viscote-engineering` project at https://viscote-engineering.vercel.app. `.vercelignore` keeps this report, the README, `tools/` and `.github/` off the public site; checked: they return 404.
2. **Live checks:** every page, the sitemap, robots.txt and images load. `/service.html?s=…` links redirect to clean URLs and keep the service. Unknown pages show the branded 404.
3. **Hugging Face:** created the public static Space `joe254h/viscote-engineering`. It shows the Vercel site full-screen; the Vercel site allows embedding only by Hugging Face. This means one place to update, and no duplicate copy for Google to index.
4. **Images** were converted to WebP before publishing. The whole site is about 225 KB.

**To update the site later:** edit the files, run `python tools/pages.py` if you changed page structure, then run `npx vercel deploy --prod` in the `construction-website` folder. The Hugging Face Space updates automatically because it shows the live site.

**Still to do (optional):**
- Put the code on GitHub, so Vercel redeploys on every push. This needs `winget install GitHub.cli` and `gh auth login`.
- Buy a domain and connect it in Vercel → Project → Settings → Domains. Then update `SITE_URL` in `tools/pages.py` and redeploy.
- Add the Web3Forms key so forms send email directly.

## 9. Design update: "Engineering Spec" (17 Dec 2026)

**Why:** to make the site read as VisCote's own, not a template. Every new element traces to the company profile or to how the work is actually done.

| Change | Where | Why |
|---|---|---|
| Real VisCote' wordmark (cut from the logo) instead of web-font lettering | Header, footer | Matches their profile, letterhead and signage |
| Hero is a real case study (SPIRO HQ) with a Location / System / Use spec strip and a photo framed like a site record | Home | Shows real work in the first second |
| Blue/red diagonal from the profile's "Engineering Reimagined" banner | Hero, capabilities card | A brand signature no competitor has |
| Proof bar: 6 countries · July 2023 · 3 domains | Home, About | Facts from the profile replace generic counters |
| "Anatomy" cross-sections: resin floor, waterproofing system, coating system | Home and each service page | Shows the craft; typical build-ups only, no invented thicknesses |
| "From Nairobi across East Africa" schematic with the six countries | Home, About | Turns the six-country claim into something visitors can see; labelled schematic, not to scale |
| Project records: a "Demand" line for each project (salinity, pharma hygiene, stadium traffic…) | Everywhere projects appear | Reads as evidence, not marketing |
| Projects grouped into sector panels, wide 16:10 photos, frosted location tags, lift-and-zoom hover, sticky "Project capabilities" sidebar | Projects page | Layout ideas borrowed from a leading East African contractor portfolio (rwanda.homnaltd.com). No content, images or branding copied. |
| IBM Plex Mono for small labels | Site-wide | Engineering-drawing feel |

**Accuracy fixes in the same update:**
- Working hours removed until VisCote confirms them; the Contact page hides them when empty.
- "Registered engineers" changed to the singular, as the profile states.
- "Trained crews" replaced with the profile's own wording.

**Checks:** all 9 page variants load at 390px and 820px with no sideways scrolling, no empty sections, one `h1` each and no broken images. The projects filter hides empty sector panels. The phone header keeps its round call button. No console errors.

## 10. Update of 19 Dec 2026

**Changes requested:**
- Removed the decorative dashes before every small heading label.
- Removed the 01–04 numbering from the build-up steps and the cross-section layers. The numbered benefits list on service pages is unchanged.
- Removed the corner brackets around the hero photo; it now has rounded corners and a shadow.
- Removed both director photos. The details are kept, and the photo files are deleted from the site (404 on the live site).
- Replaced the schematic with a **real, zoomable map** (Leaflet + OpenStreetMap): the six countries are shaded from Natural Earth borders, Somaliland is merged into Somalia, and the pins are at published coordinates (Wikipedia, GeoNames). `tools/make_map.py` checks that each pin lies inside its country. Clicking a site in the list flies the map there. A pre-drawn SVG map shows if the live map can't load.

**Added:**
- **System Finder** on Home and Services. A visitor picks what needs protecting and sees the matching VisCote service, the system type from the profile and a past project, plus a "Request a site survey" button that pre-fills the quote form.
- A **1200×630 share image** (`og-image.jpg`), so links on WhatsApp, LinkedIn and Facebook show a branded preview card.
- A fix so the Projects page fits 375px phones without sideways scrolling.

**Found:**
- Vercel's free plan is for non-commercial use only (Terms §4). See `GO-LIVE.md` for the move to Cloudflare Pages, which is free and allows commercial use, and the full list of services and steps.

## 11. Move to Cloudflare Pages (19 Dec 2026)

**Why:** Vercel's free (Hobby) plan is for personal or non-commercial use only. Cloudflare Pages is free, has unlimited bandwidth and allows commercial sites.

**What was done:**
- Added `_headers` with the same headers as before: `nosniff`, the referrer policy, embedding allowed only by Hugging Face, and 7-day caching on `/assets/*`.
- Added `tools/build_dist.py`. It copies only the public pages and assets into `dist/`, so logs, `.env` files, tools and docs can never be published.
- Moved canonical links and the sitemap to the new address, using clean URLs (`/about`). Old `.html` links redirect there with a 308, and query strings are kept.
- Deployed with Wrangler, signed in to the user's Cloudflare account in the Terminal panel.
- Pointed the Hugging Face Space at the new address.

**Checked live:**
- All pages return 200.
- The map loads tiles with no console errors.
- `service.html?s=waterproofing` lands on the Waterproofing page.
- `deploy.log`, `.env.local`, `tools/`, `GO-LIVE.md`, `REPORT.md` and the old director photos all return 404.

**20 Dec 2026:** the Vercel project was deleted. `viscote-engineering.vercel.app` and the old director photo URLs now return 404.

**Left to do:** back up the code to GitHub, add the domain, and add the Web3Forms key.

## 12. Update of 20 Dec 2026

- **Home hero:** the SPIRO case study is gone from the top. The hero is now a full-width background photo (blue epoxy factory floor) with a slow zoom in and out, and "Engineering Reimagined" written in front. A few supporting lines were added: services, applications and three trust points. The blue and red diagonal stripes stay on the right edge. The zoom stops on devices set to reduce motion. The supplied photo is small (387×516), so a full-size original would make it sharper.
- **Projects:** Kasarani Stadium & Kamukunji was replaced by the sports court for the Missionary Community of St. Paul the Apostle, Turkana (coating and line marking). The court photo is also used on the About page and the Paint Works service page. Chwele Modern Market was removed along with its photo and map pin, and the map SVG was regenerated.
- **Hero photo edited for clarity:** cleaned of JPEG noise, enlarged 4× in two passes with sharpening, with local contrast and colour lifted (`tools/enhance_hero.py`). A wide 16:9 version framed on the machines and yellow lines (`hero-floor.webp`) is used on tablets and computers; the full tall version (`hero-floor-tall.webp`) is used on phones. A full-size original would still be sharper.
- **Second, stronger photo edit:** edge-preserving clean-up, 8× supersampled enlargement, multi-scale sharpening, clarity, colour and fine grain. The zoom is now 5% (it was 14%, which magnified the softness) and the tint over the photo is lighter. **Skanem Tilisi removed:** the project card (it used a stock photo), its map pin and its System Finder example.
- **AI-upscaled hero photo (approved by the client's developer):** the photo was upscaled 4x with Real-ESRGAN (official open-source release, run offline on this computer; model `realesrgan-x4plus`), then given a light colour and sharpness finish. It is far clearer than the classic edit. AI upscaling generates plausible detail; the result was checked by eye for anything unnatural. The tool itself is not in the repo.
- **New hero background (client request):** a professional landscape photo of an industrial hall with a blue floor and a yellow safety line. It is by Tommy Bond on Unsplash (https://unsplash.com/photos/SlpgFJWArNE, Unsplash License: free for commercial use, no attribution required). It was colour-graded from pale cyan to the brand's royal blue (`tools/grade_hero_stock.py`) and replaces the small client photo. Note: it is a stock photo, not a VisCote job, so it is used only as atmosphere in the hero and is never captioned as a project.
- **Photo descriptions corrected:** every VisCote photo on the service pages, the About page and the home feature now has a visible caption and alt text saying exactly what it shows and where. The stadium photo was removed at the client's request (Waterproofing now uses the Dongo Kundu bridge deck photo). Three unrelated stock photos on the service pages were removed: warehouse shelving under Resin Flooring, a house roof under Waterproofing, and a demolition site under Paint Works. The three trust points under the hero were also removed.
- **LinkedIn added:** the company page (https://www.linkedin.com/company/viscote-engineering-solutions-limited/) is linked from the footer, the Contact details and the business data Google reads (`sameAs`).
- **Service images replaced with the client's chosen pictures:** Resin Flooring shows resin being spread with a notched trowel, Waterproofing shows a liquid membrane rolled over fibreglass mesh, and Paint Works shows a paint bucket and roller (cropped to remove another brand's wording). Each has an exact caption. VisCote's own job photos now appear only as projects. **Licence to confirm:** these three pictures were supplied without a source; confirm they are licensed for commercial use (or replace them with VisCote's own photos).
- **Fourth specialist service added: Industrial Concrete Flooring & Special Screeds** (`service.html?s=concrete-flooring`), with its own image (ride-on power trowel; another company's logo on the seat was blurred out), caption, anatomy and steps. The home page now says "Four specialist domains" and the proof bar says 4. The CTA band, footer, menu and quote forms list it automatically.
- **Projects page wording tidied:** the headline is now "Proven On Bridges, Labs, Factories & Courts" (no stadium project remains). Titles follow one "System – Client" pattern, all resin jobs carry the same "Resin Flooring" tag, the filter reads "Sports Courts", and filters with no projects are hidden. "Sports court coating" now links to Paint Works.
- **Project cards reworded:** each card reads Challenge, then Our solution, two short sentences that no longer repeat each other (the old "Demand" label is gone).
- **Cinematic hero motion:** an opening shot (the photo eases in from a close zoom with a soft focus pull), a slow camera drift (18 s, sped up on request) that pans and zooms through the hall, a soft gloss sweep across the floor every 6 seconds, brand stripes sliding in, and the words rising in one after another. All of it is CSS only and switches off when the visitor's device asks for reduced motion.
- **Hero slideshow (4 images, switching every 5 s):** 1) resin flooring hall (existing); 2) waterproofing: crew spray-coating a flat roof (https://unsplash.com/photos/ce2r9sPR_9E); 3) concrete flooring: aerial view of a power trowel finishing a slab (https://unsplash.com/photos/Sh5uyOA-yRM); 4) paint works: professional spray-painting a wall in deep blue (https://unsplash.com/photos/h2tPZnGUpo4). All are under the Unsplash License (free commercial use) and cut to 16:9 at 2400 px wide, plus 3:4 at 1200 px for phones. Each slide crossfades smoothly with its own slow camera move, and labelled progress bars show which service is on screen. The slideshow stays on the first image for visitors who prefer reduced motion, and pauses while the tab is hidden.
- **Hero slideshow revised:** slide 2 is now cementitious waterproofing, brushed onto a concrete wall (Pexels 26795776, Pexels License; mirrored and toned blue). Slide 3 is a pristine industrial concrete warehouse floor (Unsplash NADTQRbS0s4). Slide 4 is a paint roller laying deep blue onto a white wall (Unsplash Cl-OpYWFFm0). The spray-applied photos are gone. The labelled progress bars were removed, so visitors see only the moving images.
- **Forms now email directly:** a Web3Forms access key was added (free plan, 250 submissions a month). The quote, callback and site-survey forms send straight to viscoteengineering@gmail.com instead of opening the visitor's email app. The key is public by design: it can only deliver to the inbox it was created for.
- **Wording and contact update:** the hero line, the scrolling bar, page titles and descriptions now name all four specialist domains (resin flooring, industrial concrete flooring & special screeds, waterproofing, protective coatings). The footer tagline is now the same size as the address text. The professional-registration item and bar message were removed, so the proof bar now has three items. The company email is now info@viscoteengineering.co.ke in the header, footer, contact details, forms fallback and Google's business data. Web3Forms still delivers to the Gmail inbox it was created for.
- **About page photo:** the Turkana court photo was replaced with a corporate image that matches the vision of precision and enduring quality: engineers measuring and checking a concrete wall (Unsplash ZYUcxbMeaIY, Unsplash License), captioned as illustrative.
- **Domain live (20 Dec 2026):** https://viscoteengineering.co.ke (and www.) is registered at Truehost in VisCote's name, with DNS on Cloudflare (Eric's account, Free plan: nameservers harmony/yisroel.ns.cloudflare.com) and attached to the Pages project viscote-engineering (viscote-engineering-cpi.pages.dev) with HTTPS. Canonical links, the sitemap, robots.txt and the Hugging Face Space now point to the domain. Email forwarding for info@ → viscoteengineering@gmail.com is being set up in Cloudflare Email Routing and needs the Gmail verification link clicked.
- **info@ email live:** Cloudflare Email Routing forwards info@viscoteengineering.co.ke to viscoteengineering@gmail.com (destination verified by Eric). The rule is enabled and the MX, SPF and DKIM records are published. Mail can be received at info@; replies are sent from the Gmail address unless a mailbox such as Truehost Workplace is added later.

## 13. Update of 22 Dec 2026

- **At a glance:** the plain facts strip on Home and About is now a section of cards: countries by name, the four services as links, combined director experience, featured projects and founding year. Countries, services and projects are counted from `data.js`.
- **Service pages:** each service has its own address (`/resin-flooring`, `/concrete-flooring`, `/waterproofing`, `/paint-works`) with its own title and description, and is in the sitemap. Before, all four shared `/service`, so Google would have treated them as one page. Old `service?s=` links redirect.
- **About picture:** replaced with the client's four-panel picture, shown whole, with the tool maker's logo painted out. Its source and licence still need confirming.
- **Correction:** the professional-registration wording was still in Eric's bio after the 20 Dec update. It is now removed.

### Later on 22 December 2026

- **Company email:** moved from Cloudflare forwarding to Zoho Mail (Free plan). eric@ and nicholas@ have their own mailboxes and info@ arrives in Eric's. This replaces the forwarding described in section 12. Sending and receiving were tested by the client.
- **Google:** the sitemap was accepted with 9 pages. The full company name, logo icon and direct page links were added so Google can show them; when they appear is up to Google.
- **WhatsApp:** phone numbers open a WhatsApp chat, and every page has a chat button.
- **Link preview picture:** a new card (`share-card-v4.jpg`) with the slogan, the four services and a 3D cutaway of a floor replaces `og-image.jpg`.
- **Form emails:** the forms now use a Web3Forms key created for info@viscoteengineering.co.ke (Zoho) instead of the Gmail address.
- **Old copy removed:** the first Cloudflare project (viscote-engineering.pages.dev) was deleted, so only one website remains.
