import type { Locale } from "./site";

export const words = (lang: Locale) => (en: string, zh: string, ja: string) => ({ en, zh, ja })[lang];

export function labels(lang: Locale) {
  const t = words(lang);
  return {
    main: t("Main navigation", "主导航", "メインナビゲーション"),
    menu: t("Menu", "菜单", "メニュー"),
    close: t("Close", "关闭", "閉じる"),
    top: t("Back to top", "回到顶部", "先頭に戻る"),
    repositories: t("Repositories", "代码仓库", "リポジトリ"),
    projects: t("Projects", "工程项目", "プロジェクト"),
    kaguya: t("Project Kaguya", "辉夜计划", "かぐや計画"),
    scroll: t("Scroll to explore", "向下探索", "スクロールして探索"),
    prev: t("Previous project", "上一个项目", "前のプロジェクト"),
    next: t("Next project", "下一个项目", "次のプロジェクト"),
    pause: t("Pause motion", "暂停动效", "動きを止める"),
    play: t("Play motion", "开启动效", "動きを再生"),
    art: t("Artwork credits", "视觉素材来源", "ビジュアルの出典"),
    generated: t("AI-generated artwork", "插画来源", "AI 生成ビジュアル"),
    release: t("View release", "查看发布说明", "リリース情報"),
    source: t("View source", "查看源码", "ソースを見る"),
    more: t("All repositories", "全部仓库", "すべてのリポジトリ"),
    all: t("All", "全部", "すべて"),
    reset: t("Reset filters", "重置筛选", "絞り込みを解除"),
    sort: t("Sort", "排序", "並び替え"),
    latest: t("Latest writing", "最新文章", "最新の記事"),
    moreRead: t("Keep reading", "继续阅读", "あわせて読む"),
    inputs: t("Starting point", "从什么开始", "入力"),
    outputs: t("Expected outcome", "预期结果", "期待する結果"),
    evaluation: t("Test", "怎么验证", "評価"),
    risk: t("Risk", "可能的偏差", "リスク"),
    goals: t("Research goals", "研究目标", "研究目標"),
    deliverables: t("What to examine", "验证依据", "確かめる材料"),
    limits: t("Out of scope", "范围之外", "対象外"),
    notes: t("Research notes", "研究笔记", "研究ノート"),
    about: t("About", "关于我们", "組織について"),
    contact: t("Contact", "联系", "連絡先"),
    org: t("Organization", "组织", "組織"),
    atlas: t("System architecture", "系统架构", "システム構成"),
    design: t("Research blueprint", "研究蓝图", "研究構想"),
    roadmap: t("Five-year roadmap", "五年路线图", "5 年間のロードマップ"),
    governance: t("Governance", "组织治理", "ガバナンス"),
    project: t("Explore project", "了解项目", "プロジェクトを見る"),
    architecture: t("Architecture", "系统架构", "システム構成"),
    readMore: t("Read the experiment", "看看怎么试", "詳細を見る"),
    records: t("Public repositories", "公开仓库", "公開プロジェクト"),
    status: t("Project status", "项目进展", "進捗状況"),
    search: t("Search the site", "站内搜索", "サイト内検索"),
    shortcut: t("Search projects, pages and writing", "搜索项目、页面与文章", "プロジェクトや記事を検索"),
    roadmapNote: t(
      "The phases describe research goals. See the repositories for what you can use today.",
      "各阶段列出的是研究目标。已公开的代码和版本可以在项目仓库中查阅。",
      "各段階は研究目標です。現時点で利用できるコードはリポジトリでご確認ください。"
    )
  };
}
