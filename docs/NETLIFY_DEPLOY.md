# Netlify Free 部署与维护

## 移动端公开访问与电脑登录

手机和平板浏览器可直接访问页面和静态资源。设备判定依赖浏览器声明，不能作为身份验证，任何人都可能获得移动端访问权限。使用桌面模式的平板可能仍提示登录。所有设备继续共用下述限流规则。

部署含 `netlify/edge-functions/access.js` 的版本前，在 Netlify 项目的 Keys and secrets 中添加 `SITE_PASSWORD`，确保生产环境的 Functions 能读取它。使用密码管理器生成至少 16 位的独立随机密码，不要使用 Netlify 账号密码，不要写进 Git。变更密码后重新部署。

电脑或无法识别的设备使用 HTTPS 打开网站，在浏览器登录框填写共享账号 `ziwei` 和上述密码。浏览器可能记住登录状态，共用设备建议使用无痕窗口并在用完后关闭。对需要登录的设备，变量缺失或不足 16 位时返回 503，未登录返回 401。直接运行 `npm run dev` 不经过 Netlify 访问保护。

全站规则按域名和 IP 每 60 秒限制 120 次请求，包括页面和静态资源。多人共用同一网络会共享额度。超限时平台可返回 429，生效有延迟。上线后检查部署日志的 Post processing 是否识别限流规则，并用未登录浏览器检查首页和排盘页。此设置不能保证抵御分布式攻击或避免额度消耗。参见 [Netlify 限流文档](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/)。

## 当前状态（2026-12-13）

- 部署目标：Netlify Free，替代尚未完成的 Vercel 方案。
- Netlify 项目：https://app.netlify.com/projects/ziwei-doushu-hft1
- 公网 URL：https://ziwei-doushu-hft1.netlify.app （Production 为 Public，Deploy Preview 保持 Private）。
- Netlify 已绑定个人 Fork，生产分支已切换至 codex/netlify-deploy。
- GitHub：已创建公开 Fork `https://github.com/zhangpeng-mint/ziwei-doushu`；origin 指向个人 Fork，upstream 指向原作者。
- 生产分支为 `codex/netlify-deploy`，基于已验证的本地版本。Fork 的 main 保留上游最新内容，不强制覆盖。
- GitHub Push 自动部署：已验证。提交 98c16ff 自动触发生产构建，控制台显示 Live。
- 已在网页确认 Netlify workspace `peng-zhang-cge0msy` 为 Free（300 credits），当前用户为 owner，GitHub 登录连接已成功。
- GitHub 个人仓库授权已生效，部署修改已上传。main 保持不变，没有向原作者推送。
- 已通过本地 TypeScript 检查及 Next.js 16.3.8 生产构建；生成 37 个静态页面，并保留 `/library/search` 动态 SSR。
- 原有 10 组回归测试、桌面及 390px 手机排盘检查已在前一部署准备阶段通过。本次未修改业务逻辑。
- Netlify CLI 27.29.0 已安装到 `/private/tmp/ziwei-netlify-tools`；`netlify status` 确认为未登录。
- `netlify build --offline` 成功：使用 Next.js Runtime 5.16.11，完成页面构建及 `___netlify-server-handler` 服务端函数打包。
- 公网验收：未携带登录 Cookie 的 HTTPS 请求检查首页、排盘、合盘、知识库、古籍库、动态搜索、隐私、条款、robots、sitemap 共 10 个路径，全部 HTTP 200；首页提取的 10 个 Next.js JS/CSS 资源全部 HTTP 200。canonical 已指向实际生产域名。
- 浏览器输入测试出生信息 1990-06-15 08:00、男，成功生成十二宫与星曜；390×844 视口无横向溢出。
- 已知限制：首次加载首页及排盘页记录 React #418 hydration 警告，页面自动恢复，排盘交互可用。已检查主题初始化与服务端 HTML，并重新打开页面复核；尚未确定根因，不宣称控制台零错误。未逐项测试所有出生组合和所有交互。
- 本机命令行访问 api.netlify.com / github.com 有 TLS 连接错误，网页及 GitHub connector 可用。本次通过 GitHub connector 提交与网页配置完成部署，无需 CLI 登录。普通 git push 仍需要本机 GitHub 网络正常；这不影响 Netlify 自动构建。

