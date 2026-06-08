# Contributing to Moonweave AI

感谢参与 Moonweave AI 与 Kaguya Moonweave Project 官网建设。本仓库既是静态网站，也是项目公开叙事、研究记录和治理边界的长期入口，因此贡献需要同时满足工程质量、国际化、视觉一致性和媒体权利要求。

## 贡献范围

欢迎贡献：

- 页面实现与组件优化。
- 三语文案与翻译修订。
- Research 与 Moonlog 文章。
- 可访问性、响应式和性能改进。
- 设计 token、视觉系统和动效细节。
- 媒体来源记录、治理文本和安全边界完善。
- GitHub Pages 部署流程修复。

不接受：

- 未授权角色、截图、声音、台词、歌词、音乐或可识别轮廓。
- 无来源记录的图片、视频、音频或 AI 生成素材。
- 造成项目冒充受保护作品或人物的实现。
- 绕过治理边界、数据透明度或合成媒体披露的改动。

## 开发流程

1. 从 `main` 创建功能分支。
2. 安装依赖并启动本地开发环境。
3. 按页面、内容或组件边界做小步提交。
4. 本地执行构建检查。
5. 提交 Pull Request，并说明变更范围、验证结果和媒体来源。

推荐命令：

```powershell
pnpm install
pnpm dev
pnpm build
```

## 分支与提交

分支名建议：

```text
feature/{short-name}
fix/{short-name}
content/{short-name}
docs/{short-name}
```

提交信息建议使用动词开头：

```text
add research article seed content
fix japanese architecture layout
document media provenance workflow
```

一次提交应聚焦一个意图。不要把文档、视觉重构、依赖升级和内容大改混在同一个提交里。

## 代码规范

- 使用 TypeScript 和 Astro 现有结构。
- 复用 `src/i18n/site.ts`、`src/lib/` 和现有组件模式。
- 不在组件中硬编码单一语言文案。
- 不把可复用 token 写成一次性颜色值。
- 不提交 `dist/`、`.astro/`、`node_modules/` 或本地验证截图。
- 手写样式应优先使用已有 CSS 变量。
- 动效必须尊重 `prefers-reduced-motion`。

## 国际化要求

新增页面或导航时必须补齐：

- 英文 `en`
- 中文 `zh`
- 日文 `ja`

新增 Research 或 Moonlog 文章时，应提交三语版本。若确实只能先发布一种语言，需要在 PR 中说明原因和补齐计划。

检查点：

- 页面标题和 description 已本地化。
- 导航、按钮、alt text、aria label 已本地化。
- 日文长词和中文长句不会造成布局重叠。
- 不在正文中无必要混用多种语言。

## 内容贡献

Research 适合：

- 架构说明。
- 研究问题。
- 评测方法。
- 媒体来源和数据治理。
- 具身接口、记忆、情绪状态、安全边界等技术笔记。

Moonlog 适合：

- 工程日志。
- 设计日志。
- 路线图更新。
- 治理更新。
- 实验记录。

文章 frontmatter 必须通过 `src/content.config.ts` 校验。

## 媒体贡献

所有媒体必须有 metadata：

```text
src/content/media/*.json
```

每个媒体记录应说明：

- title
- kind
- creator
- license
- sourceUrl
- usageScope
- synthetic
- localeAlt

如果是 AI 生成图像或合成声音，必须在 UI 或文案中明确披露。

## 可访问性要求

目标为 WCAG 2.2 AA。

PR 自查：

- 语义化 heading 顺序合理。
- 链接和按钮可键盘访问。
- `focus-visible` 清晰。
- 正文对比度达标。
- 装饰性 SVG 或背景图使用 `aria-hidden`。
- 有意义图片有本地化 alt text。
- 移动端没有横向滚动和文本溢出。

## 响应式验证

重要页面需要至少检查：

```text
320
375
768
1280
1440
1920
```

重点页面：

- `/en/home/`
- `/en/project/`
- `/en/architecture/`
- `/en/roadmap/`
- `/en/research/`
- `/en/moonlog/`
- `/en/governance/`
- 对应 `/zh/` 与 `/ja/` 页面

## Pull Request Checklist

提交 PR 前请确认：

- [ ] `pnpm build` 通过。
- [ ] 变更范围清晰，没有无关重构。
- [ ] 三语文案已补齐。
- [ ] 亮色、暗色、system 主题可用。
- [ ] 关键移动端视口无重叠。
- [ ] 新媒体有 provenance metadata。
- [ ] 没有提交未授权受保护素材。
- [ ] 新文章详情页可直接访问。
- [ ] SEO title 和 description 合理。
- [ ] PR 描述包含验证命令和结果。

## 发布流程

合并到 `main` 后，GitHub Actions 会自动构建并部署到 GitHub Pages。部署 workflow 位于：

```text
.github/workflows/deploy.yml
```

发布后应检查：

- GitHub Actions 运行成功。
- `https://moonweave-ai.github.io/` 可访问。
- 根路径能跳转到语言首页。
- sitemap 和 robots 文件正常生成或可访问。
