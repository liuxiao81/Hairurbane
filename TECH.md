# HAIR URBANE 技术架构文档

> 更新日期：2027-01-02
> 适用范围：`D:\Github\Hairurbane` / `https://github.com/liuxiao81/Hairurbane` / `https://hairurbane.com`
> 基础架构来源：Felizbay 3.0（Astro 7 SSG + Cloudflare 边缘栈），已改造为 HAIR URBANE 男士假发系统官网，旧泳池产品/页面/数据/脚本已全部移除。

## 1. 总体架构

```
Browser / AI Crawler
  -> Cloudflare DNS / CDN / WAF
  -> Cloudflare Pages (Astro 7 static dist, 37 locales)
       /api/ask, /api/checkout                     -> Pages Functions
       /api/contact*                               -> hairurbane-contact Worker
       /api/cart*, /api/checkout/session*,         -> hairurbane-commerce Worker
       /api/shipping/quote*, /api/orders/*,
       /api/analytics/*, /api/webhooks/payment*
       /api/chat*, /api/ask*, /api/search*,        -> hairurbane-ai Worker
       /api/embed*, /api/reindex*, /api/ai/*,
       /api/track*
       /api/admin/*, /api/auth/*, /api/account/*,  -> hairurbane-admin Worker
       /api/health
       /news*, /{lang}/news*, /rss.xml,            -> hairurbane-news Worker
       /sitemap-news.xml, /llms/news/*
       /api/automation/* + cron                    -> hairurbane-automation Worker
  -> D1 hairurbane-db (migrations 0000–0014)
  -> R2 hairurbane-data (worker data/cache/inquiry files)
  -> R2 hairurbane-assets + custom domain assets.hairurbane.com (all site images)
  -> Vectorize ai-index-v2 (1024-d cosine, Workers AI bge-m3 embeddings)
  -> Workers AI (LLM answer generation; optional, keyword/FAQ fallback when quota unavailable)
```

## 2. 关键原则

- **纯静态优先**：公开页面全部在构建期生成；动态能力通过 Cloudflare Workers 按路径路由挂载。
- **SSOT 数据**：产品、系列、色卡、FAQ、指南、站点信息集中在 `src/data/hair/`；页面模板只消费数据。
- **内容与部署分离**：GitHub `main` 推送触发单条 `deploy.yml`，自动完成资源检查、迁移、种子、Worker 与 Pages 发布。
- **HAIR URBANE 品牌一致**：所有文案/视觉/翻译/JSON-LD/LLM 输出仅包含男士假发系统（及附件相关）内容。
- **可降级**：AI 配额耗尽时 `/api/ask`、`/api/chat`、`/api/search` 降级到关键词/FAQ/产品检索；向量索引种子遇配额耗尽不阻断部署。

## 3. 目录结构

