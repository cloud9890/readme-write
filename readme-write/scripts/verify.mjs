#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.argv[2] || 'README.md');
if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
  console.error(`verify: README not found: ${file}`);
  process.exit(1);
}

const text = fs.readFileSync(file, 'utf8');
const root = path.dirname(file);
const errors = [];
const warnings = [];
const media = new Map();
const anchors = new Set();
const anchorCounts = new Map();
const add = (list, line, message) => list.push(`${path.relative(process.cwd(), file).split(path.sep).join('/')}:${line}: ${message}`);

const decode = (value) => value.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const slug = (heading) => decode(heading)
  .replace(/<[^>]*>/g, '')
  .toLowerCase()
  .replace(/[`*_~]/g, '')
  .replace(/[^\p{L}\p{N}\s-]/gu, '')
  .trim()
  .replace(/\s+/g, '-');

let fence = null;
let fenceLine = 0;
const visible = [];
for (const [index, original] of text.split(/\r?\n/).entries()) {
  const lineNumber = index + 1;
  const line = original.replace(/<!--[\s\S]*?-->/g, '');
  const fenceMatch = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if (fence) {
    if (fenceMatch && fenceMatch[1][0] === fence.character && fenceMatch[1].length >= fence.length && !fenceMatch[2].trim()) fence = null;
    visible.push('');
    continue;
  }
  if (fenceMatch) {
    fence = { character: fenceMatch[1][0], length: fenceMatch[1].length };
    fenceLine = lineNumber;
    visible.push('');
    continue;
  }
  visible.push(line);

  const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
  if (heading) {
    if (!heading[2].trim()) add(errors, lineNumber, 'empty heading');
    const base = slug(heading[2]);
    const count = anchorCounts.get(base) || 0;
    anchorCounts.set(base, count + 1);
    anchors.add(count ? `${base}-${count}` : base);
  }
}
if (fence) add(errors, fenceLine, 'unclosed code fence');

const content = visible.join('\n').replace(/`[^`\n]*`/g, '');
const h1Count = (content.match(/^#\s+/gm) || []).length + (content.match(/<h1\b/gi) || []).length;
if (h1Count === 0) add(errors, 1, 'add one H1 product heading');
if (h1Count > 1) add(errors, 1, `found ${h1Count} H1 headings; keep one`);

if (/<iframe\b/i.test(content)) add(errors, 1, 'GitHub strips iframes; link to a standalone preview page instead');
if (/<script\b/i.test(content)) add(errors, 1, 'GitHub strips scripts; use a linked preview page');

const localTargets = [];
function checkTarget(rawTarget, lineNumber, kind, alt = null) {
  const target = decode(rawTarget.trim().replace(/^<|>$/g, ''));
  if (!target) { add(errors, lineNumber, `${kind} has an empty target`); return; }
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return;
  if (target.startsWith('#')) {
    localTargets.push({ target: decode(target), line: lineNumber });
    return;
  }
  const clean = target.split(/[?#]/, 1)[0];
  if (!clean) return;
  let decoded;
  try { decoded = decodeURIComponent(clean); } catch { add(errors, lineNumber, `invalid URL encoding in ${target}`); return; }
  const resolved = path.resolve(root, decoded);
  const relativeToRoot = path.relative(root, resolved);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    add(errors, lineNumber, `local ${kind} escapes the repository: ${target}`);
    return;
  }
  if (/preview\.html$/i.test(decoded)) add(warnings, lineNumber, 'GitHub renders repository HTML as source; link live previews to a static-host URL');
  if (!fs.existsSync(resolved)) add(errors, lineNumber, `missing local ${kind}: ${target}`);
  else if (fs.statSync(resolved).isFile() && /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(resolved)) {
    media.set(resolved, { line: lineNumber, target });
  }
  localTargets.push({ target: decode(target), line: lineNumber });
}

for (const [index, line] of visible.entries()) {
  const lineNumber = index + 1;
  for (const match of line.matchAll(/^ {0,3}\[[^\]^][^\]]*\]:\s*(?:<([^>\n]+)>|(\S+))/g)) {
    checkTarget(match[1] || match[2], lineNumber, 'link');
  }
  for (const match of line.matchAll(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g)) {
    checkTarget(match[2], lineNumber, 'image');
    if (!match[1].trim()) add(warnings, lineNumber, `image has empty alt text: ${match[2]}; keep this only for decoration`);
  }
  for (const match of line.matchAll(/(^|[^!])\[([^\]]+)\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g)) {
    checkTarget(match[3], lineNumber, 'link');
  }
  for (const match of line.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const src = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    const alt = tag.match(/\balt\s*=\s*["']([^"']*)["']/i)?.[1];
    if (!src) add(errors, lineNumber, 'HTML image is missing src');
    else {
      checkTarget(src, lineNumber, 'image', alt);
      if (alt === undefined) add(errors, lineNumber, 'HTML image is missing an alt attribute');
    }
  }
  for (const match of line.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>/gi)) {
    checkTarget(match[1], lineNumber, 'link');
  }
}

function dimensions(buffer) {
  if (buffer.length >= 24 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)];
  if (buffer.length >= 10 && ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))) return [buffer.readUInt16LE(6), buffer.readUInt16LE(8)];
  if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) { offset++; continue; }
      const marker = buffer[offset + 1];
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return [buffer.readUInt16BE(offset + 7), buffer.readUInt16BE(offset + 5)];
      }
      offset += 2 + buffer.readUInt16BE(offset + 2);
    }
  }
  return null;
}

