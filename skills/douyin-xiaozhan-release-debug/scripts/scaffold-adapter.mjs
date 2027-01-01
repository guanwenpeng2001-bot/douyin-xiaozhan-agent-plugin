#!/usr/bin/env node
/**
 * 抖音小站（全局 dy）双端适配层一键脚手架（v2.0 · 零依赖 Node.js 18+）
 * 用法：node scaffold-adapter.mjs --mode mobile|pc --out <targetDir> [--dry-run] [--force]
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let mode = 'mobile';
let outDir = '';
let dryRun = false;
let force = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--mode' && args[i + 1]) mode = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outDir = args[++i];
  else if (args[i] === '--dry-run') dryRun = true;
  else if (args[i] === '--force') force = true;
}
if (!['mobile', 'pc'].includes(mode) || !outDir) {
  console.error('Usage: node scaffold-adapter.mjs --mode mobile|pc --out <dir>');
  process.exit(2);
}

const CONTAINER_GUARD_JS = `/**
 * 抖音小站容器安全区与 Feed 单击规范适配层（模式：${mode} · v2.0）
 * - 严禁遮蔽全局 dy，严禁调用 tt / openplay
 * - 严禁业务弹窗/Toast，所有状态反馈绘制在 Canvas 内容区
 * - Feed 单击命中区 >= 88x88pt，右侧 44pt 避让热区
 */
export function createXiaozhanContainerHelper() {
  const host = typeof globalThis.dy !== 'undefined' ? globalThis.dy : null;
  let safeArea = { top: 44, bottom: 34, left: 0, right: 44 };

  function watchSafeArea(onChange) {
    if (host && typeof host.watchSafeArea === 'function') {
      host.watchSafeArea((rect) => {
        if (rect && typeof rect === 'object') {
          safeArea = {
            top: Number(rect.top || 0),
            bottom: Number(rect.bottom || 0),
            left: Number(rect.left || 0),
            right: Math.max(44, Number(rect.right || 0)),
          };
          onChange?.(safeArea);
        }
      });
    }
    return safeArea;
  }

  function isValidFeedHitBox(widthPt, heightPt) {
    return widthPt >= 88 && heightPt >= 88;
  }

  function enterDetailPage() {
    if (host && typeof host.enterDetail === 'function') {
      host.enterDetail();
      return true;
    }
    return false;
  }

  return {
    mode: '${mode}',
    watchSafeArea,
    getSafeArea: () => ({ ...safeArea }),
    isValidFeedHitBox,
    enterDetailPage,
  };
}
`;

const ENTRY_JS = `// 抖音小站入口适配模板（mode=${mode}）
// 注意：PC 端运行在 OffscreenCanvas Worker，禁止 DOM / 表单输入 / 外网请求
import { createXiaozhanContainerHelper } from './dy-container-guard.js';

export function startXiaozhanApp() {
  const helper = createXiaozhanContainerHelper();
  helper.watchSafeArea();
  return helper;
}
`;

const files = [
  { rel: 'dy-container-guard.js', content: CONTAINER_GUARD_JS },
  { rel: 'main.js', content: ENTRY_JS },
];

const resolved = path.resolve(outDir);
const planned = [];
for (const f of files) {
  const target = path.join(resolved, f.rel);
  const exists = fs.existsSync(target);
  const action = exists && !force ? 'skip_exists' : 'write';
  planned.push({ rel: f.rel, path: target, action });
  if (!dryRun && action === 'write') {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, f.content, 'utf8');
  }
}

console.log(JSON.stringify({ ok: true, channel: 'douyin-xiaozhan', mode, dry_run: dryRun, out_dir: resolved, files: planned }, null, 2));