## 部署设置

仓库根目录的 `netlify.toml` 已设置：

- Build command：`npm run build`
- Publish directory：`.next`
- Node.js：24（与 `.nvmrc`、package engines 一致）
- Base directory：仓库根目录
- Production branch：`codex/netlify-deploy`

Netlify 自动识别 Next.js 并安装 OpenNext 适配器，无需静态导出或手动把 `.next` 拖入静态站点上传框。保留 `.npmrc` 的 `legacy-peer-deps=true` 和 npm 锁文件。

首次创建项目时核对个人 workspace 为 **Free**，不选择试用、升级、充值或付费附加服务。可先通过 CLI 做草稿部署，再连接个人 Fork 完成自动部署。域名使用 Netlify 免费提供的 `https://<项目名>.netlify.app`。

`netlify.toml` 已将 `NEXT_PUBLIC_SITE_URL` 配置为实际 HTTPS 生产 URL。修改域名后需同步修改并重新构建，否则 canonical / sitemap / 分享卡会使用旧域名。无需 AI Key、数据库、Redis 或大型 Release 数据集。

原仓库缺少 `/api/interpret` 和 `/api/heming`，AI 解读不可用属于原版边界；排盘不依赖它们。Vercel Analytics / Speed Insights 为原有可选组件，不在 Netlify 开通对应服务，采集请求可能不可用，不影响排盘。

## 本地运行和更新

```bash
npm ci --no-audit --no-fund
npm run dev
# http://localhost:3000
```

在 origin 已确认指向本人 Fork、且获准推送后：

```bash
git remote -v
git status --short
npm run typecheck
npm test
npm run build
git diff --check
git add <本次修改的明确文件>
git diff --cached --stat
git commit -m "描述更新"
git push origin codex/netlify-deploy
```

Netlify 项目已连接个人 Fork，codex/netlify-deploy 的 Push 会触发生产构建。查看 Manage → Build and deploy → Deploys，核对 commit SHA 与 GitHub 最新提交一致、状态 Live，并访问生产 URL。仅 CLI 部署成功不代表自动部署已配置。

`.netlify/` 已加入 `.gitignore`。`.env*`、`.next/`、`node_modules/`、`.vercel/` 及大型数据集仍被忽略。不要在文档、Git 或聊天中记录登录 Token。

## 日志与排查

- 构建失败：Netlify 项目 → Deploys → 对应部署 → Deploy log，先看第一条失败，核对 Node、npm 锁文件和根目录。
- 页面 500：查看 Functions 日志，并确认 Next.js 适配器构建成功。
- 页面 404 / 静态资源丢失：确认使用 Next.js 自动适配器，publish 是 `.next`；不要改成 `out` 或只上传 HTML。
- npm peer 冲突：确认 `.npmrc` 随仓库提交。
- localhost 链接：修正 `NEXT_PUBLIC_SITE_URL` 后重新部署。
- Push 无部署：核对仓库绑定、生产分支、GitHub App 的仓库权限和提交 SHA。
- 额度耗尽：查看 workspace Usage；Free 可能暂停项目，等待额度恢复，不自动升级。

## 免费额度

2026-12-12 查询：新 Free 套餐每月 300 credits；成功的生产部署每次消耗 15 credits，访问流量、请求与计算也消耗额度。因此不能把 300 credits 当作 20 次部署外加不限量访问。预览部署与生产部署计费不同，以账户 Usage 和官方文档为准；旧账号可能采用不同套餐。

- https://www.netlify.com/pricing/
- https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/
- https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/

保留原作者 LICENSE、DATASET-LICENSE 及知识资料许可。Netlify 部署不会改变内容许可。
