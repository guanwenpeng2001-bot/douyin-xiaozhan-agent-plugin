# 抖音小站跨技能自动编排与落地流水线

当 `douyin-xiaozhan-growth-brain` 完成诊断与转化链路设计后，按以下规则将任务拆解并调度给底层 5 大执行引擎。

## 1. 战略意图 → 5 大执行引擎分级调度表

| 子任务 | 调度的底层 Skill | 自动推进范围 vs 必须人工拍板门禁 |
|---|---|---|
| `dy` SDK 接入、H5/Three.js/Godot 转换、DOM→Canvas 迁移、PC `OffscreenCanvas` 契约适配 | `douyin-xiaozhan-dev-sdk` | 代码改写、类型补全与静态检查可自动推进；**存量非标准项目首次转换、键鼠改虚拟摇杆方案必确认** |
| Feed/封面/详情三场景拆分、`watchSafeArea`、右侧 44pt 避让、外竖/外横主按钮与零弹窗改造 | `douyin-xiaozhan-container-ux` | 布局重排、热区扩大与封面 3:4 裁切检查可自动推进；**改变原作横竖屏方向或删减玩法必确认** |
| 500KB 云存档首读保护与 3 秒节流、离屏视频 `paintTo`、音频转 44.1kHz MP3 与性能调优 | `douyin-xiaozhan-cloud-media` | 接入封装、音频转码与本地内存/帧率排查可自动推进；不捏造真机性能数据 |
| CLI 安装/升级、静态预检、双 DPR 无头自检、`pack`/`pack-pc`、`upload`/`upload-pc`、GameDock 真机调试与投稿 | `douyin-xiaozhan-release-debug` | `check`/`pack`/`pack-pc`/无头自检与本地预览可自动推进；**登录授权、邀请码申请、覆盖历史 `task_id`（`--task` vs `--new`）、iOS 17.4+ 设备授权、正式 `publish` 必确认** |
| 爆款选题策划、3 秒钩子打磨、1–30 字标题与封面构图、评论造梗与日抛矩阵迭代 | `douyin-xiaozhan-content-growth` | 选题、标题/封面方案、母版抽离规划与复盘全可自动推进 |

## 2. 四种高频端到端联合工作流

### 工作流 A：从 0 到 1 爆款互动内容极速上线流
1. `douyin-xiaozhan-content-growth` 输出 3 个 3 秒解压/反差选题 + Feed/详情分段设计 + 标题与 3:4 封面构图。
2. 用户选定其一后，`douyin-xiaozhan-dev-sdk` + `douyin-xiaozhan-container-ux` + `douyin-xiaozhan-cloud-media` 一次搭好 Canvas 2D/Three.js 工程（接 `dy.onLifecycleChange`、`dy.watchSafeArea`、`dy.deferFeedReady()`、`dy.loadArchive/saveArchive`、`dy.vibrateShort` 与 44.1kHz 预制音频）。
3. 跑本地 `scripts/preflight-check.mjs` → `douyin-interact-bridge-cli check --json` → 双 DPR 无头自检 → `pack --json` → `preview --no-open` 交付本地预览。
4. 核对历史 `task_id` 并取得用户确认后执行 `upload`，真机验收通过后再人工确认 `publish`。

### 工作流 B：存量 H5 / GitHub 作品高保真双端（移动 + PC）迁移流
1. 识别源码引擎与交互方式（键鼠原作先核对准入），向用户发起**首次转换确认**。
2. 移动端走 `douyin-xiaozhan-dev-sdk` + `douyin-xiaozhan-container-ux` 拆双场景、清零 `h5.dom-*` 与 `three.*` 告警。
3. PC 端独立输出目录，按 `references/pc-badcases.md` 迁出全部 DOM 到离屏 `CanvasTexture`、清零 `<input>` 与外网、跑 `pack-pc` + `preview-pc` 实测指针锁与点击命中。
4. 汇总移动 ZIP + PC ZIP + 竖版封面 + 16:9 横版封面，用户确认后走 `upload-pc` 双端绑定。

### 工作流 C：真机黑屏 / 无声 / 退码 5 快速止血排查流
1. 按退出码（`0/2/3/4/5/6/7`）与 `~/.douyin-interact-bridge-cli/logs/<日期>.log` 定位是参数、本地校验、模拟器还是平台处理失败（见 `references/cli-errors-debug.md`）。
2. PC 渲染黑屏/指针甩飞对照 `PC-BC-01`–`PC-BC-18`；移动端白模/杂音对照 `three.*` 与 `common.runtime-audio`。
3. 必要时连接 Android 或 **iOS 17.4+** 真机走 GameDock 调试（修完清临时 GM 注入）；**同一报错修改 2 次未解决立刻停下原样汇报**。

### 工作流 D：周度日抛矩阵复盘与选题巡检
1. 每周运行 `douyin-interact-bridge-cli list --json` 汇总近 10 条作品状态，结合用户提供的曝光/停留/评论数据做 5+1 诊断。
2. 输出《本周爆款复盘 + 评论点菜清单 + 下周 2–3 款 S/M 级续作排期》，优先复用已验证的高爽感母版内核。
