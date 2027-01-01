---
name: douyin-xiaozhan-container-ux
description: 抖音小站模板 2 容器与交互规范引擎：严格执行 Feed 沉浸流、封面（3:4 裁切）与详情页三场景独立规则，覆盖外竖自绘 vs 外横常驻主按钮、dy.watchSafeArea 安全区与右侧 44pt 避让热区、Feed 仅单击 ≥88×88pt 及全场景禁止业务弹窗/Toast 铁律。
---

# 抖音小站模板 2 容器与交互规范

> **三场景独立执行原则**：模板 2 由 **Feed／沉浸流**、**封面（cover）** 与 **详情页（detail）** 组成。项目文件必须真实拆分为 Feed 与详情页两个场景，不得跨场景混用尺寸、热区、手势或主按钮规则。

| 需求 | 按需阅读 |
|---|---|
| Feed/封面/详情三场景细则、对称安全宽公式 `2 * min(cx - sL, sR - cx)` 与首屏 Ready 验收 | [三场景容器与安全区验收细则](references/scene-layout-checklist.md) |

## 1. 三场景核心约束速查表

| 规则项 | Feed／沉浸流 | 封面（cover） | 详情页（detail） |
|---|---|---|---|
| **核心职责** | 信息流里刷到的即时互动体验 | 双列、搜索、个人页与会话分享卡预览 | 点击主入口后正式深玩，是 Feed 的延展（主体一致） |
| **手势白名单** | **仅独立单击**；禁双击、连击、滑动、拖拽、长按；可点热区 **≥ 88×88pt** | 点击进入沉浸流，不新增异化业务点击路径 | 安全区内可用点击、滑动、长按等通用手势 |
| **主行动按钮** | **外竖**默认自绘（`customDetailEntryButton: true` + `dy.enterDetail()`），也允许纯 Feed 或平台主按钮；**外横必须常驻平台主按钮**（`customDetailEntryButton: false`），禁调用 `dy.setBtnVisibility` | 132×36pt、文案 **≤ 4 字**；仅视觉装饰，点击仍进沉浸流 | 不套用 Feed 主按钮或封面按钮规则 |
| **安全区与热区** | 必调 `dy.watchSafeArea(fn)` 避开 `safeArea` / `avoidAreas` | 按个人页与会话分享卡 **3:4 裁切** 核对，避免标题/主体/按钮被底部播放量或作者叠层遮挡 | 必调 `dy.watchSafeArea(fn)`；保留顶部 Bar、左侧右滑返回区、**右侧 44pt 左滑进主页热区**（禁绑冲突手势） |
| **反馈与面板** | **禁业务弹窗、Toast、Tips、二级面板**；状态即时画在内容区 | 不把宿主个人资料、导航栏、播放量画进封面 | **禁业务弹窗、Toast、Tips、底 Bar、Tabbar、自建导航/分享面板** |

## 2. 安全区动态订阅标准写法

```js
const sub = dy.watchSafeArea(({ safeArea, avoidAreas }) => {
  applyHudLayout(safeArea, avoidAreas);
  recomputeHitBoxes(safeArea, avoidAreas);
});
// 场景卸载时释放
sub && typeof sub.unsubscribe === 'function' && sub.unsubscribe();
```

- 横竖屏方向由 `deviceOrientation`（详情）与 `feedOrientation`（Feed）控制，均支持 `portrait` / `landscape`；窗口变化时通过 `dy.onWindowResize`（H5 用 `resize`）同步重排画布与点击命中区。
- 详情页框架必选顶部 Bar 与右上角“…”原生分享面板（不可异化）；音乐开关同步控制 BGM 与人声（无音源时可隐藏）；如使用内容内评论/分享组件，各自最多 1 个且仅允许按规范定制颜色与位置。