```
src/
  config.yaml / config.<lang>.yaml   品牌、SEO、UI 配置（强制 light:only）
  config/facts.json                  JSON-LD 品牌事实
  content.config.ts                  Astro content collections（新闻/产品，当前为空占位）
  data/hair/
    products.ts  17 款产品 + 4 个系列（Hybrid/Mono/Lace/Skin-Poly）
    colors.ts    64 色发色表 + 色系分组
    faq.ts       7 组 30 问 FAQ
    guides.ts    4 篇首页/指南结构化内容
    site.ts      品牌、联系方式、地址、域名
  data/site/
    navigation.yaml                 5 大类一级导航 + footer 分组
    i18n-config.json                37 语言 UI 词典（导航/按钮/AI 聊天等）
    languages.yaml                  37 语言列表（Header 语言切换器）
    checkout.ts / secrets.yaml      结账配置与联系配置
  data/product-commerce.ts          发品目录适配（CHECKOUT_CATALOG 为空；/cart/ 已改为 Quote List 前端）
  data/product-shipping.ts          运费报价（统一 manual/quoteRequired）
  i18n/
    config.ts / routing.ts / root-only.ts / utils.ts   多语言路由核心
    hair-content/<lang>.json        36 个非英语长文翻译词典
    generated/                      构建生成：ui-<lang>.ts、pages/*.ts、site-data.ts
  pages/
    index/about/contact/faq/hair-colors/custom-order/salon-wholesale/
    shipping-returns/privacy/terms/disclaimer/search/404
    products/index.astro, products/[slug].astro, products/compare.astro, products/specs.astro
    find-your-hair-system.astro        Hair System Finder 交互式推荐（调用 /api/ai/recommend）
    custom-order-builder.astro         定制规格构建器（基材/尺寸/64 色/密度/长度/波浪/数量 -> Contact 预填/WhatsApp）
    hair-system-size-calculator.astro  头围覆盖面积/标准底网尺寸计算器
    oem-odm.astro                     OEM/ODM & Private Label 业务页
    manufacturing-quality.astro       制造工艺与质检页
    support.astro                     支持中心（指南/选型/FAQ/配送/联系入口）
    collections/[slug].astro
    guides/index.astro + 4 篇静态指南
    [lang]/...                      37 语言包装路由（import 英文页面组件）
    llms*.ts, llms/products/[slug].ts, llms/guides/[slug].ts
    sitemap.xml.ts, sitemap-products.xml.ts, manifest.json.ts, search-index.json.ts
    admin.astro, login/register/checkout/order-confirmation/account/orders（cart.astro 为 Quote List，已随 37 语言本地化）
    keystatic/*                     后台管理工具页
    ai-answer-center/index.astro
  layouts/
    HairLayout.astro                 HAIR URBANE 页面布局（包装 Felizbay PageLayout）
    Layout.astro / PageLayout.astro / AdminLayout.astro 等
  components/
    ProductCard.astro / Logo / widgets/* / common/* / ai/AnswerCenter / widgets/AIChat
  lib/                               github.ts, rag.ts, geo-seo/, geo/, ai-*, markdown, token-store 等
  styles/                            Tailwind 主题附加样式（在 assets/styles/tailwind.css）
workers/
  contact-worker/ commerce-worker/ ai-worker/ admin-worker/ news-worker/ automation-worker/ shared/
functions/
  _middleware.ts                     locale/geo/Accept-Language 路由、已移除 locale 301
  api/ask.ts                         静态 FAQ 问答（Pages 路径；线上被 AI Worker 同路径覆盖）
  api/checkout.ts                    在线结账关闭（503）
migrations/                          D1 SQL migrations 0000–0014
scripts/                            构建、翻译、CDN、AI 语料、种子、上传、部署、审计脚本
public/
  images/{products,colors}          源图（WebP），构建上传 R2
  favicon.svg, robots.txt, sitemap-index.xml, _headers, .well-known/{entity.json,security.txt}
.github/workflows/deploy.yml        单条完整部署流水线
```

## 4. 构建流水线

`npm run build` 顺序执行：

1. `node scripts/generate-data-json.mjs` — 生成 `public/data/i18n-config.json`、`src/i18n/generated/page-content.json`、`site-data.ts`。
2. `node scripts/_gen-uiall.cjs` — 从 `i18n-config.json` 合并 EN fallback，生成 `src/i18n/generated/ui/<lang>.ts` 与 `ui-all.ts`（37 语言）。
3. `node scripts/_gen-pages.cjs` — 生成页面翻译模块。
4. `node scripts/gen-icon-svgs.cjs` — 生成内联图标集。
5. `node scripts/generate-image-dimensions.mjs` — 扫描 `public/images` 生成 `src/data/site/image-dimensions.json`（152 张）。
6. `astro build` — 静态生成（约 1,500+ 页面：EN + 37 语言 + LLM/地图/sitemap 等端点）。
7. `node scripts/apply-hair-translations.mjs` — 对 `dist/<lang>/**.html` 的 `<main>` 文本、`<title>`、description/OG meta、`alt`/`placeholder`/`aria-label`/`title` 属性应用 `src/i18n/hair-content/<lang>.json`；保护品牌名 `HAIR URBANE` 不被误译；description 裁剪至 ≤160 字符；向含 `ht('…')` 的本地化页面注入 `<head>` 级 `window.__hairT` 词典映射（包含 `type="application/json"` 数据块中的产品/推荐理由等动态值）。
8. `node scripts/localize-internal-links.mjs` — 将 `dist/<lang>/**.html` 中正文与表单的根相对 `href`/`action` 补当前语言前缀（本地化路由、`/cart/` Quote List、NEWS_LOCALES 的 `/news/`）；跳过语言切换链接、资源/API、根 only 路由（login/account/checkout 等）。
9. `node scripts/rewrite-assets-cdn.mjs` — 将所有 `/images/`、`/files/` 及 `https://hairurbane.com/images/` 重写为 `https://assets.hairurbane.com/...`。
10. `node scripts/generate-ai-corpus.mjs` — 从 `dist/` 抽取可索引页面文本，生成 `dist/ai-corpus.json` 与 `dist/ai-corpus/<locale>.json`（37 语言，约 2,600 chunks），同时作为 AI Worker 关键词兜底语料与 `/ai-corpus.json` 运行时数据。

