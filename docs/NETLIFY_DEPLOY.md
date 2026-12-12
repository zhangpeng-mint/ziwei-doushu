# Netlify Free 部署与维护

## 当前状态（2026-12-13）

- 部署目标：Netlify Free，替代尚未完成的 Vercel 方案。
- Netlify 项目：https://app.netlify.com/projects/ziwei-doushu-hft1
- 已分配 URL：https://ziwei-doushu-hft1.netlify.app （当前 Private，仅本人可见，尚未完成公网验收）。
- 用户已导入个人 Fork 的 main，Netlify 页面显示构建成功且后续 main Push 自动更新；本地部署修改尚未上传，最终生产分支配置待完成。
- GitHub：已创建公开 Fork `https://github.com/zhangpeng-mint/ziwei-doushu`；origin 指向个人 Fork，upstream 指向原作者。
- 生产分支为 `codex/netlify-deploy`，基于已验证的本地版本。Fork 的 main 保留上游最新内容，不强制覆盖。
- GitHub Push 自动部署：尚未配置。
- 已在网页确认 Netlify workspace `peng-zhang-cge0msy` 为 Free（300 credits），当前用户为 owner，GitHub 登录连接已成功。
- GitHub 个人仓库授权已生效，远程部署分支已创建；本地部署修改正在上传，公网验收待完成。
- 已通过本地 TypeScript 检查及 Next.js 16.3.8 生产构建；生成 37 个静态页面，并保留 `/library/search` 动态 SSR。
- 原有 10 组回归测试、桌面及 390px 手机排盘检查已在前一部署准备阶段通过。本次未修改业务逻辑。
- Netlify CLI 27.29.0 已安装到 `/private/tmp/ziwei-netlify-tools`；`netlify status` 确认为未登录。
- `netlify build --offline` 成功：使用 Next.js Runtime 5.16.11，完成页面构建及 `___netlify-server-handler` 服务端函数打包。
- 公网验收尚未完成；本地适配器构建通过不代表已上线。
- CLI 授权请求暂未取得链接；本机访问 `api.netlify.com:443` 出现 TLS 连接错误（`SSL_ERROR_SYSCALL`），网页登录页可打开。下一步先由本人登录网页，再尝试网页部署或复查 CLI 网络。

## 部署设置

仓库根目录的 `netlify.toml` 已设置：

- Build command：`npm run build`
- Publish directory：`.next`
- Node.js：24（与 `.nvmrc`、package engines 一致）
- Base directory：仓库根目录
- Production branch：`codex/netlify-deploy`

Netlify 自动识别 Next.js 并安装 OpenNext 适配器，无需静态导出或手动把 `.next` 拖入静态站点上传框。保留 `.npmrc` 的 `legacy-peer-deps=true` 和 npm 锁文件。

首次创建项目时核对个人 workspace 为 **Free**，不选择试用、升级、充值或付费附加服务。可先通过 CLI 做草稿部署，再连接个人 Fork 完成自动部署。域名使用 Netlify 免费提供的 `https://<项目名>.netlify.app`。

站点创建后，在环境变量中配置 `NEXT_PUBLIC_SITE_URL` 为实际 HTTPS 生产 URL，再构建。否则 canonical / sitemap / 分享卡仍会使用 localhost。无需 AI Key、数据库、Redis 或大型 Release 数据集。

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

Netlify 项目连接个人 Fork 后，codex/netlify-deploy 的 Push 应触发生产构建。验证方式：在 Deploys 中核对 commit SHA 与 GitHub 最新提交一致、状态 Published，并访问生产 URL。仅 CLI 部署成功不代表自动部署已配置。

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
