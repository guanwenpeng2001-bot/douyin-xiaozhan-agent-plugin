# 全局 `dy` 能力边界、引擎转换与 DOM→Canvas 迁移手册

## 1. 全局 `dy` 核心与可选能力矩阵

| 类别 | 接口 | 约束与降级注意 |
|---|---|---|
| 画布与图片（核心） | `createCanvas`、`createImage`、`loadFont`、`createBuffer`、`inflate`、`setPreferredFramesPerSecond`、`onWindowResize`/`offWindowResize` | 第一次 `createCanvas()` 拿到屏幕主画布（3D 工程归 `WebGLRenderer` 独占，HUD 须用第 2 块起离屏画布） |
| 触摸（核心） | `onTouchStart`、`onTouchMove`、`onTouchEnd`、`onTouchCancel` 及对应 `off` | Feed 仅独立单击；切页时必须清理未结束触点 |
| 生命周期与安全区 | `onLifecycleChange`/`offLifecycleChange`、`watchSafeArea`、`deferFeedReady`、`enterDetail`、`setBtnVisibility` | `watchSafeArea` 返回 `{ unsubscribe }`；外横场景严禁调 `setBtnVisibility` |
| 云存档（500KB） | `await dy.loadArchive()`、`await dy.saveArchive(text)` | Feed 与详情共享同实例；同类写操作至少间隔 3 秒；直开 `index.html` 失败但须照常可玩 |
| 音频与视频 | `createInnerAudioContext`、`getAudioContext`、`onAudioInterruptionBegin`/`End`、`createOffscreenVideo` | 可选能力先判 `typeof dy.xxx === 'function'`；iOS 不支持 `.ogg`，统一 44.1kHz MP3 |
| 振动与设备 | `vibrateShort`、`vibrateLong`、`getSystemInfoSync`、`getWindowInfo` | PC 端调 `vibrate*`/`mergeVideo`/`showKeyboard*` 返回错误码 `10301`；PC 读窗口优先 `dy.getWindowInfo?.() \|\| dy.getSystemInfoSync()` |
| PC 专属输入 | `on/offKeyDown/Up`、`on/offMouseDown/Move/Up`、`on/offWheel`、`requestPointerLock`、`exitPointerLock`、`isPointerLocked` | 仅 `displayMode: "pc"`；开始/开火不可强绑指针锁 |
| **明确不支持** | `tt.*`、废弃 `openplay`、排行榜、分享、关注、内容安全、玩家文字录入（移动端无接口 / PC 全面禁 `<input>`） | 模块内 `tt === undefined`；调用 `openplay` 触发 `h5.legacy-sdk` |

## 2. 移动端引擎适配要点与红线

- **Canvas 2D**：H5 适配层兼容 `document.createElement('canvas')`、`Image`、`Audio`、`FontFace`、pointer 事件、`Path2D`、`roundRect`、`measureText`；中文字体必须显式加载包内字体或合规兜底方案以防真机出现中文方框。
- **Three.js（移动端 r160 白名单）**：模拟器是浏览器，以下能力在真机不存在（`check --json` 会报 `three.*`）：
  - `glb` 内嵌贴图依赖 Blob URL、`PointerLockControls` 依赖指针锁、`CSS2DRenderer` 依赖 HTML DOM、`VideoTexture` 依赖 `<video>`、Draco/Meshopt/KTX2 依赖 Worker/WASM、`OffscreenCanvas`/`createImageBitmap`/`TextEncoder` 仅空类型。
  - **注意**：PC 端运行在标准桌面 Chrome `OffscreenCanvas` 环境，**不沿用移动端 Three.js r160 白名单与 `common.runtime-audio` 限制**。
- **Godot**：**仅支持移动端**；PC 端暂时不支持 Godot，若用户要求在 PC 端新建/转换/打包/预览 Godot 工程，直接明确告知改用 Canvas 2D / Three.js 等标准 Web/H5 或原生工程。
- **键鼠原作准入拦截**：核心操作依赖键鼠且无等价触屏输入的原版在移动端准入时直接拦截，**不得擅自加虚拟摇杆倒推准入**；仅在用户明确要求改写为虚拟摇杆/虚拟按键并确认方案后才可进入转换。

## 3. DOM → Canvas 高保真迁移五步法

1. **视觉保真优先**：复用原图、精灵图、SVG、字体与音视频；禁止拿占位素材或重设计皮肤糊弄转换。
2. **背景满屏、UI 对称避让**：背景/地图在 Feed 与详情页铺满 100% 视口（禁画中画黑条）；展示类 UI 按自身 Y 区间取最大对称宽度 `2 * min(cx - sL, sR - cx)` 居中，不因 Feed 右侧互动列整体左偏。
3. **剥离 `innerHTML` 富文本标签**：原版拼给 `innerHTML` 的 `<span class="...">`、`<br>` 严禁直接传给 `ctx.fillText()`，须解析分段着色或去标签 + 解码 HTML 实体，并按 `measureText` 限宽换行。
4. **状态与命中统一**：将 `classList`/`dataset`/表单值抽入独立状态模型，每次视口/DPR/安全区变化时同步重算画面、触点换算与命中矩形。
5. **清除真实 DOM 依赖**：删净 `.style.*` 与 `document.getElementById` 查画布逻辑，PC 端运行 `pack-pc --json` 直到清零 `pc.dom-forbidden` 与 `h5.dom-*` 提醒。
