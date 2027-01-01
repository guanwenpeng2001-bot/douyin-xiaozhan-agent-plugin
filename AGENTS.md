# 抖音小站平台总控路由与全局红线（v1.0 · 1 大脑 + 5 执行引擎）

> **核心界定（严禁混淆）**：**抖音小站**是抖音的**互动内容**创作与投稿平台（使用 `douyin-interact-bridge-cli` 与 `douyin-interact-bridge-sdk` 的全局 `dy`），**不是抖音小游戏（常规 `tt.*` 小游戏 / 抖音开发者工具小程序体系）**，也不是普通短视频/直播/电商开发。对外统一称平台为「抖音小站」、工具为「抖音小站CLI（`douyin-interact-bridge-cli`）」、产物为「互动内容」/「互动内容包」。

## 1. 两步定性：先辨意图与发布端，再选技能

1. **先判是否启动「抖音小站增长与产品总控大脑」**：
   - 若用户提出**开放性/结果导向需求**（如“怎么做出爆款抖音小站互动内容”、“怎么提升信息流停留和进详情率”、“帮我诊断这套作品为什么没流量并出改版/矩阵计划”）→ **优先加载 `douyin-xiaozhan-growth-brain`**，基于 **「5 大量化结果导向 + 1 条合规与容器安全一票否决底线」** 和阶段动态权重扫描信号，输出 5 段式转化链路并编排下方 5 大执行技能。
2. **确认目标端与项目形态**：
   - **移动端互动内容**（默认）：Feed 沉浸流 + 详情页双场景（外竖默认自绘 `dy.enterDetail()`，外横必须常驻平台主按钮；支持 Canvas 2D / Three.js / H5 转换 / Cocos / LayaAir / Godot），走 `template` / `check` / `pack` / `preview` / `upload` / `publish`。
   - **PC 端互动内容**（仅当用户明确要求 PC 端或双端时）：桌面 Chrome `OffscreenCanvas` Worker 运行时，禁用真实 DOM 与全部文本输入，**暂不支持 Godot**，走 `pack-pc` / `preview-pc` / `upload-pc`。
3. **按执行域路由到 5 大专业执行引擎**：
   - **SDK 接入 / H5 与引擎转换 / `dy` 能力边界 / DOM→Canvas** → `douyin-xiaozhan-dev-sdk`
   - **模板 2 容器规范 / Feed·封面·详情三场景 / 安全区 / 按钮与手势约束** → `douyin-xiaozhan-container-ux`
   - **500KB 云存档 / 离屏视频合成 / 音频中断恢复 / 性能基线** → `douyin-xiaozhan-cloud-media`
   - **CLI 安装授权 / 邀请码 / 双 DPR 无头自检 / GameDock 真机调试 / 防覆盖上传与投稿门禁** → `douyin-xiaozhan-release-debug`
   - **爆款选题 / 3 秒解压与钩子 / 标题封面规范 / 评论区裂变与日抛矩阵复盘** → `douyin-xiaozhan-content-growth`

## 2. 全局不可违背的红线

- **严禁混写抖音小游戏 `tt.*` 或废弃 `openplay` API**：互动内容运行时隔离了宿主 `tt`（模块内 `tt === undefined`），所有平台能力一律经全局 `dy` 调用；排行榜、分享、关注、内容安全等未开放能力不得绕开 `dy` 猜测调用。
- **严禁跨端混用命令与规范**：PC 端不走移动端 `check`/`pack`/`upload`，也不套用移动端 Three.js r160 子集限制；PC 端严禁 Godot、严禁真实 DOM、严禁 `<input>`/`<textarea>`/`dy.showKeyboard*`、严禁外网请求。
- **容器交互硬底线**：Feed 沉浸流仅允许独立单击（命中区 ≥ 88×88pt），禁止双击/滑动/拖拽/长按；Feed 与详情页均禁止业务弹窗、Toast、Tips、底 Bar、Tabbar，反馈全部画在内容区；外横场景禁止自定义详情主按钮或调用 `dy.setBtnVisibility`。
- **安全写入、防静默覆盖与人工拍板**：
  - 存量非标准项目首次转换前必须征得用户同意；
  - 存在未投稿历史 `task_id`（`.douyin-interact-bridge-cli/state.json`）且带 `--title` / `--cover` 上传时，必须先请用户明示复用（`--task <id>`）还是新建（`--new`）；
  - 正式投稿发布（`publish`）、账号登录授权、邀请码申请、iOS 17.4+ 设备授权均必须由用户人工确认。
- **报错止损上限**：同一报错修复两次仍未解决，立刻停止并原样汇报报错，严禁靠删核心功能或偷换引擎绕过。
- **面向用户先说结果和操作**：日常进度与交付用用户能观察到的现象说明已完成什么、还有什么未验证、当前需要做什么；内部会话 ID、模块状态、命令清单留在详细报告，不把内部连接就绪说成玩法验收通过。
- **隐私与凭证脱敏**：绝不打印或提交 `~/.douyin-interact-bridge-cli/session.json`、完整玩家云档或个人敏感信息。
