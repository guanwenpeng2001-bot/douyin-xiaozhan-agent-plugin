# 抖音小站 CLI 退出码、报错排查、无头自检与真机调试手册

## 1. CLI 退出码与 `status_code: "40380"` 决策表

| 退出码 | 含义 | 唯一正确处理方式 |
|---:|---|---|
| `0` | 成功 | 读取 JSON 的 `next` 推进下一步或交付结果 |
| `2` | 参数错误 / 缺作品 / 草稿已投稿 / 需确认复用 | 对照 `--help-json` 修正；若返回 `requires_confirmation: true`（存在未投稿历史 `task_id`），展示旧 ID/标题/版本请用户选 `--task <id>` 还是 `--new` |
| `3` | 本机环境：CLI 版本过低、skill 自动更新、30s 未收到预览报告或 `selftest_blocked: true` | 若 `skill 已自动更新`，重读 SKILL 后重试；若 **`selftest_blocked: true`（无无头浏览器）立即停机上报阻塞，严禁手写 Playwright/CDP 或伪造 `window.dy` 绕过** |
| `4` | 未登录或 session 过期（连续 30 天未用） | `login --force --json` 获取新授权链接，附上邀请码问卷提示与过期重来提示 |
| `5` | 静态校验、预览运行或平台处理失败 | 看 `errors` / `fail_reason` 分阶段处理，不盲目重传 |
| `6` | 平台失败或超时 | 原样转告 `error`，超时用 `status` 查，需平台排查执行 `log export --json` |
| `7` | 等待用户在浏览器确认（登录授权或投稿） | 原样给出 `url`；登录走 `auth wait`，投稿等用户确认后跑 `status` |

- **邀请码拦截（`status_code: "40380"`）**：引导用户填写官方邀请码申请问卷（`https://wj.toutiao.com/q/v2/7714997696545046591/tq44Q4V1/414b/#/`）。用户回复“问卷已提交”时原样告知等待运营开通并结束本轮等待，**严禁反复轮询**。

## 2. 日志定位与真机调试规程

- **日志路径**：`~/.douyin-interact-bridge-cli/logs/<日期>.log`，按启动时间与 `[pid]` 找到 `start`→`end`，重点看 `error`/`ERROR`/`WARN` 与紧前 `request` 的 `status`/`logid`/`biz_code`。
- **GameDock 真机调试门槛**：
  - **Android**：常规 ADB/USB 连接；
  - **iOS**：强制要求 **iOS 17.4 及以上**（低于此版本直接告知升级系统或更换设备，不强拉 GameDock）。
  - 调试期间临时注入的 GM/日志开关必须在复测通过后彻底清理，转正式发布前补齐完整双 DPR 无头验收。
- **二次报错止损**：同一规则号或平台 `fail_reason` 连续修改 2 次仍复现，立即停机原样回报，严禁删核心功能或换引擎绕过。
- **防覆盖门禁**：任何带 `--title` 或 `--cover` 的 `upload` 前先检查 `.douyin-interact-bridge-cli/state.json`，绝不静默覆盖旧草稿；且 `pack --out` 输出 ZIP 不得放在工程目录内部。