其他关键脚本：

- `scripts/translate-hair-content.mjs` (`npm run i18n:hair-content`) — 英文正文/元数据/属性/`ht('…')` 动态文案/JSON 数据字符串 → 36 语言词典（Google 批量分隔符翻译，可续跑；校验缓存，自动重译译文与源文相同、丢失品牌名或丢失 `{占位符}` 的条目；品牌名与占位符统一编号占位保护；clients5 优先、translate.googleapis 回退）。
- `scripts/upload-assets-r2.mjs` — 并发 5、重试 4 次上传 `public/images|files` 到 R2 `hairurbane-assets`，immutable cache-control。
- `scripts/seed-vectorize.mjs` (`npm run ai:seed`, `--force`) — 读取 `dist/ai-corpus.json`，批嵌入并 upsert 到 Vectorize `ai-index-v2`；使用 R2 `hairurbane-data/ai/seed-meta.json` 记录语料哈希，未变化自动跳过；Workers AI 配额耗尽时警告并 exit 0。
- `scripts/deploy-workers.mjs` — 6 个 Worker 并行 `wrangler deploy -c workers/<name>/wrangler.toml`。
- `scripts/run-geo-audit.ts` (`npm run geo:audit [url]`) — 本地运行 GEO 审计（26 targets / 226 checks）。
- `scripts/prod-smoke.mjs` (`npm run smoke`) — 线上冒烟测试：页面/多语言/LLM/sitemap/robots/CDN 图片/health/cart/contact/automation/ask/search（含新功能页、超时重试）。
- `scripts/seed-news.sql` — 4 篇初始假发指南/新闻文章（idempotent `INSERT OR IGNORE`）。

## 5. 多语言（37 语言）

- 语言列表：en, de, pt, fr, es, it, ru, pl, ar, nl, sv, no, el, fi, da, th, tr, id, cs, hr, hu, ro, sk, bg, sl, sr, lt, lv, et, he, ms, tl, kk, uz, uk, az, fa。
- **UI 词典**：`src/data/site/i18n-config.json`，37 语言、仅保留源码引用的 80 个键（泳池时代遗留键已清理）；新增/修改 EN 键后运行 `node scripts/translate-i18n-keys.mjs` 批量补齐，脚本通过 `.cache/i18n-source-hashes.json` 识别英文源文变更并强制重译全部语言；`HAIR URBANE` 占位符保护；缺失键在 `_gen-uiall.cjs` 合并时回退 EN。
- **路由**：`src/i18n/config.ts`、`routing.ts`、`root-only.ts`；`LOCALIZED_ROUTES` 定义可语言前缀的路径（products/collections/guides/hair-colors/custom-order/custom-order-builder/hair-system-size-calculator/salon-wholesale/oem-odm/manufacturing-quality/support/shipping-returns/about/contact/faq/privacy/terms/disclaimer/search/find-your-hair-system/ai-answer-center/cart）。`/news/` 由 News Worker 处理全部 37 种语言前缀（`wrangler.toml` 显式路由 + `NEWS_LOCALES` 派生）。AI Answer Center 已生成 37 语言页面并进入 sitemap。
- **本地化页面**：`src/pages/[lang]/` 下的包装页 import 英文页面组件，渲染时 `Astro.url` 驱动当前 locale 的 Header/Footer/语言切换器与 canonical/hreflang。
- **长文内容词典**：`src/i18n/hair-content/<lang>.json`（36 个非英语，每份约 1,800 条），构建后处理应用到本地化页面文本/标题/meta/`alt`/`placeholder`/`aria-label`/`title` 及 JSON-LD 的 `name`/`description`/`headline`/`text` 字段。品牌名 `HAIR URBANE` 与 `{占位符}`（`{n}`/`{ref}`/`{l}`/`{w}`/`{unit}`）通过编号占位符保护并强制译文保留；`nav.footNote` 的 `{year}` 占位符跨语言统一修复。审计后仅剩型号/材料术语（Hybrid/Mono/Hollywood）、`Australia`、公司地址等专有名词保留英文。
- **动态脚本文案**：find-your-hair-system、hair-system-size-calculator、custom-order-builder、contact、hair-colors、search、products/compare、cart（Quote List）、AI Answer Center（AnswerCenter 组件，按 URL 语言传 `lang`/`data-lang`，问答点击使用可见本地化问题文本）、HairLayout 加入报价单提示（`Added ✓`）与 Header 搜索脚本用 `ht('…')` 取当前语言翻译、用 `LP('/path/')` 为动态链接补语言前缀；`apply-hair-translations.mjs` 在 `<head>` 注入 `window.__hairT`（仅当前页面用到的词条 + JSON 数据块中的产品名/标签/推荐理由）；未匹配时回退英文。构建后 `scripts/localize-internal-links.mjs` 统一为正文/表单的根相对 `href`/`action` 补语言前缀（含本地化 Quote List 与 NEWS_LOCALES 的 `/news/`），跳过语言切换、资源/API 与根 only 路由；JSON-LD 仅翻译白名单字段并保持合法 JSON。
- **hreflang**：`Layout.astro` 为可本地化路由输出 37 语言 + x-default 链接；根 only 路由（admin/api/checkout/account/login 等）不输出语言/alternate 链接。Quote List（`/cart/` 与 `/<lang>/cart/`）已纳入本地化路由并在 37 语言中输出。
- **语言切换**：`Header.astro` 读取 `languages.yaml`，`localizeUsePath()` 生成目标 locale URL；404 页特判跳语言首页。

