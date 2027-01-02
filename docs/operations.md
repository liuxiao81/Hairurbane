# 运维手册与 QA 清单

> 更新日期：2027-01-02

## 1. 日常变更流程

1. 修改代码/内容（推荐在分支修改，PR 或本地 `npm run check && npm run build` 验证）。
2. 本地检查：`npm run check` 必须 0 errors；`npm run build` 成功。
3. 如修改英文正文/元数据：运行 `npm run i18n:hair-content` 刷新 `src/i18n/hair-content/*.json`（见下文翻译流程）。
4. 提交并推送 `main`（或 `gh workflow run deploy.yml --repo liuxiao81/Hairurbane`）。
5. 等待 Actions `Build & Deploy to Cloudflare Pages` 成功，然后执行线上验证（第 7 节）。

## 2. 内容更新

### 产品 / 系列 / 色卡 / FAQ / 指南摘要
- 文件：`src/data/hair/products.ts`、`colors.ts`、`faq.ts`、`guides.ts`、`site.ts`
- 产品图片：`public/images/products/<slug>/1..n.webp`（`imageCount` 保持一致）；色卡图：`public/images/colors/<code>.webp`、`all-64-colors.webp`
- 新增产品需同步：`products.ts` 记录 + 图片目录 + MDX/搜索索引/LLM 端点（自动读取 PRODUCTS，无需手工改索引）
- 图片更新后推送即可：工作流重新上传到 R2 `hairurbane-assets`，构建时自动重写 CDN URL。

### 页面正文（静态模板）
- 英文页面：`src/pages/*.astro`；本地化包装页在 `src/pages/[lang]/`（自动 import 英文组件，一般无需修改）。
- 导航/页脚：`src/data/site/navigation.yaml` + `Header.astro`/`Footer.astro` 的 `navTextMap`（新标签需加入 map 并在 `i18n-config.json` 加键）。
- 主题色：`src/components/CustomStyles.astro`（`--aw-color-*`）与 `src/assets/styles/tailwind.css`（Hairurbane 主题追加区）。
- 法律页：`privacy.astro`、`terms.astro`、`disclaimer.astro`。

## 3. 多语言翻译流程

### UI 文案（`src/data/site/i18n-config.json`）
1. 在 `en` 中添加/修改键值（当前仅保留源码引用的 80 个键；已清理全部泳池时代遗留键）。
2. 运行 `node scripts/translate-i18n-keys.mjs`：
   - 记录 `en` 每个键的源文哈希到 `.cache/i18n-source-hashes.json`；英文源文变化的键会自动强制重译全部 36 种语言，避免沿用旧译文。
   - 翻译缓存 `.cache/i18n-translate-cache.json`；优先 `clients5.google.com`（`dict-chrome-ex`），失败回退 `translate.googleapis.com`；`HAIR URBANE` 使用 `[[[0]]]` 占位符保护；标题式短语直译返回原文时尝试小写重译；`WhatsApp`/`FAQ`/`Contact` 等同形词保留。
   - 若接口限流可稍后重试，缺失键构建时回退 EN。
3. 如新增导航标签，同步更新 `Header.astro`/`Footer.astro` 的 `navTextMap`。

### 长文正文（`src/i18n/hair-content/<lang>.json`）
1. 修改英文页面文案并构建一次生成最新 `dist/`。
2. 运行 `npm run i18n:hair-content`（`scripts/translate-hair-content.mjs`）：
   - 从英文根页面抽取 `<main>` 可见文本（跳过 `<script>`/`<style>`/`<svg>`/`<template>`/textarea 内容）、`<title>`、meta description、`alt`/`placeholder`/`aria-label`/`title` 属性、脚本中的 `ht('…')` 动态文案，以及 `type="application/json"` 数据块中的字符串（跳过脚本/样式/URL/邮箱/slug）；按 3,400 字符/40 条批量发送 Google 翻译，分隔符 `@@@` 切分。
   - 已有词典条目经校验后复用；未翻译（译文与源文相同）、丢失品牌名（源文含 `HAIR URBANE` 而译文不含）、丢失 `{占位符}`（如 `{n}`/`{ref}`/`{l}`/`{w}`/`{unit}`）的条目会重新翻译。翻译前把品牌名和 `{占位符}` 统一替换为 `[[[n]]]` 占位符，译回后按序恢复，避免品牌名被意译/转写、避免占位符被翻译。
   - 优先使用 `clients5.google.com/translate_a/t`（`dict-chrome-ex`），失败后回退 `translate.googleapis.com`；标题式短语直译返回原文时尝试小写重译；`TRANSLATE_CONCURRENCY` 可调，默认 4；遇到 429 可降低并发或稍后重跑。
   - 结果写入 36 个非英语词典（约 1,750 条/语言）；型号/材料术语、尺寸、邮箱、公司名与地址等专有名词保留原文。
