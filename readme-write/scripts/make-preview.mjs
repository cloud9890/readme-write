#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const usage = `usage: node make-preview.mjs --app <http-url> [options]
  --title <text>              Preview title (default: Live preview)
  --shot <relative-image>     Required screenshot path relative to the output HTML file
  --note <text>               Intro note
  --out <file.html>           Output path (default: docs/preview.html)`;

function fail(message) {
  console.error(`make-preview: ${message}`);
  process.exit(1);
}

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log(usage);
  process.exit(args.length ? 0 : 1);
}
const valued = new Set(['--app', '--title', '--shot', '--note', '--out']);
const option = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i === -1 ? fallback : args[i + 1];
};
const app = option('--app', '');
const title = option('--title', 'Live preview');
const shot = option('--shot', '');
const note = option('--note', 'Explore the running app below. If this site blocks embedded previews, use the screenshot fallback or open the app directly.');
const output = path.resolve(option('--out', 'docs/preview.html'));

let parsed;
try { parsed = new URL(app); } catch { fail('--app must be a valid absolute URL'); }
if (!['http:', 'https:'].includes(parsed.protocol)) fail('--app must use HTTP or HTTPS');
if (parsed.username || parsed.password) fail('do not put credentials in the app URL');
const sensitiveParameter = /(?:^|[_-])(?:token|access_token|refresh_token|api_key|apikey|secret|password|private_key|signature|sig|credential|auth|code)(?:$|[_-])|^x-(?:amz|goog)-/i;
const checkParameters = (params, location) => {
  for (const key of params.keys()) {
    const normalized = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2');
    if (sensitiveParameter.test(normalized)) fail(`do not put credentials or signatures in ${location}: ${key}`);
  }
};
checkParameters(parsed.searchParams, 'URL parameters');
const fragment = parsed.hash.includes('?')
  ? parsed.hash.slice(parsed.hash.indexOf('?') + 1)
  : parsed.hash.slice(1);
if (fragment) checkParameters(new URLSearchParams(fragment), 'URL fragment');
if (!title.trim() || title.length > 120) fail('--title must contain 1 to 120 characters');
if (!shot) fail('--shot is required so the preview always has a static fallback');
if (path.isAbsolute(shot) || /^[A-Za-z]:[\\/]/.test(shot) || /^[a-z][a-z0-9+.-]*:/i.test(shot) || shot.split(/[\\/]/).includes('..')) {
  fail('--shot must be a repository-relative path without parent traversal');
}
const shotPath = path.resolve(path.dirname(output), shot);
if (!fs.existsSync(shotPath) || !fs.statSync(shotPath).isFile()) fail(`screenshot fallback not found: ${shotPath}`);

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const templatePath = path.join(skillRoot, 'assets', 'live-preview.html');
const template = fs.readFileSync(templatePath, 'utf8');
const config = JSON.stringify({ app: parsed.href, title: title.trim(), shot, note }).replace(/</g, '\\u003c');
const pattern = /(<script type="application\/json" id="preview-config">)[\s\S]*?(<\/script>)/;
if (!pattern.test(template)) fail('preview template is missing its configuration block');
const html = template.replace(pattern, `$1${config}$2`);

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, html);
console.log(`Saved ${path.relative(process.cwd(), output).split(path.sep).join('/')}`);
console.log('Publish this page and its assets to a static host, then link the hosted URL. GitHub renders repository HTML files as source.');
