import { words } from "./atlas";
import type { Locale } from "./site";
export type RoadmapPhase = {
  year: string;
  phase: string;
  moon: "new" | "crescent" | "half" | "gibbous" | "full";
  status: string;
  headline: string;
  goals: string[];
  deliverables: string[];
  nonGoals: string[];
  tracks: Record<(typeof roadmapTracks)[number], string>;
};

export const roadmapTracks = ["persona", "memory", "compute", "world", "embodiment", "governance"] as const;

export function roadmap(lang: Locale): RoadmapPhase[] {
  const t = words(lang);
  const current = t("As of December 2026", "截至 2026 年 12 月", "2026 年 12 月時点");
  const proposed = t("Proposed research", "研究设想", "研究構想");
  return [
    {
      year: "2026",
      moon: "new",
      phase: t("New moon · Our starting point", "新月 · 从哪里出发", "新月 · 出発点"),
      status: current,
      headline: t(
        "Orsus has its first beta. VIREA explores how speech and motion fit together in a virtual body. Cluster assembly is underway. AI infrastructure research has yet to begin.",
        "Orsus 已发布首个测试版。VIREA 正在虚拟形象上探索语言与动作的配合。算力集群还在搭建，AI Infra 研究尚未启动。",
        "Orsus は初のベータ版を公開し、VIREA は仮想の身体で声と動きの連携を試しています。計算クラスタは構築中で、AI 基盤の研究はこれからです。"
      ),
      goals: [
        t("Agent task execution", "智能体怎样完成任务", "エージェントの実行過程"),
        t("Speech and motion timing", "虚拟动作怎样与语音配合", "発声と動作の連携"),
        t("Compute preparation", "为后续实验准备算力", "計算資源の準備")
      ],
      deliverables: [
        t("Orsus sessions and tool calls", "Orsus 会话与工具记录", "Orsus のセッションとツール記録"),
        t(
          "VIREA motion playback and timing tests",
          "VIREA 动作回放和时序测试",
          "VIREA の再生とタイミング試験"
        )
      ],
      nonGoals: [
        t("Full autonomy in daily life", "完全自主的日常生活", "完全に自立した暮らし"),
        t("A running persistent world", "已投入运行的数字世界", "持続する世界の運用")
      ],
      tracks: {
        persona: t(
          "How does an agent choose its next step?",
          "智能体根据什么选下一步？",
          "次の行動をどう決める？"
        ),
        memory: t(
          "Which session records tell us what happened?",
          "哪些会话记录能说明事情的经过？",
          "出来事をどの記録からたどれる？"
        ),
        compute: t(
          "What resources will the cluster need?",
          "实验集群要准备哪些计算资源？",
          "実験用クラスタに何が必要？"
        ),
        world: t(
          "What belongs to her state and what belongs to her surroundings?",
          "她的状态和环境的状态各有哪些？",
          "彼女と環境の状態をどう分ける？"
        ),
        embodiment: t(
          "Can speech wait for actual movement?",
          "身体完成了动作，语言怎样跟上？",
          "動作の完了を待って話せる？"
        ),
        governance: t(
          "Which steps must stop when a motion fails?",
          "动作失败后，哪些后续行为应该停止？",
          "動作失敗後に何を止める？"
        )
      }
    },
    {
      year: "2027",
      moon: "crescent",
      phase: t("Crescent · What stays with her", "眉月 · 经历怎样留下来", "三日月 · 経験を残す"),
      status: proposed,
      headline: t(
        "Start with something she chooses to do. A few days later, see which experiences changed her plans. Check whether private details are forgotten when you withdraw consent to keep them.",
        "从她自己选的一件事开始。过几天，看看哪些经历改变了她的打算。再检查你撤回保存许可后，她能否忘掉相应的私人信息。",
        "彼女が自分で選んだことから始め、数日後にどんな経験が予定を変えたかを見ます。保存への同意を取り消した個人情報を忘れられるかも確かめます。"
      ),
      goals: [
        t("Goals across sessions", "跨会话的目标与记忆", "セッションを越える目標"),
        t("Timing speech and motion", "语音和动作的先后", "声と動作の順序"),
        t("Sharing compute with speech", "推理与语音共享算力", "推論と音声の資源共有")
      ],
      deliverables: [
        t("Correction and deletion tests", "记忆更正与删除测试", "記憶の訂正と削除の試験"),
        t("Latency under varying load", "不同负载下的响应时间", "負荷ごとの応答時間")
      ],
      nonGoals: [
        t("Indefinite private data retention", "无限期保留私人数据", "個人情報の無期限保存"),
        t("Unsupervised physical actions", "无人监督的现实动作", "無監督の実機動作")
      ],
      tracks: {
        persona: t(
          "How do her personality and experiences shape her plans for tomorrow?",
          "她的性格和经历怎样影响第二天的打算？",
          "性格や経験は翌日の予定にどう表れる？"
        ),
        memory: t(
          "Will an old summary undo a correction to a shared memory?",
          "更正一段共同经历后，旧摘要还会把错误带回来吗？",
          "訂正した記憶が古い要約から戻らない？"
        ),
        compute: t(
          "How long can concurrent speech and reasoning make us wait?",
          "同时做推理和语音合成，最慢要等多久？",
          "推論と音声合成の同時実行でどれだけ待つ？"
        ),
        world: t(
          "After a restart, is yesterday’s object still where she left it?",
          "关掉模拟再启动，昨天放下的东西还在吗？",
          "再開後も昨日置いた物がある？"
        ),
        embodiment: t(
          "Does speech keep time in another virtual body?",
          "换一副虚拟身体，动作和声音还合拍吗？",
          "身体を替えても声と動きは合う？"
        ),
        governance: t(
          "Can queued movements still run after a stop?",
          "她停下后，排队的动作会不会继续执行？",
          "停止後に待機中の動作が始まらない？"
        )
      }
    },
    {
      year: "2028",
      moon: "half",
      phase: t("Half moon · A place to live", "半月 · 她生活的地方", "半月 · 彼女の居場所"),
      status: proposed,
      headline: t(
        "Try a small virtual space where she can pursue a goal while you’re away. When you return, could changes to the space tell the story of her day?",
        "设想一个小小的虚拟空间。你离开后，她可以继续做自己的事。你再来时，希望能从周围的变化看出她经历了什么。",
        "小さな仮想空間で、あなたがいない間も彼女が自分のことを続けられるか試します。帰ったとき、周囲の変化から一日がわかるでしょうか。"
      ),
      goals: [
        t("Choosing activities and initiating contact", "自主选择与主动回复", "自分で選ぶ行動と自発的な返事"),
        t("Movement with feedback", "身体与场景互相影响", "身体と環境の相互作用"),
        t("A persistent simulation", "持续运行的小型模拟", "小規模な継続実行")
      ],
      deliverables: [
        t("World and action logs", "场景变化与行动的对照记录", "環境変化と行動の照合"),
        t("Recovery after interruption", "停机与恢复实验", "中断と復旧の実験")
      ],
      nonGoals: [
        t("A large open world", "大规模开放世界", "大規模な公開世界"),
        t("Recording without consent", "无许可采集现实环境", "無許可の環境記録")
      ],
      tracks: {
        persona: t(
          "What might lead her to return to yesterday’s conversation on her own?",
          "什么会让她主动聊起昨天没说完的事？",
          "どんなきっかけで昨日の話の続きを自分から始める？"
        ),
        memory: t(
          "Can she tell experience from hearsay?",
          "她能分清亲历和听说的往事吗？",
          "体験と伝聞を区別できる？"
        ),
        compute: t(
          "Can we reserve time for speech as the scene grows?",
          "场景变复杂时，怎样给对话留出算力？",
          "場面が複雑でも会話の計算時間を守れる？"
        ),
        world: t(
          "Do the flowers she watered change while you’re away?",
          "她浇过的花，在你回来时有变化吗？",
          "水をあげた花は変化する？"
        ),
        embodiment: t(
          "Can she adjust her step when something moves?",
          "眼前的东西移动了，她会调整步子吗？",
          "物が動いたら歩幅を変えられる？"
        ),
        governance: t(
          "Will she leave space when you step back?",
          "你后退一步，她能留出距离吗？",
          "あなたが下がったら距離を取れる？"
        )
      }
    },
    {
      year: "2029",
      moon: "gibbous",
      phase: t("Gibbous moon · Boundaries", "盈月 · 身体的边界", "満ちる月 · 身体の境界"),
      status: proposed,
      headline: t(
        "Rehearse stopping and takeover in simulation. Only if those checks pass would we consider one simple movement under supervision in a lab.",
        "从仿真里反复验证能不能停下、能不能接管。只有这些条件得到满足，才考虑在有人看护的实验室里试一个简单动作。",
        "停止と引き継ぎを仮想環境で繰り返し検証します。条件を満たせた場合に限り、実験室で人が見守る中、単純な動作を検討します。"
      ),
      goals: [
        t("Choices under uncertainty", "感知不确定时的判断", "不確かな知覚と判断"),
        t("Stop and takeover", "动作中断与接管", "停止と引き継ぎ"),
        t("Control latency", "控制任务的响应时间", "制御の応答時間")
      ],
      deliverables: [
        t("Simulation failures", "仿真失败案例", "仮想環境の失敗例"),
        t("Stopping time and distance", "停止时间与距离的测量", "停止時間と距離の測定")
      ],
      nonGoals: [
        t("Unsupervised spaces", "无人看护的空间", "無人環境"),
        t("Home deployment", "日常家庭部署", "家庭での運用")
      ],
      tracks: {
        persona: t(
          "Can she pause and ask when she’s unsure?",
          "看不清时，她能主动等待确认吗？",
          "見えにくいときに確認を待てる？"
        ),
        memory: t(
          "Which spatial memories need relearning in a new body?",
          "身体换了，哪些空间经验要重新学？",
          "身体を替えたらどの空間感覚を学び直す？"
        ),
        compute: t(
          "Can a stop request meet its deadline under load?",
          "后台负载上升时，能及时处理停止请求吗？",
          "高負荷でも停止に間に合う？"
        ),
        world: t(
          "Where does the simulation diverge from measurements?",
          "模拟与实测不一致时，怎样标记偏差？",
          "実測と仮想のずれをどう残す？"
        ),
        embodiment: t(
          "Can she judge reach in a different body?",
          "换了身体，她还能估计伸手能碰到哪里吗？",
          "異なる身体で手が届く範囲を測れる？"
        ),
        governance: t(
          "Can a person take over when position feedback fails?",
          "失去位置反馈，人还能接管吗？",
          "位置情報が途絶えても人に戻せる？"
        )
      }
    },
    {
      year: "2030",
      moon: "full",
      phase: t("Full moon · Through the years", "满月 · 岁月里的她", "満月 · 時を重ねる彼女"),
      status: proposed,
      headline: t(
        "Try changing models, machines and virtual bodies. Compare what she remembers and chooses with what happened in her world. Document what survived and what was lost.",
        "尝试更换模型、设备和虚拟身体，逐一核对她记得的事、她做过的决定和她生活的世界，看看哪些延续了下来，哪些还会丢失。",
        "モデル、機器、仮想の身体を替え、記憶、選んだこと、暮らす世界を照合します。何が残り、何が失われたかを記録します。"
      ),
      goals: [
        t("Long-term choices and memory", "长期选择与记忆", "長期の選択と記憶"),
        t("Expression across bodies", "跨身体的感知与表达", "身体を越える知覚と表現"),
        t("World migration and recovery", "世界迁移与恢复", "世界の移行と復旧")
      ],
      deliverables: [
        t("Before and after comparisons", "迁移前后的对照实验", "移行前後の比較実験"),
        t("Operating costs and outages", "长期运行成本与中断记录", "継続費用と中断の記録")
      ],
      nonGoals: [
        t("Claims about consciousness", "对意识作出结论", "意識の断定"),
        t("A promised date for physical deployment", "承诺现实世界的交付日期", "実世界での提供日の確約")
      ],
      tracks: {
        persona: t(
          "Can we distinguish growth from drift after a model change?",
          "怎样区分成长带来的改变和模型更换带来的偏差？",
          "成長とモデル更新の影響をどう見分ける？"
        ),
        memory: t(
          "After migration, can she trace a shared memory to its source?",
          "迁移后，她还能讲清共同往事的来龙去脉吗？",
          "移行後もふたりの記憶をたどれる？"
        ),
        compute: t(
          "How much compute would sustain her and her world for another year?",
          "让她和她的世界再运行一年需要多少算力？",
          "もう一年、彼女と世界を支える計算量は？"
        ),
        world: t(
          "Can both she and her world resume at the same instant on new machines?",
          "换一批机器，能否从同一个时刻恢复她和世界？",
          "機器を替えても彼女と世界を同時点に復元できる？"
        ),
        embodiment: t(
          "Will her familiar gestures carry over to a new body?",
          "新的身体能表达她熟悉的习惯吗？",
          "新しい身体でも彼女らしいしぐさができる？"
        ),
        governance: t(
          "Can changing devices restore revoked permissions?",
          "换设备后，已撤回的权限会重新生效吗？",
          "機器の交換で取り消した権限が戻らない？"
        )
      }
    }
  ];
}
