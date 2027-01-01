#!/usr/bin/env node
/**
 * Zero-dependency shared utilities for Douyin Xiaozhan Agent Plugin v2.0.
 */
import fs from 'node:fs';
import path from 'node:path';

export const SKIP_DIRS = new Set(['node_modules', '.git', '.douyin-interact-bridge-cli', 'dist', 'build', '.venv', '__pycache__']);

export function walkFiles(rootDir, skipDirs = SKIP_DIRS) {
  const results = [];
  function walk(dir) {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const ent of entries) {
      if (skipDirs.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile()) results.push(full);
    }
  }
  walk(rootDir);
  return results;
}

export function stripCStyleComments(source) {
  let out = '', i = 0, n = source.length;
  let inSingle = false, inDouble = false, inTemplate = false, inLine = false, inBlock = false;
  while (i < n) {
    const ch = source[i], next = i + 1 < n ? source[i + 1] : '';
    if (inLine) { if (ch === '\n') { inLine = false; out += '\n'; } else out += ' '; i++; continue; }
    if (inBlock) { if (ch === '*' && next === '/') { inBlock = false; out += '  '; i += 2; } else { out += ch === '\n' ? '\n' : ' '; i++; } continue; }
    if (inSingle) { out += ch; if (ch === '\\' && i + 1 < n) { out += next; i += 2; continue; } if (ch === "'" || ch === '\n') inSingle = false; i++; continue; }
    if (inDouble) { out += ch; if (ch === '\\' && i + 1 < n) { out += next; i += 2; continue; } if (ch === '"' || ch === '\n') inDouble = false; i++; continue; }
    if (inTemplate) { out += ch; if (ch === '\\' && i + 1 < n) { out += next; i += 2; continue; } if (ch === '`') inTemplate = false; i++; continue; }
    if (ch === '/' && next === '/') { inLine = true; out += '  '; i += 2; continue; }
    if (ch === '/' && next === '*') { inBlock = true; out += '  '; i += 2; continue; }
    if (ch === "'") inSingle = true; else if (ch === '"') inDouble = true; else if (ch === '`') inTemplate = true;
    out += ch; i++;
  }
  return out;
}

export function inspectImage(filePath) {
  if (!fs.existsSync(filePath)) return { ok: false, error: 'File not found' };
  const stat = fs.statSync(filePath);
  const sizeBytes = stat.size;
  const sizeMB = Number((sizeBytes / (1024 * 1024)).toFixed(3));
  const buf = fs.readFileSync(filePath);
  if (buf.length >= 26 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    const width = buf.readUInt32BE(16), height = buf.readUInt32BE(20);
    return { ok: width > 0 && height > 0, format: 'png', width, height, sizeBytes, sizeMB, aspectRatio: height > 0 ? Number((width / height).toFixed(4)) : 0 };
  }
  if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) { offset++; continue; }
      while (offset < buf.length && buf[offset] === 0xff) offset++;
      if (offset >= buf.length) break;
      const marker = buf[offset++];
      if (marker === 0xd9 || marker === 0xda) break;
      if (offset + 2 > buf.length) break;
      const segLen = buf.readUInt16BE(offset);
      if (segLen < 2 || offset + segLen > buf.length) break;
      const isSof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
      if (isSof && offset + 7 <= buf.length) {
        const height = buf.readUInt16BE(offset + 3), width = buf.readUInt16BE(offset + 5);
        return { ok: width > 0 && height > 0, format: 'jpeg', width, height, sizeBytes, sizeMB, aspectRatio: height > 0 ? Number((width / height).toFixed(4)) : 0 };
      }
      offset += segLen;
    }
  }
  return { ok: false, sizeBytes, sizeMB, error: 'Unsupported or corrupted image header' };
}

export function redactSecrets(text) {
  if (!text) return '';
  return String(text)
    .replace(/(gho_|ghp_|sk-|Bearer\s+)[A-Za-z0-9._-]{8,}/gi, '$1***REDACTED***')
    .replace(/((?:secret|token|session|cookie|password)\s*["']?\s*[:=]\s*["']?)([^"'\s,;}{]{6,})/gi, '$1***REDACTED***');
}
