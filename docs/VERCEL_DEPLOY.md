# Vercel Hobby 部署与维护

> 2026-12-12：用户选择改用 Netlify Free，当前部署进展见 [NETLIFY_DEPLOY.md](./NETLIFY_DEPLOY.md)。本文保留为此前 Vercel 方案记录，Vercel 未完成上线。

## 当前状态（2026-11-01）

- 公网 URL：尚未部署，待 Vercel 登录授权后填写。
- Vercel 项目地址：尚未创建，不能将预期地址视为实际项目。
- 个人 GitHub 仓库：拟使用 `https://github.com/zhangpeng-mint/ziwei-doushu`，待用户确认创建公开 Fork；当前未确认存在。
- 上游仓库：https://github.com/Renhuai123/ziwei-doushu
- GitHub Push 自动部署：尚未连接。

此项目是原作者提供的开源 Demo。排盘、十二宫、星曜、基础解读和页面交互在本地运行，不需要 AI Key、数据库或下载 Release 中几十 GB 的数据集。开源版本身没有 `/api/interpret`、`/api/heming`，相关 AI 操作不能作为已可用功能。本次不补建 AI 后端。

## 本地运行

使用 Node.js 24.x（`.nvmrc` 和 `package.json` 已固定主版本）；使用 npm 和已提交的 `package-lock.json`。`.npmrc` 的 `legacy-peer-deps=true` 应保留。

```bash
nvm use # 已安装 nvm 时执行
npm ci --no-audit --no-fund
npm run dev
# 浏览器打开 http://localhost:3000
```

生产验证：

```bash
npm run typecheck
npm test
npm run build
npm start
```

## 首次部署参数

1. 在个人 GitHub 账号创建或复用 Fork，保留 LICENSE、DATASET-LICENSE 和原作者署名。禁止推送上游仓库、禁止 force push。
2. Fork 完成后，本地 `origin` 指向个人 Fork，`upstream` 指向原作者仓库；执行 `git remote -v` 检查后才推送。
3. 登录 Vercel，确认当前个人 workspace 的套餐显示 **Hobby**，不选 Pro / Trial 或收费附加项。
4. 通过 Add New Project 导入个人 Fork，授权 GitHub 集成时尽量只选择此仓库。
5. Framework：**Next.js**；Root Directory：仓库根目录 `./`；Node.js：**24.x**；Install Command：`npm ci --no-audit --no-fund`；Build Command：`npm run build`；Output Directory 使用 Next.js 默认值，不填写 `out`，不设置静态导出。
6. Production Branch：`main`。无需 AI、Redis、Postgres 或其他服务环境变量，不要直接上传 `.env.example` 为生产配置。
7. 域名分配后，将 `NEXT_PUBLIC_SITE_URL` 设为真实的 `https://xxx.vercel.app`（至少 Production 环境），重新部署。否则 canonical、sitemap 和分享地址会保留 localhost。预览环境可显式使用生产域名作为 canonical。
8. 不启用额外付费服务。仓库已有 Analytics / Speed Insights 组件，但本次不额外开通服务；若未启用，对应采集脚本可能 404，不影响排盘。
9. 部署后回填本文真实 URL，检查未登录访问首页和 `/chart`，确认不要求 Vercel 登录。

CLI 已选择安装到 `/private/tmp/ziwei-deploy-tools`，不会加入项目依赖；临时目录可能被系统清理。需要时可使用 `npx vercel`（从 npm 安装）。`vercel login` 需要本人完成浏览器授权，不要把 Token 粘贴到聊天或提交到 Git。

## 自动部署与日常更新

Vercel Project → Settings → Git 必须显示个人 Fork 已连接，Production Branch 为 `main`。连接后推送 `main` 触发生产部署，其他分支 / PR 通常触发预览部署。仅 CLI 上传成功不代表 Git 集成已完成。

在确认 origin 已指向个人 Fork 后：

```bash
git remote -v
git status --short
npm run typecheck
npm test
npm run build
git diff --check
# 只添加本次修改的明确文件，检查没有凭据或大型数据集
git add <本次修改的文件>
git diff --cached --stat
git commit -m "描述本次更新"
git push origin main
```

