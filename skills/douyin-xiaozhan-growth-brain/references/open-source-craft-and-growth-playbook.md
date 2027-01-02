# 抖音小站零调教开箱即用：开源手感、3 秒钩子与双端增长手册

本手册将本插件随仓内置的 Apache-2.0 / MIT 开源方法论（`vendor/`）直接编译为 **抖音小站（全局 `dy` + 模板 2 容器 + 移动/PC 双端）开箱即用执行标准**，解决互动内容“冷启黑屏、Feed 划走太快、性能掉帧、埋点看不清漏斗”四大痛点。

---

## 1. 随仓开源资产直连地图（按任务秒选）

| 实战任务 | 优先加载的随仓开源参考 | 抖音小站本土落地重点 |
|---|---|---|
| **前 3 秒 Feed 钩子与反差选题设计** | [hook-system.md](../../../vendor/marketingskills/skills/ad-creative/references/hook-system.md) · [ad-creative/SKILL.md](../../../vendor/marketingskills/skills/ad-creative/SKILL.md) | 拆解「视觉异动 + 1 秒可点目标 + 反差期待」三要素；把文字说明全删掉，首帧直接给 ≥88×88pt 明确点击点 |
| **竖屏 9:16 视觉安全区与短内容节奏** | [short-form-video-specs.md](../../../vendor/marketingskills/skills/ad-creative/references/short-form-video-specs.md) · [social/SKILL.md](../../../vendor/marketingskills/skills/social/SKILL.md) | 叠合 `dy.watchSafeArea` 与抖音右侧 44pt 互动热区、底部标题/进度条区，杜绝关键按钮被点赞/评论栏挡死 |
| **Web/Canvas 交互可玩性回归自测** | [web-game-playtest/SKILL.md](../../../vendor/awesome-gamedev-agent-skills/skills/web-engines/web-game-playtest/SKILL.md) | 覆盖 Feed 单击进入 → 详情页主循环 → 重开清零 → 静音/切后台音频恢复 → 500KB 云存档首读保护与 3 秒节流合并 |
| **触控反馈、信息层级与极简 HUD** | [game-ui-ux/SKILL.md](../../../vendor/awesome-gamedev-agent-skills/skills/disciplines/game-ui-ux/SKILL.md) | 零弹窗原则下的内嵌式视觉反馈（粒子、震屏、数字跳字、画布内战绩称号），让外竖/外横一眼看懂可点区域 |
| **移动端双 DPR 与 PC 1080P 帧率优化** | [performance-optimization/SKILL.md](../../../vendor/awesome-gamedev-agent-skills/skills/disciplines/performance-optimization/SKILL.md) | 严控 Draw Call、离屏纹理尺寸与 GC 抖动，确保冷启秒出画、移动端不发烫、PC OffscreenCanvas Worker 1080P 稳 ≥55 FPS |
| **Feed→详情→完玩→晒图漏斗事件设计** | [analytics-retention-instrumentation/SKILL.md](../../../vendor/web-game-ad-skills/skills/analytics-retention-instrumentation/SKILL.md) | 聚焦核心 6 节点（首帧出画、3 秒首点、进详情、首局完成、重开次数、战绩卡露出），严禁在 PC 端发外网埋点 |

---

## 2. 零调教四步开箱流水线

1. **钩子与容器先行（写代码前先定生死）**：
   - 用 `hook-system.md` 设计 3 组「首帧视觉钩子 + 1 秒手感反馈 + 结局翻车/称号梗」，确保 0 粉冷启在信息流前 3 秒不用读字就能上手。
   - 对照 `short-form-video-specs.md` 与 `douyin-xiaozhan-container-ux` 画好安全区红框：外竖自绘按钮 vs 外横常驻主按钮不冲突，Feed 仅保留独立单击热区（≥88×88pt）。
2. **双端工程落地与性能护栏**：
   - 全程只调全局 `dy`，先用 `skills/douyin-xiaozhan-release-debug/scripts/scaffold-adapter.mjs` 生成双端安全区与云存档护栏。
   - 按 `performance-optimization` 控制纹理内存、对象池复用与固定步长循环，PC 端严格运行在 OffscreenCanvas Worker（零真实 DOM、零 `<input>`、零外网、不用 Godot）。
3. **无头双 DPR + 可玩性盲测**：
   - 按 `web-game-playtest` 与 `game-ui-ux` 逐项验证首屏出画、字体无方框、点击命中准确、切后台暂停与音频恢复、500KB 云存档首读锁。
   - 跑 `preflight-check.mjs` + `smoke-verify.mjs` 保证 0 ERROR，并校验标题 1–30 字与 3:4 封面构图。
4. **脉冲日抛矩阵复盘**：
   - 按 `analytics-retention-instrumentation` 复盘 Feed 点击率、详情页停留时长、评论晒图率；跑出信号的核 24–72 小时内借热点派生续作或补齐 PC 双端。

---

## 3. 抖音小站平台边界熔断（开源通用法不可覆盖的铁律）

- **严禁混写 `tt.*` 或 `openplay`**：本平台是抖音小站互动内容（全局 `dy`），不是常规抖音小游戏（`tt.*`），模块内 `tt === undefined`，严禁遮蔽全局 `dy`。
- **全场景零业务弹窗/Toast**：开源 UI/UX 手册中的“模态弹窗/引导浮层/Toast”规则在抖音小站**一律禁用**，全部改为画布内即时动效与状态提示。
- **PC 端硬禁项**：开源 Web 埋点/Playtest 中涉及 DOM 节点、`<input>` 文本框、外网 `fetch`/XHR 上报与 Godot 的方案，在抖音小站 PC 端**全部拦截禁用**；仅使用 `dy` 宿主能力。
- **防静默覆盖与人工拍板**：检测 `.douyin-interact-bridge-cli/state.json` 若存在未投稿 `task_id`，必须由用户明确指定 `--task` 或 `--new`；正式 `publish` 投稿必经 `HUMAN_APPROVAL_GATE.md` 人工确认。

完整第三方开源许可声明见插件根目录 [THIRD_PARTY_NOTICES.md](../../../THIRD_PARTY_NOTICES.md)。
