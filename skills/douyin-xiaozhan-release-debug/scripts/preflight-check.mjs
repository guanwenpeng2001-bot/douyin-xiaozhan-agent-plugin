#!/usr/bin/env node
/**
 * 抖音小站（非抖音小游戏）本地静态红线预检脚本（零依赖 Node.js 18+）
 * 用法：
 *   node preflight-check.mjs --dir <项目目录> --mode mobile
 *   node preflight-check.mjs --dir <项目目录> --mode pc
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
let targetDir = '.';
let mode = 'mobile';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) targetDir = args[++i];
  else if (args[i] === '--mode' && args[i + 1]) mode = args[++i];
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

const SKIP_DIRS = new Set(['node_modules', '.git', '.douyin-interact-bridge-cli', 'dist', 'build']);
const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.html', '.htm']);
const issues = [];

function addIssue(level, rule, file, line, message) {
  issues.push({ level, rule, file: path.relative(root, file), line, message });
}

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walk(full);
      continue;
    }
    if (mode === 'pc' && ent.name === 'project.godot') {
      addIssue('error', 'pc.godot-unsupported', full, 1, 'PC 端暂不支持 Godot 工程，请改用 Canvas 2D / Three.js 等标准 Web/H5');
    }
    if (ent.name.toLowerCase().endsWith('.ogg')) {
      addIssue('warn', 'common.ogg-audio', full, 1, '.ogg 在 iOS 无法解码，请转为 44.1kHz MP3');
    }
    const ext = path.extname(ent.name).toLowerCase();
    if (!CODE_EXTS.has(ext)) continue;
    const content = fs.readFileSync(full, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((raw, idx) => {
      const ln = idx + 1;
      const trimmed = raw.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;

      // 1. 通用红线：严禁混写抖音小游戏 tt.* 与废弃 openplay
      if (/\btt\s*\.\s*[a-zA-Z_]/.test(raw)) {
        addIssue('error', 'dy.no-tt-api', full, ln, '抖音小站互动内容隔离了宿主 tt，禁止调用 tt.*（请改用全局 dy）');
      }
      if (/\bopenplay\b/i.test(raw)) {
        addIssue('error', 'h5.legacy-sdk', full, ln, '检测到废弃 openplay SDK，请改用 douyin-interact-bridge-sdk（全局 dy）');
      }
      if (/^\s*(?:var|let|const|function)\s+dy\b/.test(raw)) {
        addIssue('error', 'pc.dy-shadowed', full, ln, '顶层声明局部 dy 会遮蔽宿主全局 dy，请重命名');
      }

      // 2. 常见富文本直画坑
      if (/fillText\s*\([^)]*<\/?(?:span|div|b|br|p)\b/i.test(raw)) {
        addIssue('warn', 'canvas.html-in-filltext', full, ln, '禁止把含 HTML 标签的字符串直接传给 ctx.fillText()');
      }

      // 3. PC 端专属强红线
      if (mode === 'pc') {
        if (/<(?:input|textarea|select)\b|contenteditable|dy\.showKeyboard|dy\.onKeyboard|\bwindow\.prompt\s*\(/i.test(raw)) {
          addIssue('error', 'pc.input-unsupported', full, ln, 'PC 端禁用所有表单与文本输入控件及 dy.showKeyboard*');
        }
        if (/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|dy\.request)\b/.test(raw)) {
          addIssue('error', 'pc.no-network', full, ln, 'PC 端禁止 dy.request 及任何外网请求');
        }
        if (ext !== '.html' && ext !== '.htm' && /\bdocument\.(?:createElement|getElementById|querySelector|body\.append)/.test(raw)) {
          addIssue('warn', 'pc.dom-forbidden', full, ln, 'PC 容器禁用真实 DOM，请改用 dy.createCanvas() 并迁入 Canvas 绘制');
        }
      }
    });
  }
}

walk(root);

const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warn');
const result = {
  ok: errors.length === 0,
  mode,
  dir: root,
  errorCount: errors.length,
  warningCount: warnings.length,
  issues,
};
console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);
