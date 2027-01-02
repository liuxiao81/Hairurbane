# API 端点参考

> 基础域名：`https://hairurbane.com`
> 更新日期：2027-01-02
> 所有 JSON API 均返回 `Content-Type: application/json; charset=utf-8`（Markdown/XML 端点除外）。

## 1. Pages Functions（/api 路径，部分被 Worker 同路由覆盖）

| 方法 | 路径 | 处理方 | 说明 |
| --- | --- | --- | --- |
| POST | `/api/ask` | hairurbane-ai（优先） / functions/api/ask（兜底） | 请求 `{ question, locale?, history? }`；返回 `{ answer, matches, sources, mode }`；mode 为 `ai` / `keyword` / `faq` / `none`；GET 返回 400 |
| POST | `/api/checkout` | functions/api/checkout | 返回 503：HAIR URBANE hair systems are quote-based; use /contact/ |
| 任意 | `/api/checkout`（其他方法） | functions/api/checkout | 405 |

## 2. Contact Worker（`hairurbane-contact`）

路由：`hairurbane.com/api/contact*`

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/contact` | 接受 JSON 或 `multipart/form-data`（可带 `file` ≤20MB，白名单 png/jpg/jpeg/svg/webp/pdf/ai/psd/dwg/dxf/zip 并做 magic 校验） |
| GET | `/api/contact` | 405 Method not allowed |

POST 字段（JSON 常见）：
- 必填：`firstName`（或兼容单字段拆分后的Given）、`lastName`、`email`、`message`（≥5 字符）
- 推荐：`country`、`tel`、`companyName`、`inquiryType`（`retail|wholesale|oem|support`，其他降级 `other`）、`productInterest`、`subject`、`orderVolume`、`customization`、`targetPrice`、`deliveryDate`、`privateLabel`、`packaging`、`certifications`、`factoryModels`、`address`、`zip`
- 归因：`source/medium/campaign/referrer/landingPath` 或 `utm_source/utm_medium/utm_campaign`、`analyticsSessionId`
- 安全：`turnstileToken` 或 `cf-turnstile-response`；蜜罐 `email_confirm`（非空则伪造成功但不入库/不发信）

响应：
- 成功：`200 { success: true, id, rfqNumber, receivedAt }`
- 校验失败：`400 { success: false, error }`
- 限流（同一 IP 5/h）：`429` 带 `Retry-After`、`X-RateLimit-*`
- 配置错误：`500 { success:false, error }`

## 3. Commerce Worker（`hairurbane-commerce`）

路由：`/api/cart*`、`/api/checkout/session*`、`/api/shipping/quote*`、`/api/analytics/*`、`/api/orders/*`、`/api/webhooks/payment*`
状态：**在线结账关闭**（`CHECKOUT_CATALOG = {}`，所有发品为 quote-based）。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/cart` | 读取当前匿名购物车（cookie `fb_cart`，HttpOnly/SameSite=Lax/30 天）；空车返回空视图 |
| POST | `/api/cart/items` | 添加 SKU（当前 Hairurbane 无零售 SKU，返回 Unknown/unavailable SKU） |
| PUT/DELETE | `/api/cart/items/:sku` | 修改/删除数量 |
| DELETE | `/api/cart` | 清空 |
| POST | `/api/checkout/session` | 创建 Stripe session；需有效零售 SKU 与 `STRIPE_SECRET_KEY`，否则失败 |
| POST | `/api/shipping/quote` | 返回 manual quoteRequired（不返回固定运费） |
| POST | `/api/analytics/session`、`/api/analytics/event` | 匿名分析会话/事件（AI referral 归因） |
| GET | `/api/orders/:orderNumber` | 订单查询 |
| POST | `/api/webhooks/payment` | Stripe webhook（HMAC 校验） |

## 4. AI Worker（`hairurbane-ai`）

路由：`/api/chat*`、`/api/ask*`、`/api/search*`、`/api/embed*`、`/api/reindex*`、`/api/ai/*`、`/api/track*`；cron `0 3 * * *`。

| 方法 | 路径 | 请求 | 响应 |
| --- | --- | --- | --- |
| POST | `/api/ask` | `{ question, locale?, history? }` | `{ answer, matches[], sources[], mode: 'ai'|'keyword'|'faq'|'none' }`；Vectorize/Workers AI 不可用自动 keyword/FAQ 兜底 |
| POST | `/api/chat` | 同上 | 同上 + `context` 字段（历史/引用上下文） |
| POST | `/api/search` | `{ query, locale? }` | `{ results: [{score,title,url,snippet}], mode? }`；向量不可用时 keyword 兜底 |
| POST | `/api/embed` | `{ text }` | `{ vectors, dimensions }`（需 Workers AI embedding） |
| POST | `/api/reindex` | 请求头 `Authorization: Bearer <REINDEX_TOKEN>`；可带 `force/reset` | 分片/全量重建 Vectorize 索引（读取站点 `/ai-corpus.json` 与 `ai-corpus/<locale>.json`） |
| POST/GET | `/api/ai/recommend` | `{ base/collection?, priority?, style?, experience?, coverage? }`（选项同选型器） | `{ status:'ok', brand:'HAIR URBANE', answers, collections, recommendations[] }`，recommendations 按匹配分排序并附 `reasons[]` |
| POST | `/api/ai/compare` | `{ skus: [slug/code/name] }` | `{ products, unknown }`（与 `/products/compare/` 页面数据一致） |
| POST | `/api/ai/compatibility` | `{ productIdOrSku }` | 兼容性/使用建议 |
| POST | `/api/ai/calculate` | `{ productIdOrSku?, lengthIn?, widthIn? }` | `{ quoteRequired:true, product?, baseAreaSqIn?, note }` |
| POST | `/api/ai/shopping-guide` | — | Hair system 选购步骤/链接 |
| POST | `/api/ai/track` / `/api/track` | 事件白名单 `TRACK_TYPES` | 匿名 advisor_event 写入 D1 |
| GET | `/api/ai/quota`（若启用） | — | AI 配额/用量摘要 |

授权：未配置 `REINDEX_TOKEN` 时 `/api/reindex` 不可用；接口有 D1 速率限制与 R2 缓存。

## 5. Admin Worker（`hairurbane-admin`）

路由：`/api/admin/*`、`/api/auth/*`、`/api/account/*`、`/api/health`。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | `200 { ok:true, service:'hairurbane', timestamp }`（无需 auth） |
| 任意 | `/api/auth/*` | better-auth 认证端点（`/api/auth/get-session` 等） |
| GET | `/api/admin/stats` | 需已登录 admin：用户/询盘统计 |
| GET/POST | `/api/admin/news` | 新闻列表/创建；`/api/admin/news/read`、`/update`、`/delete` 辅助 |
| GET | `/api/admin/inquiries` / `.csv` / `/file` | 询盘、CSV 导出、R2 附件代理读取 |
| GET/POST | `/api/admin/leads` / CRM / quotations / activities | 线索/报价管理（D1 CRM 表） |
| POST/GET | `/api/account/*` | 用户订单/账户接口（better-auth session） |
| POST/GET | `/api/admin/github/*` | GitHub-backed 内容读取/提交（CMS） |

CORS 仅允许 `https://hairurbane.com`；认证 cookie 为 better-auth session。

## 6. News Worker（`hairurbane-news`）

路由：`hairurbane.com/news*`、`hairurbane.com/{lang}/news*`（lang：en/fr/de/es/pt/ar/it/ru/pl/nl/sv/no/el/fi/da）、对应 `/rss.xml`、`/sitemap-news.xml`、`/llms/news*`。

| 方法 | 路径 | 响应 |
| --- | --- | --- |
| GET | `/news/` | HTML 列表（分页） |
| GET | `/news/page/N` | 分页 |
| GET | `/news/category/<slug>` / `tag/<slug>` | 分类/标签列表 |
| GET | `/news/<slug>/` | 文章详情（HTML + Article/JSON-LD） |
| GET | `/news/search-index.json` | `[{title,url,excerpt,type:'article',tags,lang:'en'}]` |
| GET | `/rss.xml` | RSS 2.0（15 语言前缀 `/fr/rss.xml` 等） |
| GET | `/sitemap-news.xml` | 新闻 sitemap |
| GET | `/llms/news/<slug>` | 文章 Markdown（`# title ... Source:`） |

缓存：列表/搜索 `Cache-Control: public, max-age=300`。

## 7. Automation Worker（`hairurbane-automation`）

路由：`hairurbane.com/api/automation/*`；cron `0 2 * * *`（GEO score/清理），`0 3 * * 1`（AI 可见性抽样）。

需 `Authorization: Bearer <AUTOMATION_API_TOKEN>`（cron 内部调用无需）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/automation/geo/score` | 运行 GEO 审计并写入 `hairurbane-data/seo/scores/geo.json` |
| POST | `/api/automation/geo-generate` | 证据约束 FAQ 生成（输入模板/证据校验） |
| POST/GET | `/api/automation/geo/visibility` | AI 可见性抽样/查询报告（Gemini 等） |
| POST | `/api/automation/cleanup` | D1 清理（需 `CLEANUP_TOKEN` 等） |

## 8. 静态 SEO / AI 端点（Pages dist）

| 路径 | 内容 |
| --- | --- |
| `/llms.txt` | AI 站点概览（品牌、核心页、系列、产品、指南、联系） |
| `/llms-full.txt` | 完整知识库（Site Pages、17 产品规格、64 色说明、4 指南、FAQ） |
| `/llms-index` | Markdown 索引（产品/指南 LLM 端点） |
| `/llms/products/<slug>` | 产品 Markdown（含 `Source: URL`） |
| `/llms/guides/<slug>` | 指南 Markdown |
| `/sitemap.xml` | 主 sitemap（37 语言全部页面 + 15 语言 News 入口） |
| `/sitemap-products.xml` | 17 个产品 URL sitemap |
| `/sitemap-index.xml` | sitemap 索引（sitemap.xml + sitemap-products.xml + sitemap-news.xml） |
| `/robots.txt` | 允许/Disallow、GPTBot/ClaudeBot/PerplexityBot 段、Sitemap 指向 sitemap-index |
| `/search-index.json` | 静态站内搜索索引 |
| `/manifest.json` | PWA manifest（HAIR URBANE） |
| `/.well-known/entity.json`、`/.well-known/security.txt` | 实体/安全信息 |