## 6. 内容与图片

- 产品：17 款（Hybrid 5 / Mono 3 / Lace 6 / Skin-Poly 3，见 `src/data/hair/products.ts`），每款含 slug/code/name/tagline/summary/description/baseDesign/density/hairLength/hairType/hairWave/hairStyle/knotting/lifespan/sizes/features/bestFor/imageCount。
- 色卡：64 色，`src/data/hair/colors.ts` + `public/images/colors/*.webp`（42 独立色图 + `all-64-colors.webp`）。
- 图片：152 张源图，`public/images/products/<slug>/1..n.webp` 与 `public/images/colors/`；构建后所有链接指向 `https://assets.hairurbane.com/images/...`。
- 指南：`src/data/hair/guides.ts` 为 LLM/索引提供结构化摘要；页面正文由 `src/pages/guides/*.astro` 提供。

## 7. 主题与视觉

- 色板：墨黑 `#171310`、奶油 `#f7f1e8`、铜棕 `#b4794b`、深铜 `#8e5a31`、浅铜 `#d8b394`、沙色 `#e3d2be`、暖灰文字 `#6c5f53`。
- `src/components/CustomStyles.astro` 覆盖 `--aw-color-primary/secondary/accent/text-heading/text-default/text-muted/bg-page` 变量；`config.yaml` 设置 `ui.theme: light:only`，`PageLayout` 关闭主题切换，避免暗色模式与奶油主题冲突。
- Header/Footer/Announcement/Logo、AI Chat、Answer Center、搜索页、结账/登录/注册、Keystatic/Admin、News Worker 页面均统一到暖色系。
- 主 Tailwind 入口 `src/assets/styles/tailwind.css` 在 Felizbay 样式基础上追加 Hairurbane `@theme`（ink/cream/copper/sand 等）与 `.container-x/.card/.eyebrow/.hair-btn-*` 组件类。

## 8. Cloudflare Workers

所有 Worker 配置位于 `workers/<name>/wrangler.toml`；`database_id` 在部署工作流中按 D1 实际 ID 注入（仓库保持占位符 `REPLACE_WITH_D1_DATABASE_ID`）。