let totalMediaBytes = 0;
for (const [asset, info] of media) {
  const bytes = fs.statSync(asset).size;
  totalMediaBytes += bytes;
  if (bytes > 5 * 1024 * 1024) add(errors, info.line, `image is larger than 5 MB: ${info.target}`);
  else if (bytes > 2 * 1024 * 1024) add(warnings, info.line, `image is larger than 2 MB: ${info.target}`);
  const buffer = fs.readFileSync(asset);
  const size = dimensions(buffer);
  if (size && (size[0] > 2400 || size[1] > 3000)) add(warnings, info.line, `large image dimensions ${size[0]}x${size[1]}: ${info.target}`);
  if (path.extname(asset).toLowerCase() === '.svg') {
    const svg = buffer.toString('utf8');
    if (!/<svg\b/i.test(svg)) add(errors, info.line, `invalid SVG: ${info.target}`);
    if (!/\bviewBox\s*=/.test(svg)) add(warnings, info.line, `SVG has no viewBox: ${info.target}`);
  }
}
if (totalMediaBytes > 8 * 1024 * 1024) add(warnings, 1, `README media totals ${(totalMediaBytes / 1024 / 1024).toFixed(1)} MB; reduce it`);

for (const [pattern, label] of [
  [/TO(?:DO):|FI(?:XME)/gi, 'unfinished marker'],
  [/Replace with|YOUR_[A-Z_]+|<your-/gi, 'placeholder text'],
  [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'private key material'],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}/, 'GitHub token pattern'],
  [/\b(?:api[_-]?key|token|secret|password)\s*[:=]\s*["'][^"'\s]{12,}["']/i, 'credential'],
]) {
  if (text.match(pattern)) add(errors, 1, `possible ${label}; review before publishing`);
}

for (const match of content.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)) anchors.add(decode(match[1]));

for (const item of localTargets) {
  if (!item.target.includes('#')) continue;
  const hash = decode(item.target.split('#')[1] || '');
  if (hash && !anchors.has(hash)) add(warnings, item.line, `heading anchor may not exist: #${hash}`);
}

const relative = path.relative(process.cwd(), file).split(path.sep).join('/');
console.log(`${relative}: ${h1Count} H1, ${media.size} local media asset(s), ${(totalMediaBytes / 1024).toFixed(0)} KB media`);
for (const warning of warnings) console.log(`WARN ${warning}`);
for (const error of errors) console.log(`FAIL ${error}`);
console.log(errors.length ? `${errors.length} error(s), ${warnings.length} warning(s)` : `Passed with ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
