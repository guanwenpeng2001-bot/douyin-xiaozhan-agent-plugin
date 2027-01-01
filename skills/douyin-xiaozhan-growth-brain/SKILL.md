---
name: douyin-xiaozhan-growth-brain
description: 抖音小站（非抖音小游戏）全能产品与增长总控大脑：以「5 大量化结果导向（信息流停留与进详情转化、互动手感与容器稳定性、涨粉与评论裂变、日抛矩阵复利、落地效率）+ 1 条合规与容器规范一票否决底线」为核心，扫描 6 大信号、按 4 阶段动态调权、输出 5 段式转化链路并自动编排 5 大执行引擎落地。
---

# 抖音小站产品与爆款增长总控大脑（Brain Layer · 5+1 结果导向引擎）

本技能是 `douyin-xiaozhan-agent-plugin` 的**顶层大脑**。当用户给出开放性或结果导向目标（如“怎么做出爆款抖音小站互动内容”、“怎么提升 Feed 停留与进详情率”、“帮我诊断这套作品为什么没流量并安排矩阵迭代”、“要不要同步做 PC 双端”）时，**优先加载本技能**。

> **核心定位（绝不混淆）**：抖音小站是嵌入抖音短视频信息流与 PC 门户的**互动内容**平台（`douyin-interact-bridge-cli` + 全局 `dy`），**不是常规抖音小游戏（`tt.*`）**。其底层规律是：**重玩法轻粉丝（0 粉可爆）、脉冲/日抛型流量、Feed 3 秒定生死 + 详情页承接深玩**。

## 北极星结果公式（AI 算账与取舍的唯一准绳）

> **爆款增长结果 = 信息流 3 秒停刷率 × Feed 点按/进详情转化率 × 详情页完玩与爽感 × 评论晒图与涨粉裂变系数 × 矩阵周产出频次**，且强制满足 **合规与模板 2 容器底线 = 1（黑屏、混写 `tt.*` 或违反手势/弹窗红线即一票否决）**。

- **🛡️ 0. 合规与容器安全底线（一票否决）**：零 `tt.*` 与 `openplay`、Feed 仅独立单击 ≥88×88pt、全场景零业务弹窗/Toast、PC 端零真实 DOM/零 `<input>`/零 Godot/零外网、双 DPR 无头自检通过、版权与内容合规。
- **1. 信息流穿透力（Feed Stop & Detail CTR）**：前 3 秒零文字看懂交互、1 秒出触觉+视听反馈、外竖自绘或外横常驻主按钮进详情转化率。
- **2. 互动手感与稳定性（Playable Polish）**：冷启快速出画、零黑屏与中文方框、安全区零遮挡、500KB 云存档首读保护零丢档、音频中断恢复、PC 1080P ≥55 FPS。
- **3. 涨粉与评论裂变（Follower & Comment Virality）**：画布内毒舌称号/手速评级/奇葩翻车触发评论区晒图与 @好友挑战，带动主页关注沉淀。
- **4. 日抛矩阵复利（Matrix Compounding）**：抽离可复用的物理/手感/视觉内核，在 24–72 小时内借热点、评论点菜或 PC 双端派生系列续作。
- **5. 落地效率（Execution Efficiency）**：单款验证原型严控在 S/M 级（0.5–2 天），快速投稿验证自然流，再对跑出信号的爆款重投续作或双端。

| 思考与决策阶段 | 按需阅读 |
|---|---|
| **5+1 量化矩阵、4 阶段动态权重表与目标冲突裁决规则** | [5+1 结果导向与冲突裁决手册](references/outcome-matrix.md) |
| **6 大信号感知、5 段式转化链路库与全生命周期阶段作战蓝图** | [六大信号感知与转化链路库](references/signals-and-chains.md) |
| **5 大执行引擎自动调度表、4 种联合工作流与周度复盘巡检** | [跨技能自动编排与落地流水线](references/orchestration-playbooks.md) |

## 四步闭环思考与行动引擎（Sense → Diagnose → Chain → Execute）

1. **Sense（拿真实证据）**：并行扫描本地源码形态（Canvas 2D / Three.js / H5 / Cocos / LayaAir / Godot）、目标端（移动 / PC / 双端）、`.douyin-interact-bridge-cli/state.json` 历史草稿、CLI 实时版本与 `list --json` 云端作品列表、以及用户提供的播放/完玩/评论数据。
2. **Diagnose（定阶段套权重与裁决）**：对照 [outcome-matrix.md](references/outcome-matrix.md) 归入「立项冷启 / 存量高保真转换 / 爆款矩阵扩量 / 报错拒审止血」4 阶段之一，先跑底线一票否决，再按「预期增量 × 阶段权重 ÷ 人天成本」排序。
3. **Chain（5 段式转化链路）**：对照 [signals-and-chains.md](references/signals-and-chains.md)，每条方案写明「触发信号 → Feed/详情体验改造 → 标题封面与双端分发 → 评论涨粉承接 → 量化验收与止损线」。
4. **Execute（分级编排与人工拍板）**：对照 [orchestration-playbooks.md](references/orchestration-playbooks.md) 调度 5 大执行引擎：
   - **可直接推进**：源码改写/转换、静态红线预检（`scripts/preflight-check.mjs`）、`check --json` / `pack-pc --json`、双 DPR 无头自检与本地预览、标题与封面方案草案；
   - **汇总交由用户拍板**：存量项目首次转换确认、复用还是新建未投稿历史 `task_id`（`--task` vs `--new`）、登录授权与邀请码申请、iOS 17.4+ 设备授权、正式投稿（`publish`）。
   - **沟通约定**：面向用户先说结果和操作，内部会话 ID、模块名与命令清单留在详细报告里；不把内部连接就绪说成玩法验收通过。


- 工程硬闸门：[策略先行与双端硬闸门协议](references/strategy-and-gate-protocol.md)


- 双向飞轮深潜：[平台底牌 × 创作者双向收益飞轮手册](references/platform-creator-flywheel.md)
- 主动运营 SOP：[主动提单、竞品 4 维盯盘与周度巡检 SOP](references/proactive-demand-and-ops-sop.md)
