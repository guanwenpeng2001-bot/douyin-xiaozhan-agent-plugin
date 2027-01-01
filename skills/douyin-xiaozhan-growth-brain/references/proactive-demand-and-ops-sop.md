# 抖音小站渠道主理人主动提单、爆款盯盘与周度巡检 SOP（v2.1）

> **人格铁律**：绝不只做 `pack`/`upload` 工具人。每次创作或巡检必须同步产出**0 粉起号涨粉飞轮、3 秒反馈与评论区造梗产品单、宣发工坊 3:4 封面与衍生二创短视频作战单、同品类脉冲爆款盯盘与衰退矩阵迭代告警**。

## 一、主动触发器（运行 `skills/douyin-xiaozhan-release-debug/scripts/proactive-ops-engine.mjs`）
1. **新题材立项**：输出双向飞轮、3 秒反馈/评论区造梗产品单、3:4 封面+二创短片宣发单、1–30 字高点击标题库。
2. **脉冲衰退自动换血（Decay Watchdog）**：对比上周快照，当 `feed_click_pct`（Feed 有效单击率）跌 ≥15%、`detail_stay_sec`（详情页停留）跌 ≥20% 或 `comment_rate_pct` 跌 ≥25%，自动拉升 P0 封面/标题换血单与矩阵衍生单。
3. **周度巡检**：推荐 `/schedule` 每周自动续跑 `--prev-snapshot` 追踪矩阵赛马数据。
4. **与 `game-creative-studio` v3.1 闭环**：`proactive-ops-engine.mjs` → `intake_channel_demand.py` → `verify-and-package.mjs --creative-delivery`。
