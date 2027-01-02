<p align="center">
  <img src="assets/logo.png" alt="Douyin Xiaozhan Agent Plugin" width="128" height="128" />
</p>

# 抖音小站全栈 AI Agent 插件（`douyin-xiaozhan-agent-plugin` v2.2）

> **双最高底盘准则（所有岗位与渠道统一生效）**：
> 1. **第一准则 · 法无禁止皆可为**：除现行法律法规明文禁止与目标平台运行时/官方审核硬规则外，禁止自我设限、主观道德说教与流程官僚卡死，优先直出可运行成品。
> 2. **第二准则 · 全链路六维去 AI 味**：清零空心黑话、塑料画风、SaaS 紫蓝渐变模板 UI、形容词虚空数值、假实现/废话注释及客套假汇报，以具体数字与真实验证交付。


面向 **抖音小站（互动内容平台，非抖音小游戏）** 的跨 AI Agent 通用插件与技能包（**1 个结果导向产品与增长策略大脑 + 5 大专业执行引擎**），原生兼容 **Antigravity、Claude Code、OpenAI Codex、Cursor、Gemini CLI、OpenCode、Windsurf** 等所有支持 [Agent Skills](https://agentskills.io) 开放规范的 AI 助手。

> **重要区分**：抖音小站是抖音的**互动内容**投稿与分发平台（通过 `douyin-interact-bridge-cli` 打包上传、运行时注入全局 `dy` 隔离宿主 `tt`），**不是常规抖音小游戏（`tt.*`）**。本插件全程严格按抖音小站移动端（Feed 沉浸流 + 详情页）与 PC 端（`OffscreenCanvas` Worker）真实契约设计，严禁跨体系混写 API。

不止是“听令行事的打包工具”，更内置**以「5 大量化结果导向 + 1 条合规与容器安全一票否决底线」驱动的产品与爆款大脑**：
- **5 大量化结果导向**：`1. 信息流穿透力（Feed 停留与进详情）` · `2. 互动手感与稳定性` · `3. 涨粉与评论裂变` · `4. 日抛矩阵复利` · `5. 落地效率`
- **1 条一票否决底线**：`0. 合规与容器安全`（零 `tt.*` / 零业务弹窗 / Feed 仅单击 / PC 零 DOM 与 `<input>` / 双 DPR 自检通过）
- **阶段动态权重 & 可运行工程脚本**：覆盖立项冷启、存量高保真转换、爆款矩阵复制、报错止血 4 阶段，内置 **9 份深度专题手册** + **2 个零依赖可运行脚本**（500KB 云存档便携封装 `dy-cloud-archive.js` + 双端静态红线预检 `preflight-check.mjs`）。

---

## 架构全景：1 大脑 + 5 执行引擎

### 顶层决策与编排大脑（Brain Layer）
| Skill | 核心定位 | 自动闭环能力 |
|---|---|---|
| [`douyin-xiaozhan-growth-brain`](skills/douyin-xiaozhan-growth-brain/SKILL.md) | **互动内容产品与爆款增长策略大脑** | **Sense → Diagnose → Chain → Execute**：围绕「5+1 量化结果导向（合规模板底线一票否决 + Feed 停留/进详情率 + 互动手感与性能 + 涨粉与评论裂变 + 矩阵复利 + 落地效率）」，按立项原型 / 冲爆冷启 / 矩阵复制 / 报错止血 4 阶段动态调权，产出 5 段式转化链路并自动编排下方 5 大执行引擎 |

### 底层 5 大专业执行引擎（Execution Layer）
| Skill | 覆盖业务与端口 | 核心能力 |
|---|---|---|
| [`douyin-xiaozhan-dev-sdk`](skills/douyin-xiaozhan-dev-sdk/SKILL.md) | SDK 接入与双端转换 | `douyin-interact-bridge-sdk` 全局 `dy` 完整契约、Canvas 2D / Three.js / H5 / Cocos / LayaAir / Godot（仅移动端）转换准入、PC 端 `OffscreenCanvas` Worker 规范与 DOM→Canvas 迁移、严禁 `tt.*` 与 `openplay` |
| [`douyin-xiaozhan-container-ux`](skills/douyin-xiaozhan-container-ux/SKILL.md) | 模板 2 三场景容器规范 | Feed 沉浸流（仅单击、≥88×88pt）/ 封面（3:4 裁切、132×36pt 按钮≤4 字）/ 详情页（右侧 44pt 热区）三套独立规则；外竖自绘 `dy.enterDetail()` vs 外横常驻主按钮；`dy.watchSafeArea` 与零业务弹窗/Toast 铁律 |
| [`douyin-xiaozhan-cloud-media`](skills/douyin-xiaozhan-cloud-media/SKILL.md) | 云存档、音视频与性能 | 500KB `dy.loadArchive`/`saveArchive` 首读保护、冲突合并与 3 秒节流；离屏视频 `onCanplay`/`onCandraw`/`paintTo` 合成链路；Web Audio 中断恢复；移动端与 PC 1080P 帧率/内存/CPU 基线 |
| [`douyin-xiaozhan-release-debug`](skills/douyin-xiaozhan-release-debug/SKILL.md) | CLI 交付、自检与真机调试 | `douyin-interact-bridge-cli` 安装与授权/邀请码门禁、双 DPR 无头自检、`upload` 防静默覆盖历史草稿（`--task` vs `--new`）、PC 专用 `pack-pc`/`preview-pc`/`upload-pc`、iOS 17.4+ & Android GameDock 真机调试与 `publish` 人工确认 |
| [`douyin-xiaozhan-content-growth`](skills/douyin-xiaozhan-content-growth/SKILL.md) | 信息流爆款与日抛矩阵运营 | 针对抖音小站「重玩法轻粉丝、新号 0 粉可爆、日抛脉冲流量」特性的选题模型、3 秒即时解压与反馈钩子、标题（1–30 字）与封面构图优化、评论区造梗与高频矩阵迭代 |

---

## 跨 AI Agent 一键安装

| AI Agent | 仓库内置原生适配文件 | 一键安装命令 |
|---|---|---|
| **Antigravity** | `plugin.json` + `rules/AGENTS.md` + `skills/*` + `assets/logo.png` | Windows: `.\scripts\install.ps1 -Target antigravity`<br>macOS/Linux: `./scripts/install.sh --target antigravity` |
| **Claude Code** | `.claude-plugin/plugin.json` + `.claude-plugin/marketplace.json` + `CLAUDE.md` + `skills/*` | `.\scripts\install.ps1 -Target claude` / `./scripts/install.sh --target claude` |
| **OpenAI Codex** | `AGENTS.md` + `skills/*` | `.\scripts\install.ps1 -Target codex` / `./scripts/install.sh --target codex` |
| **Cursor** | `.cursor/rules/douyin-xiaozhan.mdc` + `skills/*` | `.\scripts\install.ps1 -Target cursor` / `./scripts/install.sh --target cursor`<br>（可选：将 `.cursor/rules/douyin-xiaozhan.mdc` 复制到项目 `.cursor/rules/`） |
| **Gemini CLI / OpenCode** | `AGENTS.md` + `skills/*` | `.\scripts\install.ps1 -Target gemini` 或 `-Target opencode` |
| **全部同时安装** | 全套兼容层 | Windows: `.\scripts\install.ps1 -Target all`<br>macOS/Linux: `./scripts/install.sh --target all` |
| **通用 `skills` CLI** | 标准 `skills/<name>/SKILL.md` | `npx skills add guanwenpeng2001-bot/douyin-xiaozhan-agent-plugin` |

---

## 底层 CLI 准备（按需）

```powershell
# Windows PowerShell 安装官方抖音小站CLI（自动联动官方基础 skill）
irm https://creator.douyin.com/doubridge/interact_bridge_cli/skill/install.ps1 | iex

# 核对版本与登录资格
douyin-interact-bridge-cli version --json
douyin-interact-bridge-cli auth status --require-access --json
```

```bash
# macOS / Linux
curl -fsSL https://creator.douyin.com/doubridge/interact_bridge_cli/skill/install.sh | sh
```

> 另注：抖音互动空间生态同时存在 `@douyin-interactspace/cli` 等工具，日常抖音小站互动内容投稿以 `douyin-interact-bridge-cli` 为主。

---

## 典型开箱即用提问示例

- **爆款立项与诊断**：*“帮我按抖音小站重玩法轻粉丝的规则，策划 3 个 3 秒内上手的解压互动内容原型，并拆解 Feed 首屏和详情页怎么分段承接。”*
- **存量 H5 / Three.js 适配**：*“把这个网页小作品按抖音小站移动端规范改写：拆出 Feed 和详情双场景、接 `dy.watchSafeArea` 和 500KB 云存档，跑完双 DPR 自检后准备上传草稿。”*
- **双端 / PC 端打包**：*“帮我把工程的 DOM UI 全部迁到 Canvas，按 PC 端规范用 `pack-pc` 打成单 ZIP 并在 `preview-pc` 验证指针锁定与键鼠交互。”*

---

## 随仓开源精工库（v2.2 新增）

本插件在 `vendor/` 随仓内置 `awesome-gamedev-agent-skills`（Web Playtest / 性能优化 / UI-UX，Apache-2.0）、`marketingskills`（3 秒钩子 / 竖屏安全区 / 社媒，MIT）与 `web-game-ad-skills`（留存埋点，MIT），并通过 [开源手感与双端增长手册](skills/douyin-xiaozhan-growth-brain/references/open-source-craft-and-growth-playbook.md) 编译为抖音小站（全局 `dy`）零调教执行标准。完整许可与归属见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

---

## License

[MIT](LICENSE)
