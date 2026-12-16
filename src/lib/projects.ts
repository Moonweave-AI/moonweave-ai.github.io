import type { LayerId } from "@/i18n/layers";
import { words } from "@/i18n/atlas";
import type { Locale } from "@/i18n/site";

export const organization = "https://github.com/Moonweave-AI";
export const snapshotDate = "2026-12-16";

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
        "An open-source agent workspace and runtime. Choose a model, connect tools and work with an agent on a task across sessions.",
        "开源的智能体工作台和运行框架。你可以为智能体选择模型、接入工具，和它一起完成一项跨越多次会话的工作。",
        "オープンソースのエージェント用ワークスペースと実行基盤です。モデルとツールを選び、複数のセッションにまたがる仕事を一緒に進められます。"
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
        "VIREA brings speech and motion together for virtual characters. A character can wait until she finishes a movement before speaking.",
        "让虚拟角色说话、转身、走动。VIREA 把语言、声音和身体动作放在同一条时间线上，让一句话能等到动作完成再说出口。",
        "バーチャルキャラクターのことば、声、動きをひとつの時間軸で扱います。動作が終わってから台詞を話すこともできます。"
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
        "A shared vocabulary for agents, memory, tools and actions, with a graph for readers and structured data for software.",
        "为智能体、记忆、工具和行动之间的关系建立一套共同的定义，供人阅读，也供程序使用。",
        "エージェント、記憶、ツール、行動の関係を、人にもプログラムにも読める共通の語彙で表します。"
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
        "A toolkit of 20 ontology engineering skills for coding agents, covering modelling, version comparison and validation.",
        "给编程智能体用的本体工程工具集，提供从概念建模、版本比较到规则验证的 20 项技能。",
        "概念の設計、版の比較、規則の検証など、コーディングエージェント向けのオントロジー開発スキルを 20 種類収録しています。"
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
      date: "2026-12-15",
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
export const projectIds = ["orsus", "virea", "agent-ontology", "ontotect", "axiolune"] as const;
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
      layer: "persona-kernel",
      question: t(
        "How does an agent follow through?",
        "交给智能体的事，它怎样一步步做完？",
        "任せた仕事をどうやり遂げるか"
      ),
      approach: t(
        "In Orsus a model chooses a tool, reads the result and decides what to do next. It can delegate part of the task to another agent. Plugins let you swap models, tools and session storage. After an interruption, inspect what ran and resume the saved session.",
        "在 Orsus 里，模型可以决定下一步调用哪个工具，读到结果后再继续，也可以把一部分工作交给另一个智能体。模型、工具和会话存储都能通过插件替换。任务中断后，可以回看上一步实际做了什么，再从保存的会话继续。",
        "Orsus ではモデルがツールを選び、結果を見て次の行動を決めます。一部の作業を別のエージェントにも任せられます。モデル、ツール、保存先はプラグインで交換でき、中断時には実行内容を確かめてから再開できます。"
      ),
      connection: t(
        "Orsus lets us retrace how an agent completes a task. In Project Kaguya we want to go back one step. What might she start on her own, and how would her personality and experiences shape that choice?",
        "用 Orsus 可以回看智能体完成一件事的过程。辉夜计划还要往前追问一步。没人布置任务时，她会自己去做什么？她的性格和经历又会怎样影响这个选择？",
        "Orsus ではエージェントが仕事を終えるまでの過程をたどれます。かぐや計画ではその一歩前も考えます。何も頼まれていないとき、自分から何を始めるのか。性格や経験はその選択にどう表れるのでしょう。"
      )
    },
    virea: {
      name: "VIREA",
      repo: "virea",
      art: "virea",
      domain: t("Embodied AI", "具身智能", "身体性知能"),
      layer: "embodiment-bridge",
      question: t(
        "When she says “I’m here,” has she arrived?",
        "她说「到了」的时候，真的走到了吗？",
        "「着いた」と言うとき、本当に着いた？"
      ),
      approach: t(
        "A plan to walk somewhere still needs a result from the virtual body. If the motion fails, VIREA holds back any line that depends on it, such as “I’m here.” Developers can also compare playback across skeletons to check foot placement frame by frame.",
        "在 VIREA 里，写进动作计划的「走过去」，还要等虚拟身体回报执行结果。如果动作失败，依赖它的那句「到了」就会被拦下。开发者也可以对照不同骨架的回放，逐帧检查落脚的位置。",
        "歩く予定を立てた後、仮想の身体から実行結果が届くのを待ちます。動作が失敗すれば、それを前提にした「着いた」という台詞も止まります。骨格ごとの再生を見比べ、足の着く位置もコマ単位で確認できます。"
      ),
      connection: t(
        "VIREA is our first step into embodied AI. We hope she’ll sense what her body actually did and adapt when something goes wrong. These experiments use virtual bodies. Perception, control and safety in the physical world remain open questions.",
        "VIREA 是我们研究具身智能的起点。我们希望她能感到自己做了什么，在事情没有如愿发生时改变动作。眼下的实验在虚拟身体上进行，真实环境中的感知、控制和安全仍待验证。",
        "VIREA は身体性知能への第一歩です。自分の身体がどう動いたかを感じ、思いどおりにいかなければ動きを変えられるように。今は仮想の身体で試し、現実での知覚、制御、安全性は今後の課題です。"
      )
    },
    "agent-ontology": {
      name: "Moonweave Agent Ontology",
      repo: "moonweave-ai-agent-schema",
      domain: semantics,
      layer: "memory-weave",
      question: t(
        "How do we tell a plan from a past action?",
        "「打算做」和「做过了」怎么区分？",
        "予定と実行をどう区別するか"
      ),
      approach: t(
        "We define concepts and their relationships in YAML. A compiler checks parent references and generates JSON for software and an interactive graph from the same definitions.",
        "我们在 YAML 文件里定义概念和它们的关系。编译工具检查上级概念是否存在，再从同一份定义生成程序读取的 JSON 和供人浏览的图谱。",
        "概念と関係を YAML に記述し、コンパイラで上位概念への参照を確かめます。同じ定義からプログラム用の JSON と閲覧用グラフを生成します。"
      ),
      connection: t(
        "Years from now, a different model may read the same records. We want it to distinguish what she experienced, what someone told her and what she planned to do.",
        "多年后换了模型，她还能读懂当初留下的记录吗？我们希望不同系统都分得清她亲历的事、别人告诉她的事，还有她打算做的事。",
        "何年後にモデルが変わっても、彼女が経験したこと、人から聞いたこと、これからしたいことの違いを読み取れるようにしたいのです。"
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
        "Ontotect can flag a label shared by two concepts, compare the triples added to or removed from an RDF graph and check the result against SHACL constraints. Maintainers decide whether the concepts belong together.",
        "例如，两种概念用了同一个名称。Ontotect 可以找出重名项，比较两版本的 RDF 图中增删了哪些关系，再按 SHACL 约束检查修改后的数据。哪些概念应该合并，仍由维护者判断。",
        "同名の概念を検出し、RDF グラフの版ごとに追加や削除を比較して、SHACL の制約で検証できます。概念を統合するかは保守担当者が判断します。"
      ),
      connection: t(
        "What she likes and what she chose today deserve separate records. Ontotect helps us examine changes to definitions that could silently alter how a past decision is read.",
        "「她喜欢什么」和「她今天选了什么」值得分开记录。Ontotect 让我们练习怎样检查定义的变化，避免一次改动悄悄改变旧记录的含义。",
        "好みと今日の選択は別々に残したい情報です。定義の変更で過去の選択の意味まで変わってしまわないように、差分を確かめる方法を探ります。"
      )
    },
    axiolune: {
      name: t("Axiolune", "Axiolune · 同枢", "Axiolune"),
      domain: t("Applied research", "领域研究", "応用研究"),
      layer: "safety-governance",
      status: t("Pre-alpha", "早期预研", "初期研究"),
      description: t(
        "A financial research and operations platform exploring how one ontology can connect market data, research, models, portfolios, risk and decisions.",
        "以本体为核心的金融研究与运营平台，探索如何把市场数据、研究、模型、组合、风险与决策联系起来。",
        "市場データ、調査、モデル、ポートフォリオ、リスク、意思決定を共通のオントロジーで結ぶ金融研究・運用プラットフォームの構想です。"
      ),
      question: t(
        "Can we retrace a conclusion?",
        "回过头，还能找到当初判断的依据吗？",
        "判断の根拠をたどれる？"
      ),
      approach: t(
        "Axiolune follows a judgement from research to controlled execution. Shared definitions of evidence, models and risk limits help frame two questions. What supports a proposal, and who may act on it?",
        "同枢关注一项判断从研究到执行的过程。用同一套定义描述证据、模型和风险限制，就能追问一项建议依据了什么，谁有权决定下一步。",
        "調査から管理された実行までを追います。根拠、モデル、リスク制限を同じ語彙で表し、提案の根拠と、次の判断を下せる人を確かめるための研究です。"
      ),
      connection: t(
        "Axiolune has its own goals. It raises a question about authority that matters to Project Kaguya too. She can form her own judgement, but whose consent should she seek when an action affects someone else?",
        "同枢有自己的研究目标。我们也想把这里关于权限的问题带回辉夜计划。她可以形成自己的判断，当行动会影响别人时，还需要征得谁的同意？",
        "同枢には独自の研究目的があります。権限についての問いは、かぐや計画にもつながります。自分で判断しても、行動がほかの人に影響するときには誰の同意が必要でしょう。"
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
