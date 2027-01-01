# 500KB 云存档状态机、离屏视频、音频与性能验收手册

## 1. 500KB 云存档四条铁律与状态机

| 状态 | `loadArchive()` 返回 | 必须采取的行为 |
|---|---|---|
| 首次游玩 | `ok === true && exist === false` | 标记 `loaded = true`，允许后续按 3 秒节流写档 |
| 已有云档 | `ok === true && exist === true` | `JSON.parse` + 结构校验，与读档期间本地操作按规则合并（最高分 `Math.max`、已解关卡取并集、当前棋盘保留现场），再标记 `loaded = true` |
| 读档失败 / 损坏 | `ok === false` 或解析异常 | **保持 `loaded = false`，严禁写云档（防覆写老进度）**；玩家照常可玩，变更暂存内存，回前台（`show`）重试读档 |
| 切号 / 切作品 | 会话切换 | 立即丢弃旧内存态、取消在途节流定时器与未落盘回调，重新读档 |

- **单份上限**：500 KB UTF-8；每次写全量快照 `await dy.saveArchive(JSON.stringify(snapshot))`；同类写入至少间隔 **3000 ms** 合并提交防限频；失败记录 `code`、`logid` 并保留脏标记等待下次重试。
- **可直接复用的参考封装**：见本技能目录下 [scripts/dy-cloud-archive.js](../scripts/dy-cloud-archive.js)。

## 2. 音频合规与 `common.runtime-audio` 排查

- **禁止仅依赖 Web Audio 运行时振荡器/白噪声合成（移动端）**：易触发 `common.runtime-audio` 并在真机出现电流声/滋滋底噪；应离线烘焙为 **44.1 kHz MP3** 打入包内（**严禁 `.ogg`**，iOS 无法解码）。
- **中断与前后台恢复**：同步监听 `dy.onAudioInterruptionBegin` / `End` 与 `dy.onLifecycleChange` 的 `hide`/`show`，切后台或来电暂停全部音轨，恢复后仅在用户未关闭音乐开关时续播。

## 3. 离屏视频合成标准管线（`createOffscreenVideo`）

1. 创建离屏视频实例并设置包内视频路径，在 `onCanplay` 或赋 `src` 后主动调 `play()` 启动解码；
2. 创建独立离屏画布并显式调用一次 `offCanvas.getContext('2d')`；
3. 在 `onCandraw` 回调中调用 `video.paintTo(offCanvas)`，再在主循环用 `mainCtx.drawImage(offCanvas, ...)` 合成到主画布；
4. 切换或退出场景时先停止并销毁旧视频实例、重置 `hasFrame` 状态位。

## 4. 性能基线与真机观测规范

| 端 | 帧率门槛 | 卡顿 / 内存 / CPU 门槛 |
|---|---|---|
| **PC 1080P 默认画质** | 60 帧档均值 ≥ 55 FPS（90% ≥ 50）；30 帧档均值 ≥ 28 FPS（90% ≥ 25） | 卡顿 < 5 次/分；`WorkingSet` 90% < 50%、峰值 < 60%、反复重开无泄漏；`cpuProcUsage` 90% < 70% |
| **移动端** | 首帧快速出画、核心交互稳定无持续掉帧 | 严禁每帧新建离屏 Canvas/纹理未释放；不得拿浏览器模拟器帧率冒充真机性能结论 |
