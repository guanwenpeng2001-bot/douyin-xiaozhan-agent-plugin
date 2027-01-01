#!/usr/bin/env node
/**
 * 抖音小站开发环境、CLI 与未投稿 task_id 防覆盖探测器（v2.0 · 零依赖 Node.js 18+）
 * 绝不读取或打印 ~/.douyin-interact-bridge-cli/session.json 凭证原文。
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { redactSecrets } from './lib/common.mjs';

const args = process.argv.slice(2);
const wantJson = args.includes('--json');
let projectDir = '.';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) projectDir = args[++i];
}

function runSafe(cmd, cArgs, timeoutMs = 8000) {
  try {
    const res = spawnSync(cmd, cArgs, { encoding: 'utf8', timeout: timeoutMs, shell: process.platform === 'win32' });
    return { ok: res.status === 0, stdout: redactSecrets((res.stdout || '').trim()), stderr: redactSecrets((res.stderr || '').trim()) };
  } catch (err) {
    return { ok: false, stdout: '', stderr: redactSecrets(err.message) };
  }
}

const cliCheck = runSafe('douyin-interact-bridge-cli', ['--version']);
const home = os.homedir();
const sessionExists = fs.existsSync(path.join(home, '.douyin-interact-bridge-cli', 'session.json'));

let pendingTaskId = null;
const stateFile = path.join(path.resolve(projectDir), '.douyin-interact-bridge-cli', 'state.json');
if (fs.existsSync(stateFile)) {
  try {
    const st = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
    if (st && st.task_id && !st.published) pendingTaskId = String(st.task_id);
  } catch {
    // ignore malformed state.json
  }
}

const creativeStudioInstalled = [
  path.join(home, '.gemini', 'config', 'plugins', 'game-creative-studio', 'plugin.json'),
  path.join(home, '.claude', 'skills', 'creative-director-brain', 'SKILL.md'),
].some((p) => fs.existsSync(p));

const repairs = [];
if (!cliCheck.ok) repairs.push('npm i -g douyin-interact-bridge-cli --registry=https://registry.npmmirror.com/');
if (pendingTaskId) repairs.push(`WARNING: Found unpublished task_id (${pendingTaskId}) in .douyin-interact-bridge-cli/state.json; ask user to choose --task ${pendingTaskId} vs --new before upload.`);

const report = {
  schema_version: '2.0.0',
  channel: 'douyin-xiaozhan',
  platform: process.platform,
  node: process.version,
  cli: { installed: cliCheck.ok, version: cliCheck.ok ? cliCheck.stdout.split(/\r?\n/)[0] : null, session_file_present: sessionExists },
  unpublished_task_id: pendingTaskId,
  integrations: { game_creative_studio_installed: creativeStudioInstalled },
  recommended_actions: repairs,
};

if (wantJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log('=== Douyin Xiaozhan Environment Probe (v2.0) ===');
  console.log(`Node: ${report.node} | CLI: ${report.cli.installed ? report.cli.version : 'not installed'} | session: ${sessionExists ? 'present (redacted)' : 'absent'}`);
  if (pendingTaskId) console.log(`Pending unpublished task_id: ${pendingTaskId} (confirm --task vs --new before upload!)`);
}
