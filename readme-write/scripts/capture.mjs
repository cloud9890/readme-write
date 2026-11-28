#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const usage = `usage: node capture.mjs <http-url> [options]
  --out <dir>                 Asset directory (default: docs/assets)
  --name <name>               File stem (default: preview)
  --preset desktop|wide|mobile
  --full-page
  --selector <css>
  --wait <ms>                 Settle time after actions (default: 1500)
  --theme light|dark
  --actions <file.json>
  --record <seconds>
  --storage-state <file.json>
  --tooling <directory>         Isolated folder containing Playwright`;

function fail(message) {
  console.error(`capture: ${safeText(message)}`);
  process.exit(1);
}

const args = process.argv.slice(2);
if (!args.length || args.includes('--help') || args.includes('-h')) {
  console.log(usage);
  process.exit(args.length ? 0 : 1);
}
const valued = new Set(['--out', '--name', '--preset', '--selector', '--wait', '--theme', '--actions', '--record', '--storage-state', '--tooling']);
const url = args.find((arg, i) => !arg.startsWith('-') && !valued.has(args[i - 1]));
const option = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i === -1 ? fallback : args[i + 1];
};
if (!url) fail('a URL is required');

let parsed;
try { parsed = new URL(url); } catch { fail('enter a valid absolute URL'); }
if (!['http:', 'https:'].includes(parsed.protocol)) fail('only HTTP and HTTPS URLs are supported');

const outDir = path.resolve(option('--out', 'docs/assets'));
const name = option('--name', 'preview');
const preset = option('--preset', 'desktop');
const wait = Number(option('--wait', '1500'));
const recordSeconds = option('--record', null) === null ? null : Number(option('--record', '0'));
const selector = option('--selector', null);
const theme = option('--theme', 'light');
const actionsFile = option('--actions', null);
const storageState = option('--storage-state', null);
const tooling = option('--tooling', null);

if (!/^[a-z0-9][a-z0-9_-]*$/i.test(name)) fail('--name must contain only letters, numbers, underscores, and hyphens');
if (!['desktop', 'wide', 'mobile'].includes(preset)) fail('--preset must be desktop, wide, or mobile');
if (!['light', 'dark'].includes(theme)) fail('--theme must be light or dark');
if (!Number.isFinite(wait) || wait < 0 || wait > 60000) fail('--wait must be between 0 and 60000 ms');
if (recordSeconds !== null && (!Number.isFinite(recordSeconds) || recordSeconds <= 0 || recordSeconds > 60)) fail('--record must be between 1 and 60 seconds');
if (actionsFile && !fs.existsSync(actionsFile)) fail(`actions file not found: ${actionsFile}`);
if (storageState && !fs.existsSync(storageState)) fail(`storage state not found: ${storageState}`);

let actions = [];
if (actionsFile) {
  try { actions = JSON.parse(fs.readFileSync(actionsFile, 'utf8')); } catch { fail(`invalid JSON in ${actionsFile}`); }
  if (!Array.isArray(actions)) fail('the actions file must contain a JSON array');
}

const dimensions = {
  desktop: { width: 1440, height: 900 },
  wide: { width: 1600, height: 1000 },
  mobile: { width: 390, height: 844 },
}[preset];

async function loadPlaywright() {
  const base = tooling ? path.resolve(tooling) : process.cwd();
  const req = createRequire(path.join(base, 'package.json'));
  for (const dependency of ['playwright', 'playwright-core']) {
    try {
      const resolved = req.resolve(dependency);
      return await import(pathToFileURL(resolved).href);
    } catch {}
  }
  fail('Playwright not found. Install it in the project or a temporary tooling directory, then run from there.');
}

function cachedChromiums() {
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ].filter(Boolean);
  const executables = [];
  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    const dirs = fs.readdirSync(root).filter((entry) => /^chromium-\d+/.test(entry)).sort().reverse();
    for (const dir of dirs) {
      for (const rel of [
        'chrome-win64/chrome.exe', 'chrome-win/chrome.exe', 'chrome-linux64/chrome', 'chrome-linux/chrome',
        'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium',
        'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        'chrome-mac-x64/Chromium.app/Contents/MacOS/Chromium',
        'chrome-linux-arm64/chrome',
      ]) {
        const executable = path.join(root, dir, rel);
        if (fs.existsSync(executable)) executables.push(executable);
      }
    }
  }
  return executables;
}

async function launchBrowser(playwright) {
  const chromium = playwright.chromium || playwright.default?.chromium;
  const options = { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
  try { return await chromium.launch(options); } catch {}
  for (const executablePath of cachedChromiums()) {
    try { return await chromium.launch({ ...options, executablePath }); } catch {}
  }
  for (const channel of ['chrome', 'msedge']) {
    try { return await chromium.launch({ ...options, channel }); } catch {}
  }
  fail('no Chromium, Chrome, or Edge found. Run: npx playwright install chromium');
}

async function performActions(page, steps) {
  for (const [index, step] of steps.entries()) {
    if (!step || typeof step !== 'object') fail(`action ${index + 1} must be an object`);
    switch (step.action) {
      case 'click':
        if (!step.selector) fail(`action ${index + 1}: click requires a selector`);
        await page.locator(step.selector).first().click({ timeout: 10000 });
        break;
      case 'fill':
        if (!step.selector || typeof step.text !== 'string') fail(`action ${index + 1}: fill requires selector and text`);
        await page.locator(step.selector).first().fill(step.text, { timeout: 10000 });
        break;
      case 'press':
        if (!step.selector || !step.key) fail(`action ${index + 1}: press requires selector and key`);
        await page.locator(step.selector).first().press(step.key, { timeout: 10000 });
        break;
      case 'goto': {
        let target;
        try { target = new URL(step.url, page.url()); } catch { fail(`action ${index + 1}: invalid URL`); }
        if (!['http:', 'https:'].includes(target.protocol)) fail(`action ${index + 1}: only HTTP and HTTPS URLs are supported`);
        await page.goto(target.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
        break;
      }
      case 'wait':
        await page.waitForTimeout(Math.max(0, Math.min(60000, Number(step.ms) || 0)));
        break;
      case 'scroll':
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Number(step.y) || 0);
        break;
      default:
        fail(`action ${index + 1}: unsupported action "${step.action}"`);
    }
  }
}

function safeUrl(value) {
  try {
    const parsedUrl = new URL(value);
    return `${parsedUrl.origin}${parsedUrl.pathname}`.replace(/[A-Za-z]:\\[^\s]+/g, '[local-path]');
  } catch { return '[unparsed URL]'; }
}

function safeText(value) {
  return String(value)
    .replace(/https?:\/\/[^\s"'<>]+/gi, (match) => safeUrl(match))
    .replace(/\b(?:bearer\s+)[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [redacted]')
    .replace(/\b(?:authorization|proxy-authorization)\s*:\s*(?:Basic|Bearer)?\s*[A-Za-z0-9._~+/-]+=*/gi, '[redacted-credential]')
    .replace(/\b(?:gh[pousr]_|github_pat_|sk-)[A-Za-z0-9_-]{12,}/g, '[redacted-token]')
    .replace(/["']?(?:api[_-]?key|token|secret|password|private[_-]?key|client[_-]?secret)["']?\s*[:=]\s*["']?[^\s,"';]+["']?/gi, '[redacted-credential]')
    .replace(/\b(?:cookie|set-cookie)\s*:\s*[^\r\n,;]+/gi, '[redacted-credential]')
    .replace(/[A-Za-z]:\\[^\s]+/g, '[local-path]')
    .replace(/\/(?:home|Users)\/[^\s"'<>]+/g, '[local-path]')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[email]');
}

let browser;
let context;
let tempDir;
try {
  fs.mkdirSync(outDir, { recursive: true });
  const playwright = await loadPlaywright();
  browser = await launchBrowser(playwright);
  tempDir = recordSeconds ? fs.mkdtempSync(path.join(outDir, '.capture-')) : null;
  context = await browser.newContext({
    viewport: dimensions,
    deviceScaleFactor: 1,
    isMobile: preset === 'mobile',
    hasTouch: preset === 'mobile',
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: theme,
    reducedMotion: 'no-preference',
    storageState: storageState || undefined,
    recordVideo: recordSeconds ? { dir: tempDir, size: dimensions } : undefined,
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text().slice(0, 500)); });
  page.on('pageerror', (error) => pageErrors.push(error.message.slice(0, 500)));
  page.on('requestfailed', (request) => failedRequests.push({ url: request.url().slice(0, 500), reason: request.failure()?.errorText || 'failed' }));

  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
  await performActions(page, actions);
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(wait);

  const screenshotPath = path.join(outDir, `${name}.png`);
  const target = selector ? page.locator(selector).first() : page;
  await target.screenshot({
    path: screenshotPath,
    fullPage: !selector && args.includes('--full-page'),
    animations: 'disabled',
    caret: 'hide',
    scale: 'css',
    timeout: 30000,
  });

  const rawVideo = recordSeconds ? await page.video().path() : null;
  if (recordSeconds) await page.waitForTimeout(recordSeconds * 1000);
  await context.close();
  context = null;

  let videoPath = null;
  if (rawVideo) {
    videoPath = path.join(outDir, `${name}.webm`);
    fs.renameSync(rawVideo, videoPath);
  }

  const relative = (file) => path.relative(process.cwd(), file).split(path.sep).join('/');
  const issueCount = consoleErrors.length + pageErrors.length + failedRequests.length;
  let diagnosticsPath = null;
  if (issueCount) {
    diagnosticsPath = path.join(os.tmpdir(), 'readme-write-capture', `${name}-${Date.now()}.json`);
    fs.mkdirSync(path.dirname(diagnosticsPath), { recursive: true });
    fs.writeFileSync(diagnosticsPath, JSON.stringify({
      capturedAt: new Date().toISOString(),
      consoleErrors: consoleErrors.map(safeText),
      pageErrors: pageErrors.map(safeText),
      failedRequests: failedRequests.map((request) => ({ url: safeUrl(request.url), reason: safeText(request.reason) })),
    }, null, 2));
  }
  const manifest = {
    name,
    preset,
    viewport: dimensions,
    theme,
    fullPage: !selector && args.includes('--full-page'),
    selector,
    capturedAt: new Date().toISOString(),
    source: ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname) ? 'local app' : 'remote app',
    screenshot: relative(screenshotPath),
    screenshotBytes: fs.statSync(screenshotPath).size,
    video: videoPath ? relative(videoPath) : null,
    videoBytes: videoPath ? fs.statSync(videoPath).size : null,
    json: relative(path.join(outDir, `${name}.json`)),
    consoleErrorCount: consoleErrors.length,
    pageErrorCount: pageErrors.length,
    failedRequestCount: failedRequests.length,
  };
  fs.writeFileSync(path.join(outDir, `${name}.json`), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Saved ${manifest.screenshot} (${dimensions.width}x${dimensions.height}, ${Math.round(manifest.screenshotBytes / 1024)} KB)`);
  if (videoPath) console.log(`Saved ${manifest.video} (${Math.round(manifest.videoBytes / 1024)} KB)`);
  console.log(issueCount ? `Review ${manifest.json}: ${issueCount} browser issue(s). Private diagnostics: ${diagnosticsPath}` : 'No browser errors or failed requests captured.');
} catch (error) {
  console.error(`capture: ${safeText(error?.message || String(error))}`);
  process.exitCode = 1;
} finally {
  if (context) await context.close().catch(() => {});
  if (browser) await browser.close().catch(() => {});
  if (tempDir && fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
}
