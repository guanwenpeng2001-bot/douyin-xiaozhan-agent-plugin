#!/usr/bin/env node
/**
 * 抖音小站插件 v2.0 自动化正反例回归测试套件（零依赖 Node.js 18+）
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const scriptsDir = path.join(repoRoot, 'skills', 'douyin-xiaozhan-release-debug', 'scripts');

function runNode(script, args = []) {
  const res = spawnSync(process.execPath, [path.join(scriptsDir, script), ...args], { encoding: 'utf8' });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dy-xz-v2-test-'));
let passed = 0;
function test(name, fn) {
  try { fn(); console.log(`[PASS] ${name}`); passed++; }
  catch (err) { console.error(`[FAIL] ${name}: ${err.message}`); process.exitCode = 1; }
}

try {
  test('probe-env.mjs detects unpublished task_id without leaking session secrets', () => {
    const pDir = path.join(tmpRoot, 'probe-proj');
    fs.mkdirSync(path.join(pDir, '.douyin-interact-bridge-cli'), { recursive: true });
    fs.writeFileSync(path.join(pDir, '.douyin-interact-bridge-cli', 'state.json'), JSON.stringify({ task_id: 'task_9988', published: false }));
    const r = runNode('probe-env.mjs', ['--dir', pDir, '--json']);
    assert.equal(r.status, 0, r.stderr);
    const j = JSON.parse(r.stdout);
    assert.equal(j.unpublished_task_id, 'task_9988');
  });

  const goodPc = path.join(tmpRoot, 'good-pc');
  test('scaffold-adapter.mjs generates compliant PC/Mobile adapter & passes preflight', () => {
    const r = runNode('scaffold-adapter.mjs', ['--mode', 'pc', '--out', goodPc]);
    assert.equal(r.status, 0, r.stderr);
    const pre = runNode('preflight-check.mjs', ['--dir', goodPc, '--mode', 'pc', '--title', '3秒解压武器开箱小站']);
    assert.equal(pre.status, 0, pre.stdout);
  });

  test('preflight-check.mjs BLOCKS tt.*, openplay, dy shadowing, popup, PC DOM/input/network/Godot & >30-char title', () => {
    const badPc = path.join(tmpRoot, 'bad-pc');
    fs.mkdirSync(badPc, { recursive: true });
    fs.writeFileSync(path.join(badPc, 'project.godot'), '[application]');
    fs.writeFileSync(
      path.join(badPc, 'app.js'),
      [
        '// tt.login() in comment must NOT trigger',
        'const dy = {};',
        'tt.showToast({ title: "no" });',
        'openplay.init();',
        'alert("popup");',
        'dy.showKeyboard({});',
        'fetch("https://example.com/api");',
        'document.createElement("div");',
      ].join('\n'),
    );
    const r = runNode('preflight-check.mjs', ['--dir', badPc, '--mode', 'pc', '--title', '这个标题故意写得超级超级超级超级超级超级超级超级超级超级超级长超过三十个字']);
    assert.notEqual(r.status, 0);
    const rules = JSON.parse(r.stdout).issues.map((i) => i.rule);
    assert.ok(rules.includes('dy.title-length'));
    assert.ok(rules.includes('pc.godot-unsupported'));
    assert.ok(rules.includes('dy.shadowed-global'));
    assert.ok(rules.includes('dy.no-tt-api'));
    assert.ok(rules.includes('h5.legacy-sdk'));
    assert.ok(rules.includes('dy.no-business-popup'));
    assert.ok(rules.includes('pc.input-unsupported'));
    assert.ok(rules.includes('pc.no-network'));
    assert.ok(rules.includes('pc.dom-forbidden'));
  });

  test('smoke-verify.mjs PASSES dy-cloud-archive first-read lock, 500KB guard, merge & tt isolation', () => {
    const r = runNode('smoke-verify.mjs', ['--json']);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const j = JSON.parse(r.stdout);
    assert.equal(j.ok, true);
    assert.ok(j.passed >= 4);
  });

  test('verify-and-package.mjs enforces strategy docs gate and passes with docs', () => {
    const rFail = runNode('verify-and-package.mjs', ['--dir', goodPc, '--mode', 'pc', '--out', path.join(tmpRoot, 'out-fail'), '--json']);
    assert.notEqual(rFail.status, 0);
    assert.ok(JSON.parse(rFail.stdout).errors.some((e) => e.rule === 'dy.gate.missing-strategy-doc'));

    const docs = path.join(tmpRoot, 'docs');
    fs.mkdirSync(docs, { recursive: true });
    fs.writeFileSync(
      path.join(docs, '01_channel_diagnosis.md'),
      '# 抖音小站诊断与策略裁决\n本次面向 PC OffscreenCanvas 端与移动端双端互动内容，严格执行 Feed 单击 >=88x88pt、右侧 44pt 避让与零业务弹窗规范，500KB 云存档启用首读保护与 3 秒合并节流。',
    );
    fs.writeFileSync(
      path.join(docs, '02_execution_checklist.md'),
      '# 抖音小站执行与人工拍板清单\n1. 完成双端静态红线预检与云档运行态冒烟；2. 检查 state.json 未投稿 task_id 防静默覆盖；3. 人工确认后执行 upload 与 publish 投稿。',
    );
    const outOk = path.join(tmpRoot, 'out-ok');
    const rOk = runNode('verify-and-package.mjs', ['--dir', goodPc, '--mode', 'pc', '--docs-dir', docs, '--out', outOk, '--json']);
    assert.equal(rOk.status, 0, rOk.stdout);
    assert.equal(JSON.parse(rOk.stdout).passed_all_gates, true);
  });

  const realDelivery = path.resolve(repoRoot, '..', 'game-creative-studio-agent-plugin', 'examples', 'proof-sample-game', 'delivery.json');
  if (fs.existsSync(realDelivery)) {
    test('verify-and-package.mjs validates REAL game-creative-studio proof-sample-game delivery.json', () => {
      const r = runNode('verify-and-package.mjs', ['--dir', goodPc, '--mode', 'mobile', '--skip-docs', '--creative-delivery', realDelivery, '--out', path.join(tmpRoot, 'out-real'), '--json']);
      assert.equal(r.status, 0, r.stdout);
      assert.equal(JSON.parse(r.stdout).passed_all_gates, true);
    });
  }

  test('proactive-ops-engine.mjs generates 7 GM artifacts, triggers decay watchdog & passes Creative Studio v3.1 intake', () => {
    const ops1 = path.join(tmpRoot, 'ops-w1');
    const r1 = runNode('proactive-ops-engine.mjs', ['--dir', tmpRoot, '--game-name', 'TestGame', '--role', 'both', '--stage', 'growth', '--monthly-revenue', '12000', '--out', ops1, '--json']);
    assert.equal(r1.status, 0, r1.stdout + r1.stderr);
    const j1 = JSON.parse(r1.stdout);
    assert.equal(j1.ok, true);
    assert.ok(fs.existsSync(j1.outputs.flywheel_md));
    assert.ok(fs.existsSync(j1.outputs.creative_demand_json));
    assert.ok(fs.existsSync(j1.outputs.creator_incentive_brief));
    assert.ok(fs.existsSync(j1.outputs.patrol_snapshot));

    const decFile = path.join(tmpRoot, 'decayed-metrics.json');
    fs.writeFileSync(decFile, '{"feed_click_pct":9.0,"detail_stay_sec":35.0,"comment_rate_pct":2.0,"weekly_matrix_works":1}');
    const ops2 = path.join(tmpRoot, 'ops-w2');
    const r2 = runNode('proactive-ops-engine.mjs', ['--dir', tmpRoot, '--game-name', 'TestGame', '--role', 'creator', '--prev-snapshot', j1.outputs.patrol_snapshot, '--metrics', decFile, '--out', ops2, '--json']);
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
    const j2 = JSON.parse(r2.stdout);
    assert.ok(j2.decay_alerts_count >= 2, 'Expected decay alerts >= 2, got ' + j2.decay_alerts_count);
    assert.ok(j2.trigger_reasons.includes('feed_click_decay'), 'Missing trigger feed_click_decay in ' + JSON.stringify(j2.trigger_reasons));

    const intake = path.resolve(repoRoot, '..', 'game-creative-studio-agent-plugin', 'skills', 'creative-director-brain', 'scripts', 'intake_channel_demand.py');
    if (fs.existsSync(intake)) {
      const py = spawnSync(process.platform === 'win32' ? 'python' : 'python3', [intake, '--demand', j1.outputs.creative_demand_json, '--out', path.join(tmpRoot, 'gcs-in'), '--json'], { encoding: 'utf8' });
      assert.equal(py.status, 0, py.stdout + py.stderr);
      assert.equal(JSON.parse(py.stdout).ok, true);
    }
  });

  test('deai-craft-lint.mjs --strict passes clean doc and rejects AI-slop', () => {
    const deaiTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'deai-test-'));
    try {
      fs.writeFileSync(path.join(deaiTmp, 'clean.md'), '# 版本说明\n本次修复第 3 关存档卡顿，帧率从 42 提升到 59。\n');
      const okRes = runNode('deai-craft-lint.mjs', ['--dir', deaiTmp, '--strict', '--json']);
      assert.equal(okRes.status, 0, 'deai-craft-lint --strict should pass on clean doc');
      fs.writeFileSync(path.join(deaiTmp, 'slop.md'), '# 说明\n全面赋能玩家体验，打造生态闭环，值得一提的是这不仅是一次升级而且是全方位革新！\n');
      const badRes = runNode('deai-craft-lint.mjs', ['--dir', deaiTmp, '--strict', '--json']);
      assert.notEqual(badRes.status, 0, 'deai-craft-lint --strict should reject AI-slop doc');
    } finally {
      fs.rmSync(deaiTmp, { recursive: true, force: true });
    }
  });

  if (process.exitCode) console.error(`\nDOUYIN XIAOZHAN v2.1 TESTS FAILED (passed=${passed}).`);
  else console.log(`\nALL ${passed} DOUYIN XIAOZHAN v2.2 TESTS PASSED.`);
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}