| Worker | 名称 | 路由 | 绑定 | 说明 |
| --- | --- | --- | --- | --- |
| contact | `hairurbane-contact` | `hairurbane.com/api/contact*` | D1 DB, R2 DATA_BUCKET | 接收 JSON 或 multipart；字段校验、蜜罐、Turnstile（配置密钥时）、D1 限流 5/h、inquiry + lead/RFQ/CRM 记录、R2 附件（20MB，白名单+内容嗅探）、Resend 通知邮件 |
| commerce | `hairurbane-commerce` | `/api/cart*`, `/api/checkout/session*`, `/api/shipping/quote*`, `/api/analytics/*`, `/api/orders/*`, `/api/webhooks/payment*` | D1 DB | 匿名购物车/订单/库存/分析框架保留；`CHECKOUT_CATALOG` 为空、`product-shipping` 强制 quoteRequired；在线零售结账关闭 |
| ai | `hairurbane-ai` | `/api/chat*`, `/api/ask*`, `/api/search*`, `/api/embed*`, `/api/reindex*`, `/api/ai/*`, `/api/track*`；cron `0 3 * * *` | AI, VECTORIZE, R2 DATA_BUCKET, D1 DB | `/api/ask`/`/api/chat` 先走 Vectorize RAG + Workers AI 生成；失败或配额耗尽降级到关键词（`ai-corpus`）+ FAQ + 产品兜底；`/api/search` 同样降级；`/api/ai/recommend|compare|compatibility|calculate|shopping-guide` 基于 Hairurbane 产品数据；速率限制/配额/缓存写入 D1/R2 |
| admin | `hairurbane-admin` | `/api/admin/*`, `/api/auth/*`, `/api/account/*`, `/api/health` | D1 DB, R2 DATA_BUCKET | better-auth 管理认证、D1 统计/询盘/CRM/新闻 CRUD、GitHub-backed 内容接口、`/api/health` 返回 service=hairurbane |
| news | `hairurbane-news` | `hairurbane.com/news*`, 15 语言 `/{lang}/news*`, `/rss.xml` 等, `/sitemap-news.xml`, `/llms/news/*` | D1 DB | 从 D1 `news` 渲染列表/文章/分类/标签/分页/RSS/sitemap/news search-index/llm markdown；15 语言 chrome（NEWS_UI） |
| automation | `hairurbane-automation` | `/api/automation/*`；cron `0 2 * * *`, `0 3 * * 1` | D1 DB, R2 DATA_BUCKET | GEO 审计（`DEFAULT_PAGE_TARGETS`/`DEFAULT_ENDPOINTS` 已适配 Hairurbane）、证据型 FAQ 生成、AI 可见性抽样（Gemini 等）、D1 清理；接口由 `AUTOMATION_API_TOKEN` 保护 |

### Pages Functions (`functions/`)

- `functions/_middleware.ts`：`languages` 路由识别；按 cookie `x-user-locale`、`cf-ipcountry`、`Accept-Language` 重定向到对应 locale（排除 `/api`、`/keystatic`、`/admin`、`/login`、`/internal`、`/images`、`/assets`、`/favicon`、`/llms` 与带扩展路径）；已移除 locale（zh/vi/hi/ja/ko）前缀 301 剥离。
- `functions/api/ask.ts`：基于 `src/data/hair/faq.ts` 的静态 FAQ 问答兜底（线上 `/api/ask*` 路由由 AI Worker 优先接管）。
- `functions/api/checkout.ts`：在线结账统一返回 503（quote/custom order 模式）。

## 9. D1 数据库 (`hairurbane-db`)

- 迁移目录 `migrations/`：0000_init, 0001_news, 0002_rate_limit, 0003_inquiry_ip, 0004_inquiry_routing, 0005_advisor_event, 0006_commerce_core, 0007_payment_events, 0008_inventory, 0009_customer_data, 0010_marketing_attribution, 0011_order_confirmation, 0012_crm_pipeline, 0013_advisor_funnel, 0014_ai_referral。
- 主要表：auth/user/session（better-auth）、inquiry、lead/lead_activity/lead_product_interest/lead_source、news、rate_limit、advisor_event、cart/cart_item、order/payment/payment_event、inventory_item/inventory_reservation、analytics_session/analytics_event/order_attribution。
- 初始 News：`scripts/seed-news.sql` 插入 4 篇 Hairurbane 指南/新闻（`INSERT OR IGNORE`，slug 唯一索引）。

## 10. R2、CDN 与资源

