# Moonweave AI

这里是 Moonweave AI 的三语官网。实现 **Kaguya Project（辉夜计划）** 是这个组织共同的长期目标。Orsus、VIREA 等工程项目分别由 Moonweave AI 推进。每个项目有自己的问题和进度，网站也说明了这些尝试能为辉夜计划带来什么。

首页从她自己的生活和彼此陪伴的愿望讲起。「辉夜计划」用作研究计划的正式名称，叙述她的生活时使用「她」。智能体、具身智能和 AI Infra 是并列的研究方向。Orsus 是目前的智能体项目，VIREA 是具身探索的起点。算力集群正在搭建，AI Infra 研究尚未启动。六个研究问题与工程项目分别维护，未来实验与已公开进展分开表述。

## 当前状态

- 静态站点：Astro + TypeScript + MDX。
- 部署目标：GitHub Pages，站点域名为 `https://moonweave-ai.github.io`。
- 语言：英文、中文、日文三语完整路由。
- 首次访问使用暗色主题，支持亮色、暗色与跟随系统。
- 网站包含组织首页、辉夜计划、工程项目、研究笔记、开发日志、组织与治理说明。
- 媒体边界：只发布原创、授权或许可明确的素材；未授权角色图像、声音、台词、截图、音乐、可识别轮廓不会进入仓库资产。

## 技术栈

```text
Astro
TypeScript
MDX
Astro Content Collections
Astro i18n routing
Three.js / WebGL 2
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
three
@playwright/test
@axe-core/playwright
```

## 本地开发

Astro 7 要求 Node.js 22.23.4 或更高版本。为与 GitHub Pages 构建环境一致，建议使用 Node.js 24 和 pnpm 10.33.0。

```powershell
pnpm install --frozen-lockfile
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

`pnpm build` 会先执行 `astro check`，再执行 `astro build`。构建时，`scripts/prepare-assets.mjs` 从源码和文章中提取中文字形并生成多尺寸封面，按内容缓存到 `.astro/optimized/`。开发模式保留完整字库，性能对比请使用生产构建和 `pnpm preview`。

## 目录结构

```text
.
├── .github/workflows/deploy.yml     GitHub Pages 部署 workflow
├── .agents/                         设计、前端与审核相关代理技能资料
├── public/                          静态公开资产
├── src/components/                  页面与视觉组件
├── src/content/                     MDX 文章与结构化数据
├── src/i18n/                        三语文案、研究主题、路线图与页面数据
├── src/layouts/                     全站布局
├── src/lib/                         文章辅助函数和公开项目索引
├── src/scripts/                     导航、搜索、交互与 WebGL 绘制
├── tests/e2e/                       布局、交互与无障碍自动检查
├── src/pages/                       Astro 路由入口
├── src/styles/                      全局样式与设计 token
├── DESIGN.md                        视觉系统规则
└── README.md
```

## 路由和返回路径

首次访问根地址按浏览器语言进入首页，之后优先使用访客主动选择的语言。语言代码为 `en`、`zh` 和 `ja`。以下路径均省略语言前缀。全站共用一条顶栏。一级栏目高亮当前入口，点品牌回首页。详情页在顶栏内显示带名称的返回链接，栏目之后最多进入一层详情。

| 栏目 | 页面和页内位置 |
| --- | --- |
| `/home/` | 组织首页，入口分别通往辉夜计划与工程项目 |
| `/kaguya/` | `manifesto/`、`vision/`、`principles/`、`architecture/`、`roadmap/` |
| `/kaguya/architecture/` | 六个研究问题在当前页面切换，`#layer-0` 至 `#layer-5` 分别定位到自主、记忆、算力、世界、具身和安全 |
| `/kaguya/roadmap/` | 年份通过 `#year-2026` 至 `#year-2030` 定位。研究图使用 `#track-memory-2027` 等地址保存方向和年份 |
| `/projects/` | `orsus/`、`virea/`、`agent-ontology/`、`ontotect/`、`axiolune/`。代码索引保留独立地址 `/repositories/` |
| `/research/` | 图文画廊和紧凑列表，文章链接为 `{slug}/`。用 `?view=list` 分享列表，`?note=media-provenance` 分享选读。手机可以横滑切换选读。跨年时可按年份筛选。 |
| `/moonlog/` | 按月回顾开发日志，文章链接为 `{slug}/`。用 `?month=2026-06` 分享一个月的记录。 |
| `/about/` | 用 `#explore-virea` 等锚点选中工程，查看其研究方向。用 `#question-media-provenance` 等锚点分享正在讨论的问题。组织信息包括 `/governance/`、`/accessibility/`、`/contact/`。治理说明在同页展示署名、数据、实验安全及插图来源 |

- `src/lib/navigation.ts` 维护栏目、固定父级和旧路径映射。旧的 `project/`、`architecture/`、`roadmap/` 及深层治理链接可继续使用。新增入口应指向最终内容，避免经由旧链接跳转。
- 跨栏目时，顶栏左侧的箭头带访客回到来源页。比如从 VIREA 点到具身，箭头会指向 VIREA，主导航中的辉夜计划仍可回到所属栏目。直接访问详情页时，箭头指向所属栏目。
- 站内普通点击在当前标签页临时记录来源，目标页核对同源、语言、来源和有效路径后写入当前历史记录。新标签、禁用脚本或禁用存储时，静态链接仍可返回父级。
- 文章数量随已发布的 MDX 文件变化，构建与测试自动发现各语言的页面。

## 内容系统

