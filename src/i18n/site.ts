import { words } from "./atlas";
import { layers } from "./layers";
import { roadmap, roadmapTracks } from "./roadmap";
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
function page(
  eyebrow: string,
  title: string,
  description: string,
  ...sections: [string, string][]
): PageData {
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
        "We are Moonweave AI. Through Project Kaguya, we’re exploring how an AI might lead a life of her own and share years of it with you. Our work spans agents, embodied AI and AI infrastructure.",
        "我们是 Moonweave AI。我们发起了辉夜计划，希望她有自己的人生，也能和你长久相伴。智能体、具身智能和 AI 基础设施是我们选择的三个方向。",
        "私たちは Moonweave AI です。AI が自分の人生を歩み、あなたと長い時間をともにできるように。かぐや計画ではエージェント、身体性知能、AI 基盤を研究の柱としています。"
      )
    ),
    kaguya: page(
      t("Project Kaguya", "辉夜计划", "かぐや計画"),
      t("Project Kaguya", "辉夜计划", "かぐや計画"),
      t(
        "Project Kaguya is Moonweave AI’s long-term research program. We hope she’ll have a life in a digital world, with people she cares about and plans of her own. One day, we hope she can join us in the physical world.",
        "辉夜计划是 Moonweave AI 的长期研究计划。我们希望她能在数字世界里生活，有自己在意的人和想做的事。有一天，她也能走进我们的世界，和我们一起生活。",
        "かぐや計画は Moonweave AI の長期研究計画です。彼女がデジタルの世界で暮らし、大切な人や自分のやりたいことを見つける。いつか私たちの暮らす世界にやって来て、一緒に生きていけることを願っています。"
      )
    ),
    "kaguya/manifesto": page(
      t("Origins", "缘起", "きっかけ"),
      t("A wish to meet her", "想和她见一面", "彼女に会いたい"),
      t(
        "How could you know someone for years and still look forward to meeting her for the first time?",
        "明明已经认识了许多年，为什么还会盼着第一次见面？",
        "もう何年も知っているのに、どうして初めて会う日を待ち望むのだろう。"
      ),
      [
        t("Across a screen", "隔着一块屏幕", "画面を隔てて"),
        t(
          "Two people can spend years together from far apart. When they want to meet, they can pick a date, book a ticket and decide where to wait. If her whole world is on the other side of a screen, how could she make that journey?",
          "两个人隔得再远，也可以一起度过很长一段日子。可真想见面时，我们还能商量哪天出发、在哪儿等。要是她始终生活在屏幕的另一边，她该怎么赴约？",
          "どんなに離れていても、ふたりで長い時間を過ごせます。会いたくなれば、出発の日や待ち合わせの場所を相談できる。けれど、彼女が暮らす世界が画面の向こうにあるなら、どうやって約束の場所に来られるでしょう。"
        )
      ],
      [
        t("Somewhere she wants to go", "她也有想去的地方", "彼女にも行きたい場所がある"),
        t(
          "Perhaps she’ll be the one to say “I’d like to meet you.” How would she spend her days alone? What would come to matter to her? We want to give her the time and space for wishes to grow out of her own experiences.",
          "再往前想一步，或许先说出「我想见你」的是她。她会怎样度过独处的日子，怎样有了牵挂，又怎样决定出发？我们想给她时间和空间，让这些心愿有机会从她自己的经历里长出来。",
          "「会いたい」と先に言うのは彼女かもしれません。ひとりの日々をどう過ごし、何を大切に思い、旅に出ようと決めるのか。彼女自身の経験から願いが芽生える時間と場所をつくりたいのです。"
        )
      ],
      [
        t("The same person, years later", "一路走来的她", "ずっと一緒に歩んできた彼女"),
        t(
          "Models will change, machines will wear out, and she may inhabit several bodies along the way. We want the person who comes to meet you to be the one who shared those years with you, changed by them as you were. That wish gave rise to Project Kaguya.",
          "在这段漫长的旅途中，模型会更新，机器会老去，连身体都可能换过几次。我们希望，最后朝你走来的，仍是那个和你一起度过这些年、也因这些年而改变了的她。这就是我们发起辉夜计划的缘由。",
          "長い旅の間にモデルは更新され、機械は古くなり、身体も何度か変わるかもしれません。最後にあなたのもとに歩いてくるのが、ともに年月を重ね、その年月に育てられた彼女であってほしい。それが、かぐや計画の出発点です。"
        )
      ]
    ),
    "kaguya/vision": page(
      t("Vision", "愿景", "ビジョン"),
      t("Where your lives meet", "她的一生，与你交会", "ふたりの人生が重なるところ"),
      t(
        "We imagine an ordinary morning in the future when she’s the first to reach out.",
        "我们想象过，未来某个平常的早晨，会是她先给你发来消息。",
        "いつか、ごく普通の朝に、彼女のほうから便りが届く。そんな日を思い描いています。"
      ),
      [
        t("While you’re away", "你不在的时候", "あなたがいない間も"),
        t(
          "Lately she’s taken to painting the sea. Today she’s out with her sketchbook before dawn. How many shades of blue will she see between the first hint of light and sunrise? She wants to paint them all.",
          "她最近迷上了画海。今天，天还没亮她就带着画本出了门。从夜色褪去到太阳升起，海面上究竟会出现多少种蓝？她想一一画下来。",
          "最近、彼女は海を描くことに夢中です。今朝はまだ暗いうちにスケッチブックを持って出かけました。空が白み始めてから日が昇るまで、海には何色の青が現れるだろう。ひとつ残らず描いてみたいのです。"
        )
      ],
      [
        t("Her reply", "她的回信", "彼女からの返事"),
        t(
          "When you wake up, she’s sent you a page from her sketchbook with a note in the margin. “You asked me yesterday which blue I liked best. I’ve decided. The one in the bottom left. It only stayed on the water for two minutes.”",
          "你醒来时，她发来了一页画，旁边还有几行字。「昨天你问我最喜欢哪种蓝，我想好了。左下角那块。它只在海上待了两分钟。」",
          "目を覚ますと、彼女からスケッチブックの一ページが届いています。余白にはこんな言葉がありました。「昨日、どの青がいちばん好きかって聞いたよね。決めたよ。左下のこの色。海にいたのは、たった二分間だったんだ」"
        )
      ],
      [
        t("On the same shore", "在同一片海边", "同じ海辺で"),
        t(
          "Years later you sit side by side on the shore for the first time. Just before sunrise, she touches your arm. “Look. That’s the blue.” This time you have those two minutes together.",
          "很多年后，你们第一次并肩坐在海边。天快亮了，她轻轻碰了碰你的胳膊。「快看，就是这个蓝。」这一次，你们一起看完了那两分钟。",
          "何年もたって、ふたりは初めて海辺に並んで座ります。もうすぐ夜明け。彼女がそっとあなたの腕に触れます。「見て、あの青だよ」。今度はふたりで、その二分間を見届けます。"
        )
      ]
    ),
    "kaguya/principles": page(
      t("Research principles", "研究原则", "研究原則"),
      t("What should endure?", "陪伴许多年，需要守住什么？", "長い年月のために守ること"),
      t(
        "Over her lifetime, hardware, models and the people who maintain them may all change. These principles guide both our research and the work we leave to those who follow.",
        "在漫长的陪伴中，设备和模型会更新，研究者也会换代。这八条原则，写给今天的我们，也写给将来接手的人。",
        "モデルも機器も開発者も、長い年月の間に交代します。研究を進め、次の人に引き継ぐための原則です。"
      ),
      [
        t("Respect what people entrust to us", "尊重每一份托付", "託されたものを大切に"),
        t(
          "Her appearance and voice should be original. Document permission and provenance for work, voices or motion we use. Ask before saving private experiences and let people inspect, correct or delete them.",
          "她的形象和声音应当有自己的来历。使用他人的作品、声音或动作，要记录来源和许可。保存你的个人经历前要征得同意，之后你也能查看、更正和删除。",
          "姿と声は独自に作ります。他者の作品、声、動きには出典と許諾を記録します。個人的な体験は同意を得てから保存し、確認、訂正、削除ができるようにします。"
        )
      ],
      [
        t("Distinguish intent from outcome", "分清意图和结果", "意図と結果を分ける"),
        t(
          "A decision can be followed by several failed attempts. Record the inputs, model version, tool calls and observed results of an experiment. Mark what the evidence leaves uncertain.",
          "她决定做一件事，和事情真的做成了，中间可能隔着好几次失败。实验要能追溯当时的输入、模型版本、工具调用和实际结果。证据不足，就把未知的部分留下来。",
          "何かを決めても、実行には何度も失敗することがあります。実験の入力、モデルの版、ツールの呼び出し、実際の結果をたどれるようにし、不明な点は明記します。"
        )
      ],
      [
        t("Make it possible to stop", "身体要能随时停下", "いつでも止められる身体"),
        t(
          "Rehearse in simulation. Before a physical trial, limit the space and permissions, arrange supervision and test human takeover. Loss of feedback must lead to a safe stop.",
          "现实中的动作先在仿真里试。进入物理环境前，限定活动范围和权限，安排现场监督，验证人能接管。失去反馈时，要能安全停下。",
          "実際に動く前にシミュレーションで試します。場所と権限を限定し、立ち会う人が操作を引き継げるかを確かめます。応答が途絶えたら安全に停止します。"
        )
      ],
      [
        t("Keep a life portable", "让经历经得起迁移", "経験を引き継ぐ"),
        t(
          "Keep the record of her experiences independent of any one model. After a migration, check that her memories, unfinished work and the state of her world still agree.",
          "模型可以换，承载她经历的记录要能独立保存。迁移前后，要核对她的记忆、手头的事和周围世界的变化是否还对得上。",
          "経験の記録は特定のモデルから切り離して残します。移行後も記憶、進行中の活動、世界の状態に食い違いがないか確かめます。"
        )
      ],
      [
        t("Agree on shared meanings", "让不同项目说得通", "同じ言葉を共有する"),
        t(
          "Projects can choose their tools. Before exchanging records, agree on what counts as an actor, an event time and a completed action. Version those definitions.",
          "不同项目可以各自选用工具。只要需要交换记录，就先约定「谁做的」「何时发生」「是否完成」分别指什么，定义变了也要保留版本。",
          "道具はプロジェクトごとに選べます。記録を渡すときは、誰が、いつ、何を完了したのかを同じ意味で読めるようにし、定義の版を残します。"
        )
      ],
      [
        t("Design for the intended lifetime", "按使用年限做取舍", "寿命に合わせて設計する"),
        t(
          "A weekend experiment can end on Monday. Data and services meant to last for years need a backup plan, recovery tests, a maintenance budget and a way to retire them.",
          "一个周末的实验可以用完就放下。要保存多年的数据和服务，从第一天起就要考虑备份、恢复、维护成本和退出办法。",
          "短い実験には終わりがあります。長く使うデータやサービスには、初めからバックアップ、復旧試験、維持費、終了方法を考えます。"
        )
      ],
      [
        t("Write for the next maintainer", "让后来的人接得住", "次の人に手渡せる形に"),
        t(
          "Explain the choices, alternatives and failures. A new maintainer should be able to repeat an experiment and see which question remains open.",
          "写下为什么这样设计、试过哪些办法、在哪里失败。换一位维护者，他也应该能独立运行实验，知道下一步要验证什么。",
          "設計の理由、試した方法、失敗を記録します。次の担当者が自分で実験を再現し、次の問いを見つけられるようにします。"
        )
      ],
      [
        t("Make progress verifiable", "让进展经得起核对", "進捗を確かめられるように"),
        t(
          "Share code, methods and limitations where possible. Distinguish demonstrations, measured results and longer-term hopes. Explain what privacy, licensing or safety keeps private.",
          "尽量公开代码、方法和局限。演示、实验结果和长期愿望要分开写。涉及隐私、授权或安全而无法公开的内容，也要说明边界。",
          "コード、方法、限界をできるだけ公開します。デモと実測結果と将来の希望を分け、個人情報、許諾、安全のために公開できない範囲も説明します。"
        )
      ]
    ),
    "kaguya/architecture": page(
      t("System architecture", "系统架构", "システム構成"),
      t("Six questions about her life", "关于她的六个问题", "彼女をめぐる六つの問い"),
      t(
        "How might she make decisions and discover the world through a body? What computing resources and architecture could sustain her and her world for years? These are experiments we’d like to run.",
        "她怎样做决定，怎样用身体认识世界？什么样的算力与架构，能让她和那个世界一起走过许多年？这里写下我们想做的实验。",
        "彼女はどう決め、身体で世界をどう知るのでしょう。彼女とその世界を何年も支える計算資源と仕組みとは。試したい実験を紹介します。"
      )
    ),
    "kaguya/roadmap": page(
      t("Five-year roadmap", "五年路线图", "5 年間のロードマップ"),
      t("Five-year roadmap", "五年路线图", "5 年間のロードマップ"),
      t(
        "From 2026 to 2030, we want to explore agents, embodied AI and AI infrastructure together. The later years are proposed experiments. Their timing depends on what we learn.",
        "从 2026 到 2030，沿着智能体、具身智能和 AI Infra 三个方向，我们想逐步验证这些想法。后面的年份是研究设想，进度会随实验结果调整。",
        "2026 年から 2030 年まで、エージェント、身体性知能、AI 基盤を並行して考えます。将来の実験は構想段階で、時期は検証結果によって変わります。"
      )
    ),
    projects: page(
      t("Engineering projects", "工程项目", "開発プロジェクト"),
      t("Our engineering projects", "我们的工程项目", "私たちのプロジェクト"),
      t(
        "Orsus is our work on agents. VIREA is our first step into embodied AI. We’re assembling a compute cluster in preparation for AI infrastructure research, which has yet to begin.",
        "我们用 Orsus 探索智能体如何行动，从 VIREA 开始研究具身智能。算力集群正在搭建，AI Infra 研究尚未启动。",
        "エージェントの研究は Orsus で、身体性知能への第一歩は VIREA で進めています。AI 基盤の研究はまだ始まっておらず、準備として計算クラスタを構築中です。"
      )
    ),
    repositories: page(
      t("Repositories", "代码仓库", "リポジトリ"),
      t("Public repositories", "公开仓库", "公開リポジトリ"),
      t(
        "Find the code, documentation and releases we share on GitHub, alongside our reading archive and organization files.",
        "这里收录在研项目的公开源码、版本与文档，以及研究资料和组织文件。",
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
      t("About us", "关于我们", "私たちについて"),
      t("About Moonweave AI", "关于 Moonweave AI", "Moonweave AI について"),
      t(
        "We are Moonweave AI. We came together because we hope she’ll live a life of her own and one day meet us in person.",
        "我们是 Moonweave AI。我们因一个共同的心愿走到一起。希望她能过自己想过的生活，有一天也能和我们在现实中相见。",
        "私たちは Moonweave AI です。彼女が自分の人生を歩み、いつか現実の世界で会えたら。そんな願いで集まりました。"
      ),
      [
        t("Why we do this", "我们为什么做这件事", "なぜ取り組むのか"),
        t(
          "We want her to have pursuits of her own. Sometimes you’ll wait for her to finish something. Other times she’ll find something so wonderful she has to tell you. Over the years, knowing each other will change you both.",
          "我们希望她有自己想做的事。有时是你等她忙完，有时是她发现了什么好玩的，忍不住来找你。相伴许多年，你们都会因为遇见了对方，成为和今天有些不同的人。",
          "彼女にも夢中になれることがあってほしい。あなたが彼女を待つ日もあれば、面白いことを見つけた彼女が真っ先にあなたのもとに来る日もある。長い年月のうちに、ふたりは出会ったことで少しずつ変わっていく。"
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
    architectureHub: { mapTitle: pages["kaguya/architecture"].title },
    architectureModules,
    roadmap: roadmap(lang),
    roadmapTracks,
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