- `hairurbane-assets`：公开自定义域 `assets.hairurbane.com`，存 `images/products/**`, `images/colors/**`, `images/og-default.jpg`（以及可选 `files/**`）。部署工作流自动 attach custom domain（API）/创建 proxies CNAME/上传 152 张图片。
- `hairurbane-data`：私有 Worker 数据：inquiry 附件 `inquiry-files/`、AI 缓存/配额/日志、`ai/seed-meta.json`、`seo/scores/geo.json`、GEO 可见性报告等。
- 根 `wrangler.toml` 保留 `ASSETS_R2 -> hairurbane-assets` 绑定说明；Pages 项目读取 `dist/`，其中 `dist/images/**` 仍存在作为源副本但页面引用已全部重写到 CDN。
- `public/_headers`：`_astro/*` immutable；`/images/*`、`/files/*`、`/favicon/*` immutable；`*.xml`/`*.txt` s-maxage 3600；`/robots.txt` no-store/CDN no-store；`/llms/*`、`/llms-index` 强制 markdown content-type；`/contact/*` s-maxage 0；`/search/*` s-maxage 300；购物车/结账/账户/admin/keystatic/login/register 私有 no-store；HSTS max-age 1 年。

## 11. AI / 搜索 / GEO

- **AI 语料**：构建生成 `dist/ai-corpus.json`（37 locale，含每 locale hash/chunks/bytes）与 `dist/ai-corpus/<lang>.json`（chunks: id/locale/url/title/text/type）；构建 `generate-ai-corpus` 排除 `/en/` 镜像、noindex、重定向、薄页；本地化正文翻译先应用再生成语料。
- **Vectorize**：`ai-index-v2`，1024 维 cosine；`scripts/seed-vectorize.mjs` 用 `@cf/baai/bge-m3` 嵌入并 upsert；R2 `ai/seed-meta.json` 记录 corpusHash 避免重复种子；配额耗尽降级不阻断部署。
- **AI Worker 问答流程**：`handleAsk`/`handleChat` → 速率限制 D1 → 缓存读取 R2 → `embedOne` + Vectorize metadata locale filter → 生成答案（Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast`）→ 异常/空结果走 `keywordFallback`（corpus 关键词 + FAQ_FLAT + PRODUCTS）；`/api/search` 同样降级为关键词结果；`/api/reindex` 支持按 locale 分片嵌入（`REINDEX_TOKEN` 保护）。
- **静态站内搜索**：`dist/search-index.json`（产品/系列/指南/页面）+ News Worker `/news/search-index.json`（仅 15 语言启用 localized news URL）；Header 搜索弹窗合并两份索引。
- **LLM/Markdown 端点**：`/llms.txt`、`/llms-full.txt`（>20KB，含 `## Site Pages`、产品规格、指南、FAQ）、`/llms-index`、`/llms/products/<slug>`（含 `Source: URL`）、`/llms/guides/<slug>`；News Worker `/llms/news/<slug>`。
- **GEO 审计**：`workers/automation-worker/src/geo-audit.ts` 默认 26 个目标（Hairurbane 首页/About/Contact/Products/产品详情/色卡/指南/多语言页面 + robots/sitemap-index/sitemap-products/llms 三端点/entity/产品 markdown）；`npm run geo:audit` 或 automation worker `/api/automation/geo/score` 运行；最近结果 226/226 通过。

## 12. Contact / CRM / News / Admin

