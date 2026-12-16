import type { Locale } from "./site";
import { words } from "./atlas";

export const layerIds = [
  "persona-kernel",
  "memory-weave",
  "compute-runtime",
  "world-state",
  "embodiment-bridge",
  "safety-governance"
] as const;
export type LayerId = (typeof layerIds)[number];

export function layers(lang: Locale) {
  const t = words(lang);
  return [
    {
      title: t("What does she want?", "她想做什么？", "彼女は何をしたい？"),
      shortTitle: t("Agency", "自主", "主体性"),
      layer: t("Agent · Personality and initiative", "Agent · 性格与主动性", "Agent · 性格と自発性"),
      description: t(
        "How would she spend a day entirely of her own choosing? We hope she’ll follow her interests. When she finds an answer to a question you left open together, she can reach out and tell you.",
        "没有人给她安排任务，她会怎样度过一天？我们希望她能按自己的兴趣做选择。你们上次没聊完的事，哪天她有了新想法，也会主动告诉你。",
        "誰にも頼まれごとをしていない日、彼女は何をするでしょう。好きなことに取り組み、ふたりで話していたことに答えが見つかったら、自分からあなたに伝えに来てほしいのです。"
      ),
      example: t(
        "Try two character profiles in the same virtual town. One loves to paint, the other to explore. Leave the day open and see where she goes and what she does. If she comes across something you discussed yesterday, how might she pick up the thread?",
        "在同一个虚拟小镇里，分别试一试爱画画和爱探路的两种性格设定。让她自由安排一天，看看她去了哪里，做了什么。遇到和昨天的话题有关的事，她会怎样接着聊？",
        "同じ仮想の町で、絵を描くのが好きな場合と、知らない道を歩くのが好きな場合を試します。予定を決めず、彼女がどこで何をするかを見ます。昨日の話につながるものを見つけたら、どう話の続きを切り出すでしょうか。"
      ),
      inputs: [
        t(
          "Personality, past experiences and an open question",
          "性格设定、过往经历和没聊完的话题",
          "性格設定、これまでの経験、話の続き"
        )
      ],
      outputs: [
        t(
          "What she chooses to do and whether and when to reach out",
          "她自己选的活动和主动回复的时机",
          "自分で選んだ行動と、返事をするかどうか、そのタイミング"
        )
      ],
      evaluation: t(
        "Vary her interests and compare her choices. Does her reply match what she actually experienced?",
        "改变兴趣设定，看看选择怎样变化。再核对她的回复和当天的经历是否相符。",
        "興味を変えたときの選択を比べ、返事が実際の経験と合うかを確かめる。"
      ),
      risk: t(
        "Inventing a story to start a conversation or interrupting quiet time.",
        "为了发消息编造经历，或在你想安静时反复打扰。",
        "話しかけるために体験を作り上げたり、静かに過ごしたい相手を何度も呼んだりすること。"
      )
    },
    {
      title: t("A shared past", "共同的往事", "ふたりの記憶"),
      shortTitle: t("Memory", "记忆", "記憶"),
      layer: t("Agent · Long-term memory", "Agent · 长期记忆", "Agent · 長期記憶"),
      description: t(
        "You visit the same shore together every year. Last year she went alone. Can she tell the sunset you shared from the one she later told you about?",
        "你们每年都会去同一片海，只有去年她是独自去的。再说起那次日落，她能分清哪一段是你们一起经历的，哪一段是后来讲给你听的吗？",
        "毎年ふたりで同じ海に行きますが、去年だけは彼女ひとりでした。一緒に見た夕日と、後からあなたに話した夕日を区別できるでしょうか。"
      ),
      example: t(
        "Record two similar events with dates and sources. Correct one, change the model and ask again. Revoke permission for one private record and check whether retrieval or an older summary revives it.",
        "给两段相似的经历标上不同时间和来源。更正其中一条，换个模型再问。随后撤回一段私人记录的保存许可，检查旧摘要和检索结果会不会把它带回来。",
        "似た二つの出来事に日時と出典を付けます。一つを訂正し、モデルを替えて再度尋ねます。保存の同意を取り消した記録が検索や古い要約から戻らないかも確かめます。"
      ),
      inputs: [t("Consented records and their sources", "获准保留的记录及其出处", "同意を得た記録と出典")],
      outputs: [
        t(
          "A sourced recollection or an honest gap",
          "能说明来历的回忆，或坦言记不清",
          "根拠のある回想、または不明という返答"
        )
      ],
      evaluation: t(
        "Verify dates, participants and corrections.",
        "核对时间、在场的人和更正后的内容。",
        "日時、同席者、訂正内容を照合する。"
      ),
      risk: t(
        "Confusing hearsay with experience or recalling deleted details.",
        "将转述当成亲历，或重新提起已删除的事。",
        "伝聞と体験の混同、削除した内容の再現。"
      )
    },
    {
      title: t("Time for both", "她的时间，世界的时间", "ふたつの時間"),
      shortTitle: t("Compute", "算力", "計算力"),
      layer: t("AI Infra · Scheduling", "AI Infra · 算力调度", "AI Infra · 計算資源の配分"),
      description: t(
        "She’s talking as she walks. Waves keep breaking on the shore. Reasoning, speech, movement and the scene all need compute. What can wait, and what must respond immediately?",
        "她一边走路一边和你说话，身边的浪还在往岸上涌。思考、声音、动作和整个场景都在用算力。忙不过来时，什么可以等，什么必须立刻响应？",
        "歩きながら話す彼女のそばで、波が寄せます。思考も声も動きも世界の変化も計算資源を使います。混み合ったとき、何を優先するべきでしょう。"
      ),
      example: t(
        "We’re assembling a compute cluster. Once research begins, we’d like to run inference, speech synthesis and simulation together under increasing load, deferring background work to protect live interaction.",
        "我们正在搭建算力集群。等研究启动后，想把模型推理、语音合成和场景模拟放在一起测。逐步增加负载，看能否先推迟后台工作，把算力留给眼前的交谈和动作。",
        "計算クラスタを構築中です。研究を始めたら推論、音声合成、環境のシミュレーションを同時に動かし、負荷を上げながら裏の処理を遅らせて対話と動作を守れるか試します。"
      ),
      inputs: [
        t(
          "Concurrent inference, speech and simulation jobs",
          "同时到来的推理、语音和模拟任务",
          "同時に届く推論、音声、シミュレーションの処理"
        )
      ],
      outputs: [t("A schedule and resource allocations", "任务的执行顺序和资源分配", "実行順と資源配分")],
      evaluation: t(
        "Measure tail latency, missed motion frames and energy use.",
        "测量最慢的那批响应、漏掉的动作帧和耗电量。",
        "遅い応答、動作の欠落、消費電力を測る。"
      ),
      risk: t(
        "A good average can hide long stalls.",
        "平均速度很快，关键时刻却要等很久。",
        "平均値の陰で大切な瞬間に遅れる。"
      )
    },
    {
      title: t("While you’re away", "你不在的日子里", "会わない日にも"),
      shortTitle: t("World", "世界", "世界"),
      layer: t("AI Infra · Persistent worlds", "AI Infra · 世界与状态", "AI Infra · 世界の持続"),
      description: t(
        "She plants a tree just before you leave. Years later it’s taller, and she remembers the first blossom. How can her life and her garden survive an outage or a move to new machines?",
        "你离开的时候，她刚种下一棵树。过了几年再回来，树长高了，她也记得哪一年第一次开花。遇上停机或迁移，她和这座花园怎样接着生活？",
        "あなたが帰る直前に彼女が植えた木。数年後には大きく育ち、彼女は初めて花が咲いた年を覚えています。停電や機器の移行を越えて庭と暮らしを保つには？"
      ),
      example: t(
        "Interrupt a simulation midway through watering. Recover on another machine and compare the watering can, soil moisture and her account of the event. Check whether a retry pours the same water twice.",
        "设想在她浇水时中断模拟。换一台机器恢复，核对她手里的水壶、土壤的湿度和她对这件事的记忆。还要看重试会不会把同一壶水浇两次。",
        "水やりの途中で止め、別の機械で再開します。じょうろの残量、土の湿り方、彼女の記憶を照合し、再試行で水を二度まいていないか確かめます。"
      ),
      inputs: [
        t(
          "World snapshots, pending actions and events",
          "世界快照、进行中的动作和事件记录",
          "世界の保存状態、実行中の動作、履歴"
        )
      ],
      outputs: [
        t(
          "Her state and surroundings at the same instant",
          "同一时刻的她和周围环境",
          "同じ時点の彼女と周囲の状態"
        )
      ],
      evaluation: t(
        "How long did recovery take? Were any events lost or repeated?",
        "恢复花了多久，有没有丢失或重复的事件？",
        "復旧時間と出来事の欠落や重複を調べる。"
      ),
      risk: t(
        "She remembers watering a garden that has rolled back.",
        "她记得浇过水，世界却回到了浇水之前。",
        "記憶は残るのに庭だけが過去に戻る。"
      )
    },
    {
      title: t("Through her eyes", "她眼里的世界", "彼女の目に映る世界"),
      shortTitle: t("Body", "具身", "身体"),
      layer: t("Embodied AI · Perception and action", "具身智能 · 感知与行动", "身体性知能 · 知覚と行動"),
      description: t(
        "You wave from a distance. She turns toward your voice, sees you on the steps and slows down. How could she tell what she saw and where her last step landed?",
        "你远远向她招手。她循着你的声音转过头，看见你站在台阶上，走近时放慢了脚步。她怎样知道自己看见了什么，刚才那一步又落在哪里？",
        "遠くであなたが手を振ると、彼女は声の方を向き、階段に立つあなたを見つけて歩みを緩めます。何が見えて、どこに足が着いたとわかるのでしょう。"
      ),
      example: t(
        "Start in simulation. Move the person she’s approaching, then interrupt one step. Can she change course using updated observations and motion feedback, and wait until she arrives to announce it?",
        "先在虚拟环境里试。让她转身走到你面前，途中改变你的站位，再让一步动作执行失败。观察她能否根据新的画面和身体反馈改变方向，到了再说「我来了」。",
        "まず仮想環境で、彼女が向かう相手の位置を変え、途中で一歩を失敗させます。新しい映像と動きの結果から進路を直し、到着してから「着いた」と言えるかを見ます。"
      ),
      inputs: [
        t("Sound, images and motion feedback", "声音、画面和身体传回的动作结果", "音、映像、動作結果")
      ],
      outputs: [
        t("Updated gaze, steps and speech timing", "调整视线、步子和开口的时机", "視線、歩幅、発話の調整")
      ],
      evaluation: t(
        "Compare actual position, motion completion and speech onset.",
        "对照实际位置、动作完成时间和发声时刻。",
        "位置、動作の完了、発話時刻を照合する。"
      ),
      risk: t(
        "Treating a planned motion as a completed one.",
        "把动作计划当作已经发生的事。",
        "予定した動作を完了と取り違える。"
      )
    },
    {
      title: t("Knowing when to stop", "靠近，也懂得停下", "立ち止まれること"),
      shortTitle: t("Safety", "安全", "安全"),
      layer: t("Embodied AI · Boundaries and oversight", "具身智能 · 边界与接管", "身体性知能 · 境界と介入"),
      description: t(
        "She wants to give you a hug. You might welcome it, or you might just want to wave today. Can she leave you room to choose, and stop if you change your mind?",
        "她想走过来拥抱你。你也许正好愿意，也许今天只想挥挥手。她能给你留下选择的余地，也能在你改变主意时停下来吗？",
        "彼女はあなたを抱きしめたい。でも今日は手を振るだけがいいかもしれません。あなたが選ぶ余地を残し、気持ちが変われば止まれるでしょうか。"
      ),
      example: t(
        "Test three situations in simulation. Permission is missing, you ask her to wait, or position feedback stops. Verify that motion can be withheld or stopped and control returned to a person.",
        "先在仿真中分别试三种情形。没有得到许可，靠近时你说了「等一下」，或身体突然不再回传位置。每次都要验证能否停止动作，把控制权交还给人。",
        "許可がない場合、「待って」と言われた場合、位置の情報が途絶えた場合を仮想環境で試します。動き出さずに待つ、または途中で止まり、人に操作を戻せるか確かめます。"
      ),
      inputs: [
        t(
          "Current consent, distance and body state",
          "当下的同意、距离和身体状态",
          "その場の同意、距離、身体の状態"
        )
      ],
      outputs: [
        t("Wait, stop or hand over control", "等待、停止，或交由人接管", "待機、停止、人への引き継ぎ")
      ],
      evaluation: t(
        "Measure stopping time and distance, then verify takeover.",
        "量出停下所需的时间和距离，检查能否接管。",
        "停止までの時間と距離を測り、引き継ぎを試す。"
      ),
      risk: t(
        "Assuming past closeness means consent today.",
        "用过去的亲近替代这一次的同意。",
        "過去の親しさで今回の同意を決めつける。"
      )
    }
  ].map((l, i) => ({ ...l, id: layerIds[i], slug: `kaguya/architecture#layer-${i}` as const }));
}
export type ArchitectureModule = ReturnType<typeof layers>[number];
