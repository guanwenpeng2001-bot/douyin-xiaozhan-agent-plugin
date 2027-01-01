# 抖音小站双端过审与容器交互排雷清单（v2.0）

1. **混写抖音小游戏 `tt.*` 或废弃 `openplay` API** → 模块内 `tt === undefined`，真机直接报错。
2. **顶层 `let/const/var dy` 遮蔽宿主全局 `dy`** → 全部平台能力失效。
3. **Feed 沉浸流使用双击/滑动/拖拽/长按或点击热区 < 88×88pt** → 与抖音上下滑切流冲突被驳回。
4. **在 Feed 或详情页弹出业务弹窗、Toast、Tips、底 Bar 或 Tabbar** → 模板 2 硬红线，反馈必须全部画在内容区。
5. **外横场景自定义详情主按钮或调用 `dy.setBtnVisibility`** → 违反外横常驻平台主按钮规范。
6. **核心交互落入右侧 44pt 互动按钮区或顶部/底部安全区外** → 必须接 `dy.watchSafeArea`。
7. **PC 端（OffscreenCanvas Worker）使用 Godot、真实 DOM、`<input>`/`dy.showKeyboard*` 或 `fetch`/`dy.request`** → PC 端强拦截拒审。
8. **500KB 云存档未做首读锁与 3 秒合并节流** → 弱网空档覆盖或触发限频丢档。
9. **使用 `.ogg` 音频导致 iOS 无法解码无声** → 统一转 44.1kHz MP3。
10. **忽略 `.douyin-interact-bridge-cli/state.json` 中未投稿历史 `task_id` 直接带 `--title`/`--cover` 上传** → 存在静默覆盖风险，必须先请用户确认 `--task` 或 `--new`。
11. **投稿标题超出 1–30 字或 3:4 封面构图被裁切遮挡核心元素** → 用 `verify-and-package.mjs` 提前核验。
12. **未征得用户确认直接执行 `publish` 正式投稿** → 绝对禁止。
