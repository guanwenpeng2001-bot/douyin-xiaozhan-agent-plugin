---
name: douyin-xiaozhan-dev-sdk
description: 抖音小站（非抖音小游戏）SDK 接入与双端转换引擎：覆盖 douyin-interact-bridge-sdk（全局 dy）核心/可选 API、移动端（Canvas 2D / Three.js / H5 / Cocos / LayaAir / Godot）与 PC 端（OffscreenCanvas Worker、禁真实 DOM 与文本输入、暂不支持 Godot）开发规范、DOM→Canvas 迁移与零 tt.* 隔离。
---

# 抖音小站 SDK 接入与双端转换（`douyin-interact-bridge-sdk`）

> **核心隔离铁律**：互动内容代码中**看不到且禁止调用宿主的 `tt.*`**（CLI 编出的产物先装好 `dy` 再隔离全局 `tt`）。早期的 `openplay` SDK 已废弃（`check` 会触发 `h5.legacy-sdk`）。

| 需求 | 按需阅读 |
|---|---|
| 全局 `dy` 能力边界、Three.js r160 移动端白名单、Godot 限制与 DOM→Canvas 迁移五步法 | [全局 dy 能力与引擎转换手册](references/dy-api-and-engines.md) |
| PC 端渲染零黑屏 `PC-BC-01`–`PC-BC-18`、`pack-pc` 规则与指针锁排障 | [PC 端黑屏与报错排障库](references/pc-badcases.md) |

## 1. 接入方式与调用约定

| 工程类型 | 引入方式 | 全局对象 |
|---|---|---|
| Canvas 2D / Three.js / H5 互动内容 | `index.html` 中在业务脚本前引入 `<script src="douyin-interact-bridge-sdk.js"></script>`，从 `template` 拷贝 `.dy/dy.d.ts` | 全局 `dy` |
| 原生互动内容产物（`game.js` + `game.json`） | 无需手动引入，`check` 为每个 JS 模块自动包裹注入 `dy`（`tt` 为 `undefined`） | 全局 `dy` |

- **必有核心接口**：`createCanvas`、`createImage`、`onTouchStart/Move/End/Cancel` 与对应 `off`。
- **可选接口必须先探测**：如 `if (typeof dy !== 'undefined' && typeof dy.vibrateShort === 'function') dy.vibrateShort({});`。
- **回调风格**：`options` 含 `success` / `fail` / `complete`（无 Promise 版）；任何可选接口失败时互动内容必须照常可玩。
- **当前 SDK 不支持的能力**：排行榜、分享、关注、内容安全（切勿绕开 `dy` 试图找 `tt`）。

## 2. 生命周期统一入口：`dy.onLifecycleChange(fn)`

注册时立即同步回调一次 `init`，随后切后台（`hide`）、回前台（`show`，含 `showOptions`）、Feed↔详情切页（`scene`: `"feed"` / `"detail"` / `null`）均走同一回调；退出时用原函数引用 `dy.offLifecycleChange(fn)` 解绑。

```js
function onLifecycle(state) {
  if (state.type === 'hide') pauseAll();
  else if (state.type === 'show') resumeAll(state.showOptions);
  else switchScene(state.scene ?? 'feed');
}
dy.onLifecycleChange(onLifecycle);
```

- **首屏就绪上报**：同步初始化时用 `const ready = dy.deferFeedReady()`，待完整首帧绘出且点击可用后再单次调用 `ready()`，禁止清屏伪就绪或切场景重复上报。

## 3. 移动端 vs PC 端核心边界对比

| 维度 | 移动端互动内容 | PC 端互动内容（`displayMode: "pc"`） |
|---|---|---|
| 支持引擎 | Canvas 2D / Three.js / H5 / Cocos / LayaAir / Godot | 标准桌面 Chrome `OffscreenCanvas`（支持任意本地版本 Three.js / WebGL2），**暂不支持 Godot** |
| DOM 与输入 | H5 适配层支持常用 canvas/Image/Audio/pointer；无玩家文字录入接口 | **严格禁用真实 DOM**（全部菜单/HUD/Loading 须迁入 Canvas 绘制）；**禁用全部 `<input>`/`<textarea>`/`dy.showKeyboard*`** |
| 网络请求 | 受宿主与 `dy` 约束，禁止直接 `tt.request` | **禁止 `dy.request` 及任何外网请求** |
| 键鼠与指针锁 | 触屏为主（Feed 仅单击） | `on/offKeyDown/Up`、`on/offMouseDown/Move/Up`、`on/offWheel`、`requestPointerLock`（开始/开火不强绑指针锁，Esc 释放可重进） |
| 不支持返回码 | 无端内排行榜/分享/关注 | `vibrateShort/Long`、`mergeVideo`、`showKeyboard*` 返回错误码 `10301`；最低兼容 Chrome 80 |

## 4. 存量非标准工程转换前确认门禁

对未经 CLI 转换且未确认过的存量项目（移动端或 PC 端），首次改写/转换前必须说明需经抖音小站CLI转换以防无法发布或解析失败，并征得用户同意一次；若原版依赖键鼠且无触屏映射，不得擅自加虚拟摇杆倒推准入，需明确取得用户改写方案确认。
