#!/usr/bin/env node
/**
 * 抖音小站渠道主理人主动运营、平台×创作者双向飞轮、爆款盯盘与周度巡检引擎（v2.1 · 零依赖 Node.js 18+）
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let targetDir = '.';
let gameName = '';
let role = 'both';
let stage = 'growth';
let dateStr = '';
let monthlyRevenue = 8000;
let prevSnapshotPath = '';
let metricsPath = '';
let outDir = '';
let wantJson = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) targetDir = args[++i];
  else if (args[i] === '--game-name' && args[i + 1]) gameName = args[++i];
  else if (args[i] === '--role' && args[i + 1]) role = args[++i];
  else if (args[i] === '--stage' && args[i + 1]) stage = args[++i];
  else if (args[i] === '--date' && args[i + 1]) dateStr = args[++i];
  else if (args[i] === '--monthly-revenue' && args[i + 1]) monthlyRevenue = Number(args[++i]) || 0;
  else if (args[i] === '--prev-snapshot' && args[i + 1]) prevSnapshotPath = args[++i];
  else if (args[i] === '--metrics' && args[i + 1]) metricsPath = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outDir = args[++i];
  else if (args[i] === '--json') wantJson = true;
}

if (!['publisher', 'creator', 'both'].includes(role) || !['cold_start', 'growth', 'scale', 'crisis'].includes(stage)) {
  console.error('Invalid --role or --stage');
  process.exit(2);
}

const root = path.resolve(targetDir);
const effectiveName = gameName || path.basename(root) || 'XiaozhanWork';
const effectiveOut = outDir ? path.resolve(outDir) : path.join(root, '.xiaozhan-proactive-ops');
fs.mkdirSync(effectiveOut, { recursive: true });
const isoDate = dateStr || new Date().toISOString().slice(0, 10);

function loadJson(p) {
  if (!p || !fs.existsSync(p)) return null;
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; }
}

const prevSnap = loadJson(prevSnapshotPath);
const curMetrics = loadJson(metricsPath) || {
  feed_click_pct: 14.0,
  detail_stay_sec: 55.0,
  comment_rate_pct: 3.5,
  weekly_matrix_works: 3,
};

const decayAlerts = [];
const triggerReasons = ['weekly_patrol', `stage_${stage}`, `role_${role}`];
if (prevSnap?.metrics) {
  const p = prevSnap.metrics;
  if (p.feed_click_pct > 0 && (curMetrics.feed_click_pct - p.feed_click_pct) / p.feed_click_pct <= -0.15) {
    decayAlerts.push({ metric: 'feed_click_pct', severity: 'P0', detail: `Feed 有效点击率从 ${p.feed_click_pct}% 跌至 ${curMetrics.feed_click_pct}%，触发 3 秒首屏钩子与 3:4 封面换血` });
    triggerReasons.push('feed_click_decay');
  }
  if (p.detail_stay_sec > 0 && (curMetrics.detail_stay_sec - p.detail_stay_sec) / p.detail_stay_sec <= -0.2) {
    decayAlerts.push({ metric: 'detail_stay_sec', severity: 'P0', detail: `详情页停留从 ${p.detail_stay_sec}s 跌至 ${curMetrics.detail_stay_sec}s，触发局内反转节奏与 500KB 云档进度钩子改造` });
    triggerReasons.push('detail_stay_decay');
  }
  if (p.comment_rate_pct > 0 && (curMetrics.comment_rate_pct - p.comment_rate_pct) / p.comment_rate_pct <= -0.25) {
    decayAlerts.push({ metric: 'comment_rate_pct', severity: 'P0', detail: `评论区互动率从 ${p.comment_rate_pct}% 跌至 ${curMetrics.comment_rate_pct}%，触发离谱称号/晒结果造梗改版` });
    triggerReasons.push('comment_meme_drop');
  }
}

const reinvestModel = {
  schema_version: '1.0.0',
  channel: 'douyin-xiaozhan',
  stage,
  monthly_revenue_cny: monthlyRevenue,
  allocation: {
    creator_matrix_experiments_cny: Math.round(monthlyRevenue * 0.40),
    companion_short_video_cny: Math.round(monthlyRevenue * 0.25),
    product_polish_cny: Math.round(monthlyRevenue * 0.20),
    reserve_cny: Math.round(monthlyRevenue * 0.15),
  },
  creator_payout_structure: [
    '0 粉互动脉冲极速涨粉 → 个人主页系列合集留存',
    '互动彩蛋衍生二创短视频反哺主号权重与星图/商单溢价',
    '高频日抛矩阵赛马：每周 2–3 款轻量原型，跑出爆款立刻做 2.0 续作',
  ],
  flywheel_bottleneck: decayAlerts.length ? decayAlerts.map((a) => `${a.metric}: ${a.detail}`) : ['脉冲状态稳定，建议保持每周 2–3 款轻量互动矩阵迭代与评论区接龙置顶'],
};

const productDemands = [
  {
    id: 'dxz_prod_3sec_meme_hook',
    priority: 'P0',
    title: '强化 Feed 3 秒单击即时反差反馈（命中区 ≥88×88pt）+ 详情页可晒图离谱战绩称号',
    why_platform_and_creator_win: '直接推高抖音信息流有效交互与评论区晒图接龙，撬动 0 粉脉冲大流量池',
    dev_effort: 'S (0.5–1 天)',
    acceptance: '零业务弹窗/Toast，右侧 44pt 安全区避让，双端预检 0 ERROR',
  },
];

const creativeDeliverables = [
  {
    id: 'dxz_cover_3x4',
    slot: 'cover_3x4',
    media_type: 'image',
    style: 'store_official',
    aspect_ratio: '3:4',
    priority: 'P0',
    target_audience: '抖音信息流与个人主页合集浏览人群',
    hook_angle: '3:4 高反差焦点构图 + 1–30 字悬念互动短标题，中心安全区无遮挡',
    creator_use_case: '小站投稿封面 + 主页矩阵系列视觉统一',
    hard_constraints: ['>=900x1200 (3:4)', '投稿标题严格 1–30 字'],
    due_window: 'T-3 days',
  },
  {
    id: 'dxz_companion_9x16',
    slot: 'companion_feed_9x16',
    media_type: 'video',
    style: 'feed_beatcut',
    aspect_ratio: '9:16',
    priority: 'P1',
    target_audience: '抖音自然推荐短视频观众',
    hook_angle: '把互动作品最离谱的彩蛋结果剪成 12 秒卡点短视频，引导进主页体验同款小站',
    creator_use_case: '小站创作者反哺主号涨粉与二创引流',
    hard_constraints: ['motion_avg >= 4.0', 'dead_pct <= 25%'],
    due_window: 'T-2 days',
  },
];

const creativeDemandDoc = {
  schema_version: '1.0.0',
  demand_type: 'channel_proactive_creative_demand',
  generated_at: new Date().toISOString(),
  source_channel: 'douyin_xiaozhan',
  source_plugin: 'douyin-xiaozhan-agent-plugin',
  role_perspective: role,
  game_name: effectiveName,
  game_root: root,
  stage,
  trigger_reasons: triggerReasons,
  platform_kpi_alignment: '对齐抖音小站 3 秒 Feed 单击率、详情页深度停留、评论区造梗与模板 2 纯净规范',
  creator_benefit_angle: '帮小站创作者用“3:4 吸睛封面 + 衍生二创短片”把日抛脉冲流量沉淀成长期粉丝资产与商单溢价',
  competitor_gap_angle: '同类小站封面粗糙且缺少评论区晒梗机制，我方用离谱反差称号+衍生短片双向拉升完播',
  deliverables: creativeDeliverables,
};

fs.writeFileSync(path.join(effectiveOut, '01_platform_creator_flywheel.md'), `# 抖音小站平台底牌 × 创作者双向飞轮蓝图（${effectiveName} · ${isoDate}）\n\n- 视角：\`${role}\` | 阶段：\`${stage}\` | 矩阵实验预算：¥${reinvestModel.allocation.creator_matrix_experiments_cny}/月\n`, 'utf8');
fs.writeFileSync(path.join(effectiveOut, '02_product_demand.json'), JSON.stringify({ schema_version: '1.0.0', demand_type: 'channel_proactive_product_demand', source_channel: 'douyin-xiaozhan', game_name: effectiveName, demands: productDemands }, null, 2), 'utf8');
fs.writeFileSync(path.join(effectiveOut, 'PRODUCT_ACTION_BRIEF.md'), `# 抖音小站主动产品需求单\n\n` + productDemands.map((d) => `## [${d.priority}] ${d.title}\n- ${d.why_platform_and_creator_win}\n`).join('\n'), 'utf8');
fs.writeFileSync(path.join(effectiveOut, '03_creative_demand.json'), JSON.stringify(creativeDemandDoc, null, 2), 'utf8');
fs.writeFileSync(path.join(effectiveOut, 'CREATIVE_CAMPAIGN_BRIEF.md'), `# 抖音小站宣发工坊作战单\n\n` + creativeDeliverables.map((d) => `- [${d.priority}] \`${d.slot}\` (\`${d.style}\`)：${d.hook_angle}`).join('\n'), 'utf8');
fs.writeFileSync(path.join(effectiveOut, '04_creator_incentive_brief.md'), `# 抖音小站创作者涨粉与二创协同手册（${effectiveName}）\n\n1. 用 3 秒反差单击抢 0 粉脉冲流；2. 评论区置顶“晒出你的最高分/离谱称号”引发接龙；3. 用衍生 12 秒卡点短片与小站双向导流。\n`, 'utf8');
fs.writeFileSync(path.join(effectiveOut, '05_revenue_reinvest_model.json'), JSON.stringify(reinvestModel, null, 2), 'utf8');
fs.writeFileSync(path.join(effectiveOut, '06_competitor_viral_watch.md'), `# 抖音小站脉冲爆款 4 维主动盯盘表（${effectiveName} · ${isoDate}）\n\n重点拆解：前 3 秒交互反馈 / 1–30 字标题公式 / 评论区造梗话术 / 续作合集承接。\n`, 'utf8');
const patrolSnapshot = { schema_version: '1.0.0', channel: 'douyin-xiaozhan', date: isoDate, game_name: effectiveName, stage, role, metrics: curMetrics, decay_alerts: decayAlerts, trigger_reasons: triggerReasons };
fs.writeFileSync(path.join(effectiveOut, '07_weekly_patrol_report.md'), `# 抖音小站周度主动巡检报告（${isoDate}）\n\n- 衰退告警（${decayAlerts.length}）：${decayAlerts.length ? decayAlerts.map((a) => a.detail).join('；') : '无'}\n`, 'utf8');
fs.writeFileSync(path.join(effectiveOut, 'patrol-snapshot.json'), JSON.stringify(patrolSnapshot, null, 2), 'utf8');

const summary = {
  ok: true, schema_version: '2.1.0', channel: 'douyin-xiaozhan', role, stage, trigger_reasons: triggerReasons,
  decay_alerts_count: decayAlerts.length, decay_alerts: decayAlerts,
  outputs: {
    flywheel_md: path.join(effectiveOut, '01_platform_creator_flywheel.md'),
    product_demand_json: path.join(effectiveOut, '02_product_demand.json'),
    creative_demand_json: path.join(effectiveOut, '03_creative_demand.json'),
    creator_incentive_brief: path.join(effectiveOut, '04_creator_incentive_brief.md'),
    revenue_reinvest_json: path.join(effectiveOut, '05_revenue_reinvest_model.json'),
    competitor_watch_md: path.join(effectiveOut, '06_competitor_viral_watch.md'),
    patrol_snapshot: path.join(effectiveOut, 'patrol-snapshot.json'),
  },
};
if (wantJson) console.log(JSON.stringify(summary, null, 2));
else console.log(`=== Douyin Xiaozhan Proactive Ops v2.1 [${role}/${stage}] alerts=${decayAlerts.length} ===`);
