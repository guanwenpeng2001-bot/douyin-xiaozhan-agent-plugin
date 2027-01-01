# 抖音小站策略先行与双端硬闸门协议（v2.0）

对标 `game-creative-studio` v3.0 工程纪律：接到抖音小站互动内容制作、双端转换、自检或投稿需求，先落盘策略文档，再跑 5 件套脚本，严禁跨端混用规范或静默覆盖未投稿 `task_id`。

## 1. 强制落盘双文档（`verify-and-package.mjs` 硬门禁）
- `01_channel_diagnosis.md`：明确目标端（移动端默认 vs PC OffscreenCanvas 端）、3 秒即时反馈钩子与 Feed/封面/详情三场景交互方案、容器安全区与 500KB 云档规划。
- `02_execution_checklist.md`：5 段式转化链路、双端代码校验项与人工拍板门禁（存量项目首次转换授权 / `task_id` 复用或新建 / iOS 17.4+ 授权 / `publish` 正式投稿）。

## 2. 5 件套零依赖工程脚本（`skills/douyin-xiaozhan-release-debug/scripts/`）
1. `probe-env.mjs --json` — 检测 `douyin-interact-bridge-cli`、自动检查 `.douyin-interact-bridge-cli/state.json` 未投稿 `task_id`（绝不打印 `session.json`）。
2. `scaffold-adapter.mjs --mode mobile|pc --out <dir>` — 生成 `dy-container-guard.js`（安全区 + Feed ≥88×88pt + 零业务弹窗）。
3. `preflight-check.mjs --dir <dir> --mode mobile|pc [--title <标题>]` — 拦截 `tt.*`/`openplay`/遮蔽 `dy`/业务弹窗；PC 模式硬拦截 Godot、表单输入/`dy.showKeyboard*`、外网请求与真实 DOM。
4. `smoke-verify.mjs --json` — 实测 `dy-cloud-archive.js` 首读锁、500KB 体积拦写、合并落盘及 `tt === undefined` 隔离。
5. `verify-and-package.mjs` — 消费 `game-creative-studio` `delivery.json` 校验 3:4 封面，产出 `HUMAN_APPROVAL_GATE.md`。
