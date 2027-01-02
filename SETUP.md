# HAIR URBANE 环境搭建与部署指南

> 更新日期：2027-01-02
> 适用于 `D:\Github\Hairurbane` / `https://github.com/liuxiao81/Hairurbane` / Cloudflare 账户 `7ae16714e5ee8c0ac9bed84cc165cd79`

## 1. 前提

- Node.js >= 22（`.node-version` 为 22）
- npm
- Cloudflare 账户（拥有 `hairurbane.com` zone），API Token 需具备：
  - Account：Cloudflare Pages Edit、Workers Scripts Edit、D1 Edit、Workers R2 Storage Edit、Vectorize Edit、Workers AI Edit、Account Settings Read
  - Zone（`hairurbane.com`）：Zone Read、DNS Edit、Workers Routes Edit、Cache Purge Purge
- GitHub 仓库 `liuxiao81/Hairurbane` 的 Actions 管理权限（用于配置 Secrets）
- （可选）Resend、Turnstile、Stripe、Google OAuth、GSC、Gemini/OpenAI 等第三方凭据

## 2. 本地安装与构建

```bash
cd D:\Github\Hairurbane
npm install
npm run dev          # http://localhost:4321
npm run check        # Astro/TypeScript 检查（应 0 errors）
npm run build        # 生成 data/i18n/翻译/CDN/AI 语料 -> dist/
npm run preview      # 预览生产构建
npm run smoke        # 线上冒烟检查（页面/API/CDN）
npm run geo:audit    # 线上 GEO 审计（26 targets / 226 checks）
```

可选环境变量（本地构建）：
- `ASSETS_BASE_URL=https://assets.hairurbane.com`（默认即为该值）
- `PUBLIC_TURNSTILE_SITE_KEY=...`（本地 contact 表单渲染 Turnstile）
- `SITE_LOCALE=en`（当前仅标准 EN 构建流程，37 语言通过本地化包装路由生成，不依赖逐语言单独构建）

## 3. GitHub Secrets 配置

仓库 `Settings -> Secrets and variables -> Actions`：

必需：
- `CLOUDFLARE_API_TOKEN`：属于正确 Hairurbane 账户的 API Token
- `CLOUDFLARE_ACCOUNT_ID`：`7ae16714e5ee8c0ac9bed84cc165cd79`

推荐 / 可选：
- `CLOUDFLARE_ZONE_ID`（可选，工作流优先通过 API 解析 `hairurbane.com` zone id）
- 联系与验证：`RESEND_API_KEY`、`CONTACT_EMAIL_TO`、`CONTACT_FROM_EMAIL`、`TURNSTILE_SITE_KEY`、`TURNSTILE_SECRET_KEY`
- Admin/Auth：`BETTER_AUTH_SECRET`、`SESSION_SECRET`、`ADMIN_EMAILS`、`GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`
- AI/GEO：`REINDEX_TOKEN`、`AUTOMATION_API_TOKEN`、`CLEANUP_TOKEN`、`GSC_CLIENT_ID`、`GSC_CLIENT_SECRET`、`GSC_REFRESH_TOKEN`、`GSC_SITE_URL`、`GEMINI_API_KEY`、`OPENAI_API_KEY`、`PERPLEXITY_API_KEY`、`ANTHROPIC_API_KEY`
- 交易（未启用，可不配）：`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`、`SHIPPING_RATES_JSON`、`ORDER_FROM_EMAIL`

> 未配置的可选 secret 在工作流 `wrangler secret bulk` 阶段自动跳过，不会阻断部署。

## 4. Cloudflare 资源初始化

工作流 `deploy.yml` 会自动创建/复用以下资源；如需手动提前初始化：

```bash
# 方式 A：直接触发 GitHub Actions
gh workflow run deploy.yml --repo liuxiao81/Hairurbane

# 方式 B：本地用 wrangler（需先 export CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID）
npx wrangler r2 bucket create hairurbane-assets
npx wrangler r2 bucket create hairurbane-data
npx wrangler d1 create hairurbane-db
npx wrangler vectorize create ai-index-v2 --dimensions=1024 --metric=cosine
npx wrangler pages project create hairurbane --production-branch main
```

初始化后的固定资源：

| 资源 | 名称 | 用途 |
| --- | --- | --- |
| Pages 项目 | `hairurbane` | 站点静态发布 |
| R2 | `hairurbane-assets` | 图片/文件公开资源，绑定自定义域 `assets.hairurbane.com` |
| R2 | `hairurbane-data` | Worker 私有数据（AI 缓存/配额、附件、GEO 报告、种子标记） |
| D1 | `hairurbane-db` | 凭据/询盘/CRM/新闻/购物车/分析等表 |
| Vectorize | `ai-index-v2` | 1024 维 cosine 向量索引 |
| Workers | `hairurbane-contact/commerce/ai/admin/news/automation` | 路径路由与 cron |

`workers/*/wrangler.toml` 中 `database_id` 保持占位符 `REPLACE_WITH_D1_DATABASE_ID`，由工作流在每次部署时查询/创建 D1 后注入；**不要把真实 D1 ID 写回提交**。

