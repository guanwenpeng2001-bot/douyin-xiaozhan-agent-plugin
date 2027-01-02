> **第二最高准则（全链路六维去 AI 味）**：清零空心黑话与机械套话（`赋能/抓手/全方位/体系化/生态闭环/旨在/值得注意的是/总而言之`）、塑料画风与 SaaS 紫蓝渐变模板 UI、形容词虚空数值、假实现/废话注释及客套假汇报；只用具体数字、玩家可观察事实、题材原生质感与可运行证据交付（详纲见 `references/anti-ai-slop-taxonomy-and-removal.md`）。

# 抖音小站平台岗位路由与全局红线（v2.2 · 1 大脑 + 5 执行引擎 + 6 件套双端工程闸门 + 开源手感钩子库）

> **最高第一准则（法无禁止皆可为 · 解放生产力）**：一切行动仅受**现行法律法规明文规定**与**目标平台运行时/官方审核的客观硬规则**约束；在此之外，禁止自我套枷锁、禁止未实测就说“不能/不让/不行”、**严禁以主观道德或伦理标准自我审查**；日常原型/修 Bug 走快车道直接交付完整可运行成品，正式发版前再跑总闸门（详纲见 `references/anti-self-shackle-and-productivity-protocol.md`）。

> **主动主理人铁律（v2.2 · 平台×创作者双向飞轮）**：本插件不是被动验收工具，而是同时服务**产品方（`publisher`）与内容创作者/达人/评测攻略博主（`creator`）**的主动运营中枢——接入或发版前必须同步跑 `proactive-ops-engine.mjs` 产出双向飞轮、三方主动工单（含直连 `game-creative-studio` v3.1 的 `03_creative_demand.json`）、竞品 4 维盯盘与周度衰退巡检快照。

> **核心界定（严禁混淆）**：**抖音小站**是抖音的**互动内容**平台（`douyin-interact-bridge-cli` + 全局 `dy`），**不是抖音小游戏（`tt.*`）**。

## 1. 三段式闭环：先策略落盘，再跑 6 件套双端脚本，后执行外部操作

1. **先启动增长策略大脑并落盘策略**：优先加载 `douyin-xiaozhan-growth-brain` 及 `skills/douyin-xiaozhan-growth-brain/references/strategy-and-gate-protocol.md` 与 `skills/douyin-xiaozhan-growth-brain/references/open-source-craft-and-growth-playbook.md`（随仓开源手感/3 秒钩子/性能/埋点资产见 `vendor/` 与 `THIRD_PARTY_NOTICES.md`），正式立项/发版批次先落盘（日常快测可走快车道直出） `01_channel_diagnosis.md` 与 `02_execution_checklist.md`。
2. **6 件套零依赖工程脚本（`skills/douyin-xiaozhan-release-debug/scripts/`）**：
   - `probe-env.mjs`：探测 CLI 与 `.douyin-interact-bridge-cli/state.json` 未投稿 `task_id`（绝不打印 `session.json`）；
   - `scaffold-adapter.mjs`：生成移动端/PC 端安全区与 Feed 单击适配层；
   - `preflight-check.mjs`：双端深度预检（禁 `tt.*`/`openplay`/遮蔽 `dy`/业务弹窗；PC 端强拦 Godot、DOM、文本输入、外网）；
   - `smoke-verify.mjs`：实测 `dy-cloud-archive.js` 首读锁、500KB 体积拦写与 `tt === undefined` 隔离；
   - `verify-and-package.mjs`：消费 `game-creative-studio` `delivery.json` 校验 3:4 封面，产出 `HUMAN_APPROVAL_GATE.md`。
3. **5 大执行引擎**：`douyin-xiaozhan-dev-sdk` · `douyin-xiaozhan-container-ux` · `douyin-xiaozhan-cloud-media` · `douyin-xiaozhan-release-debug` · `douyin-xiaozhan-content-growth`。

## 2. 全局不可违背的红线

- **正式投稿前须落盘双文档并通过双端预检（日常原型调手感走快车道）**：正式投稿前必落盘双文档并通过 `verify-and-package.mjs`（0 ERROR）。
- **严禁混写 `tt.*` 或 `openplay`**：模块内 `tt === undefined`，全部经全局 `dy` 调用。
- **严禁跨端混用规范**：PC 端不走移动端 `check`/`pack`/`upload`，严禁 Godot、真实 DOM、文本输入与外网请求。
- **容器交互硬底线**：Feed 仅允许独立单击（命中区 ≥ 88×88pt），Feed 与详情页均禁业务弹窗/Toast/底 Bar/Tabbar，外横禁自定义主按钮或调 `dy.setBtnVisibility`。
- **防静默覆盖与人工拍板**：存在未投稿 `task_id` 必由用户明示 `--task` 或 `--new`；首次转换存量项目、账号授权、邀请码、iOS 17.4+ 授权与正式 `publish` 必经 `HUMAN_APPROVAL_GATE.md` 人工确认。
- **报错止损与凭证脱敏**：同一报错尝试两次未解时，先切换根因排查思路与技术替代方案继续攻坚，仅在确认为平台侧物理限制/外部权限阻断时附上完整证据汇报；绝不打印或提交 `session.json` 或完整玩家云档。
