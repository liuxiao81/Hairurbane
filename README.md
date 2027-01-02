# HAIR URBANE Website

Official website for **HAIR URBANE** — premium men's human hair systems, hairpieces and related accessories.

- Live site: <https://hairurbane.com>
- Preview: <https://hairurbane.pages.dev>
- Repository: <https://github.com/liuxiao81/Hairurbane>

## Architecture

Built on the Felizbay 3.0 website architecture (Astro 7 SSG + Cloudflare edge stack), adapted for HAIR URBANE:

- **Static site:** Astro 7 SSG + Tailwind CSS v4 + AstroWind-style layouts/widgets; HAIR URBANE warm palette (ink `#171310`, cream `#f7f1e8`, copper `#b4794b` / `#8e5a31`, sand `#e3d2be`), forced light theme.
- **Multilingual:** 37-language routing under `src/i18n/`, localized navigation/footer/UI strings (auto-translated dictionaries in `src/data/site/i18n-config.json`), language switcher, hreflang links, localized route wrappers under `src/pages/[lang]/`, and localized sitemap URLs. Long-form page copy is localized via machine-translation dictionaries (\src/i18n/hair-content/\) for 32 languages; \z\, \kk\, \uk\, \uz\ fall back to English content. Re-run \
pm run i18n:hair-content\ after content changes to refresh dictionaries\.
- **Content (SSOT):** `src/data/hair/` — 17 men's hair systems in 4 collections (Hybrid, Mono, Lace, Skin/Poly), 64-shade hair color chart, FAQ groups, 4 beginner guides. Images live in `public/images/` and are published through R2 CDN.
- **Navigation:** 5 top-level categories with dropdowns — Hair Systems, Hair Colors, Guides, Custom & Wholesale, Company (includes News, About, Contact, Shipping & Returns). Footer groups mirror this structure.
- **Cloudflare Workers (6, deployed by workflow):**
  - `hairurbane-contact` — `/api/contact*` (D1 inquiry + CRM lead + R2 attachments + Turnstile + Resend email)
  - `hairurbane-commerce` — `/api/cart*`, checkout/session, shipping quote, orders, analytics, payment webhook (checkout intentionally disabled for quote-based hair-system sales)
  - `hairurbane-ai` — `/api/chat*`, `/api/ask*`, `/api/search*`, `/api/embed*`, `/api/reindex*`, `/api/ai/*`, `/api/track*` (RAG via Workers AI `bge-m3` + Vectorize `ai-index-v2`, FAQ/product fallback)
  - `hairurbane-admin` — `/api/admin/*`, `/api/auth/*`, `/api/account/*`, `/api/health` (better-auth + D1 CRM/orders + GitHub-backed content)
  - `hairurbane-news` — `/news*`, `/{lang}/news*` for 15 locales, `/rss.xml`, `/sitemap-news.xml`, `/news/search-index.json`, `/llms/news/*`
  - `hairurbane-automation` — `/api/automation/*`, scheduled GEO/cleanup crons
- **Cloudflare resources:** D1 `hairurbane-db` (migrations `0000`–`0014`), R2 `hairurbane-assets` (public custom domain `assets.hairurbane.com` for all images), R2 `hairurbane-data`, Vectorize `ai-index-v2` (1024-d cosine), Pages project `hairurbane`.
- **AI / Search:** static `/search-index.json` + live news `/news/search-index.json` merged by site search; AI Answer Center (`/ai-answer-center/`); build generates 37-locale AI corpus (`ai-corpus.json`, `ai-corpus/<locale>.json`) and workflow seeds Vectorize (2,591 chunks).
- **News:** News Worker renders D1 posts in 15 locales; initial 4 Hairurbane guide/news posts seeded via `scripts/seed-news.sql` (idempotent).
- **Contact form:** `/contact/` posts FormData to `/api/contact` with Cloudflare Turnstile widget (site key injected at build via `PUBLIC_TURNSTILE_SITE_KEY`), honeypot and analytics attribution.
- **Admin / CMS:** `/admin/`, `/keystatic/…` (Dashboard, Submissions, CRM/RFQ, Marketing, Products, News, Users, Navigation, Branding, Languages, SEO, GitHub Token); admin worker uses D1 and GitHub API.
- **SEO / GEO:** metadata, canonical/hreflang, JSON-LD, localized sitemap index (`sitemap-index.xml` -> `sitemap.xml` + `sitemap-news.xml`), robots, `llms/*`, entity/security files, GEO audit scripts.

## Layout

```
src/
  data/hair/        Hair system, color, FAQ and site data (SSOT)
  data/site/        Navigation, UI translations (i18n-config.json), languages, checkout config
  pages/            English pages at root; localized wrappers under [lang]/
  layouts/          HairLayout (wraps Felizbay PageLayout) + admin/legal layouts
  components/       HAIR URBANE components + AstroWind widgets/common UI
  i18n/             37-language config, routing, generated UI dictionaries
  lib/              SEO/GEO, AI, GitHub/admin helpers
workers/            contact, commerce, ai, admin, news, automation Workers
scripts/            Build pipeline, i18n, AI corpus/seed, R2 upload, news seed SQL
functions/          Cloudflare Pages Functions middleware + /api/ask, /api/checkout
migrations/         D1 migrations 0000–0014
public/             Source images, favicon, sitemap-index, robots, .well-known
```

## Development

```bash
npm install
npm run dev        # local dev server
npm run build      # generate data/UI/i18n -> astro build -> rewrite CDN URLs -> AI corpus
npm run preview    # preview production build
npm run check      # Astro check
```

## Deployment

Push to `main` triggers `.github/workflows/deploy.yml`:

1. `npm ci` + `npm run build` (with `ASSETS_BASE_URL=https://assets.hairurbane.com`, `PUBLIC_TURNSTILE_SITE_KEY`)
2. Ensure R2 buckets `hairurbane-assets` / `hairurbane-data`
3. Ensure D1 `hairurbane-db` + inject `database_id` into `workers/*/wrangler.toml`
4. Apply D1 migrations + seed initial news posts
5. Ensure Vectorize index `ai-index-v2`
6. Claim workers.dev subdomain (if needed) + attach R2 custom domain `assets.hairurbane.com` (CNAME proxied)
7. Upload `public/images/**` to R2 `hairurbane-assets` (retry-enabled Wrangler upload)
8. Sync Worker secrets + seed Vectorize with AI corpus
9. Deploy 6 Workers + Pages project `hairurbane`

Required repo secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; optional secrets used by workers: `RESEND_API_KEY`, `CONTACT_EMAIL_TO`, `CONTACT_FROM_EMAIL`, `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `BETTER_AUTH_SECRET`, `SESSION_SECRET`, `ADMIN_EMAILS`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `REINDEX_TOKEN`, `AUTOMATION_API_TOKEN`, `GEMINI_API_KEY`, `GSC_*`.

## Notes

- The site contains only HAIR URBANE hair-system content; Felizbay pool products/pages/images/data were removed.
- Checkout remains disabled for hair systems (quote/custom-order model); contact form and CRM/lead pipeline are active.
- Domain `hairurbane.com` is bound to Pages project `hairurbane`; R2 assets are served from `assets.hairurbane.com`.
