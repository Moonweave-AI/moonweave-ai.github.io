import type { LayerId } from "@/i18n/layers";
import { words } from "@/i18n/atlas";
import type { Locale } from "@/i18n/site";

export const organization = "https://github.com/Moonweave-AI";
export const snapshotDate = "2026-12-15";

// Public default branches checked on snapshotDate. A source version is not a release.
export function repositories(lang: Locale) {
  const t = words(lang);
  const domains = {
    agents: t("Agent systems", "智能体系统", "エージェント"),
    embodiment: t("Embodiment", "具身智能", "身体性知能"),
    semantics: t("Semantics", "语义工程", "意味論"),
    commons: t("Research & governance", "研究与治理", "研究と運営")
  };
  const entries = [
    {
      id: "orsus",
      name: "Orsus",
      domain: domains.agents,
      date: "2026-12-07",
      status: "v0.1.0-beta.1",
      link: "/releases/tag/v0.1.0-beta.1",
      description: t(
        "A plugin-based workspace for AI agents. Run tools, delegate tasks and replay sessions on desktop, web or the command line.",
        "在桌面、网页或命令行里和智能体一起做事。任务中途停下，还能回看它做过的每一步。",
        "プラグインで構成するエージェントの作業環境。デスクトップ、Web、CLI でツールの実行、タスクの委任、セッションの再生ができます。"
      )
    },
    {
      id: "virea",
      name: "VIREA",
      domain: domains.embodiment,
      date: "2026-10-13",
      status: t("Source 0.4.0", "源码 0.4.0", "ソース 0.4.0"),
      link: "/blob/main/doc/releases/current.en.md",
      description: t(
        "Give an avatar a voice and movement. Retarget generated motion to VRM and VRChat rigs and inspect the result frame by frame.",
        "让虚拟形象开口、转身、挥手。把同一段动作交给不同的骨架，逐帧比较哪里变了。",
        "音声と動きでアバターを表現。生成したモーションを VRM と VRChat の骨格に合わせ、フレームごとに確認できます。"
      )
    },
    {
      id: "moonweave-ai-agent-schema",
      name: "Moonweave Agent Ontology",
      domain: domains.semantics,
      date: "2026-07-19",
      resource: "https://moonweave-ai.github.io/moonweave-ai-agent-schema/",
      status: t("Graph explorer", "图谱浏览器", "グラフビューア"),
      description: t(
        "Explore how agents, actions and resources relate. A single YAML hierarchy drives the JSON model and the interactive graph.",
        "从一个智能体出发，沿着图谱看看它能做什么、要用哪些资源。",
        "単一の YAML 階層から JSON と対話型グラフを生成し、エージェントと行動、資源の関係をたどります。"
      )
    },
    {
      id: "Ontotect",
      name: "Ontotect",
      domain: domains.semantics,
      date: "2026-08-07",
      resource: "https://www.npmjs.com/package/@moonweave-ai/ontotect",
      status: t("Preview 0.1.2", "预览版 0.1.2", "プレビュー 0.1.2"),
      description: t(
        "Twenty skills for coding agents to design, review, repair and validate ontologies using RDF, OWL and SHACL.",
        "把本体建模、审查和修复拆成 20 项技能，让编程智能体帮人找出定义之间的矛盾。",
        "RDF、OWL、SHACL の設計からレビュー、修正、検証まで、コーディングエージェント向けの 20 のスキル。"
      )
    },
    {
      id: "cantilune-prelude",
      name: "Cantilune Prelude",
      domain: domains.agents,
      date: "2026-08-27",
      status: t("Experiment", "实验原型", "実験段階"),
      description: t(
        "An experiment in tracing agent coordination through three kinds of records that capture who acted, what happened and what changed.",
        "试着用尽量少的记录，还原一次协作里谁做了什么、留下了什么。",
        "主体、活動、実体の 3 種類の記録から、誰が何を行い、何が変わったかを追跡する実験です。"
      )
    },
    {
      id: "awesome-list",
      name: "Agentic AI Blog Archive",
      domain: domains.commons,
      date: "2026-06-16",
      status: t("Reading archive", "阅读档案", "資料集"),
      description: t(
        "Follow thematic reading paths through OpenAI and Anthropic writing on memory, tool use, evaluation and infrastructure.",
        "按记忆、工具调用、评测与基础设施等主题，研读 OpenAI 和 Anthropic 的研究与工程文章。",
        "記憶、ツール、評価、インフラのテーマ別に OpenAI と Anthropic の技術記事を読み進められます。"
      )
    },
    {
      id: "governance",
      name: "Moonweave AI Governance",
      domain: domains.commons,
      date: "2026-11-13",
      status: t("Guidelines", "治理规范", "運営指針"),
      description: t(
        "How the organization assigns responsibility, reviews proposals, records decisions and evaluates releases.",
        "记录组织如何分配职责、审查提案、追踪决策和评估发布条件。",
        "組織の責任分担、提案のレビュー、決定の記録、リリースの判断基準をまとめています。"
      )
    },
    {
      id: "moonweave-ai.github.io",
      name: "moonweave-ai.github.io",
      domain: domains.commons,
      date: "2026-06-08",
      status: t("Public site", "公开网站", "公開サイト"),
      description: t(
        "Source for this multilingual site, its five-year research plan, architecture notes, policies and engineering journal.",
        "本站的源码，包括三语研究计划、系统架构、治理政策与工程日志。",
        "このサイトのソース。3 言語の研究計画、システム構成、方針と開発記録を含みます。"
      )
    },
    {
      id: ".github",
      name: ".github",
      domain: domains.commons,
      date: "2026-08-19",
      status: t("Organization profile", "组织简介", "組織概要"),
      description: t(
        "The organization’s research direction, engineering principles and links across the project family.",
        "Moonweave AI 的研究方向、工程原则和项目之间的关系。",
        "Moonweave AI の研究方針、エンジニアリング原則、プロジェクト間の関係を紹介します。"
      )
    }
  ];
  return entries.map((entry) => {
    const url = `${organization}/${entry.id}`;
    const resource = entry.resource ?? (entry.link ? url + entry.link : null);
    return { ...entry, url, resource };
  });
}

