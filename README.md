# HAIR URBANE Website

Official website for **HAIR URBANE** — premium men's human hair systems, hairpieces and related accessories.

- Live: <https://hairurbane.com>
- Preview: <https://hairurbane.pages.dev>
- Repository: <https://github.com/liuxiao81/Hairurbane>
- Stack: Astro 7 SSG + Tailwind CSS v4 + Cloudflare Pages / Workers / D1 / R2 / Vectorize / Workers AI

## Documentation

| Document | Contents |
| --- | --- |
| [TECH.md](TECH.md) | 完整技术架构：站点、37 语言、内容数据、主题、Workers、D1、R2/CDN、AI RAG、Contact/CRM、News、SEO/GEO、Admin |
| [SETUP.md](SETUP.md) | 本地开发、GitHub Secrets、Cloudflare 资源初始化、Worker/Pages 部署、域名与 Turnstile/Resend 配置 |
| [docs/api.md](docs/api.md) | Workers / Pages Functions API 端点与路由速查 |
| [docs/operations.md](docs/operations.md) | 日常运维：内容更新、翻译刷新、新闻发布、AI 语料/索引、缓存、回滚、QA 清单与故障排查 |

## Quick Start

```bash
npm install
npm run dev        # local dev
npm run check      # Astro/TypeScript check
npm run build      # generate data/i18n -> astro build -> translations -> CDN rewrite -> AI corpus
npm run preview    # preview production build
npm run smoke      # production smoke test (pages + APIs + CDN)
npm run geo:audit  # GEO audit against https://hairurbane.com
```

## Repository Layout

```
src/
  data/hair/        产品、系列、色卡、FAQ、指南、站点信息 (SSOT)
  data/site/        navigation / i18n-config / languages / checkout config
  i18n/             37 语言配置、路由、翻译词典 (hair-content/) 与生成代码
  pages/            英文页面 + 局部动态页面；[lang]/ 下为 37 语言包装路由
  layouts/          HairLayout (包装 PageLayout) + Admin/其他布局
  components/       Hairurbane 组件 + AstroWind widgets/common UI
  lib/              SEO/GEO/AI/GitHub/admin 辅助库
workers/            6 个 Cloudflare Workers (contact/commerce/ai/admin/news/automation)
functions/          Pages Functions (locale middleware + /api/ask + /api/checkout)
migrations/         D1 0000–0014 迁移
scripts/            构建、翻译、AI 语料/种子、R2 上传、GEO 审计等脚本
public/             源图片、favicon、robots.txt、sitemap-index.xml、_headers、.well-known
.github/workflows/  deploy.yml（构建 + 资源初始化 + 6 Workers + Pages + 缓存清理 + smoke）、ci.yml（PR check/build）
```

## Content Model

- **Hair systems:** `src/data/hair/products.ts` — 17 products, 4 collections (Hybrid, Mono, Lace, Skin/Poly), 64 color chart in `colors.ts`, FAQ in `faq.ts`, 4 guides in `guides.ts`, brand/contact in `site.ts`.
- **Images:** `public/images/products/**` + `public/images/colors/**`; uploaded to R2 `hairurbane-assets` and served from `https://assets.hairurbane.com/images/...`.
- **Navigation:** 5 top-level categories — Hair Systems (Hair System Finder / Compare Hair Systems / Specs & Sizes), Hair Colors, Guides (Beginner Guide / guides / Size Calculator / FAQ), Custom & Wholesale (Custom Order / Custom Order Builder / Salon Wholesale / OEM & Private Label), Company (About / Manufacturing & Quality / Support / News / Contact / Shipping & Returns).
- **Shopping tools:** `/find-your-hair-system/` interactive advisor (ranked matches from `/api/ai/recommend`), `/products/compare/` side-by-side selector (up to 4 systems), `/products/specs/` full 17-model specification matrix, `/custom-order-builder/` interactive custom specification builder, `/hair-system-size-calculator/` base-area and standard-size calculator, and `/cart/` **Quote List** (add systems to a browser-saved quote list, adjust quantities and send the list to the Contact form for a personalised quote).
- **i18n:** all 37 languages have UI dictionaries (`src/data/site/i18n-config.json`) and long-form content dictionaries (`src/i18n/hair-content/<lang>.json`); brand name and `{year}` placeholder are protected from translation.

## Deployment

Push to `main` (or run `deploy.yml` manually) performs: `npm ci` → build → R2/D1/Vectorize ensure → D1 migrations + news seed → R2 custom domain `assets.hairurbane.com` → R2 image upload → Worker secrets sync → 6 Workers deploy → Pages deploy → Cloudflare cache purge. See [SETUP.md](SETUP.md) for secrets and one-time setup.

## Notes

- Checkout is intentionally disabled for hair systems (quote / custom-order model); Contact Worker + CRM lead pipeline is active.
- Content and runtime source contain only HAIR URBANE hair-system content; all legacy pool-era products/pages/data/scripts were removed.
- Long-form translations are machine generated; refresh with `npm run i18n:hair-content` after changing English copy (see [docs/operations.md](docs/operations.md)).
