---
name: douyin-xiaozhan-release-debug
description: 抖音小站 CLI 交付、自检、真机调试与投稿门禁引擎：覆盖 douyin-interact-bridge-cli 安装授权与邀请码引导、移动端双 DPR 无头自检、PC 端 pack-pc/preview-pc/upload-pc、防静默覆盖未投稿 task_id、iOS 17.4+ / Android GameDock 真机调试及 publish 人工确认。
---

# 抖音小站 CLI 交付、自检与真机调试

| 需求 | 按需阅读 / 立刻执行 |
|---|---|
| 退出码 `0/2/3/4/5/6/7`、`40380` 邀请码、日志定位、GameDock iOS 17.4+ 与二次止损规范 | [CLI 退出码与真机调试排障手册](references/cli-errors-debug.md) |
| 上传/打包前零依赖本地红线预检（支持 `--mode mobile` 或 `--mode pc`） | [preflight-check.mjs](scripts/preflight-check.mjs) |

> **面向用户沟通约定**：先说用户能观察到的结果与下一步操作，内部会话 ID、模块状态与命令清单留在详细报告里，不把内部连接就绪说成玩法验收通过。

## 1. CLI 安装、授权与邀请码门禁

- 托管地址：`https://creator.douyin.com/doubridge/interact_bridge_cli`（安装脚本自动联动 CLI 与基础 skill，CLI 启动时带自动 SHA-256 升级；返回退出码 `3` 表示需要升级或已自动更新，按 `next` 处理）。
- 核对版本必须实跑 `douyin-interact-bridge-cli version --json` 与 `douyin-interact-bridge-cli upgrade --check --json`；凭证存 `~/.douyin-interact-bridge-cli/session.json`（连续 30 天不用过期，过期用 `login --force --json` 重新授权）。
- 若授权页提示需要邀请码，引导用户填写官方邀请码申请问卷并等待运营开通，**绝不轮询或绕过资格核验**。

## 2. 移动端 vs PC 端完整命令流

### 移动端流程
1. `douyin-interact-bridge-cli check --json`（生成 `.douyin-interact-bridge-cli/build/`）
2. 无头双 DPR 完整自检（操作用例、Feed↔详情往返、独立详情冷启动；固定 ZIP 允许按项复用历史成功证据并补跑缺项）
3. `douyin-interact-bridge-cli pack --json`（产出 `.douyin-interact-bridge-cli/douyin-interact-content.zip`）
4. `douyin-interact-bridge-cli upload ... --json`（带标题 1–30 字与封面；见下方防覆盖门禁）
5. 仅在用户明确要求正式投稿时执行 `douyin-interact-bridge-cli publish`，打开发布页由用户人工确认。

### PC 端 / 双端流程（独立于移动端，不受移动端 `--actions` 自检阻断）
- 打包校验：`douyin-interact-bridge-cli pack-pc <目录或ZIP> --out ./dist/game-pc.zip --json`（确保 `ok: true`、`errors == 0`，清零 `h5.dom-*` 提醒；单包 ≤ 200 MiB）
- 本地预览与核心玩法实测：`douyin-interact-bridge-cli preview-pc <ZIP或目录> [--scene detail]`（实测画布按钮点击、指针锁 `dy.isPointerLocked() === true` 下移动视角与单次开火、Esc 释放与失焦无卡键）
- 上传测试版：
  - 纯 PC：`upload-pc [目录] --pc-package <PC ZIP> --title "<标题>" --pc-cover <16:9横图≤10MB> --json`
  - 双端同作品：`upload-pc [目录] --mobile-package <移动ZIP> --pc-package <PC ZIP> --title "<标题>" --cover <竖图> --pc-cover <横图> --json`

## 3. 防静默覆盖与报错止损门禁

1. **历史未投稿草稿保护**：带 `--title` 或 `--cover` 执行 `upload` 前，先查 `.douyin-interact-bridge-cli/state.json` 是否存在未投稿 `task_id`（或捕获退出码 `2` 的 `requires_confirmation: true`）。存在时必须展示旧 `task_id`、原标题与版本号，让用户明确选复用（`--task <task_id>`）还是新建（`--new`）。
2. **真机调试特例与 iOS 门槛**：iOS 真机调试要求 **iOS 17.4 及以上**（低于此版本直接告知升级或换机，不强拉 GameDock）。真机调试上传仅需静态校验与打包检查，修完复测后清理临时 GM 注入；转正式发布前补齐完整验收。
3. **二次报错止损**：同一规则号或平台 `fail_reason` 连续修改两次仍复现，立即停下原样向用户汇报报错，严禁靠删功能或换引擎掩盖问题。


- 排雷与 v2.0 5 件套脚本：[双端过审与容器交互排雷清单](references/review-rejection-top20.md) · `scripts/probe-env.mjs` · `scripts/scaffold-adapter.mjs` · `scripts/preflight-check.mjs` · `scripts/smoke-verify.mjs` · `scripts/verify-and-package.mjs`


- v2.1 主动运营中枢：`scripts/proactive-ops-engine.mjs`（支持 `--role publisher|creator|both`、衰退换血告警、竞品 4 维盯盘、收益反哺模型与 `game-creative-studio` v3.1 直连派单）