3. 构建时 `apply-hair-translations.mjs` 将词典应用于 `dist/<lang>/`：文本节点/标题/描述/OG/`alt`/`placeholder`/`aria-label`/`title` 属性（跳过 `<script>`/`<style>` 块）；品牌名 `HAIR URBANE` 保护（译文中丢失品牌名的条目回退英文）；description 自动裁剪至 ≤160 字符。
   - **动态脚本文案**：页面内联脚本（含 finder/calculator/builder/contact/hair-colors/search/compare/cart/AnswerCenter/HairLayout 加入报价单提示）用 `ht('English')` 包裹动态文案（`window.__hairT` 在 `<head>` 注入当前语言词典映射）；静态/动态链接用 `LP('/path/')` 自动补语言前缀；`type="application/json"` 数据块里的产品名、标签、推荐理由等也会进入映射，供 `ht(r.name)`/`ht(why)` 等变量查询。AI Answer Center 的 `[lang]/ai-answer-center/` 包装页已生成并纳入 sitemap 与内部链接本地化路由。
   - `<script>`/`<style>` 内容不改写；JSON-LD 块保持合法 JSON，仅翻译 `name`/`description`/`headline`/`text` 字段（其余字段如 `@type`/`url`/`sku` 原样保留）；JSON-LD 专属文案也会进入 `hair-content` 词典一起翻译。
   - `/search/` 脚本始终输出并在无 `q` 时提前返回，避免静态构建时因条件渲染丢失。
4. 构建流水线随后执行 `scripts/localize-internal-links.mjs`（`node scripts/localize-internal-links.mjs`）：将 `dist/<lang>/**.html` 中正文/表单的根相对链接（`href`/`action`）补当前语言前缀（含 `/cart/` 本地化 Quote List 与 NEWS_LOCALES 的 `/news/` 路由）；保留语言切换链接、资源、API 与根 only 路由（`/login/`、`/account/`、`/checkout/` 等）。
5. 提交词典与页面改动，推送部署。

### News 多语言 chrome
- `workers/shared/news-render.ts` 的 `LANGS`、`NEWS_UI`、`NEWS_CHROME` 覆盖全部 37 种语言（标题/副标题、Contact、Next、No posts yet、Related、`{n} min read`、页脚标语、Visit hairurbane.com、RSS 描述、404 文案等）；`workers/news-worker/wrangler.toml` 为全部 36 个非英语前缀配置 `/xx/news*` 与 `/xx/rss.xml` 路由；`NEWS_LOCALES` 与 sitemap/news 链接自动跟随路由表。
- News 文章本身仍为英文 canonical（D1 单字段存储），各语言页面 chrome 与日期格式本地化；正文翻译不在自动范围内。

## 4. News 发布

- 后台：`/keystatic/news/`（GitHub token + admin 登录）或调用 admin worker `/api/admin/news`（POST 创建；字段：title/slug/excerpt/body(markdown)/image/category/tags/author/publishDate/draft）。
- 初始种子：`scripts/seed-news.sql`（4 篇指南文章；`INSERT OR IGNORE`，重复部署不会覆盖后台修改）。
- 检查：`https://hairurbane.com/news/`、`/news/<slug>/`、`/rss.xml`、`/sitemap-news.xml`、`/llms/news/<slug>`。
- 图片建议使用 `https://assets.hairurbane.com/images/...` 绝对地址。

## 5. AI 语料与 Vectorize

- 每次构建生成 `dist/ai-corpus.json` + `dist/ai-corpus/<locale>.json`（约 2,600 chunks，37 locale）。`generate-ai-corpus.mjs` 跳过 `/en/` 镜像、noindex、薄页、llms/admin 路径。
- 种子：部署工作流自动执行 `node scripts/seed-vectorize.mjs`：
  - 计算 `dist/ai-corpus.json` SHA-256 前 20 位并读取 R2 `hairurbane-data/ai/seed-meta.json`；哈希一致则跳过。
  - 使用 Cloudflare REST Workers AI `@cf/baai/bge-m3` 嵌入（48/批）+ Vectorize `ai-index-v2` upsert（100/批）。
  - 遇到 Workers AI 每日额度耗尽（code 4006）警告并继续部署；额度恢复后再次推送会自动种子并写标记。
- 手动强制重建：`CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... npm run ai:seed -- --force` 或调用 `/api/reindex`（Bearer `REINDEX_TOKEN`）。
- 线上验证：
  ```bash
  curl -s -X POST https://hairurbane.com/api/ask \
    -H 'Content-Type: application/json' \
    -d '{"question":"Which base material is best for everyday wear?","locale":"en"}'
  curl -s -X POST https://hairurbane.com/api/search \
    -H 'Content-Type: application/json' \
    -d '{"query":"lace hair system","locale":"en"}'
  ```
  AI 额度可用时 `mode=ai`；额度耗尽时 `mode=keyword/faq` 仍返回 200。

