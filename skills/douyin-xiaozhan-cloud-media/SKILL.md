---
name: douyin-xiaozhan-cloud-media
description: 抖音小站云存档、离屏视频、音频与性能基线引擎：覆盖 500KB dy.loadArchive/saveArchive 首读保护与 3 秒限频合并、离屏视频 onCanplay/onCandraw/paintTo 合成管线、Web Audio 中断恢复及 PC 1080P/移动端帧率内存验收标准。
---

# 抖音小站云存档、音视频与性能基线

| 需求 | 按需阅读 / 复用脚本 |
|---|---|
| 500KB 云存档四态保护、`common.runtime-audio` 44.1kHz MP3 规范、离屏视频与性能基线 | [云存档、音视频与性能验收手册](references/archive-audio-perf.md) |
| 可直接复用进工程的 500KB 云存档首读保护 + 3 秒节流便携封装 | [dy-cloud-archive.js](scripts/dy-cloud-archive.js) |

## 1. 500KB 云存档规范（`dy.loadArchive` / `dy.saveArchive`）

所有跨次游玩进度统一走云档（Feed 与详情页共用同一实例，单份 ≤ 500 KB UTF-8，真机登录态由宿主自带；本地 `preview` 以浏览器 `localStorage` 模拟，直接打开源码 `index.html` 时返回失败但互动内容须照常可玩）：

1. **先成功读档，再允许写档**：
   - `ok === true && exist === false` 为首次游玩；
   - 已有云档先解析并校验完整性，再与读档期间的玩家操作合并（最高分取 `max`、已解锁关卡取并集、当前棋盘保留现场）；
   - 读档失败或数据损坏时暂留内存、**绝不回写云档**以防覆写老档，待回到前台（`show`）重试读档。
2. **全量快照 + 3 秒合并节流**：
   - 写入调用 `await dy.saveArchive(JSON.stringify(snapshot))`；
   - 同类操作至少间隔 **3 秒** 合并提交（防服务端限频）；写入期间的新变更与失败快照须暂存待补写；
   - 失败时记录返回中的 `code` 与 `logid` 便于定位；玩家或作品切换时立刻清空旧内存态与在途定时器。

## 2. 音频与离屏视频合成链路

- **音频**：使用 `createInnerAudioContext` / `getAudioContext` 解码播放包内预制音频；必须监听 `onAudioInterruptionBegin` / `End`（及 `onLifecycleChange` 的 `hide`/`show`），切后台或来电时暂停，恢复后按原开关状态续播；同时响应详情页音乐开关统一控制 BGM 与人声。
- **离屏视频（`createOffscreenVideo`）**：
  1. 在 `onCanplay` 或设置 `src` 后主动调用 `play()` 启动解码；
  2. 收到 `onCandraw` 后，通过 `paintTo` 绘入**已调用过 `getContext('2d')` 的独立离屏画布**；
  3. 再用 `ctx.drawImage` 合成到主画布；切换视频时重置绘制状态并释放旧播放器。

## 3. 性能验收基线（不可混用口径）

| 目标端 | 帧率基线 | 卡顿与内存/CPU 要求 |
|---|---|---|
| **PC 端 1080P 默认画质** | 60 帧档均值 ≥ 55 FPS（90% ≥ 50）；30 帧档均值 ≥ 28 FPS（90% ≥ 25） | 卡顿 < 5 次/分；`WorkingSet` 90% < 50%、峰值 < 60% 且反复重开无泄漏；`cpuProcUsage` 90% < 70% |
| **移动端** | 稳定流畅无持续掉帧，首帧冷启动快速出画 | 严禁大纹理反复创建未释放；Canvas 2D / WebGL 避免无节制离屏分配与中文缺字方框 |
