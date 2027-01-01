# 模板 2 三场景容器、安全区与首屏就绪验收细则

## 1. Feed / 封面 / 详情三场景独立规则核对

### Feed（沉浸流）
- **手势铁律**：仅允许独立单击；禁止双击、快速连击、滑动、拖拽、长按；所有可点热区 **≥ 88 × 88 pt**。
- **主入口按钮**：
  - **外竖（外竖里竖 / 外竖里横）**：默认自绘按钮（`customDetailEntryButton: true` + 点击调用 `dy.enterDetail()`），也允许纯 Feed 闭环或使用平台主按钮；
  - **外横（外横里横 / 外横里竖）**：**必须常驻平台主按钮**（`customDetailEntryButton: false`），严禁自绘替代，严禁调用 `dy.setBtnVisibility`。
- **零弹窗铁律**：禁止任何业务弹窗、Toast、Tips、二级面板，一切即时反馈画在内容区。

### 封面（cover）
- 尺寸与格式：竖版 PNG/JPG ≤ 10 MB（PC 端独立横版封面 16:9 ≤ 10 MB，纯 PC 作品上传时平台会自动等比居中补黑生成 900×1600 竖版封面）。
- **3:4 安全裁切**：同时适配个人页与会话分享卡 3:4 裁切，主标题、核心互动主体与按钮均避开底部播放量/作者文案叠层。
- **装饰按钮**：规格 `132 × 36 pt`，文案 **≤ 4 字**；封面严禁画入宿主头像、导航栏或播放量数字；点击封面固定进沉浸流。

### 详情页（detail）
- **手势与热区**：安全区内开放点击、滑动、长按、拖拽；**必须避开顶部 Bar、左侧右滑返回区、右侧 44pt 左滑进个人主页热区**（不绑定冲突业务手势）。
- **框架组件**：必选顶部 Bar 与右上角“…”原生分享面板（禁异化）；音乐开关同时控 BGM 与人声（无音源可隐藏）；内容内评论/分享组件各最多 1 个；**严禁业务弹窗、Toast、Tips、底 Bar、Tabbar、自建导航/分享面板**。

## 2. 安全区计算与对称布局公式

```js
let safeSub = null;
function mountSafeArea(onLayout) {
  if (typeof dy !== 'undefined' && typeof dy.watchSafeArea === 'function') {
    safeSub = dy.watchSafeArea(({ safeArea, avoidAreas = [] }) => {
      // 对称安全宽：防止展示类 UI 被 Feed 右侧互动列推得整体左偏
      const cx = safeArea.left + safeArea.width / 2;
      const calcSymWidth = (yTop, yBottom) => {
        let sL = safeArea.left;
        let sR = safeArea.left + safeArea.width;
        for (const a of avoidAreas) {
          if (a.bottom <= yTop || a.top >= yBottom) continue;
          if (a.left + a.width / 2 < cx) sL = Math.max(sL, a.right ?? (a.left + a.width));
          else sR = Math.min(sR, a.left);
        }
        return Math.max(0, 2 * Math.min(cx - sL, sR - cx));
      };
      onLayout({ safeArea, avoidAreas, calcSymWidth });
    });
  }
}
```

## 3. 首屏就绪（Ready）上报红线

1. 在同步初始化阶段调用 `const markReady = dy.deferFeedReady()`；
2. 必须等**完整首帧画完且点击输入真正可用**后再调用一次 `markReady()`；
3. 严禁清屏/黑屏时提前上报，严禁 Feed↔详情切页重复上报。