## 6. 缓存 / 回滚 / 故障排查

### 缓存
- 部署工作流最后执行 `Purge Cloudflare edge cache`（`purge_everything`）。
- `_headers`：`/robots.txt` no-store；`/llms/*`、`/llms-index` 强制 text/markdown；`*.xml`/`*.txt` s-maxage 3600；`/contact/*` s-maxage 0；静态资源 immutable。
- 手动清缓存：Cloudflare Dashboard -> Caching -> Configuration -> Purge Everything，或 API `POST /zones/{zone}/purge_cache`。

### 常见故障
| 现象 | 排查 |
| --- | --- |
| Actions 失败于 Ensure R2/D1/Vectorize | Token 账户/权限；`CLOUDFLARE_ACCOUNT_ID` 是否为 Hairurbane 账户 `7ae16714...` |
| R2 上传个别失败 | 脚本已自动重试 4 次；查看日志 `[upload-assets-r2] FAILED`；重跑工作流即可 |
| `Seed Vectorize` 报 4006 | 正常警告（Workers AI 每日免费额度 10k neurons）；部署会继续；额度恢复后下次推送自动补种 |
| `/api/ask` 500 | 旧版本会直接失败；当前版本已捕获 Workers AI/embedding 异常并降级；检查 worker 是否最新部署 |
| 图片 404/530 | 检查 `assets.hairurbane.com` 自定义域与 CNAME；`psql`? 用 `curl -I https://assets.hairurbane.com/images/og-default.jpg` |
| Contact 提交 400 Captcha | Turnstile site/secret 属于同一 widget 且域名含 hairurbane.com；或检查 Secret 配置 |
| 旧内容缓存 | 确认 workflow Purge 步骤执行；检查 `_headers` 与 `curl -I` 的 `cf-cache-status` |
| `npm run check` 失败 | 查看 `astro-check` 输出；当前基线 338 files / 0 errors |

### 回滚
- 代码：`git revert <sha>` 推送（自动触发部署）或 Cloudflare Pages Dashboard 回滚部署；Worker 可在 Cloudflare Dashboard 回滚版本。
- D1：Workers 迁移不可自动回滚；重要数据变更前先导出（`wrangler d1 export hairurbane-db --remote --output backup.sql`）。
- R2：`hairurbane-assets` 仅存公开图片，可重新上传覆盖；源图保存在 git `public/images`。

## 7. QA 清单（每次部署后）

```bash
# 1. 构建与类型
npm run check
npm run build

# 2. 线上页面
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/fr/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/uk/products/australia/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/find-your-hair-system/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/products/compare/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/products/specs/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/custom-order-builder/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/hair-system-size-calculator/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/oem-odm/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/manufacturing-quality/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/support/

# 一键冒烟（页面/API/CDN）
npm run smoke

# 3. 静态端点
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/sitemap-index.xml
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/sitemap-products.xml
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/llms.txt
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/llms-full.txt
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/llms-index
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/news/
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/rss.xml

# 4. Workers
curl -s https://hairurbane.com/api/health
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/api/cart
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/api/contact
curl -s -o /dev/null -w "%{http_code}\n" https://hairurbane.com/api/automation/geo/score

# 5. 图片 CDN
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" https://assets.hairurbane.com/images/products/australia/1.webp

# 6. GEO 全量审计（应 226/226）
npm run geo:audit

# 7. 无关内容检查（应 0）
node -e "const fs=require('fs'),path=require('path');const root='dist';const re=/felizbay|aquafarer|drop.?stitch|inflatable|swimming pool|Water care|ideas\./i;let n=0;const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(html|json|txt|xml|js|css)$/.test(e.name)&&re.test(fs.readFileSync(p,'utf8')))n++;});walk(root);console.log('unrelated hits:',n);"
```

人工抽查：
- 首页/移动端导航 5 大类下拉、语言切换器（切换后 URL 与 UI、正文翻译正常）、搜索弹窗（静态+news 结果）、AI Chat 4 个假发问题提示。
- 产品列表 17 款 + 4 系列 + 64 色卡筛选；产品详情图册/规格/CTA。
- Contact 提交（Turnstile 通过时收到 RFQ 编号；后台 Submissions/CRM 可见；Resend 收件）。
- `/keystatic/` 后台登录后 Dashboard 统计、Submissions、CRM、News、Users、Navigation、Branding、Languages、SEO 页面可访问。
- 全站色系（ink/cream/copper，无蓝/紫/绿色残留按钮）；无 “Water care / Cold Plunge / pool / Felizbay”等无关内容。
