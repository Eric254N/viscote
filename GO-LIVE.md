# VisCote' website: services you need and how to go fully live

*Prepared 19 Dec 2026. Prices and limits were checked on that date; confirm before buying.*

## Done 19 Dec 2026: hosting moved to Cloudflare Pages

The site now runs on Cloudflare Pages at **https://viscoteengineering.co.ke**. Security and cache headers are in `_headers`, and the Hugging Face Space now shows the Cloudflare site. The old Vercel project was deleted on 20 Dec 2026, so Step 6 is done.

### Why it moved off Vercel's free plan

Vercel's Terms of Service, section 4 ("Hobby Plan"), allow the free plan **only for personal or non-commercial use**. A company website is commercial. Vercel Pro is $20 a month, so that option breaks the budget.

**Recommended free host: Cloudflare Pages.** Its free plan includes unlimited sites, requests and bandwidth, and it has no non-commercial clause. The site is plain static files, so moving takes about 15 minutes and needs no code changes.

## Services and APIs needed

| # | Service | What it does on the site | Key / account | Cost |
|---|---|---|---|---|
| 1 | **GitHub** (private repository) | Off-site backup of the code and its history, and automatic deploys on every change. The only copy was in the Recycle Bin on 19 Dec. | GitHub account (Joe254h) | Free |
| 2 | **Cloudflare Pages** | Hosts the live website (CDN, HTTPS) | Cloudflare account; no key in the site | Free |
| 3 | **Web3Forms** | Sends Callback and Quote form submissions to `info@viscoteengineering.co.ke` | **Access key**, pasted into `SITE.web3formsKey` in `assets/js/data.js`. Safe to be public: it only lets people send to that inbox. | Free, 250 submissions a month |
| 4 | **Domain name** | `viscote.co.ke` (or `.com`) instead of a `*.pages.dev` address | Registrar account (e.g. Truehost, KenyaWebExperts, HostPinnacle) | About KES 999–1,500 a year for `.co.ke` |
| 5 | **Cloudflare DNS** | Points the domain at the site and at Zoho Mail (Free plan: eric@, nicholas@, with info@ in Eric's mailbox) | Same Cloudflare account | Free |
| 6 | **OpenStreetMap tiles** (already in use) | The live "Where we work" map | No key. Attribution is shown, as the tile usage policy requires. | Free for normal company-site traffic. If traffic grows a lot, switch to a free MapTiler or Stadia Maps key. |
| 7 | **Google Maps embed** (already in use) | Contact-page map of Vision Plaza | No key; uses the public embed link | Free |
| 8 | **Google Business Profile** | Shows VisCote in Google Maps and local search ("waterproofing Nairobi"); collects reviews | Google account; verify by phone, video or postcard | Free |
| 9 | **Google Search Console** | Submits `sitemap.xml`, shows search traffic and errors | Google account; verify with a DNS record | Free |
| 10 | **Cloudflare Web Analytics** | Visitor statistics, with no cookies and so no cookie banner needed | Same Cloudflare account; add one script tag | Free |
| 11 | **WhatsApp click-to-chat** (optional) | Green WhatsApp button. Already built in; switched off until a number is confirmed. | Put the number in `SITE.whatsapp` (e.g. `254705360851`) | Free; the WhatsApp Business app is free |

**Total: about KES 1,000–1,500 a year (≈ $8–12) for the domain. Everything else is $0, within the $20 budget.**

Never put secret keys (anything marked "secret" or "private") in `data.js`. Everything in it is public. Only the Web3Forms access key is designed to be public.

## Process, step by step

### Step 1 – Back up the code to GitHub (do this first)
1. In PowerShell, install and sign in to the GitHub CLI:
   ```powershell
   winget install GitHub.cli
   ```
   ```powershell
   gh auth login
   ```
2. In the `construction-website` folder, create a private repository and push the existing history:
   ```powershell
   gh repo create viscote-website --private --source . --push
   ```

### Step 2 – Host on Cloudflare Pages (DONE 19 Dec 2026)
Live at https://viscoteengineering.co.ke (Pages project `viscote-engineering` in Eric's Cloudflare account). The first copy, in the previous account, was deleted on 22 Dec 2026.

**To publish a change:**
1. In the `construction-website` folder, run `python tools/pages.py` if you changed page structure.
2. Run `python tools/build_dist.py`. It copies only the public files into `dist/`.
3. Run `npx wrangler pages deploy dist --project-name viscote-engineering --branch main`.

Always deploy `dist/`, never the project folder itself: Wrangler has no ignore file, so deploying the folder would publish logs, `.env` files and tools.

*Optional later:* once the code is on GitHub, connect the repo under **Workers & Pages → viscote-engineering → Settings → Builds**. Use build command `python tools/build_dist.py` and output directory `dist`, so every push deploys.

<details><summary>Original plan</summary>

1. Create a free account at https://dash.cloudflare.com/sign-up.
2. Go to **Workers & Pages → Create → Pages → Connect to Git**, pick `viscote-website`, and set:
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Output directory: `/`
3. Deploy. The site goes live at `viscote-website.pages.dev`, and every `git push` redeploys it.
4. Port `vercel.json` to Cloudflare: add a `_headers` file with the same cache and security headers. Cloudflare serves clean URLs automatically.

</details>

### Own email sender for the forms (built 22 Dec 2026)
`functions/api/enquiry.js` sends the forms through Resend from `website@viscoteengineering.co.ke`; Web3Forms stays as a backup if it fails.
It switches on when the Cloudflare Pages project has a secret named `RESEND_API_KEY` and the site is published again. Run `wrangler pages deploy` from this folder, so Cloudflare finds `functions/`.
Free limit: 100 emails a day, 3,000 a month (checked 22 Dec 2026).

### Step 3 – Turn on email for the forms (DONE 20 Dec 2026: Web3Forms key added; since 22 Dec 2026 the key belongs to info@viscoteengineering.co.ke)
1. Go to https://web3forms.com, enter `info@viscoteengineering.co.ke` and confirm the email.
2. Paste the access key into `SITE.web3formsKey` in `assets/js/data.js`.
3. Run `python tools/pages.py`, then push. Send a test from the Contact page and check the inbox.

### Step 4 – Domain and company email
1. Buy `viscote.co.ke` from a KENIC-accredited registrar. A `.co.ke` needs the company's registration details (certificate PVT-Y2ULJAJ6).
2. In Cloudflare, use **Add site** for the domain, then at the registrar change the nameservers to the two Cloudflare gives you.
3. In the Pages project, go to **Custom domains → Set up a domain** and add `viscote.co.ke` and `www.viscote.co.ke`.
4. Email runs on Zoho Mail (since 22 Dec 2026). Do not turn Cloudflare Email Routing back on: it would replace Zoho's mail records.
5. In `tools/pages.py`, set `SITE_URL = "https://viscote.co.ke"`, run it, and push. This updates links, the sitemap and the share image address.

### Step 5 – Get found on Google
1. **Search Console:** add the domain, verify with a DNS record in Cloudflare, and submit `https://viscote.co.ke/sitemap.xml`.
2. **Google Business Profile:** create it at https://business.google.com with the name, Vision Plaza address, phones, website and the categories "Flooring contractor" and "Waterproofing service". Upload the project photos.
3. Ask satisfied clients (SPIRO, Piston Pharma, Dedan Kimathi University) for Google reviews.

### Step 6 – Retire the Vercel copy (DONE 20 Dec 2026: project deleted, old addresses return 404)
1. Once the Cloudflare site works on the domain, delete the `viscote-engineering` project in the Vercel dashboard. This also removes older deployment URLs that still show the director photos.
2. Hugging Face Space: points at `https://viscoteengineering.co.ke` (done).
3. When the domain is live, set `SITE_URL` in `tools/pages.py` to it, then rebuild and redeploy.

## Still needed from VisCote
- Full-size originals of the project photos (several are only 260–380 px wide).
- Confirmed working hours, and which number (if any) is on WhatsApp.
- Permission to list the partner names (Mapei, Sika, Crown Paints, etc.).