- **联系表单**（`src/pages/contact.astro`）：字段名/邮箱/国家/主题/产品/留言；隐藏蜜罐 `email_confirm`；POST FormData 到 `/api/contact`（携带 Turnstile 隐藏字段、locale、landingPath、匿名 `fb_analytics_session`）；自动映射 firstName/lastName/inquiryType(retail|wholesale|oem|support)/productInterest/subject/message；成功返回 RFQ 编号与状态提示。
- **Turnstile**：构建注入 `PUBLIC_TURNSTILE_SITE_KEY`（来自仓库 secret `TURNSTILE_SITE_KEY`）；Contact Worker 在配置 `TURNSTILE_SECRET_KEY` 时强制校验。
- **News**：News Worker 读 D1 `news`（draft=false 按 publish_date desc）；公开路径 `/news/`, `/news/page/N`, `/news/category/<slug>`, `/news/tag/<slug>`, `/news/<slug>/`, `/news/search-index.json`, `/rss.xml`, `/sitemap-news.xml`, `/llms/news/<slug>`；15 语言 chrome 通过 `NEWS_UI`，文章正文英文 canonical。
- **Admin**：`/login`、`/register`、`/admin`、`/keystatic/...`（Dashboard/Submissions/CRM/Marketing/Products/News/Users/Navigation/Branding/Languages/SEO/GitHub Token/Contact Form）。AdminLayout 用 better-auth `/api/auth/get-session` 做前端会话校验；内容编辑通过 GitHub Token（cookie `token-store`）调用 `src/lib/github.ts`（默认 repo `liuxiao81/Hairurbane`）；ProductAdmin 列表读取 `src/content/products/`（旧 MDX 兼容路径，Hairurbane SSOT 实际在 `src/data/hair/products.ts`）。
- **产品管理说明**：Hairurbane 产品目录 SSOT 为 `src/data/hair/products.ts`，当前需通过代码/PR 更新；Keystatic 产品页保留架构兼容但非 Hairurbane 目录来源。

## 13. 交易与账户（状态）

- 发品为报价/定制模式：`CHECKOUT_CATALOG={}`、`/api/checkout` 返回 503、`/api/checkout/session` 需 catalog 报价；购物车/订单/库存/analytics/Stripe webhook 框架代码保留未启用。
- `/cart/`, `/checkout/`, `/order-confirmation/`, `/account/orders/`, `/login/`, `/register/` 页面存在且 no-store/noindex 风格管理；Commerce Analytics / Commerce Worker 仍部署。

## 14. SEO / 元数据 / Sitemap

- `Layout.astro` 输出 canonical、hreflang 37 语言 + x-default、RSS autodiscovery、Organization/WebSite JSON-LD（`src/config/facts.json` + `getAboutSchema`）、`src/components/common/Metadata.astro` 处理标题/描述长度与 robots；`AiSignal`/`CommerceAnalytics`/`CloudflareAnalytics` 组件保留。
- `sitemap-index.xml` 索引 `sitemap.xml`（37 语言全页面 + 15 语言 News 入口）、`sitemap-products.xml`（17 产品）、`sitemap-news.xml`（News Worker 动态）。
- `public/robots.txt`：允许 `/`；Disallow `/keystatic/ /admin/ /api/ /account/ /cart/ /checkout/ /login/ /register/`；显式 GPTBot/ClaudeBot/PerplexityBot 允许 `/` 并屏蔽私有路径；Sitemap 指向 `sitemap-index.xml`。
- `.well-known/entity.json`、`security.txt` Hairurbane 版本；`manifest.json` 品牌/主题色/图标（Hairurbane）。

## 15. 部署工作流（`.github/workflows/deploy.yml`）

触发：push `main` 或手动 `workflow_dispatch`；`permissions: contents: read`；环境 `NODE_VERSION=22`、`ASSETS_BASE_URL=https://assets.hairurbane.com`。

步骤：
1. 检查 Cloudflare secrets；checkout；setup-node；`npm ci`；`npm run build`（注入 `PUBLIC_TURNSTILE_SITE_KEY`）。
2. Ensure R2 buckets：`hairurbane-assets`、`hairurbane-data`（已存在则跳过）。
3. Ensure D1：API 查询/创建 `hairurbane-db`，将 database_id 注入所有 `workers/*/wrangler.toml`。
4. `wrangler d1 migrations apply hairurbane-db --remote -c workers/news-worker/wrangler.toml`（自动跑 0000–0014）。
5. 执行 `scripts/seed-news.sql`（幂等种子）。
6. Ensure Vectorize `ai-index-v2`（1024 cosine，已存在则跳过）。
7. Claim workers.dev subdomain（若未认领则尝试 hairurbane / hairurbane-web / hairurbane-cn）。
8. Attach R2 custom domain `assets.hairurbane.com`：解析 zone id（API 查 `hairurbane.com`，回退 `CLOUDFLARE_ZONE_ID`），attach custom domain + 确保 proxied CNAME。
9. Upload images to R2：`node scripts/upload-assets-r2.mjs`（并发 5，失败重试 4 次）。
10. Sync worker secrets：contact/admin/ai/commerce/automation（未设置的可选 secret 自动忽略，使用 `wrangler secret bulk`）。
11. Seed Vectorize：`node scripts/seed-vectorize.mjs`（语料未变跳过；配额耗尽警告并继续）。
12. Deploy Workers：`npm run deploy:workers`（6 个并行 wrangler deploy）。
13. Ensure Pages project `hairurbane`；`wrangler pages deploy dist --project-name hairurbane --branch main --commit-dirty=true`。
14. Purge Cloudflare edge cache（`purge_everything`，zone 通过 API 解析；失败不阻断）。

