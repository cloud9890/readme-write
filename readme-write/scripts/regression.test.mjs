import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import vm from 'node:vm';

const skillRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(script, args, cwd = skillRoot) {
  return spawnSync(process.execPath, [path.join(skillRoot, 'scripts', script), ...args], {
    cwd,
    encoding: 'utf8',
  });
}

function tempDirectory(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-write-test-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return directory;
}

test('make-preview rejects access tokens in URL fragments', (t) => {
  const directory = tempDirectory(t);
  fs.writeFileSync(path.join(directory, 'preview.png'), 'fixture');
  const result = run('make-preview.mjs', [
    '--app', 'https://example.com/#access_token=secretvalue',
    '--title', 'Preview',
    '--shot', 'preview.png',
    '--out', path.join(directory, 'preview.html'),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /fragment|credentials|signatures/i);
});

test('make-preview rejects camelCase credential parameters', (t) => {
  const directory = tempDirectory(t);
  fs.writeFileSync(path.join(directory, 'preview.png'), 'fixture');
  const result = run('make-preview.mjs', [
    '--app', 'https://example.com/?authToken=secretvalue',
    '--title', 'Preview',
    '--shot', 'preview.png',
    '--out', path.join(directory, 'preview.html'),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /credentials|signatures/i);
});

test('make-preview rejects private keys in query parameters', (t) => {
  const directory = tempDirectory(t);
  fs.writeFileSync(path.join(directory, 'preview.png'), 'fixture');
  const result = run('make-preview.mjs', [
    '--app', 'https://example.com/?privateKey=topsecret',
    '--title', 'Preview',
    '--shot', 'preview.png',
    '--out', path.join(directory, 'preview.html'),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /credentials|signatures/i);
});

test('make-preview rejects private keys in URL fragments', (t) => {
  const directory = tempDirectory(t);
  fs.writeFileSync(path.join(directory, 'preview.png'), 'fixture');
  const result = run('make-preview.mjs', [
    '--app', 'https://example.com/#private_key=topsecret',
    '--title', 'Preview',
    '--shot', 'preview.png',
    '--out', path.join(directory, 'preview.html'),
  ]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /fragment|credentials|signatures/i);
});

test('verify rejects local links that escape the README repository', (t) => {
  const directory = tempDirectory(t);
  const repository = path.join(directory, 'repo');
  fs.mkdirSync(repository);
  fs.writeFileSync(path.join(directory, 'outside.png'), 'fixture');
  fs.writeFileSync(path.join(repository, 'README.md'), '# Fixture\n\n[Outside](../outside.png)\n');

  const result = run('verify.mjs', ['README.md'], repository);

  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /outside|escape|repository/i);
});

test('verify rejects reference-style links that escape the README repository', (t) => {
  const directory = tempDirectory(t);
  const repository = path.join(directory, 'repo');
  fs.mkdirSync(repository);
  fs.writeFileSync(path.join(directory, 'outside.png'), 'fixture');
  fs.writeFileSync(path.join(repository, 'README.md'), '# Fixture\n\n[Outside][ref]\n\n[ref]: ../outside.png\n');

  const result = run('verify.mjs', ['README.md'], repository);

  assert.notEqual(result.status, 0);
  assert.match(result.stdout, /outside|escape|repository/i);
});

test('live preview keeps the screenshot fallback open with a live app', () => {
  const template = fs.readFileSync(path.join(skillRoot, 'assets', 'live-preview.html'), 'utf8');
  const scripts = [...template.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
  const behavior = scripts.at(-1);
  const elements = new Map();
  const element = (id, values = {}) => {
    const node = { textContent: '', hidden: false, open: true, ...values };
    elements.set(id, node);
    return node;
  };

  element('preview-config', {
    textContent: JSON.stringify({
      app: 'https://example.com/',
      title: 'Preview',
      shot: 'preview.png',
      note: 'Preview note',
    }),
  });
  element('preview-title');
  element('preview-title-footer');
  element('preview-note');
  element('live-panel', { hidden: true });
  element('fallback-panel', { open: true });
  element('fallback-image', { hidden: true });
  element('open-app', { hidden: true, href: '#' });
  element('app-frame', { title: '', src: 'about:blank' });
  element('app-address');

  const document = {
    title: '',
    getElementById: (id) => elements.get(id),
  };
  vm.runInNewContext(behavior, { document, URL });

  assert.equal(elements.get('live-panel').hidden, false);
  assert.equal(elements.get('fallback-panel').open, true);
  assert.equal(elements.get('fallback-panel').hidden, false);
});

test('capture diagnostics redact Unix home paths and cookie headers', () => {
  const source = fs.readFileSync(path.join(skillRoot, 'scripts', 'capture.mjs'), 'utf8');
  const helpers = source.slice(source.indexOf('function safeUrl'), source.indexOf('let browser;'));
  const context = {};
  vm.runInNewContext(`${helpers}\nthis.safeText = safeText;`, context);

  const redacted = context.safeText('Failed /home/alice/private/file.txt Cookie: session=secretvalue');

  assert.equal(redacted.includes('/home/alice/private/file.txt'), false);
  assert.equal(redacted.includes('session=secretvalue'), false);
  assert.match(redacted, /\[local-path\]/);
  assert.match(redacted, /\[redacted-credential\]/);
});

test('capture diagnostics redact JSON credentials, authorization headers, and GitHub PATs', () => {
  const source = fs.readFileSync(path.join(skillRoot, 'scripts', 'capture.mjs'), 'utf8');
  const helpers = source.slice(source.indexOf('function safeUrl'), source.indexOf('let browser;'));
  const context = {};
  vm.runInNewContext(`${helpers}\nthis.safeText = safeText;`, context);

  const redacted = context.safeText('{"password":"topsecret"} Authorization: Basic dXNlcjpwYXNz github_pat_1234567890abcdefghijklmnopqrstuvwxyz');

  assert.equal(redacted.includes('topsecret'), false);
  assert.equal(redacted.includes('dXNlcjpwYXNz'), false);
  assert.equal(redacted.includes('github_pat_1234567890abcdefghijklmnopqrstuvwxyz'), false);
  assert.match(redacted, /\[redacted-credential\]/);
  assert.match(redacted, /\[redacted-token\]/);
});

test('capture redacts private data in fatal error output', (t) => {
  const directory = tempDirectory(t);
  const outputFile = path.join(directory, 'owner@example.com');
  fs.writeFileSync(outputFile, 'fixture');

  const result = run('capture.mjs', [
    'https://example.com/',
    '--out', outputFile,
  ]);

  assert.notEqual(result.status, 0);
  assert.equal(result.stderr.includes('owner@example.com'), false);
  assert.match(result.stderr, /\[(?:email|local-path|redacted-credential|redacted-token)\]/);
});

test('capture redacts private data in validation errors', (t) => {
  const directory = tempDirectory(t);
  const actionsFile = path.join(directory, 'owner@example.com');

  const result = run('capture.mjs', [
    'https://example.com/',
    '--actions', actionsFile,
  ]);

  assert.notEqual(result.status, 0);
  assert.equal(result.stderr.includes('owner@example.com'), false);
  assert.match(result.stderr, /\[(?:email|local-path|redacted-credential|redacted-token)\]/);
});