站点内容按用途分开维护。

- 页面文案与交互标签由 `src/i18n/site.ts` 和 `src/i18n/atlas.ts` 提供。
- `src/lib/projects.ts` 集中维护公开项目、仓库链接、最新核对日期和三语描述。更新时核对各默认分支、标签和发行页面。源码包版本与正式发布状态单独记录。`src/content/repositories/` 中的旧计划草案不用于生成公开仓库索引。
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

在对应语言的栏目目录新增一个以文章短名命名的 MDX 文件。文件开头可以这样写。

```yaml
---
contentType: research
title: 一次对话能延续多久？
description: 我们用同一段对话，比较两次会话保存的内容。
date: 2026-06-09
category: 工程笔记
tags: [memory]
cover: /media/metronome.webp
readingMinutes: 2
status: published
---
```

- 开发日志用 `contentType: moonlog`。日期按 UTC 倒序排列，同日按文件名排序。写作中的稿件设为 `draft: true` 或 `status: draft`。
- `cover` 可省略，网站会按文件名生成线稿。自备封面放在 `public/media/`，在文章里填写以 `/media/` 开头的路径。站内各处和分享图共用同一张封面。
- 执行 `pnpm build` 后，首页显示最新 3 篇笔记和 4 篇日志，关于页提取最新 3 篇笔记。研究页首篇按日期自动选取。开发日志只在默认视图放大最新一篇，筛选或按最早排序时统一使用紧凑行。切换选读会移动原条目，目录中每篇只出现一次。分类、年份、月份、站内搜索、相关文章和站点地图都来自已发布内容。无需另写标题或修改模板。
- 同一文章的三语文件建议同名。文件名有差异时，`localeAlt` 的各语言字段填写对应文件名，省略扩展名。未发布译文时，语言菜单标明会转到对应语言的栏目页。

## 国际化规则

- 不在同一页面文案中混用中英日。
- 新增页面时必须补齐 `en`、`zh`、`ja` 三语文案。
- 新增文章时应提供三语版本，或在 `localeAlt` 中明确对应关系。
- `<html lang>`、SEO title、description、OG locale 和导航标签必须本地化。
- 语言切换应尽量保留当前页面语义路径。

## 视觉系统

设计权威文件为 `DESIGN.md`。

站内各页共用同一片实时湖景。Three.js 绘制月湾、弦桥和两岸、灯塔、湖畔书房、天文台及水面倒影。滚动和站内切换会移动镜头，顶栏下方的景色始终可见。进入观景后可选择地点和天气，拖动或用方向键环顾，轻点湖面激起涟漪，用滑杆调整天色。Esc 先收起打开的菜单，再退出观景。

环境声默认开启。Web Audio 在本地合成水声、风雨和旋律，滚动、阅读文章、切换语言及站内返回时继续播放。浏览器限制自动播放时，首次点击、轻触或按键会尝试启动声音。声音按钮可以随时静音，浏览器允许本地存储时会记住选择。缺少 WebGL 2 或启用减少动态效果时仍可控制声音。关闭脚本后保留静态插画和导航。

工程展示支持触控和键盘，点侧卡切换项目，点正中封面进入项目页。路线图的 30 个选点与对照表共用一份三语内容。仓库月份图读取各公开仓库的最近一次提交日期。六个研究问题驱动可旋转的粒子和线框曲面，关闭动效时以静态线稿呈现。研究笔记在同一份目录里切换选读和列表，开发日志按时间排列。

- `src/styles/tokens.css` 定义颜色、字号、间距、时间与缓动。
- `src/styles/global.css` 提供公共控件、导航、页脚和跨页面过渡。
- `src/styles/home.css` 与 `src/styles/pages.css` 分别负责首页场景与内容布局。
- `src/styles/location.css` 定义单行导航内的返回入口。`src/styles/journey.css` 定义导航和页面转场，`gallery.css` 与 `tracks.css` 分别负责项目封面和研究图。
- [视觉来源](docs/visual-sources.md) 记录设计调研、生成提示词与素材路径。
- [湖景与视听交互复核](docs/design-review-lake-2026-12-16.md) 记录镜头、材质、音频和设备适配。
- [交互与性能复核](docs/design-review-motion-2026-12-16.md) 记录日志往返、项目切换、指针间距和加载量。
- [阅读与导航复核](docs/design-review-journal-2026-12-16.md) 记录单行顶栏、中文排版、响应式布局与新增文章的验证。
- [此前的视觉与交互复核](docs/design-review-moonweave-2026-12-15.md) 保留前一轮检查记录。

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
pnpm install --frozen-lockfile
pnpm audit
pnpm build
```

`pnpm-lock.yaml` 是站点的依赖锁文件。当前 `svgo` 和它依赖的 `css-select` 都会引入旧版 `css-what`，因此 `package.json` 将受影响的版本统一升级到 8.1.0。更新这两个上游包时，用 `pnpm why css-what` 核对两条路径。确认它们都能直接安装修复版后，再移除覆盖并重新审计。

## 质量门槛

首次运行自动检查时先安装测试浏览器。运行测试前需要有最新的静态构建。测试使用本机 4390 端口，可复用已运行的预览。

```powershell
pnpm exec playwright install chromium firefox webkit
pnpm build
pnpm test:e2e
pnpm exec playwright test --browser=all
```

`pnpm test:e2e` 默认检查 Chromium。最后一条命令分别运行三个浏览器引擎，用于跨浏览器回归。结果与失败截图保存在被忽略的 `.verification/` 目录。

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
