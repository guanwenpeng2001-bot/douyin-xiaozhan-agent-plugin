#!/usr/bin/env node
/**
 * 抖音小站（非抖音小游戏）双端深度本地红线预检脚本（v2.0 · 零依赖 Node.js 18+）
 * 用法：node preflight-check.mjs --dir <项目目录> --mode mobile|pc [--title <投稿标题>]
 */
import fs from 'node:fs';
import path from 'node:path';
import { walkFiles, stripCStyleComments } from './lib/common.mjs';

const args = process.argv.slice(2);
let targetDir = '.';
let mode = 'mobile';
let title = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) targetDir = args[++i];
  else if (args[i] === '--mode' && args[i + 1]) mode = args[++i];
  else if (args[i] === '--title' && args[i + 1]) title = args[++i];
}
if (!['mobile', 'pc'].includes(mode)) {
  console.error('Invalid --mode, expected mobile or pc');
  process.exit(2);
}

const root = path.resolve(targetDir);
if (!fs.existsSync(root)) {
  console.error(`Directory not found: ${root}`);
  process.exit(2);
}

const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.html', '.htm']);
const issues = [];
const add = (level, rule, file, line, message) =>
  issues.push({ level, rule, file: file ? path.relative(root, file).replace(/\\/g, '/') : '', line: line || 1, message });

if (title) {
  const len = [...title.trim()].length;
  if (len < 1 || len > 30) {
    add('error', 'dy.title-length', root, 1, `抖音小站投稿标题需 1–30 字，当前 ${len} 字`);
  }
}

// Check unpublished task_id in .douyin-interact-bridge-cli/state.json
const stateFile = path.join(root, '.douyin-interact-bridge-cli', 'state.json');
if (fs.existsSync(stateFile)) {
  try {
    const st = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (st && st.task_id && !st.published) {
      add(
        'warn',
        'dy.unpublished-task-id',
        stateFile,
        1,
        `检测到未投稿历史 task_id=${st.task_id}，上传前必须由用户明示复用 (--task ${st.task_id}) 或新建 (--new)，严禁静默覆盖`,
      );
    }
  } catch {
    // ignore
  }
}

for (const full of walkFiles(root)) {
  const base = path.basename(full);
  if (mode === 'pc' && base === 'project.godot') {
    add('error', 'pc.godot-unsupported', full, 1, 'PC 端暂不支持 Godot 工程，请改用 Canvas 2D / Three.js 等标准 Web/H5');
  }
  if (base.toLowerCase().endsWith('.ogg')) {
    add('warn', 'common.ogg-audio', full, 1, '.ogg 在 iOS 无法解码，请转为 44.1kHz MP3');
  }
  const ext = path.extname(base).toLowerCase();
  if (!CODE_EXTS.has(ext)) continue;

  const raw = fs.readFileSync(full, 'utf8');
  const clean = ext === '.html' || ext === '.htm' ? raw : stripCStyleComments(raw);
  clean.split(/\r?\n/).forEach((line, idx) => {
    const ln = idx + 1;
    if (/\btt\s*\.\s*[a-zA-Z_]\w*\s*\(/.test(line)) {
      add('error', 'dy.no-tt-api', full, ln, '抖音小站互动内容隔离了宿主 tt，禁止调用 tt.*（请改用全局 dy）');
    }
    if (/\bopenplay\b/i.test(line)) {
      add('error', 'h5.legacy-sdk', full, ln, '检测到废弃 openplay SDK，请改用 douyin-interact-bridge-sdk（全局 dy）');
    }
    if (/^\s*(?:var|let|const|function)\s+dy\b/.test(line)) {
      add('error', 'dy.shadowed-global', full, ln, '顶层声明局部 dy 会遮蔽宿主全局 dy，请重命名');
    }
    if (/\b(window\.alert|window\.confirm|alert\s*\(|confirm\s*\()/.test(line)) {
      add('error', 'dy.no-business-popup', full, ln, 'Feed 与详情页均禁止业务弹窗/系统 alert/Toast，反馈须画在内容区');
    }
    if (/fillText\s*\([^)]*<\/?(?:span|div|b|br|p)\b/i.test(line)) {
      add('warn', 'canvas.html-in-filltext', full, ln, '禁止把含 HTML 标签的字符串直接传给 ctx.fillText()');
    }
    if (mode === 'pc') {
      if (/<(?:input|textarea|select)\b|contenteditable|dy\.showKeyboard|dy\.onKeyboard|\bwindow\.prompt\s*\(/i.test(line)) {
        add('error', 'pc.input-unsupported', full, ln, 'PC 端禁用所有表单与文本输入控件及 dy.showKeyboard*');
      }
      if (/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|dy\.request)\b/.test(line)) {
        add('error', 'pc.no-network', full, ln, 'PC 端禁止 dy.request 及任何外网请求');
      }
      if (ext !== '.html' && ext !== '.htm' && /\bdocument\.(?:createElement|getElementById|querySelector|body\.append)/.test(line)) {
        add('error', 'pc.dom-forbidden', full, ln, 'PC 端运行在 OffscreenCanvas Worker，严禁操作真实 DOM');
      }
    }
  });
}

const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warn');
console.log(JSON.stringify({ ok: errors.length === 0, schema_version: '2.0.0', channel: 'douyin-xiaozhan', mode, dir: root, errorCount: errors.length, warningCount: warnings.length, issues }, null, 2));
process.exit(errors.length === 0 ? 0 : 1);
