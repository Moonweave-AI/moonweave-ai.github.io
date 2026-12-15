import type { Locale } from "./site";
export type RoadmapPhase = {
  year: string;
  phase: string;
  moon: "new" | "crescent" | "half" | "gibbous" | "full";
  status: string;
  theme: string;
  headline: string;
  goals: string[];
  deliverables: string[];
  nonGoals: string[];
  tracks: Record<"persona" | "memory" | "affect" | "interface" | "embodiment" | "governance", string>;
};

const enRoadmap: RoadmapPhase[] = [
  {
    year: "2026",
    phase: "New Moon / Genesis",
    moon: "new",
    status: "Foundation",
    theme: "Public foundation",
    headline: "Publish the first design so others can question our assumptions.",
    goals: ["Public site", "Manifesto", "Architecture map", "Governance baseline"],
    deliverables: ["Original media system", "Seed research notes", "Persona and memory prototypes"],
    nonGoals: ["No character cloning", "No physical autonomy", "No private-data ingestion"],
    tracks: {
      persona: "Which habits make a voice familiar?",
      memory: "Can it show you where a memory came from?",
      affect: "When would a pause be kinder?",
      interface: "Can a reader find how an experiment works?",
      embodiment: "What can we test in simulation first?",
      governance: "Who gave permission to use this material?"
    }
  },
  {
    year: "2027",
    phase: "Crescent / Memory & Voice",
    moon: "crescent",
    status: "Prototype",
    theme: "Continuity",
    headline: "Can we pick up a conversation a week later, and correct a memory that was wrong?",
    goals: ["Long-term memory", "Voice interaction", "Affect state", "Conversation continuity"],
    deliverables: ["Memory graph v1", "Synthetic voice disclosure UI", "Recall evaluation harness"],
    nonGoals: ["No voice impersonation", "No opaque retention", "No emotional dependency loops"],
    tracks: {
      persona: "Can it adapt when your tastes change?",
      memory: "Can you correct a memory in one place?",
      affect: "How can we tell if a reply fits the moment?",
      interface: "Can you switch from typing to speaking mid-sentence?",
      embodiment: "Can a small smile look natural?",
      governance: "Who agreed to share a voice or likeness?"
    }
  },
  {
    year: "2028",
    phase: "Half Moon / Virtual Embodiment",
    moon: "half",
    status: "Research",
    theme: "Presence",
    headline: "Can a small nod arrive just when the speaker pauses?",
    goals: ["Avatar runtime", "Expression control", "Spatial perception", "Proactive interaction"],
    deliverables: ["Avatar controller", "Scene-state interface", "Presence evaluation set"],
    nonGoals: ["No deceptive realism", "No undisclosed generated media", "No unsupervised agency"],
    tracks: {
      persona: "Would you recognize the same nod on a new avatar?",
      memory: "Will it remember where you left the score?",
      affect: "Does the expression match the words?",
      interface: "Can it follow your gaze when you say “there”?",
      embodiment: "Can an avatar respond at the right moment?",
      governance: "Can you tell which images were generated?"
    }
  },
  {
    year: "2029",
    phase: "Gibbous / Physical Interface",
    moon: "gibbous",
    status: "Lab",
    theme: "Interface",
    headline: "Before any real movement, test how a person can inspect and interrupt it in simulation.",
    goals: ["Robotics bridge", "Sensor IO", "Action planning", "Home-lab supervision"],
    deliverables: ["Robot API adapter", "Emergency-stop interface", "Simulation-to-lab checklist"],
    nonGoals: ["No unsupervised robotics", "No safety bypass", "No high-risk task delegation"],
    tracks: {
      persona: "When should it ask before acting?",
      memory: "What changes in a room should it remember?",
      affect: "How should it show uncertainty?",
      interface: "Can someone see and stop the next action?",
      embodiment: "How do we supervise a movement in the lab?",
      governance: "What needs checking before a release?"
    }
  },
  {
    year: "2030",
    phase: "Full Moon / Integrated Presence",
    moon: "full",
    status: "Integration",
    theme: "Integrated presence",
    headline: "Try one conversation across text, voice and an avatar, then publish what survived the change.",
    goals: ["Unified operating model", "Cross-layer evaluation", "Public artifact archive", "Safety review"],
    deliverables: ["Integrated demo", "Evaluation report", "Governance dossier"],
    nonGoals: ["No claim of consciousness", "No rights-free media", "No uncontrolled deployment"],
    tracks: {
      persona: "Can it grow and still feel familiar?",
      memory: "Can you pick up an unfinished song years later?",
      affect: "Can it admit a misunderstanding?",
      interface: "Can text, voice and gestures stay in sync?",
      embodiment: "Can a person take over at any moment?",
      governance: "Can a reader trace a release decision?"
    }
  }
];

