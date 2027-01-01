#!/usr/bin/env node
/**
 * 抖音小站运行态 Mock 冒烟测试脚本（v2.0 · 零依赖 Node.js 18+）
 * 实测 dy-cloud-archive.js：首读保护、500KB 体积上限拦写、合并落盘、切号 resetSession 及 tt===undefined 隔离
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(__dirname, '..', '..', '..');
const wantJson = process.argv.includes('--json');

const checks = [];
const assertCheck = (name, passed, detail) => checks.push({ name, passed: Boolean(passed), detail });

const archMod = await import(
  pathToFileURL(path.join(pluginRoot, 'skills', 'douyin-xiaozhan-cloud-media', 'scripts', 'dy-cloud-archive.js')).href
);

// 1. Load failed -> write MUST remain locked
{
  let saveCalls = 0;
  globalThis.dy = {
    loadArchive: async () => ({ ok: false, code: 500 }),
    saveArchive: async () => { saveCalls++; return { ok: true }; },
  };
  const mgr = archMod.createDyArchiveManager({ defaultState: () => ({ lv: 1 }), logger: { warn() {}, error() {} } });
  const r = await mgr.load();
  mgr.update((s) => { s.lv = 99; });
  await mgr.flush();
  assertCheck('dy.archive.first_read_lock', r.ok === false && saveCalls === 0, JSON.stringify({ loadOk: r.ok, saveCalls }));
}

// 2. Oversized > 500KB payload MUST be rejected without calling saveArchive
{
  let saveCalls = 0;
  globalThis.dy = {
    loadArchive: async () => ({ ok: true, exist: false }),
    saveArchive: async () => { saveCalls++; return { ok: true }; },
  };
  const mgr = archMod.createDyArchiveManager({ defaultState: () => ({ blob: '' }), maxBytes: 1024, throttleMs: 10000, logger: { warn() {}, error() {} } });
  await mgr.load();
  mgr.update((s) => { s.blob = 'x'.repeat(2048); });
  await mgr.flush();
  assertCheck('dy.archive.max_bytes_guard', saveCalls === 0, `saveCalls=${saveCalls}`);
}

// 3. Successful load + merge + flush + tt===undefined isolation
{
  let savedPayload = '';
  globalThis.dy = {
    loadArchive: async () => ({ ok: true, exist: true, data: JSON.stringify({ lv: 5, best: 900 }) }),
    saveArchive: async (p) => { savedPayload = p; return { ok: true }; },
  };
  const mgr = archMod.createDyArchiveManager({
    defaultState: () => ({ lv: 1, best: 0 }),
    mergeState: (c, l) => ({ lv: Math.max(c.lv, l.lv), best: Math.max(c.best, l.best) }),
    throttleMs: 10000,
    logger: { warn() {}, error() {} },
  });
  const res = await mgr.load();
  mgr.update((s) => { s.best = 1200; });
  await mgr.flush();
  const parsed = savedPayload ? JSON.parse(savedPayload) : null;
  assertCheck('dy.archive.merge_and_save_ok', res.ok && parsed?.lv === 5 && parsed?.best === 1200, JSON.stringify(parsed));
  assertCheck('dy.runtime.tt_isolated', typeof globalThis.tt === 'undefined', `typeof tt=${typeof globalThis.tt}`);
  mgr.resetSession();
  delete globalThis.dy;
}

const failed = checks.filter((c) => !c.passed);
const report = { ok: failed.length === 0, schema_version: '2.0.0', channel: 'douyin-xiaozhan', passed: checks.length - failed.length, failed: failed.length, checks };
if (wantJson) console.log(JSON.stringify(report, null, 2));
else {
  console.log('=== Douyin Xiaozhan Smoke Verify (v2.0) ===');
  for (const c of checks) console.log(`[${c.passed ? 'PASS' : 'FAIL'}] ${c.name}: ${c.detail}`);
}
process.exit(failed.length === 0 ? 0 : 1);
