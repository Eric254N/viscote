---
title: VisCote Engineering Solutions
emoji: 🏗️
colorFrom: blue
colorTo: red
sdk: static
app_file: index.html
pinned: false
short_description: Website for VisCote' Engineering Solutions Ltd, Nairobi
---

# VisCote' Engineering Solutions – website

The company website for **VisCote' Engineering Solutions Limited** (Nairobi, founded July 2023):
resin & cementitious flooring, waterproofing systems and premium paint works.

Pages: Home, About Us, Services, one page per service (`service.html?s=…`), Projects (filterable,
with a lightbox), Contact (quote form + map) and a 404 page.

The front matter above is for Hugging Face Spaces (`sdk: static`); GitHub and Cloudflare ignore it.

## Preview locally

```powershell
python -m http.server 5500
```

Then open http://localhost:5500.

## Where to change things

| What | File |
|---|---|
| Phone numbers, email, office, map, form key, WhatsApp | `assets/js/data.js` → `SITE` |
| Home hero (slogan, words, background photo), proof bar, vision band | `assets/js/data.js` → `HOME.hero`, `HOME.heroImage`, `HOME.proof`, `HOME.band` |
| Services (text, photos, benefits, build-up layers and steps) | `assets/js/data.js` → `SERVICES` (`layers`, `steps`) |
| Projects, their sector panel and "Demand" line, filters | `assets/js/data.js` → `PROJECTS` (`sector`, `demand`, `gallery`), `PROJECT_SECTORS`, `PROJECT_FILTERS` |
| Directors, partners | `assets/js/data.js` → `DIRECTORS`, `PARTNERS` |
| Colours, fonts, spacing | `assets/css/style.css` (`:root` variables; the "Engineering Spec" block near the end) |
| Page structure, titles, SEO descriptions | `tools/pages.py`, then run `python tools/pages.py` |

**After any CSS or JS change, run `python tools/pages.py` before deploying.** It stamps a new version tag on the file links, so visitors don't keep last week's cached styles.
| Photos | `assets/img/` |

## Make the forms send email (free)

1. Go to https://web3forms.com, enter `viscoteengineering@gmail.com` and get an access key (free plan: 250 messages/month).
2. Paste it into `SITE.web3formsKey` in `assets/js/data.js`.

Until then, the forms open the visitor's email app with the message already filled in, so no enquiry is lost.

## Free hosting

| Service | Role | Cost |
|---|---|---|
| GitHub | Source code and history | Free |
| Cloudflare Pages | Main live site (https://viscote-engineering.pages.dev), global CDN, HTTPS, commercial use allowed | Free |
| Hugging Face Space (static) | Mirror / backup copy | Free |
| Web3Forms | Form submissions to email | Free |
| Custom domain (optional) | e.g. `viscote.co.ke` or `viscote.com` | about $10–15 per year |

- **Cloudflare Pages:** run `python tools/build_dist.py`, then `npx wrangler pages deploy dist --project-name viscote-engineering --branch main`. `_headers` sets the caching and security headers. Deploy only `dist/`: it holds the public files and nothing else.
- **Hugging Face:** `.github/workflows/sync-to-hf.yml` pushes every commit on `main` to the Space. Add a Hugging Face *write* token as the GitHub secret `HF_TOKEN`, and set `HF_SPACE` in the workflow.
- After the first deploy, update `SITE_URL` in `tools/pages.py` and run it again, so the SEO links and sitemap use the real address.

## Libraries (loaded from jsDelivr / Google Fonts)

Bootstrap 5.3 grid, Bootstrap Icons 1.13, AOS 2.3 (scroll animations), GLightbox 3.3 (photo lightbox), DM Sans.
