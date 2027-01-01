# 抖音 PC 端渲染零黑屏与报错排障库（`PC-BC-01`–`PC-BC-18`）

PC 端运行在桌面 Chrome `OffscreenCanvas` Worker 容器（最低兼容 Chrome 80，单包上限 200 MiB，超 4 MiB 需分包），禁用真实 DOM、禁用自由文本输入、禁用外网请求、暂不支持 Godot。

## 1. 高频渲染黑屏与架构 Badcase 速查

| 编号 / 规则 | 现象与根因 | 标准修法 |
|---|---|---|
| `PC-BC-01` | Three.js r160+ 自动注入 `colorspace_pars_fragment`，手写 Shader 再 `#include <colorspace_pars_fragment>` 报重定义黑屏 | 删除重复 `#include`，改直接调用 `sRGBTransferOETF(color)` 或使用 `THREE.RawShaderMaterial` |
| `PC-BC-02` | 自写 `EffectComposer` 时 `target.clone()` 浅拷贝同一 `depthTexture`，触发 `GL_INVALID_OPERATION: Feedback loop` 静默全黑 | `renderTarget2.depthTexture = null; renderTarget2.depthBuffer = false;`，每帧重置读写缓冲，末尾 `setRenderTarget(null)` |
| `PC-BC-03/04` | `dy.createCanvas()` 初始宽高已等于视口导致跳过 HUD 初始化，或放大后仅设 `needsUpdate=true` 触发 `texSubImage2D` 越界 | 判 `!hudTexture \|\| w !== width \|\| h !== height`，尺寸变化时先 `dispose()` 旧纹理再重建 `CanvasTexture`，外包 `try/catch` 隔离 HUD 异常 |
| `PC-BC-05` | 给宿主 `dy.createImage()` / `dy.createCanvas()` 套 `new Proxy` 破坏内部槽校验报 `Overload resolution failed` | 移除 `Proxy`，先 `await loadSubpackage(...)` 再给真实 Image 赋 `src` |
| `PC-BC-06` | `.webp`/`.hdr` 云端剔除、TMG 模块表仅认 `.js`、不透明大图转 PNG 体积暴涨 8–12 倍 | 交由最新 `pack-pc` 自动完成 `.webp` 转码、`.hdr→.bin` 与 `.mjs/.cjs→.js`；新增不透明大图优先 `.jpg` |
| `PC-BC-07` (`pc.no-undef`) | TMG 独立严格作用域下跨文件裸读 `Foo` 报 `ReferenceError` | 统一用 `module.exports`/`require('./...')` 或读写两端显式 `globalThis.Foo` |
| `PC-BC-08` | 3D 工程主画布被 2D HUD 抢占或同画布混用 WebGL 与 `'2d'` 致黑屏 | 第 1 次 `dy.createCanvas()` 归 `WebGLRenderer` 独占，HUD/Loading 用第 2 块起离屏画布 + `CanvasTexture` |
| `PC-BC-09` | 锁死 `scene === 'detail'` 致首进点不动；切后台恢复未重启 `rAF` 定格；`requestIdleCallback` 报 `Illegal invocation` | `visible !== false && type !== 'hide' && scene !== 'feed'` 保持可交互；恢复可见重启 `rAF`；改用 `setTimeout(..., 0)` |
| `PC-BC-10` | PC 嵌入态无宿主 Loading 弹窗，Loading 被分包致数秒黑屏 | 游戏内 Loading 必须留在主包首帧自绘，禁复用平台分包名 `dy-pc-assets` |
| `PC-BC-16` | 新建额外 WebGL 上下文 + `loseContext()` 做画质探针导致上下文异常、30 秒后被宿主回收 | 删除额外上下文探针，桌面默认走高画质或复用主渲染器 `capabilities` |
| `PC-BC-17` | 移除 HTML CSS 渐变背景后 `WebGLRenderer({ alpha: true })` 退化为纯黑底 | 显式设置 `scene.background`、`renderer.setClearColor(...)` 或 2D 背景渐变层 |
| `PC-BC-18` | FPS 锁定后视角猛甩、不点鼠标自动开火或点击触发两遍（旧适配层把宿主模拟鼠标当真输入） | 升级最新 `pack-pc` 从**源码**重新打包；验收确认锁定态移动鼠标 >200px 视角连续且弹药不变 |

## 2. `pack-pc` 常见报错与修复表

| 规则 / 报错 | 原因 | 修复动作 |
|---|---|---|
| `pc.dom-forbidden` / `h5.dom-*` | 存在真实 DOM UI/文字/控件 | 按 `DOM → Canvas` 全部迁入 Canvas 并清零提醒 |
| `pc.dy-shadowed` | 顶层 `var dy` / `function dy` 遮蔽宿主全局 `dy` | 重命名局部 `dy` 或改 `globalThis.dy.*` |
| `pc.input-unsupported` | 使用 `<input>`/`<textarea>`/`<select>`/`contenteditable`/`prompt`/`dy.showKeyboard*` | 全部移除，改画布内预设按钮/选项 |
| `pc.godot-unsupported` | 尝试在 PC 端使用 Godot | 直接告知用户 PC 端暂不支持 Godot |
| `pc.subpackage-required` | 超出 4 MiB 单包阈值未分包 | 在 `game.json` 声明 `subPackages` 与非空 `<root>/game.js` |
| `package.feed-ready-missing` | 缺少 `dy.deferFeedReady()` / `dy.reportFirstSceneReady()` | 同步初始化取句柄，首帧可交互后单次调用 |
| 点击开始无反应 / 无法开火 | 强绑 `dy.isPointerLocked() === true` 才放行开局/开火 | `onMouseDown` 命中按钮立刻进局，同步调 `dy.requestPointerLock?.()` 并保留非锁态点击开火与拖拽转视角兜底 |
