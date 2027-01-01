/**
 * 抖音小站 500KB 云存档便携封装（无第三方依赖，兼容浏览器降级与双端）
 * 特性：首读保护（读档失败绝不覆写老档）、冲突合并、3 秒合并节流、500KB 体积保护、切号清空。
 */
export function createDyArchiveManager(options) {
  const {
    defaultState,
    mergeState, // (cloudObj, localObj) => mergedObj
    throttleMs = 3000,
    maxBytes = 500 * 1024,
    logger = console,
  } = options;

  let sessionEpoch = 0;
  let loaded = false;
  let dirty = false;
  let saving = false;
  let timer = null;
  let lastSaveAt = 0;
  let state = structuredCloneSafe(defaultState());

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function hasDyArchive() {
    return (
      typeof globalThis.dy !== 'undefined' &&
      typeof globalThis.dy.loadArchive === 'function' &&
      typeof globalThis.dy.saveArchive === 'function'
    );
  }

  function utf8Bytes(str) {
    return typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(str).length
      : unescape(encodeURIComponent(str)).length;
  }

  async function load() {
    const epoch = sessionEpoch;
    if (!hasDyArchive()) {
      logger.warn?.('[dy-archive] dy.loadArchive unavailable, running memory-only');
      return { ok: false, reason: 'unavailable', state };
    }
    try {
      const res = await globalThis.dy.loadArchive();
      if (epoch !== sessionEpoch) return { ok: false, reason: 'stale_session', state };
      if (!res || !res.ok) {
        logger.warn?.('[dy-archive] load failed, keep write locked', {
          code: res?.code,
          logid: res?.logid,
        });
        return { ok: false, reason: 'load_failed', state };
      }
      if (!res.exist || !res.data) {
        loaded = true;
        if (dirty) scheduleSave();
        return { ok: true, firstPlay: true, state };
      }
      const parsed = JSON.parse(res.data);
      if (!parsed || typeof parsed !== 'object') {
        logger.warn?.('[dy-archive] corrupted archive payload, keep write locked');
        return { ok: false, reason: 'corrupted', state };
      }
      state = mergeState ? mergeState(parsed, state) : { ...parsed, ...state };
      loaded = true;
      if (dirty) scheduleSave();
      return { ok: true, firstPlay: false, state };
    } catch (err) {
      logger.warn?.('[dy-archive] load exception, keep write locked', err);
      return { ok: false, reason: 'exception', state };
    }
  }

  function update(mutator) {
    mutator(state);
    dirty = true;
    if (loaded) scheduleSave();
  }

  function scheduleSave() {
    if (!loaded || !dirty || timer || saving) return;
    const wait = Math.max(0, throttleMs - (Date.now() - lastSaveAt));
    timer = setTimeout(() => {
      timer = null;
      flush();
    }, wait);
  }

  async function flush() {
    if (!loaded || !dirty || saving || !hasDyArchive()) return;
    const epoch = sessionEpoch;
    const payload = JSON.stringify(state);
    const bytes = utf8Bytes(payload);
    if (bytes > maxBytes) {
      logger.error?.(`[dy-archive] snapshot exceeds ${maxBytes} bytes (${bytes})`);
      return;
    }
    saving = true;
    dirty = false;
    try {
      const res = await globalThis.dy.saveArchive(payload);
      if (epoch !== sessionEpoch) return;
      lastSaveAt = Date.now();
      if (!res || !res.ok) {
        dirty = true; // 保留失败快照等待重试
        logger.warn?.('[dy-archive] save failed', { code: res?.code, logid: res?.logid });
      }
    } catch (err) {
      if (epoch === sessionEpoch) {
        dirty = true;
        logger.warn?.('[dy-archive] save exception', err);
      }
    } finally {
      saving = false;
      if (epoch === sessionEpoch && dirty) scheduleSave();
    }
  }

  function resetSession() {
    sessionEpoch += 1;
    loaded = false;
    dirty = false;
    saving = false;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    state = structuredCloneSafe(defaultState());
  }

  function onForeground() {
    if (!loaded) load();
    else if (dirty) scheduleSave();
  }

  return {
    getState: () => state,
    isLoaded: () => loaded,
    load,
    update,
    flush,
    resetSession,
    onForeground,
  };
}