首次验证自动部署须记录推送 commit SHA，并在 Vercel Deployments 确认同一 SHA 的部署为 Ready，再验证生产 URL。

## 日志与常见问题

- 构建失败：Project → Deployments → 对应部署 → Build Logs；检查 Node 主版本、锁文件、Root Directory 和最早出现的报错。本地先执行 `npm ci` 和 `npm run build`。
- 运行时 500：项目 Logs / Runtime Logs 中按时间和请求路径定位；CLI 可使用 `vercel logs <部署URL>`。不要公开包含用户输入、Token 的日志。
- npm 依赖冲突：确保 `.npmrc` 已随源码提交，不要随意删除锁文件或升级所有依赖。
- `tsx` 的 `listen EPERM`：本地沙箱限制 IPC，允许运行测试进程后重试；不是排盘算法失败。
- 样式 / JS 404：检查是否访问最新生产域名，清除旧页面缓存，确认构建产物存在；不要将 Output Directory 设置为 `out`。
- AI 接口 404：上游没有提供这些后端，属于开源版功能边界，不填写 AI Key 来试图修复。
- 页面跳到 localhost / SEO 地址错误：修正 `NEXT_PUBLIC_SITE_URL`，然后重新构建部署；只改环境变量不会修改已生成的页面。
- Push 不部署：检查 Settings → Git 的仓库权限和生产分支、Vercel GitHub App 仓库访问范围，以及提交是否真正到达个人 Fork。
- 访问需要登录：确认访问生产域名，并检查该部署的 Deployment Protection 范围；不要将预览保护页误报为网站上线。
- 大型数据集：Release 数据不参与构建，不下载到项目。`.gitignore` 排除 `datasets/`、`year-*.jsonl*` 和全集 tar；已被 Git 跟踪的文件不受 ignore 保护，提交前仍需检查。

## Hobby 免费额度与用途

Hobby 限个人、非商业用途。根据 2026-11-01 查询的官方文档，包含 100 GB Fast Data Transfer、10 GB Fast Origin Transfer、100 万 CDN 请求、100 万 Function Invocations、4 CPU 小时；具体窗口和限制以控制台 Usage 及官方说明为准。超额通常需要等待额度恢复，不能保证无限流量或永不暂停。本次不升级套餐、不添加支付方式、不购买域名。

- 官方套餐与限制：https://vercel.com/docs/plans/hobby
- Node.js 支持：https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
- Git 集成：https://vercel.com/docs/cli/git

代码许可、数据许可与 Vercel 平台用途限制是不同事项，保留仓库所有现有协议文件。

## 验收记录

本地验证已完成（Node 24.22.0，Next.js 16.3.8）：

- `npm ci`、`npm run typecheck`、全部 10 组 `npm test` 回归通过（含 768 盘 × 7 条铁律及 24,106 天夏令时差分）。
- `npm run build` 成功，生成 37 个静态页面，保留 `/library/search` 动态服务端渲染。
- 首页、`/chart`、`/heming`、知识库、古籍库及动态搜索、隐私、条款、robots、sitemap 共 10 个路径 HTTP 200；提取到的 15 个 Next.js 静态资源 HTTP 200。
- 浏览器用测试输入 1990-06-15 08:00、男生成命盘，十二宫及星曜正常显示。
- 修复 `/chart` 固定双栏导致手机命盘挤压的问题；390px 视口复测十二宫正常、页面无横向溢出。未改排盘算法。
- 已保留任务开始前的 `next-env.d.ts`、`tsconfig.json` 修改；构建自动更新的 `next-env.d.ts` 在验证后恢复为任务开始时内容。
- 已跟踪文件未匹配常见 Token / 私钥特征；忽略规则已验证。该检查不能证明不存在所有形式的秘密。
- Vercel CLI 65.9.0 已安装，`whoami` 显示 Logged out；需要本人登录。

公网 HTTPS、排盘交互、静态资源、十二宫、自动部署验证：尚未执行，等待账号授权和首次部署。