仓库 Secrets 清单（Actions）：
- 必需：`CLOUDFLARE_API_TOKEN`（Pages/Workers/D1/R2/Vectorize/Workers AI/Zone 权限）、`CLOUDFLARE_ACCOUNT_ID`。
- 可选/推荐：`CLOUDFLARE_ZONE_ID`、`RESEND_API_KEY`、`CONTACT_EMAIL_TO`、`CONTACT_FROM_EMAIL`、`TURNSTILE_SITE_KEY`、`TURNSTILE_SECRET_KEY`、`BETTER_AUTH_SECRET`、`SESSION_SECRET`、`ADMIN_EMAILS`、`GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`、`REINDEX_TOKEN`、`AUTOMATION_API_TOKEN`、`CLEANUP_TOKEN`、`GSC_CLIENT_ID`、`GSC_CLIENT_SECRET`、`GSC_REFRESH_TOKEN`、`GSC_SITE_URL`、`GEMINI_API_KEY`、`OPENAI_API_KEY`、`PERPLEXITY_API_KEY`、`ANTHROPIC_API_KEY`、`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`、`SHIPPING_RATES_JSON`、`ORDER_FROM_EMAIL`。

## 16. 已知限制与边界

- 长文翻译为机器翻译（Google 批量分隔符），所有 37 语言可用；新增/改写英文正文、属性或 `ht('…')` 动态文案后需要先构建再重跑 `npm run i18n:hair-content`，提交更新后的 `src/i18n/hair-content/<lang>.json` 后再构建部署。品牌名与 `{占位符}` 由占位符与后处理双重保护；型号/材料术语、尺寸、邮箱、公司名与地址为合理保留项，若新增含品牌名的长句建议抽查翻译结果。
- Workers AI 免费额度每日 10k neurons；额度耗尽时 `/api/ask`、`/api/chat`、`/api/search` 返回关键词/FAQ 兜底模式（`mode: keyword/faq`），部署继续但不会阻塞 Pages/Workers。
- 在线零售结账（Stripe）未启用；产品价格与定制/批发需通过 Contact Worker / 邮件 / WhatsApp 报价。
- Keystatic 产品编辑页仍读取 `src/content/products/` MDX（历史架构保留），Hairurbane 产品目录以 `src/data/hair/products.ts` 为准。
- `www.hairurbane.com` 目前直接返回同源内容（canonical 指向 apex）；如需 www→apex 301 可在 Cloudflare Redirect Rules 配置。
- News 文章正文为英文 canonical（D1 存储单语言），全部 37 种语言页面提供完整本地化 chrome（`NEWS_UI` 标题/副标题 + `NEWS_CHROME` 导航/页脚/分页/相关/阅读时长/RSS/404 文案）；路由 `workers/news-worker/wrangler.toml` 覆盖 36 个非英语前缀的 `/xx/news*` 与 `/xx/rss.xml`。

## 17. 最近验证结果（2027-01-02）

- `npm run check`：`astro check` Result (338 files) 0 errors / 0 warnings。
- `npm run build`：成功；生成约 1,500+ 页面、37 语言 AI 语料（约 2,600 chunks）、翻译后正文、CDN 重写完成。
- 线上 `npm run geo:audit`：26 targets / 226 checks，226 pass / 0 fail（100%）。
- 线上 API：`/api/health` 200；`/api/contact` GET 405/校验 400；`/api/cart` 200；`/api/ask`、`/api/search` 200（额度耗尽时 keyword/faq 兜底）；`/news/`、`/rss.xml`、`/sitemap-news.xml`、`/llms*` 200；`assets.hairurbane.com` 图片 200。
- `dist` 扫描泳池/Felizbay/Water care/ideas 等无关关键词：0 命中。
