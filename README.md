# HAIR URBANE Website

Official website for **HAIR URBANE** — premium men's human hair systems, hairpieces and related accessories.

- Live site: <https://hairurbane.com> (Cloudflare Pages project `hairurbane`)
- Preview: <https://hairurbane.pages.dev>
- Repository: <https://github.com/liuxiao81/Hairurbane>

## Technical Architecture

This project is built on the Felizbay 3.0 website architecture (Astro 7 static site generation + Cloudflare edge stack), adapted for HAIR URBANE:

- **Static site:** Astro 7 SSG, Tailwind CSS v4, AstroWind-style layouts/widgets, custom HAIR URBANE theme.
- **Multilingual:** 37-language routing under `src/i18n/`, localized UI dictionaries, language switcher, hreflang alternates and `/{{lang}}/…` route wrappers. All shared navigation, footer and UI strings are translated across the 37 languages; Hairurbane long-form page copy currently serves English content with localized chrome.
- **Content:** `src/data/hair/` is the single source of truth — 17 men's hair systems in 4 collections (Hybrid, Mono, Lace, Skin/Poly), 64-shade color chart, FAQ groups, and 4 beginner guides. Images live under `public/images/products/` and `public/images/colors/` (WebP).
- **Cloudflare Workers:** six workers retained from the architecture — `contact-worker`, `commerce-worker`, `ai-worker`, `admin-worker`, `news-worker`, `automation-worker` — with shared modules, D1 migrations (`migrations/`) and R2/Vectorize bindings configured in `wrangler.toml` / `workers/*/wrangler.toml`.
- **Admin / CMS:** Keystatic configuration (`keystatic.config.ts`) and admin pages (`/admin/`, `/keystatic/…`), GitHub-backed content editing and CRM/marketing views.
- **Search & AI:** `/search/` with a static `/search-index.json`, AI Answer Center (`/ai-answer-center/`), AI worker/RAG modules and GEO/AI visibility tooling.
- **Commerce/auth stack:** cart, checkout, order confirmation, account orders, login/register pages and commerce worker code are retained (checkout remains disabled by default until configured).
- **SEO / GEO:** metadata, canonical/hreflang, JSON-LD, sitemap, robots, LLM/entity endpoints where applicable, and GEO audit scripts.

## Project Layout

```
src/
  data/hair/        Hair system, color, FAQ and site data
  pages/            English pages at root, localized wrappers under [lang]/
  layouts/          Felizbay Layout/PageLayout + HairLayout wrapper
  components/       Shared UI, widgets and product cards
  i18n/             37-language config, routing and generated UI dictionaries
  lib/              SEO/GEO, AI and admin helpers
  workers/          Lightweight worker helpers
workers/            Cloudflare Workers (contact, commerce, AI, admin, news, automation)
scripts/            Build, i18n and SEO/GEO helper scripts
functions/          Pages middleware
public/             HAIR URBANE images, favicon, manifest data
```

## Development

```bash
npm install
npm run dev        # local dev server
npm run build      # generate i18n data + Astro build -> dist/
npm run preview    # preview production build
npm run check      # Astro check
```

## Content Editing

- Products, collections, colors, FAQ and guides: edit `src/data/hair/*.ts` (types and interfaces are defined in-file).
- Page markup: edit `src/pages/*.astro`; localized routes under `src/pages/[lang]/` simply wrap the English page components so they inherit the current URL locale for header/footer/language switcher.
- Navigation/footer links: `src/data/site/navigation.yaml`; UI translations: `src/data/site/i18n-config.json` (37 language dictionaries; missing keys fall back to English at generation time).
- Brand/SEO defaults: `src/config.yaml` and `src/config.{lang}.yaml`; brand facts for JSON-LD: `src/config/facts.json`.

## Deployment

Cloudflare Pages project `hairurbane` is deployed automatically by `.github/workflows/deploy.yml` on every push to `main`:

1. `npm ci`
2. `npm run build`
3. `wrangler pages deploy dist --project-name hairurbane --branch main`

Required repository secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.

Cloudflare Workers can be deployed separately with `npm run deploy:workers` (configure D1 database IDs, R2 buckets and secrets first). Checkout/commerce remains disabled until explicitly enabled and configured.

## Notes

- The site contains only HAIR URBANE hair-system content; Felizbay pool products, pages, images, data and translation packs have been removed.
- Domain `hairurbane.com` is bound in Cloudflare Pages → project `hairurbane` → Custom domains.