### 4.1 R2 自定义域名 `assets.hairurbane.com`

工作流步骤 `Attach R2 custom domain (assets.hairurbane.com)` 会：
1. 通过 API 解析 `hairurbane.com` zone id；
2. 对 bucket `hairurbane-assets` 调用 `POST /r2/buckets/hairurbane-assets/domains/custom` 绑定 `assets.hairurbane.com`（`enabled: true, zoneId`）；
3. 检查/创建 proxied CNAME `assets -> hairurbane-assets.<account>.r2.cloudflarestorage.com`；
4. 如有 DNS 记录但未代理，PATCH 改为 proxied。

SSL 生效可能需要几分钟；首次部署后若图片 530，请等待后刷新或重跑工作流。

### 4.2 自定义域名（Pages）

在 Cloudflare Dashboard -> Workers & Pages -> `hairurbane` -> Custom domains 绑定：
- `hairurbane.com`（必需）
- 如需 `www.hairurbane.com` 可同时绑定；目前 canonical 指向 apex，www 直接返回同源内容（如需强制 301 请在 Cloudflare Redirect Rules 配置）。

## 5. 部署

```bash
# 推送 main 即自动部署
git add -A && git commit -m "..." && git push origin main

# 或手动触发
gh workflow run deploy.yml --repo liuxiao81/Hairurbane
gh run list --repo liuxiao81/Hairurbane --workflow deploy.yml --limit 1
gh run watch <run-id> --repo liuxiao81/Hairurbane --exit-status
```

流水线顺序：`npm ci` -> `npm run build` -> R2 buckets -> D1 ensure/inject -> D1 migrations -> news seed -> Vectorize ensure -> workers.dev subdomain -> R2 custom domain -> R2 upload (152 images) -> sync worker secrets -> seed Vectorize -> deploy 6 workers -> deploy Pages -> purge Cloudflare cache -> `npm run smoke`。

此外 `.github/workflows/ci.yml` 在 Pull Request 或手动触发时执行 `npm ci` -> `npm run check` -> `npm run build` 以及 dist 关键产物存在性检查（不部署）。

部署后验证：

```bash
npm run geo:audit
curl -sI https://hairurbane.com/api/health
curl -s https://hairurbane.com/robots.txt
```

## 6. 第三方服务配置

- **Resend（联系表单通知）**：设置 `RESEND_API_KEY`、`CONTACT_FROM_EMAIL`、`CONTACT_EMAIL_TO`（有效邮箱，可逗号分隔支持多收件人）；Contact Worker 会同时写入 D1 inquiry/lead（管理后台 Submissions/CRM 可见）。
- **Cloudflare Turnstile**：在 Dashboard 创建站点（域名包含 `hairurbane.com`），将 Site Key 设为 GitHub Secret `TURNSTILE_SITE_KEY`（构建注入表单），Secret Key 设为 `TURNSTILE_SECRET_KEY`（同步给 Contact/Admin Worker）。Contact Worker 仅在配置 Secret 时校验。
- **Admin 登录（better-auth）**：设置 `BETTER_AUTH_SECRET`（`openssl rand -base64 32`）、`SESSION_SECRET`、`ADMIN_EMAILS`（逗号分隔管理员邮箱）；Google OAuth 可选配置 `GOOGLE_CLIENT_ID/SECRET`。
- **AI**：Worker 使用绑定 `AI` + `VECTORIZE`（无需额外 API Key）；`REINDEX_TOKEN` 保护 `/api/reindex`。Workers AI 免费额度每日 10k neurons，耗尽时自动降级。
- **GEO 自动化**：`AUTOMATION_API_TOKEN` 保护 `/api/automation/*`；如需 AI 可见性抽样则配置 `GEMINI_API_KEY`（或 OpenAI/Perplexity/Anthropic）。
- **News**：无需外部服务；D1 `news` 表通过 migrations + `scripts/seed-news.sql` 初始化；后台 `/keystatic/news/` 或 admin worker API 可管理。

## 7. 常见问题

- **Cloudflare Authentication error 10000**：`CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID` 不属于同一账户；更新正确 Token。
- **Images 530 / 404**：R2 自定义域未激活或图片未上传；检查 workflow `Attach R2 custom domain`、`Upload images to R2` 日志及 `https://assets.hairurbane.com/images/og-default.jpg`。
- **Workers AI quota exhausted（4006）**：`seed-vectorize.mjs` 会警告并继续；`/api/ask`/`/api/search` 降级到 keyword/faq；额度恢复后下次推送会按 hash 自动重建索引或使用 `--force`。
- **Contact 提交 400 Captcha failed**：核对站点/密钥是否属于同一 Turnstile Widget 且包含当前域名；或暂时移除 Secret 以便调试（生产不建议）。
- **robots/翻译内容未更新**：Cloudflare 边缘缓存；工作流已含 `Purge Cloudflare edge cache`，如手动部署可执行缓存清理。
- **D1 migrations 失败**：检查 `workers/news-worker/wrangler.toml` 的 database_id 注入与 token 的 D1 权限。