export function roadmap(lang: Locale) {
  if (lang === "en") return enRoadmap;
  if (lang === "zh")
    return enRoadmap.map((phase, index) => {
      const zh = [
        {
          phase: "新月 · 起点",
          status: "基础",
          theme: "公开基础",
          headline: "把设想和疑问写出来，让更多人有机会指出我们遗漏了什么。",
          goals: ["公开站点", "宣言", "架构地图", "写下实验规则"],
          deliverables: ["原创媒体系统", "首批研究笔记", "人格与记忆原型"],
          nonGoals: ["不克隆角色", "只在模拟环境中试动作", "不使用私人数据训练模型"]
        },
        {
          phase: "眉月 · 记忆与语音",
          status: "原型",
          theme: "连续性",
          headline: "一周后再聊，能接上上次的话吗？如果记错了，又该怎么改？",
          goals: ["长期记忆", "语音交互", "情绪状态", "对话连续性"],
          deliverables: ["首版记忆图谱", "合成语音标识", "召回评测工具"],
          nonGoals: ["不模仿真实声音", "不在用户不知情时保存信息", "不制造情绪依赖"]
        },
        {
          phase: "半月 · 虚拟形象",
          status: "研究",
          theme: "存在感",
          headline: "试着让虚拟形象在合适的时刻点头，或者向你走近一步。",
          goals: ["形象运行时", "表情控制", "空间感知", "主动交互"],
          deliverables: ["形象控制器", "场景状态接口", "互动场景测试集"],
          nonGoals: ["不让虚拟形象冒充真人", "不发布未披露生成媒体", "主动交互要有人监督"]
        },
        {
          phase: "盈凸月 · 走进实验室",
          status: "实验室",
          theme: "接口",
          headline: "先在仿真中反复练习，确保人能看清、叫停每一步，再考虑实验室里的动作。",
          goals: ["机器人接口", "传感器读数", "行动规划", "家庭实验室监督"],
          deliverables: ["机器人 API 适配器", "紧急停止界面", "仿真到实验室清单"],
          nonGoals: ["不做无监督机器人", "不绕过安全", "不委托高风险任务"]
        },
        {
          phase: "满月 · 一起工作",
          status: "集成",
          theme: "一起工作",
          headline: "在文字、声音和虚拟形象之间接续一场对话，把接不上的地方也记录下来。",
          goals: ["统一运行模型", "跨层评测", "公开产物档案", "安全审查"],
          deliverables: ["集成演示", "评测报告", "治理档案"],
          nonGoals: ["不宣称意识", "不使用未经授权的素材", "不在无人监管下部署"]
        }
      ][index];
      return {
        ...phase,
        ...zh,
        tracks: {
          persona: [
            "哪些说话习惯让你一听就认得它？",
            "你的喜好变了，它能跟上吗？",
            "换一个形象，它点头的样子还熟悉吗？",
            "动手之前，哪些事要先问过你？",
            "几年过去，它变了，你还认得它吗？"
          ][index],
          memory: [
            "它能说清一件事是从哪儿听来的吗？",
            "改一次排练时间，能让旧记录一起更新吗？",
            "它还记得上次把乐谱放哪儿了吗？",
            "房间有了变化，哪些值得记下来？",
            "几年后，还能接着写那首歌吗？"
          ][index],
          affect: [
            "什么时候，安静听你说完会更好？",
            "怎么判断一句安慰说得合不合时宜？",
            "它说的话和脸上的表情对得上吗？",
            "拿不准的时候，它会怎样告诉你？",
            "听错了你的意思，它会承认吗？"
          ][index],
          interface: [
            "第一次来，能找到实验怎么做吗？",
            "打字到一半，能改用语音说完吗？",
            "你说「那边」时，它能顺着视线看过去吗？",
            "人能看清下一步，也能及时叫停吗？",
            "文字、声音和动作能接上同一段对话吗？"
          ][index],
          embodiment: [
            "哪些动作可以先在模拟环境里试？",
            "一个浅浅的微笑，怎样才自然？",
            "虚拟形象能在合适的时刻点头吗？",
            "实验室里，谁来盯着每一步动作？",
            "人能在动作中途随时接手吗？"
          ][index],
          governance: [
            "这份素材是谁授权的？",
            "声音和形象的主人同意了吗？",
            "哪些画面是生成的，一眼能看出来吗？",
            "公开实验结果前，要核对哪些事？",
            "发布以后，读者能查到当时的依据吗？"
          ][index]
        }
      };
    });

  return enRoadmap.map((phase, index) => {
    const ja = [
      {
        phase: "新月 · 起点",
        status: "基盤",
        theme: "公開基盤",
        headline: "最初の設計を公開し、見落とした点を一緒に考えられるようにします。",
        goals: ["公開サイト", "宣言", "構成地図", "ガバナンス基線"],
        deliverables: ["オリジナルメディア体系", "初期研究ノート", "人格と記憶のプロトタイプ"],
        nonGoals: ["キャラクター複製なし", "物理自治なし", "私的データの学習面なし"]
      },
      {
        phase: "三日月 / 記憶と音声",
        status: "プロトタイプ",
        theme: "連続性",
        headline: "一週間後も会話の続きを話せるか。間違った記憶を訂正できるか。",
        goals: ["長期記憶", "音声対話", "情動状態", "会話の連続性"],
        deliverables: ["記憶グラフ v1", "合成音声表示 UI", "想起評価ハーネス"],
        nonGoals: ["声のなりすましなし", "不透明な保持なし", "情緒依存の誘導なし"]
      },
      {
        phase: "半月 / 仮想身体性",
        status: "研究",
        theme: "存在感",
        headline: "話し手が一息ついたとき、自然なタイミングでうなずけるかを試します。",
        goals: ["アバター実行系", "表情制御", "空間知覚", "能動的対話"],
        deliverables: ["アバター制御器", "シーン状態インターフェース", "存在感評価セット"],
        nonGoals: ["欺瞞的リアリズムなし", "未表示の生成メディアなし", "無監督の能動性なし"]
      },
      {
        phase: "満ちる月 / 物理界面",
        status: "ラボ",
        theme: "インターフェース",
        headline: "まずシミュレーションで、人が動きを確認して止められるかを試します。",
        goals: ["ロボティクス橋渡し", "センサー IO", "行動計画", "ホームラボ監督"],
        deliverables: [
          "ロボット API アダプター",
          "緊急停止インターフェース",
          "シミュレーションから実験室へのチェックリスト"
        ],
        nonGoals: ["無監督ロボティクスなし", "安全回避なし", "高リスク作業の委任なし"]
      },
      {
        phase: "満月 / 統合された存在",
        status: "統合",
        theme: "統合された存在",
        headline: "文字、声、アバターをまたいで会話を続け、何が引き継がれたかを公開します。",
        goals: ["統合運用モデル", "横断評価", "公開成果アーカイブ", "安全レビュー"],
        deliverables: ["統合デモ", "評価レポート", "ガバナンス文書"],
        nonGoals: ["意識の主張なし", "権利不明メディアなし", "制御不能な公開なし"]
      }
    ][index];
    return {
      ...phase,
      ...ja,
      tracks: {
        persona: [
          "どんな話し方なら、あの声だとわかる？",
          "好みが変わったら、ついてこられる？",
          "姿が変わっても、うなずき方でわかる？",
          "動く前に、何を確かめる？",
          "成長しても、あの子だとわかる？"
        ][index],
        memory: [
          "どこで聞いた話か、たどれる？",
          "練習日を一度直せば、他の記録も変わる？",
          "楽譜を置いた場所を覚えている？",
          "部屋の変化をどこまで記録する？",
          "何年後でも、あの曲の続きを書ける？"
        ][index],
        affect: [
          "黙って聞くほうがいいのはいつ？",
          "その慰めは、今の気持ちに合っている？",
          "言葉と表情は合っている？",
          "自信がないことをどう伝える？",
          "誤解したかもしれないと言える？"
        ][index],
        interface: [
          "初めてでも実験の進め方がわかる？",
          "入力の途中から声で続きを話せる？",
          "「あそこ」と言ったら視線を追える？",
          "次の動きが見えて、すぐに止められる？",
          "声と文字としぐさで会話を続けられる？"
        ][index],
        embodiment: [
          "まず仮想空間で何を試せる？",
          "小さな笑みを自然に見せられる？",
          "ちょうどいい時にうなずける？",
          "実験室では誰が動きを見守る？",
          "途中で人に操作を戻せる？"
        ][index],
        governance: [
          "誰が素材の使用を許可した？",
          "声や姿の本人に同意を得た？",
          "生成した映像を見分けられる？",
          "公開前に何を確かめる？",
          "公開の判断を後からたどれる？"
        ][index]
      }
    };
  });
}
