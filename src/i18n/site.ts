import { words } from "./atlas";
import { layers } from "./layers";
import { roadmap } from "./roadmap";
export type { ArchitectureModule } from "./layers";
export const locales = ["en", "zh", "ja"] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  en: "English",
  zh: "中文",
  ja: "日本語"
};

export const defaultLocale: Locale = "en";

export const routeSlugs = [
  "home",
  "kaguya",
  "kaguya/manifesto",
  "kaguya/vision",
  "kaguya/principles",
  "kaguya/architecture",
  "kaguya/roadmap",
  "projects",
  "repositories",
  "research",
  "moonlog",
  "about",
  "contact",
  "governance",
  "accessibility"
] as const;
export const policyIds = ["ip-and-media-policy", "data-transparency", "safety"] as const;
export type RouteSlug = (typeof routeSlugs)[number];
type PageData = {
  title: string;
  eyebrow: string;
  description: string;
  sections: { title: string; body: string }[];
};
function page(eyebrow: string, title: string, description: string, ...sections: [string, string][]): PageData {
  return { eyebrow, title, description, sections: sections.map(([title, body]) => ({ title, body })) };
}
function makeCopy(lang: Locale) {
  const t = words(lang);
  const architectureModules = layers(lang);
  const pages = {
    home: page(
      t("Home", "首页", "ホーム"),
      "Moonweave AI",
      t(
        "We’re a research group working toward Project Kaguya. We want to be able to pick up a conversation years from now.",
        "我们是 Moonweave AI。我们想做的，是让多年后的重逢，能接上今天的对话。这是辉夜计划的起点。",
        "私たち Moonweave AI が目指すのは、何年たっても今日の話の続きを話せること。そこからかぐや計画が始まりました。"
      )
    ),
    kaguya: page(
      t("Project Kaguya", "辉夜计划", "かぐや計画"),
      t("Project Kaguya", "辉夜计划", "かぐや計画"),
      t(
        "What would it take to meet the same companion again, years and several computers later? This question brings us together at Moonweave AI.",
        "一段对话结束了，一起度过的时间该留在哪里？我们在 Moonweave AI 想做的，是让一个 AI 能记得与你相处的日子，慢慢有自己的习惯，将来还能在屏幕之外与你相见。",
        "会話が終わったあと、一緒に過ごした時間はどこに残るのでしょう。Moonweave AI は、思い出を重ね、しぐさが育ち、いつか画面の外でも会える AI を目指しています。"
      )
    ),
    "kaguya/manifesto": page(
      t("Our story", "缘起", "きっかけ"),
      t("When we meet again", "再见面的时候", "また会えたら"),
      t(
        "There’s a small pleasure in resuming a conversation halfway through a sentence.",
        "我们喜欢一种默契。隔了很久再见，你只说半句，对方就知道你在说哪件事。",
        "久しぶりに会っても、言いかけの一言で何の話か通じる。そんな瞬間が好きです。"
      ),
      [
        t("A loose end", "没讲完的故事", "話の続き"),
        t(
          "Imagine spending a summer writing a song together. In autumn, you open a new window and have to explain the song all over again. That little loss is where Kaguya begins.",
          "想象一下，你和一个 AI 花了整整一个夏天写歌。到了秋天，你想接着改副歌。打开新窗口，却得从头给它讲这首歌是怎么来的。辉夜计划，起于我们对这点遗憾的在意。",
          "ひと夏かけて AI と曲を作ったとします。秋にサビを直そうと新しい画面を開くと、曲の由来から話し直すことに。その小さな寂しさが出発点でした。"
        )
      ],
      [
        t("What stays", "值得留下的事", "残しておきたいこと"),
        t(
          "A recording of every session would be a poor substitute for remembering why we changed the ending. We want you to choose what stays, see where it came from and let it go.",
          "哪怕保存了所有对话，也未必能记住两个人为什么改了结尾。我们想让你能挑出值得留下的片段，随时回去看，愿意的时候也可以把它删掉。",
          "すべての会話を保存しても、なぜ結末を変えたのかは分からないかもしれません。残す場面を選び、見直し、消すこともできるようにしたいのです。"
        )
      ]
    ),
    "kaguya/vision": page(
      t("Vision", "愿景", "展望"),
      t("Beyond the chat window", "从文字到一次挥手", "言葉からしぐさへ"),
      t(
        "How much of a familiar presence comes through in a gesture?",
        "如果有一天你能看见它，最先认出来的，会不会是它打招呼时那个熟悉的小动作？",
        "いつか姿が見えたとき、真っ先に気づくのは見慣れた挨拶のしぐさかもしれません。"
      ),
      [
        t("Across a screen", "隔着屏幕", "画面越しに"),
        t(
          "Our first goal is continuity between text, voice and an avatar. The pace of an answer and the timing of a glance both matter.",
          "我们想先在屏幕里试试。打字时会留给你的思考时间，换成语音后依然留给你。说到一半你停下来翻谱子，它也会顺着你的目光看过去。",
          "まずは文字から声、アバターへ。文章のやりとりで考える時間をくれた相手が、音声でも同じように待てることを目指します。"
        )
      ],
      [
        t("Into the room", "走到你身边", "同じ部屋で"),
        t(
          "Physical movement remains a research goal. Our path starts in simulation and requires a person to approve, observe and stop a test.",
          "让它在现实里走过来，是更远的愿望。动手之前，我们还得在仿真中反复确认它看得准，知道什么时候要停，也能让人随时接手。",
          "実際にそばへ歩いてくるのは、まだ先の目標です。シミュレーションで確認を重ね、人がいつでも実験を止められることを大切にします。"
        )
      ]
    ),
    "kaguya/principles": page(
      t("Principles", "研究原则", "方針"),
      t("Promises we can keep", "我们想守住的约定", "大切にする約束"),
      t(
        "Remembering someone comes with responsibilities.",
        "让一个系统记得越多，我们越需要想清楚，哪些事应该由你决定。",
        "覚えていることが多いほど、誰が何を決められるかを丁寧に考えたいと思います。"
      ),
      [
        t("Your history", "你的记忆", "記憶を選ぶ"),
        t(
          "Ask before keeping personal details, show their source and make correction and removal part of the design.",
          "保存私人信息之前先问你。记错了，应该找得到出处、改得回来。想忘掉的事，也要能删得干净。",
          "個人のことは許可を得てから記録し、出典を見直し、訂正や削除ができるように設計します。"
        )
      ],
      [
        t("A voice of its own", "自己的声音", "独自の声"),
        t(
          "Build original voices and appearances. Credit the people whose work we use with permission.",
          "我们想让它慢慢长出自己的声音和样子。用到他人的作品，要先取得许可，把来源写清楚。",
          "独自の声と姿を作り、他の人の作品を使うときは許可と出典を確認します。"
        )
      ],
      [
        t("A record of each test", "把试过的事写清楚", "試したことを残す"),
        t(
          "Describe what a prototype can do, where it failed and how to stop it. Keep a person in charge of physical tests.",
          "做出一个原型，就交代清楚它在哪儿试过、怎么失败的。涉及现实动作，必须有人在场监督，能随时叫停。",
          "試作の条件も失敗も記録します。実機の実験は人が監督し、いつでも停止できるようにします。"
        )
      ]
    ),
    "kaguya/architecture": page(
      t("Architecture", "系统架构", "システム構成"),
      t("Inside Kaguya", "辉夜的六个问题", "かぐやの六つの問い"),
      t(
        "We’re designing Kaguya around six questions. Choose one to see how we would test an answer.",
        "从一次久别重逢，倒推一个 AI 需要学会什么。选一个问题，看看我们打算怎么试。",
        "久しぶりの再会から逆算して、AI に何が必要かを考えました。六つの問いから一つ選んでみてください。"
      )
    ),
    "kaguya/roadmap": page(
      t("Roadmap", "五年路线图", "ロードマップ"),
      t("Five years of questions", "五年路线图", "5 年間の計画"),
      t(
        "These are the experiments we hope to run from 2026 to 2030. Dates are planning horizons and may change as we learn.",
        "从 2026 到 2030，我们想先试着接上一段对话，再走向声音、动作和真实的空间。这里写的是每年想做的实验，时间会随结果调整。",
        "2026 年から 2030 年まで、会話の続きから声、動き、実空間へ。各年に試したいことをまとめました。時期は結果に応じて見直します。"
      )
    ),
    projects: page(
      t("Projects", "工程项目", "プロジェクト"),
      t("What we’re building", "我们在做的项目", "取り組んでいること"),
      t(
        "Each Moonweave AI project tackles a problem of its own. Together they help us find out what it will take to build Kaguya.",
        "我们从不同的地方走向辉夜计划。有人在试怎样把一件事接着做下去，有人在琢磨怎样让一次挥手更自然。这里是各自的尝试。",
        "Moonweave AI の各プロジェクトは、それぞれの課題に取り組んでいます。仕事を引き継ぐことも、自然に手を振ることも、かぐや計画への一歩です。"
      )
    ),
    repositories: page(
      t("Repositories", "代码仓库", "リポジトリ"),
      t("Public repositories", "公开仓库", "公開リポジトリ"),
      t(
        "Find the code, documentation and releases we share on GitHub, alongside our reading archive and organization files.",
        "这里收录我们在 GitHub 上公开的源码、版本和文档，也包括阅读资料、网站与组织文件。",
        "GitHub で公開しているソース、リリース、文書、読書資料と組織のファイルをまとめました。"
      )
    ),
    research: page(
      t("Research", "研究笔记", "研究ノート"),
      t("Research notes", "研究笔记", "研究ノート"),
      t(
        "Questions we keep coming back to, and the experiments that might answer them.",
        "有些问题，一次实验回答不了。这里记下我们怎么想，又打算怎样验证。",
        "一度の実験では答えが出ない問い。考えたことと、次に確かめたいことを残します。"
      )
    ),
    moonlog: page(
      t("Moonlog", "开发日志", "開発日誌"),
      t("Moonlog", "开发日志", "開発日誌"),
      t(
        "Releases, small discoveries and the decisions we’ve changed our minds about.",
        "这次做出了什么，走了哪些弯路，为什么又改了主意。",
        "できたもの、遠回りしたこと、途中で考えを変えた理由。"
      )
    ),
    about: page(
      t("About", "关于我们", "私たちについて"),
      t("About Moonweave AI", "关于 Moonweave AI", "Moonweave AI について"),
      t(
        "We’re a research group with one long-term goal, Project Kaguya.",
        "我们是一群研究者和开发者，想做一个能和人相处很多年的 AI。",
        "AI がどこまで人に寄り添えるかを考える研究者と開発者が集まりました。共通の目標はかぐや計画です。"
      ),
      [
        t("What we’re after", "我们想做什么", "目指すもの"),
        t(
          "We want an AI companion that grows familiar over time, remembers what you choose to share and can eventually meet you beyond a screen.",
          "一起写的歌还差一段副歌。几年后换了电脑，模型也升级了。再打开那首歌，你还得从头解释一遍，为什么当初想把结尾改掉吗？",
          "何年後に端末やモデルが変わっても、書きかけの曲の話を続けられること。いつか同じ場所でリズムを刻めること。"
        )
      ],
      [
        t("How we work", "我们从哪里动手", "進め方"),
        t(
          "Orsus lets us examine how an agent picks up a task. VIREA lets us study how a gesture travels between bodies. Each project has a use of its own and teaches us something about Kaguya.",
          "先把难题拆小。我们用 Orsus 研究智能体怎样接手一件事，用 VIREA 看同一个动作如何换一副身体。每项工程都能单独使用或研究，也帮我们离辉夜近一点。",
          "Orsus では作業を引き継ぐ方法を、VIREA では動きを別の身体に移す方法を調べます。それぞれに使い道があり、かぐやに向けた学びもあります。"
        )
      ]
    ),
    contact: page(
      t("Contact", "联系我们", "お問い合わせ"),
      t("Get in touch", "联系我们", "お問い合わせ"),
      t(
        "A correction, a question or an idea for an experiment? Here’s where to reach us.",
        "看到了错误，或是有个想一起试的点子？可以从这里找到我们。",
        "修正のご連絡や、一緒に試したいアイデアはこちらへ。"
      ),
      [
        t("Website", "网站反馈", "サイトについて"),
        t(
          "Report a broken link or a missing credit. Include the page address.",
          "链接失效、署名有误，欢迎附上页面地址告诉我们。",
          "リンク切れやクレジットの訂正にはページの URL を添えてください。"
        )
      ],
      [
        t("Private reports", "需要保密的问题", "非公開の報告"),
        t(
          "Check our security policy before sharing sensitive details.",
          "如果涉及敏感信息，请先查看仓库的安全报告说明。",
          "機密情報を含む場合は、まず報告方法をご確認ください。"
        )
      ],
      [
        t("Contributing", "一起做项目", "参加するには"),
        t(
          "Start with the project’s own repository. For proposals spanning several projects, see how we review them.",
          "想一起改代码，从具体项目的仓库开始。涉及多个项目的想法，可以先看看我们怎么讨论提案。",
          "コードの変更は各リポジトリから。複数のプロジェクトに関わる提案には運営ガイドがあります。"
        )
      ]
    ),
    governance: page(
      t("Governance", "组织治理", "運営方針"),
      t("How we work", "我们如何做决定", "活動の方針"),
      t(
        "The choices behind our experiments, the material we publish and the information we keep.",
        "从一张插图的出处到一次实验的叫停条件，下面是我们做决定时遵循的约定。",
        "画像の出典から実験を止める条件まで、判断のよりどころをまとめました。"
      )
    ),
    accessibility: page(
      t("Accessibility", "无障碍", "アクセシビリティ"),
      t("Using this site", "怎样浏览本站", "サイトの使い方"),
      t(
        "You can read the site with a keyboard or with motion turned off. Our accessibility goal is WCAG 2.2 AA.",
        "你可以只用键盘浏览，也可以关掉动效。网站以 WCAG 2.2 AA 为无障碍目标。",
        "キーボード操作と動きの軽減に対応しています。目標は WCAG 2.2 AA です。"
      ),
      [
        t("Keyboard", "键盘操作", "キーボード操作"),
        t(
          "Use Tab to move, arrow keys to switch questions or years, Ctrl or Cmd + K to search and Escape to close.",
          "用 Tab 移动焦点，用方向键切换问题或年份。按 Ctrl 或 Cmd 加 K 搜索，按 Esc 关闭。",
          "Tab で移動し、矢印キーで問いや年を選べます。Ctrl または Cmd と K で検索、Esc で閉じます。"
        )
      ],
      [
        t("Motion", "减少动效", "動きの軽減"),
        t(
          "Enable reduced motion in your system to keep the diagrams still. Every question has a text explanation.",
          "开启系统的「减少动态效果」后，图形会静止。每个节点的内容都有文字说明。",
          "端末で視差効果や動きを減らす設定にすると図は静止します。説明は文章でも読めます。"
        )
      ]
    )
  } as Record<RouteSlug, PageData>;
  const policies = {
    "ip-and-media-policy": page(
      t("Media rights", "媒体与署名", "メディアと権利"),
      t("Credits and permissions", "素材从哪里来", "素材の出典と許可"),
      t(
        "Every image, voice and clip needs a source and a permitted use.",
        "每张图、每段声音都要能说清楚出自哪里，允许怎样使用。",
        "画像や音声ごとに、出典と利用できる範囲を確認します。"
      ),
      [
        t("When we publish", "发布之前", "公開前に"),
        t(
          "We publish original or authorized material, including work under suitable public licenses. We link to references and disclose generated illustrations.",
          "我们会核对原创、授权、公共领域和开放许可素材各自的使用条件。参考作品保留外链，生成的插图单独标明。",
          "自作、許可を得た素材、公開ライセンスの条件を確認します。参考作品はリンクし、生成画像は明記します。"
        )
      ],
      [
        t("What stays out", "哪些素材不会出现", "掲載しないもの"),
        t(
          "We keep unlicensed characters, screenshots, performances, scripts, lyrics, music and identifiable likenesses off the site.",
          "未经授权的角色形象、截图、表演录音、剧本、歌词、音乐和可识别的肖像都不会进入本站。",
          "許可のないキャラクター、画面写真、演技、脚本、歌詞、楽曲、肖像は掲載しません。"
        )
      ]
    ),
    "data-transparency": page(
      t("Data", "数据使用", "データ"),
      t("How we handle data", "我们怎样使用数据", "データの扱い"),
      t(
        "What we want to know about a dataset before using it in an experiment.",
        "在一份数据进入实验之前，我们要弄清楚谁提供了它，允许做什么，怎样撤回。",
        "実験で使う前に、提供元、許可された用途、撤回方法を確認します。"
      ),
      [
        t("Origin and scope", "先确认来源", "出典と用途"),
        t(
          "Record the source, license, permitted uses, retention period and how to request removal.",
          "记录数据的出处、许可、用途、保存期限，以及申请删除的途径。",
          "出典、許諾、用途、保存期間と削除依頼の方法を記録します。"
        )
      ],
      [
        t("Limits", "明确排除", "対象外"),
        t(
          "We do not use unauthorized recordings, character datasets, film stills, biometric or private relationship data to replicate an identity.",
          "我们不会拿未经授权的角色数据、影视截图、录音、私人生物特征或关系记录去复制某个身份。",
          "無断で収集した音声、映像、キャラクター資料、生体情報、私的な関係の記録から、個人の再現は行いません。"
        )
      ]
    ),
    safety: page(
      t("Safety", "实验安全", "実験の安全"),
      t("Who can stop a test?", "谁能叫停实验？", "実験を止めるのは誰か"),
      t(
        "A person must be able to review and stop any physical test.",
        "只要涉及现实中的动作，就要有人能在现场判断，随时叫停。",
        "実機を動かすときは、人が内容を確認し、いつでも停止できるようにします。"
      ),
      [
        t("Before motion", "开始之前", "開始前"),
        t(
          "Review the simulation, limit permissions and record decisions. A person must supervise any physical test.",
          "先在仿真里试，限定设备能做的事，记录每个决定。实验现场始终需要有人监督。",
          "まずシミュレーションで確認し、権限を限定して判断を記録します。実機では人の監督が必要です。"
        )
      ],
      [
        t("Out of scope", "我们不会做的事", "対象外"),
        t(
          "We exclude impersonation, deceptive media, harassment, unauthorized surveillance, dangerous operations and delegation of high-stakes decisions.",
          "我们排除冒充身份、欺骗性媒体、骚扰、未经授权的监控、危险操作和代替人作出高风险决定的用途。",
          "なりすまし、欺瞞的な表現、嫌がらせ、無断監視、危険な操作、重大な判断の代行を対象外とします。"
        )
      ]
    )
  };
  const main = ["kaguya", "projects", "research", "moonlog", "about"] as const;
  return {
    pages,
    meta: {
      siteName: "Moonweave AI",
      title: "Moonweave AI",
      description: pages.home.description,
      ogLocale: { en: "en_US", zh: "zh_CN", ja: "ja_JP" }[lang]
    },
    ui: {
      skip: t("Skip to content", "跳至内容", "本文へ移動"),
      theme: t("Theme", "主题", "テーマ"),
      themeLight: t("Light", "浅色", "ライト"),
      themeDark: t("Dark", "深色", "ダーク"),
      themeSystem: t("System", "跟随系统", "システムに合わせる"),
      language: t("Language", "语言", "言語"),
      notFoundTitle: t("Page not found", "找不到这个页面", "ページが見つかりません"),
      notFoundBody: t(
        "Try the homepage or search by project name.",
        "回到首页，或者用项目名搜一搜。",
        "ホームに戻るか、プロジェクト名で検索してください。"
      ),
      home: t("Home", "首页", "ホーム"),
      filters: t("Filters", "筛选", "フィルター"),
      search: t("Search articles", "搜索文章", "記事を検索"),
      allCategories: t("All categories", "全部类别", "すべてのカテゴリ"),
      allYears: t("All years", "全部年份", "すべての年"),
      latest: t("Latest", "最新", "新しい順"),
      oldest: t("Oldest", "最早", "古い順"),
      readingTime: t("min read", "分钟阅读", "分で読める"),
      featured: t("Featured", "精选", "注目"),
      toc: t("On this page", "本文目录", "目次"),
      noResults: t(
        "No matches yet. Try another word.",
        "没有找到，换个词试试。",
        "別のキーワードをお試しください。"
      )
    },
    nav: main.map((slug) => ({ slug, label: pages[slug].eyebrow })),
    architectureHub: { mapTitle: t("Kaguya’s six questions", "辉夜计划的六个问题", "かぐやの六つの問い") },
    architectureModules,
    roadmap: roadmap(lang),
    roadmapTracks: ["persona", "memory", "affect", "interface", "embodiment", "governance"] as const,
    roadmapHub: {
      matrixTitle: t(
        "Follow one question through the years",
        "同一个问题，五年里怎么变",
        "一つの問いを 5 年でたどる"
      )
    },
    governanceControls: policyIds.map((id) => ({ id, ...policies[id] })),
    pillars: (["kaguya/manifesto", "kaguya/vision", "kaguya/principles"] as const).map((slug) => ({
      slug,
      ...pages[slug]
    }))
  };
}
export const siteCopy = { en: makeCopy("en"), zh: makeCopy("zh"), ja: makeCopy("ja") };
export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function localizedPath(locale: Locale, slug: string): string {
  const [route, fragment] = slug.split("#");
  return `/${locale}/${route || "home"}/` + (fragment ? "#" + fragment : "");
}

export function getPage(locale: Locale, slug: RouteSlug): PageData {
  return siteCopy[locale].pages[slug];
}
