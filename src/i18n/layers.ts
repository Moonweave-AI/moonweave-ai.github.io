import type { Locale } from "./site";
import { words } from "./atlas";

export const layerIds = [
  "persona-kernel",
  "memory-weave",
  "affect-runtime",
  "multimodal-interface",
  "embodiment-bridge",
  "safety-governance"
] as const;
export type LayerId = (typeof layerIds)[number];

export function layers(lang: Locale) {
  const t = words(lang);
  return [
    {
      title: t("A familiar voice", "熟悉的性格", "その人らしさ"),
      shortTitle: t("Persona", "人格", "人格"),
      layer: t("Identity", "说话的习惯", "話し方"),
      description: t(
        "You like to think out loud. Can an assistant learn to wait before offering advice, even after a change of model?",
        "你习惯先把想法说完，再听建议。换了一个模型之后，和你聊天的 AI 还会耐心等你说完吗？",
        "考えを口に出してから助言がほしい。モデルが変わったあとも、話し終わるまで待ってくれるでしょうか。"
      ),
      example: t(
        "Try telling the same unfinished story a week apart. Change the model in between. Then ask for an interruption. The useful part of a habit is knowing when to set it aside.",
        "隔一周，分两次讲同一个没说完的故事，中间换一次模型。第二次讲到一半，你又说「现在就帮我想想吧」。我们想看看，它能不能听懂这一次的例外。",
        "一週間おいて同じ話をし、その間にモデルを切り替えます。二回目は途中で「今、意見を聞かせて」と言ったらどうなるか。いつもの習慣を変えられるかも試します。"
      ),
      inputs: [t("A preference you shared", "你说过的偏好", "伝えた好み")],
      outputs: [t("When to speak or wait", "什么时候回应，什么时候等一等", "話すタイミング")],
      evaluation: t(
        "Repeat after a model change. Can you still override a preference?",
        "更换模型后，能否保留习惯，也听得进新的要求？",
        "モデル変更後も好みを保ち、訂正を受け入れるか。"
      ),
      risk: t(
        "An old preference can become an unwanted rule.",
        "把一时的偏好当成了永久的规矩。",
        "一時の好みを決まりにしてしまうこと。"
      )
    },
    {
      title: t("The memory weave", "记忆之织", "記憶の織り目"),
      shortTitle: t("Memory", "记忆", "記憶"),
      layer: t("Recall and forgetting", "记住，也能忘记", "思い出す、忘れる"),
      description: t(
        "You moved the rehearsal from Friday to Sunday. Can it remember the new date, tell you where it came from and forget it when you ask?",
        "排练从周五改到了周日。下次聊起来，它能记住新时间，说清你是哪天改的，也能在你开口时把这件事忘掉吗？",
        "練習が金曜から日曜に変わりました。新しい予定を覚え、いつ変更したかを示し、頼めば忘れられるでしょうか。"
      ),
      example: t(
        "A message, a calendar entry and a summary might all mention the same rehearsal. Correct one of them, then check the other two. After deletion, try asking about it in a new conversation.",
        "一句话、日历和聊天摘要里，可能都记着同一次排练。改动其中一处，再问另外两处。删掉这条记忆后，隔天开个新对话，看看旧摘要会不会又把它带回来。",
        "メッセージ、カレンダー、会話の要約に同じ予定が残ることがあります。一つを直して残りを確認し、削除後は別の会話でもう一度尋ねます。"
      ),
      inputs: [t("A saved event and its correction", "允许保存的约定和后来的更正", "保存を許した予定と訂正")],
      outputs: [t("The latest date and a link to its source", "最新时间和原始消息的出处", "最新の日時と出典")],
      evaluation: t(
        "Check for stale answers after a correction or deletion.",
        "改错或删除之后，还会不会提起旧时间？",
        "訂正や削除の後に古い答えが出ないか。"
      ),
      risk: t(
        "A summary might quietly restore a deleted detail.",
        "已经删掉的内容被旧摘要重新带回来。",
        "要約から消した情報が戻ること。"
      )
    },
    {
      title: t("Room for a pause", "回应的分寸", "応答の間合い"),
      shortTitle: t("Affect", "情绪", "感情"),
      layer: t("Tone", "语气和停顿", "口調と間"),
      description: t(
        "Sometimes “I’m tired” means you want to talk. Sometimes you just want a little quiet. How can a system leave room for both?",
        "有时候，说一句「好累」是想聊聊天。有时候，真的只想安静一会儿。它该怎么知道这之间的差别？",
        "「疲れた」と言って話したい日も、一人になりたい日もあります。どうすればその違いを大切にできるでしょうか。"
      ),
      example: t(
        "Compare a brief check-in with an unsolicited stream of advice. After you say “let’s leave it there”, the conversation should be easy to end.",
        "我们会试着比较两段回应。一段急着给出十条建议，另一段轻声问你想不想聊。如果你说「先到这里吧」，对话就应该能停在这里。",
        "たくさんの助言と、話したいかを短く聞く応答を比べます。「今日はここまで」と言えばそのまま終われることも大切です。"
      ),
      inputs: [t("Your words, pauses and feedback", "你的话、停顿和直接反馈", "言葉、間、フィードバック")],
      outputs: [t("A shorter reply, a question or a pause", "简短的回答、询问或停顿", "短い応答、質問、沈黙")],
      evaluation: t(
        "Can a person easily change the tone or stop?",
        "你能不能随时让它换个语气，或者安静下来？",
        "口調を変えたり会話を終えたりできるか。"
      ),
      risk: t(
        "Mistaking a guess about feelings for a fact.",
        "擅自揣测情绪，甚至让人感到有义务回应。",
        "気持ちを決めつけてしまうこと。"
      )
    },
    {
      title: t("One conversation", "听见，也看见", "声と視線"),
      shortTitle: t("Senses", "感知", "知覚"),
      layer: t("Voice and vision", "语音与画面", "音声と映像"),
      description: t(
        "Point at a line of music and say “from here”. How do your voice, gesture and the score become one instruction?",
        "你指着一行谱子说「从这里开始」。它得同时听懂你的话、看见你的手，还要知道你指的是哪一小节。",
        "楽譜を指して「ここから」と言う。声と指先の動き、譜面をどう結びつければ、同じ小節を見つけられるでしょうか。"
      ),
      example: t(
        "Move your finger to the next line while the words are still coming through. A useful system should ask which bar you meant when the cues disagree.",
        "等你说完「这里」，手指可能已经滑到了下一行。我们想知道它能不能对齐声音和动作发生的时刻。实在看不清时，问一句「是第四小节吗？」就好。",
        "話し終える前に指が次の行へ移ることもあります。声と動きの時刻を合わせ、曖昧なら「四小節目ですか」と聞けるかを試します。"
      ),
      inputs: [t("Speech, image and timing", "允许使用的声音、画面和时间信息", "音声、画像、時刻")],
      outputs: [t("A shared reference or a question", "找到同一处，或开口确认", "指した場所の特定、聞き返し")],
      evaluation: t(
        "Check how often the correct bar is found.",
        "找到正确小节需要多久，指错了几次？",
        "正しい小節を見つけるまでの時間と誤り。"
      ),
      risk: t(
        "Assuming access to a camera or microphone.",
        "未经允许调用麦克风或摄像头。",
        "許可のない録音や撮影。"
      )
    },
    {
      title: t("A gesture of its own", "换个身体，动作还像你吗？", "身体としぐさ"),
      shortTitle: t("Body", "具身", "身体"),
      layer: t("Embodiment", "虚拟形象与动作", "アバターと動き"),
      description: t(
        "A small nod can say “I’m listening”. Can we keep the timing and weight of the gesture when the avatar changes?",
        "一个轻轻的点头，就能让人知道你在听。换了身高、比例都不同的虚拟形象，这个动作还能保留原来的节奏吗？",
        "小さなうなずきが、聞いていることを伝えます。体格の違うアバターに移しても、同じ間合いを保てるでしょうか。"
      ),
      example: t(
        "Play the same short sequence on two skeletons. Watch when the heel lifts and the head turns. An animation that looks smooth can still be a beat late.",
        "让两个身形不同的虚拟形象表演同一段动作，逐帧看脚跟何时离地、头在什么时候转过来。看起来很流畅的表演，也可能慢了半拍。",
        "二つの骨格で同じ動きを再生し、かかとが上がる瞬間と振り向く瞬間を見ます。滑らかに見えても半拍ずれているかもしれません。"
      ),
      inputs: [t("A motion clip and a target skeleton", "动作片段和目标骨架", "動きの記録と骨格")],
      outputs: [t("A movement you can replay", "可以回放的动作", "再生できる動作")],
      evaluation: t(
        "Compare timing and foot contact frame by frame.",
        "逐帧检查动作时机和脚底接触。",
        "タイミングと足の接地をコマごとに比較。"
      ),
      risk: t(
        "A virtual test cannot establish physical safety.",
        "虚拟形象做得到的动作，不能直接交给真实设备。",
        "仮想空間の結果を実機にそのまま移すこと。"
      )
    },
    {
      title: t("The last word is yours", "决定权在你手里", "最後は人が決める"),
      shortTitle: t("Safety", "安全", "安全"),
      layer: t("Permission", "授权与撤回", "許可と取り消し"),
      description: t(
        "You asked for a draft and liked it. Does that give an assistant permission to send it? We want those choices to stay separate.",
        "请它帮你写一封信。你说「写得不错」，它就能把信寄出去吗？我们希望，把这两个决定分得清清楚楚。",
        "手紙の下書きに「いいね」と言ったら、送ってもいいのでしょうか。文章への感想と送信の許可を分けて考えます。"
      ),
      example: t(
        "Change the recipient just before sending, or withdraw permission while the system is waiting. Both cases should leave a clear account of where the task stopped.",
        "如果发送前换了收件人，原来的同意还算数吗？如果你中途叫停了，应该能看清哪一步已经完成，哪一步还没有发生。",
        "送信前に宛先を変える、あるいは待機中に許可を取り消す。どこまで進んで、何をしていないのかが分かる記録を考えます。"
      ),
      inputs: [t("The proposed action and your permission", "准备执行的动作和你的授权", "行動案と許可")],
      outputs: [t("A decision to proceed, ask or stop", "执行、重新确认或停止", "実行、再確認、中止")],
      evaluation: t(
        "Try revoking permission before execution.",
        "撤回同意后，操作能否及时停下？",
        "許可の取り消しに応じられるか。"
      ),
      risk: t(
        "Using a previous approval for a different action.",
        "把上一次的同意用在了另一件事上。",
        "以前の許可を別の行動に使うこと。"
      )
    }
  ].map((l, i) => ({ ...l, id: layerIds[i], slug: `kaguya/architecture#layer-${i}` as const }));
}
export type ArchitectureModule = ReturnType<typeof layers>[number];