// Product identity and repository identity deliberately stay independent.
export const projectIds = ["orsus", "virea", "cantilune", "agent-ontology", "ontotect", "axiolune"] as const;
export type ProjectId = (typeof projectIds)[number];

export function projects(lang: Locale) {
  const t = words(lang);
  const repos = repositories(lang);
  const agents = t("Agent systems", "智能体", "エージェント");
  const semantics = t("Semantics", "知识与语义", "知識と意味");
  const cases: Record<
    ProjectId,
    {
      name: string;
      domain: string;
      repo?: string;
      status?: string;
      description?: string;
      question: string;
      approach: string;
      connection: string;
      layer: LayerId;
      art?: "virea" | "orsus";
    }
  > = {
    orsus: {
      name: "Orsus",
      repo: "orsus",
      art: "orsus",
      domain: agents,
      layer: "memory-weave",
      question: t("Where did we leave off?", "上次，我们做到哪儿了？", "どこまで進んだっけ？"),
      approach: t(
        "Open a previous session to see which tools ran and what came back. Orsus brings tools, model providers and session storage into a single workspace as plugins. Its first desktop beta is a developer preview.",
        "想接着昨天的任务做，先打开旧会话，看它调用了哪些工具、拿到了什么结果。Orsus 把模型、工具和会话存储都做成插件。首个桌面测试版已经可以下载，适合开发者试用。",
        "昨日のセッションを開き、どのツールを使い何が返ったかを振り返ります。モデル、ツール、履歴の保存をプラグインにした作業環境で、デスクトップ版は開発者向けのベータです。"
      ),
      connection: t(
        "A session history gives us a way to trace a decision. Kaguya asks the harder question of which moments should survive between sessions and who gets to edit them.",
        "Orsus 留下了工作经过，让我们有机会追问一条记忆从哪儿来。到了辉夜，这个问题还得再走一步。哪些事值得带到下一次对话，谁可以改掉它们？",
        "作業の記録があれば判断の経緯をたどれます。かぐやでは、次の会話に何を残し、誰が直せるかまで考えます。"
      )
    },
    virea: {
      name: "VIREA",
      repo: "virea",
      art: "virea",
      domain: t("Embodiment", "具身与动作", "身体と動き"),
      layer: "embodiment-bridge",
      question: t(
        "What makes a wave familiar?",
        "换一副身体，还能认出那次挥手吗？",
        "身体が変わっても、同じ手の振り方になる？"
      ),
      approach: t(
        "Compare the original motion with its VRM or VRChat playback. Scrub to the moment a foot slips or a hand turns the wrong way. The source is at 0.4.0 and the film release includes the editable project.",
        "把原始动作和 VRM 或 VRChat 里的动作并排回放。如果脚底打滑、手腕转错了方向，就退回那一帧，找出差异从哪儿开始。源码版本是 0.4.0，演示影片另附可编辑工程。",
        "元の動きと VRM や VRChat での再生を比べます。足が滑ったり手首が逆に曲がったら、そのコマに戻って原因を探せます。ソースは 0.4.0 で、映像には編集用のプロジェクトもあります。"
      ),
      connection: t(
        "We recognize people by their gestures as much as their words. VIREA gives us a place to study which parts of a gesture carry across different virtual bodies.",
        "有些人隔着很远，一看走路的样子就认得出来。我们想借 VIREA 弄清楚，换一副虚拟身体时，怎样留下这些熟悉的小动作。",
        "歩き方だけで遠くからでも分かる人がいます。別のアバターに移っても、どんなしぐさがその人らしさを伝えるのかを探ります。"
      )
    },
    cantilune: {
      name: "Cantilune",
      repo: "cantilune-prelude",
      domain: agents,
      layer: "safety-governance",
      status: t("Prelude · prototype", "Prelude 实验原型", "Prelude・試作"),
      question: t("Who made that change?", "几个人一起改稿，最后这句是谁改的？", "この一行を直したのは誰？"),
      approach: t(
        "Cantilune explores how people, tools and agents coordinate. The public Prelude experiment records who took part, what happened and what each step produced. Follow a draft backwards from the final version to its sources.",
        "Cantilune 研究人、工具和智能体如何分工。公开的原型叫 Cantilune Prelude。它试着用参与者、发生的过程和留下的东西，把一份稿子从定稿一路追回最初的材料。",
        "人とツール、エージェントの協働を扱います。公開の試作 Cantilune Prelude では、参加者、出来事、成果物を記録し、原稿を完成版から出発点までたどります。"
      ),
      connection: t(
        "If Kaguya works with other agents, we need to tell a suggestion from an approved change. A record of the handoff helps us ask where permission was given.",
        "将来辉夜要请别的智能体帮忙，谁提了建议、谁同意动手、谁真正改了稿，都应该能分清。Prelude 让我们尝试把交接的过程留下来。",
        "かぐやが誰かに仕事を頼むとき、提案と許可と実行を区別するため、引き継ぎの記録を試しています。"
      )
    },
    "agent-ontology": {
      name: "Moonweave Agent Ontology",
      repo: "moonweave-ai-agent-schema",
      domain: semantics,
      layer: "memory-weave",
      question: t(
        "Do we mean the same thing?",
        "说到「任务」，我们指的是同一件事吗？",
        "同じ「タスク」の話をしている？"
      ),
      approach: t(
        "Explore how an agent, a task and a tool relate in the graph. A tree of definitions in YAML supplies both the diagram and the JSON other programs can read.",
        "从图谱里找到一个智能体，沿着连线看看它和任务、工具有什么关系。图谱和程序读取的 JSON 来自同一套 YAML 定义，改一处就有了共同的依据。",
        "グラフ上でエージェントからタスクやツールへのつながりをたどれます。図とプログラム用の JSON は同じ YAML 定義から作られます。"
      ),
      connection: t(
        "A remembered event can lose its meaning if a new tool reads it differently. A shared vocabulary lets us ask what must stay stable when the tools change.",
        "同一段往事，换个工具来读，意思就可能变了。研究一套共用的词汇，是想让辉夜多年后仍能读懂当初那条记录。",
        "道具が変わると、過去の出来事の読み方も変わりかねません。何年後も記録を読み取れるよう、共通の語彙を試しています。"
      )
    },
    ontotect: {
      name: "Ontotect",
      repo: "Ontotect",
      domain: semantics,
      layer: "persona-kernel",
      question: t(
        "What breaks when a definition changes?",
        "改了一个定义，会影响什么？",
        "定義を変えたら何が変わる？"
      ),
      approach: t(
        "Ontotect offers 20 skills for coding agents to build and review ontologies. A review can follow a definition through RDF, OWL and SHACL to find a conflict and check a fix.",
        "写代码的智能体可以用 Ontotect 的 20 项技能来建立、审查和修补本体。例如，修改一个概念后，沿着 RDF、OWL 和 SHACL 中的关系检查有没有矛盾，修好再验证一次。",
        "開発エージェント用に、オントロジーの構築や点検を行う 20 のスキルを提供します。RDF、OWL、SHACL で定義の矛盾を探し、修正後に確かめます。"
      ),
      connection: t(
        "Someone’s usual choice and their decision today can differ. Kaguya needs a way to distinguish those concepts. Ontotect helps us test the rules used to describe them.",
        "「我平常喜欢」和「我今天决定」有时是两回事。要让辉夜分得清它们，我们得先把概念写准确，再用工具检查规则有没有互相打架。",
        "普段の好みと今日の決断は違うことがあります。かぐやが両者を区別できるよう、概念を表す規則に矛盾がないかを調べます。"
      )
    },
    axiolune: {
      name: t("Axiolune", "Axiolune · 同枢", "Axiolune"),
      domain: t("Applied research", "领域研究", "応用研究"),
      layer: "safety-governance",
      status: t("Pre-alpha", "早期预研", "初期研究"),
      description: t(
        "A study of how financial research connects data, models and decisions.",
        "在金融研究中，试着把数据、模型和决策的来龙去脉连起来。",
        "金融研究で、データとモデル、判断のつながりを調べます。"
      ),
      question: t(
        "Can we retrace a conclusion?",
        "回过头，还能找到当初判断的依据吗？",
        "判断の根拠をたどれる？"
      ),
      approach: t(
        "The project is exploring a common way to describe market data, models, risk and decisions. The public organization profile describes the intended scope. There is no public release linked here.",
        "同枢尝试用一套共同的定义描述市场数据、模型、风险和决策。目前处在早期预研阶段，组织简介里有公开的方向说明。",
        "市場データ、モデル、リスクと判断を共通の定義で表す試みです。まだ初期段階で、組織の紹介に研究の方向を掲載しています。"
      ),
      connection: t(
        "When a conclusion changes, a person should be able to ask which evidence changed with it. That question also matters for a companion that learns over years.",
        "如果今天的判断变了，能不能说清楚是因为多了哪条证据？我们也想把这个问题带给辉夜，让它能解释自己为什么改变看法。",
        "結論が変わったとき、どの根拠が変わったのか。長く学ぶかぐやにも、自分の判断の変化を説明できてほしいと考えています。"
      )
    }
  };
  return projectIds.map((id) => {
    const detail = cases[id];
    const repo = repos.find((r) => r.id === detail.repo);
    return {
      ...detail,
      id,
      slug: `projects/${id}` as const,
      repo,
      description: detail.description ?? repo!.description,
      status: detail.status ?? repo!.status
    };
  });
}
export type Project = ReturnType<typeof projects>[number];
