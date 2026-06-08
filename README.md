# Kaguya Moonweave Project

Moonweave AI 的公开项目主页，承载 **Kaguya Moonweave Project** 的长期愿景、系统架构、研究笔记、工程日志和治理边界。

站点定位不是角色复刻页，而是一个原创 AI 系统工程的公开入口：以电影感月面研究室视觉展示项目方向，同时用清晰的架构、路线图、文章系统和治理文件说明项目如何逐步建设。

## 当前状态

- 静态站点：Astro + TypeScript + MDX。
- 部署目标：GitHub Pages，站点域名为 `https://moonweave-ai.github.io`。
- 语言：英文、中文、日文三语完整路由。
- 主题：亮色、暗色、跟随系统。
- 内容：项目主页、项目总览、架构蓝图、五年路线图、Research、Moonlog、Governance、政策页和文章详情页。
- 媒体边界：只发布原创、授权或许可明确的素材；未授权角色图像、声音、台词、截图、音乐、可识别轮廓不会进入仓库资产。

## 技术栈

```text
Astro
TypeScript
MDX
Astro Content Collections
Astro i18n routing
CSS variables
GitHub Actions
GitHub Pages
```

核心依赖在 `package.json` 中维护：

```text
astro
@astrojs/mdx
@astrojs/sitemap
@astrojs/check
sharp
typescript
```

## 本地开发

需要 Node.js 与 pnpm。建议使用项目锁文件对应的 pnpm 版本。

```powershell
pnpm install
pnpm dev
```

默认开发地址通常为：

```text
http://localhost:4321/
```

本地检查和构建：

```powershell
pnpm build
pnpm preview
```

`pnpm build` 会先执行 `astro check`，再执行 `astro build`。

## 目录结构

```text
.
├── .github/workflows/deploy.yml     GitHub Pages 部署 workflow
├── .agents/                         设计、前端与审核相关代理技能资料
├── public/                          静态公开资产
├── src/components/                  页面与视觉组件
├── src/content/                     MDX 文章与结构化数据
├── src/i18n/site.ts                 三语文案、导航、页面数据
├── src/layouts/                     全站布局
├── src/lib/                         文章与路由辅助函数
├── src/pages/                       Astro 路由入口
├── src/styles/                      全局样式与设计 token
├── DESIGN.md                        视觉系统规则
└── README.md
```

## 路由

根路径会根据浏览器语言跳转到对应首页：

```text
/        -> /en/home/、/zh/home/ 或 /ja/home/
/{lang}/ -> /{lang}/home/
```

主要页面：

```text
/{lang}/home/
/{lang}/project/
/{lang}/project/manifesto/
/{lang}/project/vision/
/{lang}/project/principles/
/{lang}/architecture/
/{lang}/architecture/persona-kernel/
/{lang}/architecture/memory-weave/
/{lang}/architecture/affect-runtime/
/{lang}/architecture/multimodal-interface/
/{lang}/architecture/embodiment-bridge/
/{lang}/architecture/safety-governance/
/{lang}/roadmap/
/{lang}/repositories/
/{lang}/research/
/{lang}/research/{slug}/
/{lang}/moonlog/
/{lang}/moonlog/{slug}/
/{lang}/governance/
/{lang}/governance/ip-and-media-policy/
/{lang}/governance/data-transparency/
/{lang}/governance/safety/
/{lang}/accessibility/
/{lang}/about/
/{lang}/contact/
```

其中 `{lang}` 为：

```text
en
zh
ja
```

## 内容系统

内容分为两类：

- 页面级 i18n 文案：`src/i18n/site.ts`
- 文章与数据集合：`src/content/`

文章集合使用 Astro Content Collections 校验 frontmatter。Research、Moonlog 和 Policies 使用对应语言目录：

```text
src/content/en/research/*.mdx
src/content/zh/research/*.mdx
src/content/ja/research/*.mdx
src/content/en/moonlog/*.mdx
src/content/zh/moonlog/*.mdx
src/content/ja/moonlog/*.mdx
src/content/en/policies/*.mdx
src/content/zh/policies/*.mdx
src/content/ja/policies/*.mdx
```

每篇文章应至少包含：

```yaml
contentType: research
title: ...
description: ...
date: 2026-06-09
category: ...
tags: [...]
readingMinutes: 5
featured: false
status: published
```

## 国际化规则

- 不在同一页面文案中混用中英日。
- 新增页面时必须补齐 `en`、`zh`、`ja` 三语文案。
- 新增文章时应提供三语版本，或在 `localeAlt` 中明确对应关系。
- `<html lang>`、SEO title、description、OG locale 和导航标签必须本地化。
- 语言切换应尽量保留当前页面语义路径。

## 视觉系统

设计权威文件为 `DESIGN.md`。

当前视觉方向：

```text
Cinematic Moonlit Research Lab + Editorial Research Magazine
```

实现原则：

- 主页偏宣传叙事。
- Project 负责项目定义和边界。
- Architecture 负责系统蓝图与层级关系。
- Roadmap 负责五年工程路径。
- Research 与 Moonlog 负责可进入详情的文章系统。
- Governance 负责权利、数据、安全、媒体来源和公开流程。
- 所有颜色通过 `src/styles/tokens.css` 的 token 管理。
- 组件样式集中在 `src/styles/global.css`。

## 媒体与权利边界

站点支持媒体资产，但所有媒体必须有来源记录。媒体元数据位于：

```text
src/content/media/*.json
```

允许的媒体类型：

- `original`：项目原创图像、生成图、SVG、CSS 图形。
- `licensed`：已授权或许可证明确允许使用的素材。
- `reference`：仅作为外部引用，不复制进站点。
- `restricted`：不允许构建或发布的素材。

禁止直接提交或发布：

- 未授权动画、电影、游戏截图。
- 未授权角色立绘、可识别轮廓或肖像。
- 未授权声音、音乐、台词、歌词、脚本。
- 无来源说明的 AI 生成资产。
- 可能造成冒充、误导或权利混淆的媒体。

## 部署

部署配置位于：

```text
.github/workflows/deploy.yml
```

触发方式：

- push 到 `main`
- 手动运行 `workflow_dispatch`

部署流程：

1. GitHub Actions checkout 仓库。
2. 使用 `withastro/action` 安装依赖并构建 Astro 静态站。
3. 使用 `actions/deploy-pages` 发布到 GitHub Pages。

本地发布前建议执行：

```powershell
pnpm install
pnpm build
```

## 质量门槛

提交前至少验证：

- `pnpm build` 成功。
- 三语主要页面可访问。
- Research 与 Moonlog 文章详情页可访问。
- 亮色、暗色、system 主题可切换。
- 移动端没有横向溢出、标题截断或元素重叠。
- 媒体资产有 provenance metadata。
- 未授权受保护素材没有进入仓库。

## 贡献

请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 安全与披露

请阅读 [SECURITY.md](SECURITY.md)。如果发现媒体权利、数据处理、安全声明或部署配置问题，请优先按安全披露流程处理。

## 行为准则

请阅读 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

## 许可

当前仓库尚未发布开源许可证。除非后续添加明确许可证文件，否则代码、文案、视觉资产和媒体资产默认保留所有权利。
