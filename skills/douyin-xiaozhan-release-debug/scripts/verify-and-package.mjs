#!/usr/bin/env node
/**
 * 抖音小站全链路硬闸门验收、宣发工坊 delivery.json（3:4 封面 + 1–30 字标题）交接与封包器（v2.0）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { inspectImage } from './lib/common.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
let targetDir = '.';
let mode = 'mobile';
let docsDir = '';
let creativeDeliveryPath = '';
let outDir = '';
let skipDocs = false;
let wantJson = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) targetDir = args[++i];
  else if (args[i] === '--mode' && args[i + 1]) mode = args[++i];
  else if (args[i] === '--docs-dir' && args[i + 1]) docsDir = args[++i];
  else if (args[i] === '--creative-delivery' && args[i + 1]) creativeDeliveryPath = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outDir = args[++i];
  else if (args[i] === '--skip-docs') skipDocs = true;
  else if (args[i] === '--json') wantJson = true;
}

const root = path.resolve(targetDir);
const effectiveDocsDir = docsDir ? path.resolve(docsDir) : root;
const effectiveOutDir = outDir ? path.resolve(outDir) : path.join(root, '.xiaozhan-release-verification');
fs.mkdirSync(effectiveOutDir, { recursive: true });

const errors = [];
const warnings = [];

const docGate = { skipped: skipDocs, files: {} };
if (!skipDocs) {
  for (const doc of ['01_channel_diagnosis.md', '02_execution_checklist.md']) {
    const p = path.join(effectiveDocsDir, doc);
    const ok = fs.existsSync(p) && fs.readFileSync(p, 'utf8').trim().length >= 80;
    docGate.files[doc] = { path: p, ok };
    if (!ok) errors.push({ gate: 'strategy_docs', rule: 'dy.gate.missing-strategy-doc', message: `缺少或内容过短的策略/执行清单文档：${doc}` });
  }
}

const preRun = spawnSync(process.execPath, [path.join(__dirname, 'preflight-check.mjs'), '--dir', root, '--mode', mode], { encoding: 'utf8' });
let preResult = { ok: false, issues: [] };
try { preResult = JSON.parse(preRun.stdout || '{}'); } catch { errors.push({ gate: 'preflight', rule: 'dy.preflight.failed', message: preRun.stderr || 'Preflight failed' }); }
for (const iss of preResult.issues || []) {
  if (iss.level === 'error') errors.push({ gate: 'preflight', ...iss });
  else warnings.push({ gate: 'preflight', ...iss });
}

const smokeRun = spawnSync(process.execPath, [path.join(__dirname, 'smoke-verify.mjs'), '--json'], { encoding: 'utf8' });
let smokeResult = { ok: false, checks: [] };
try { smokeResult = JSON.parse(smokeRun.stdout || '{}'); } catch { errors.push({ gate: 'smoke', rule: 'dy.smoke.failed', message: smokeRun.stderr || 'Smoke verify failed' }); }
for (const c of smokeResult.checks || []) {
  if (!c.passed) errors.push({ gate: 'smoke', rule: c.name, message: c.detail });
}

const creativeHandoff = { provided: Boolean(creativeDeliveryPath), mapped_slots: [], missing_slots: [], creative_request_path: null };
if (creativeDeliveryPath) {
  const absDelivery = path.resolve(creativeDeliveryPath);
  if (!fs.existsSync(absDelivery)) {
    errors.push({ gate: 'creative_handoff', rule: 'dy.creative.missing-file', message: `未找到 delivery.json：${absDelivery}` });
  } else {
    const delivery = JSON.parse(fs.readFileSync(absDelivery, 'utf8'));
    const assets = delivery?.channels?.douyin_xiaozhan || delivery?.channels?.douyin || delivery?.channels?.xiaohongshu || [];
    let hasCover3x4 = false;
    for (const item of assets) {
      const assetPath = path.isAbsolute(item.path || '')
        ? item.path
        : path.resolve(path.dirname(absDelivery), item.rel_path || item.path || '');
      if (!fs.existsSync(assetPath)) continue;
      if (item.type === 'image') {
        const img = inspectImage(assetPath);
        if (img.ok && Math.abs(img.aspectRatio - 0.75) <= 0.06 && img.width >= 900) {
          hasCover3x4 = true;
          creativeHandoff.mapped_slots.push({ slot: item.slot, type: 'image', path: assetPath, width: img.width, height: img.height });
        }
      }
    }
    if (!hasCover3x4) {
      creativeHandoff.missing_slots.push({ slot: 'cover_3x4', desc: '抖音小站 3:4 封面图（>=900x1200）及 1–30 字投稿标题' });
      const reqPath = path.join(effectiveOutDir, 'creative-request.json');
      fs.writeFileSync(reqPath, JSON.stringify({ schema_version: '3.0.0', target_plugin: 'game-creative-studio', channel: 'douyin_xiaozhan', missing_slots: creativeHandoff.missing_slots }, null, 2), 'utf8');
      creativeHandoff.creative_request_path = reqPath;
      warnings.push({ gate: 'creative_handoff', rule: 'dy.creative.missing-cover', message: '已生成 creative-request.json 补 3:4 封面工单' });
    }
  }
}

const passed = errors.length === 0;
const deliveryObj = {
  schema_version: '2.0.0',
  channel: 'douyin-xiaozhan',
  mode,
  generated_at: new Date().toISOString(),
  project_root: root,
  passed_all_gates: passed,
  summary: { errors: errors.length, warnings: warnings.length },
  gates: { strategy_docs: docGate, preflight: preResult, smoke: smokeResult, creative_handoff: creativeHandoff },
  errors,
  warnings,
};

fs.writeFileSync(path.join(effectiveOutDir, 'channel-delivery.json'), JSON.stringify(deliveryObj, null, 2), 'utf8');
fs.writeFileSync(
  path.join(effectiveOutDir, 'HUMAN_APPROVAL_GATE.md'),
  `# 抖音小站人工拍板门禁单\n\n- [ ] 1. 确认目标端（移动端 vs PC OffscreenCanvas 端）与模板 2 容器交互（Feed 仅单击 >=88x88pt、零业务弹窗/Toast）\n- [ ] 2. 若存在未投稿历史 \`task_id\`，已由人工明确选择复用 \`--task <id>\` 或新建 \`--new\`\n- [ ] 3. 人工确认账号登录授权、邀请码、iOS 17.4+ 真机授权与最终 \`publish\` 投稿发布\n`,
  'utf8',
);
fs.writeFileSync(
  path.join(effectiveOutDir, 'DELIVERY_REPORT.md'),
  `# 抖音小站发版验收报告（v2.0 · mode=${mode}）\n\n- **状态**：${passed ? '✅ PASS' : '❌ FAIL'}\n- **统计**：Errors=${errors.length} | Warnings=${warnings.length}\n`,
  'utf8',
);

if (wantJson) console.log(JSON.stringify(deliveryObj, null, 2));
else console.log(`=== Douyin Xiaozhan Verify & Package v2.0 [${mode}]: ${passed ? 'PASS' : 'FAIL'} ===`);
process.exit(passed ? 0 : 1);
