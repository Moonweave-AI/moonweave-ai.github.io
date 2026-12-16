# 辉夜计划的愿望、研究问题与工程依据

2026 年 12 月 16 日核对。以下记录用于讨论官网文案。仓库链接固定到核对时的版本，方便日后逐条复查。

## 先讲她，再讲我们

我们是 Moonweave AI。我们在研究怎样让 AI 拥有自己的人生。愿她有自己的梦想，愿你们陪着彼此长大。

「辉夜计划」是研究计划的名称。写到她的生活时，使用「她」，给她的名字和身份留出空间。

她会按自己的性格和设定安排一天。即使没有新消息，她也会把眼前的经历和以前的谈话联系起来，主动回来回应。愿景里的画本和计划页里的小路是两种想象，具体的爱好留给角色设定。

[《辉夜计划原则》](https://github.com/Moonweave-AI/governance/blob/814bcf43000a4d0c0d72ecb56d2431798a644ea4/01-Foundation/01-Principles.md)把长久的陪伴、从数字世界到物理世界的相见、状态的保存与实现的替换放在同一个目标里。官网的海边、花园和重逢都是对未来的想象。要验证一次迁移，能检查的是她保留了哪些经历、哪些行动仍在进行、世界的变化是否一致。至于这样能不能说她仍是同一个人，值得继续讨论。

## 三个方向各有两道问题

| 方向 | 想知道什么 | 可以怎样验证 |
| --- | --- | --- |
| Agent · 自主 | 没有指令时，她想做什么，又会因为什么主动回复？ | 保持场景和之前的谈话相同，改变兴趣设定，比较她选择的活动，并核对回信是否符合她当天的经历。可以参考 [Generative Agents](https://arxiv.org/abs/2304.03442) 对观察、反思与计划的处理。 |
| Agent · 记忆 | 她能分清亲历、转述和后来更正的内容吗？ | 用跨会话的时间顺序、更正和无法回答的问题测试，参考 [LongMemEval](https://arxiv.org/abs/2410.10813)。撤回保存许可后的检索检查是这里另外提出的实验。 |
| AI Infra · 算力 | 当推理、语音和场景争用计算资源时，谁能先得到响应？ | 记录延迟分布、动作丢帧和能耗。[PagedAttention](https://arxiv.org/abs/2309.06180) 讨论的是推理服务端的内存利用，整套交互的时延还需要单独测量。 |
| AI Infra · 世界 | 停机后，她和环境能从同一个时刻继续吗？ | 在浇水时中断，恢复后核对她的记忆、壶里的水和土壤。可分别对照 [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) 的交互环境和[持久执行文档](https://docs.langchain.com/oss/python/langgraph/durable-execution)中的恢复与重复执行问题。 |
| 具身智能 · 具身 | 感知到的变化会影响下一步动作吗？ | 让目标在她走近时移动，观察反馈是否改变落脚点。虚拟世界中的行动可参考 [SIMA 2](https://deepmind.google/blog/sima-2-an-agent-that-plays-reasons-and-learns-with-you-in-virtual-3d-worlds/)，真实身体的研究可参考 [Gemini Robotics](https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/)。 |
| 具身智能 · 安全 | 人改变主意或感知丢失时，她能停下来吗？ | 先在仿真测量停止的时间和距离，再决定能否在监督下做物理实验。隐私、退出和授权也贯穿另外两个方向。 |

算力集群正在搭建。AI Infra 研究尚未启动。集群规模、设备型号、部署进度及服务能力均未在官网作承诺。2027 至 2030 年的内容是可讨论的实验顺序，未设定产品发布日期。

## 五个工程项目能支持哪些表述

| 项目 | 可以核对的材料 | 对辉夜计划的意义和边界 |
| --- | --- | --- |
| Orsus | [工作台与插件](https://github.com/Moonweave-AI/orsus/blob/5375a83fbc1d0c76c8640e5cd94d29f64178ef86/README.zh.md)、[会话检查点](https://github.com/Moonweave-AI/orsus/blob/5375a83fbc1d0c76c8640e5cd94d29f64178ef86/packages/session/session-checkpoint-policy/src/index.ts)、[子智能体测试](https://github.com/Moonweave-AI/orsus/blob/5375a83fbc1d0c76c8640e5cd94d29f64178ef86/packages/subagent/subagent-fork-in-process/tests/multi-subagent.spec.ts)、[首个测试版](https://github.com/Moonweave-AI/orsus/releases/tag/v0.1.0-beta.1) | 目前的智能体项目。支持执行、委派、保存和恢复任务。一个长期目标怎样从她的经历里产生，仍然开放。 |
| VIREA | [动作与发声时序](https://github.com/Moonweave-AI/virea/blob/98f4fa57013bfbc28d88a362f8c6dbaceb3ff9d9/src/virea/character/turn_timing.py)、[动作失败与过期回执测试](https://github.com/Moonweave-AI/virea/blob/98f4fa57013bfbc28d88a362f8c6dbaceb3ff9d9/tests/character/test_turn_timing.py)、[开发记录](https://github.com/Moonweave-AI/virea/blob/98f4fa57013bfbc28d88a362f8c6dbaceb3ff9d9/doc/releases/current.en.md) | 具身研究的起点。依赖动作结果的台词会等动作反馈，独立的台词仍可继续。「到了」是解释这个机制的例子。实验对象是虚拟身体。 |
| Moonweave Agent Ontology | [记忆概念定义](https://github.com/Moonweave-AI/moonweave-ai-agent-schema/blob/820af51ce6bfd607cb952a5ccc206d03a8165806/ontology/memory-plane/node.yaml)、[定义编译器](https://github.com/Moonweave-AI/moonweave-ai-agent-schema/blob/820af51ce6bfd607cb952a5ccc206d03a8165806/scripts/lib/ontology-yaml-compiler.mjs) | 统一概念的含义，帮助理解不同系统留下的记录。记忆存储和召回还要靠其他实现。 |
| Ontotect | [审查脚本](https://github.com/Moonweave-AI/Ontotect/blob/d0b358aeacd6df4e1368f2f222ab4bf1aea66933/ontotect/scripts/ontology_audit.py)、[版本比较](https://github.com/Moonweave-AI/Ontotect/blob/d0b358aeacd6df4e1368f2f222ab4bf1aea66933/ontotect/scripts/ontology_diff.py) | 审查定义、检查约束、比较 RDF 图。官网没有假定它已经和上述 YAML 定义集成。 |
| Axiolune · 同枢 | [组织公开简介](https://github.com/Moonweave-AI/.github/blob/aa328ec8e5e1234edd3bfff11689e669bddc3fd7/profile/README.md) | 金融研究与运营有独立目标。决策依据和授权范围是可以带回辉夜计划的研究问题。 |

工程项目都属于 Moonweave AI。辉夜计划是组织共同推进的长期研究计划。更新项目进度时，分别核对它能帮我们研究什么，以及哪些功能已经实际接入。

## 关于算力和世界的开放问题

她生活的世界中，哪些变化即使无人在线也必须实时发生，哪些可以等下次见面前再推演？这个答案会影响算力调度、状态持久化和运行成本。
