# LJH 个人作品集主站

李建华（LI JIANHUA，环境设计师 / 空间实践者）的官方个人作品集网站，线上地址：<https://ljh-0408.pages.dev>。

## 这个站点是做什么的

以沉浸式滚动与交互叙事，集中展示环境、室内、空间与景观设计实践：从「L — Latitude（格局与广度）」「J — Junction（交汇与互动）」「H — Harmony（人与天地共融）」的理念导入，进入作品档案、个人背景与联系方式。当前收录 7 组作品：循析而栖、汐月书庭、萬千炁象、Medieval Pirate、从「游走」到「扎根」、秋风市集，以及「其他作品」实验档案。

除面向访客的展示外，站点还内置内容管理后台，让作者可以不改代码、直接在网页上编辑作品文字与图片并实时预览。

## 主要页面与功能

| 路径 | 说明 |
| --- | --- |
| `/` | 首页：入站动画、L/J/H 理念章节、作品轮播与索引、关于（ProfileBooks / ProfileRoom）、联系入口；桌面端带自定义光标与滚动驱动场景 |
| `/projects/[slug]` | 7 个作品各自的详情页，由 `content/project-details/<slug>.json` 驱动图集、视频与板块 |
| `/contact` | 联系页，展示微信、手机与邮箱 |
| `/admin` | **LJH Content Studio**：基于 Decap CMS 3.8.3 的后台，通过 GitHub OAuth 登录编辑 `content/*.json`，右侧提供贴近线上效果的实时预览 |
| `/api/decap/auth`、`/api/decap/callback` | Decap CMS 的 GitHub OAuth 授权入口与回调 |

## 技术栈

- **框架**：Next.js 16.2.6 + React 19.2.6（经 `vinext` 在 Vite 8 上构建运行）、TypeScript 5.9
- **样式与动效**：Tailwind CSS 4.2、GSAP 3.15、Lenis 1.3（平滑滚动）、Three.js 0.185
- **托管与部署**：Cloudflare Pages / Workers（`@cloudflare/vite-plugin`、`wrangler`）、GitHub Actions
- **内容管理**：Decap CMS（GitHub backend），内容以 JSON 文件形式存放

## 内容与目录结构

```text
app/                          页面、交互组件与样式（LjhScene、ProjectCarouselScene 等）
app/projects/[slug]/page.tsx  作品详情页路由，同时生成 SEO/OpenGraph 元数据
content/
  projects.json               7 组作品的顺序、标题、摘要、概念、关键词与封面
  project-details/*.json      各作品详情页的图集、视频与板块
  home.json / menu.json / profile.json   首页文案、导航、个人简介与获奖经历
public/                       图片、漫游视频、品牌素材与 CMS 资源
public/admin/config.yml       Decap CMS 集合与字段定义
scripts/                      Cloudflare Pages 上传打包与宣传视频生成脚本
.github/workflows/            Cloudflare Pages 自动部署工作流
```

## 本地运行

需要 Node.js >= 22.13.0 与 pnpm：

```bash
pnpm install
pnpm dev              # 本地开发
pnpm lint             # ESLint 检查
pnpm build            # 通用构建
pnpm run build:pages  # 构建并准备 Cloudflare Pages 上传目录 dist/pages
```

## 部署与配置

- 推送到 `main` 分支或手动触发 `.github/workflows/deploy-cloudflare-pages.yml`，会执行 `pnpm run build:pages` 并调用 Wrangler 部署到 Cloudflare Pages 项目 `ljh-0408`。
- 部署需要仓库 Secret `CLOUDFLARE_API_TOKEN`。
- 启用 `/admin` 内容后台还需要环境变量 / Secrets `DECAP_GITHUB_CLIENT_ID` 与 `DECAP_GITHUB_CLIENT_SECRET`（未配置时授权接口返回 503 提示）。
