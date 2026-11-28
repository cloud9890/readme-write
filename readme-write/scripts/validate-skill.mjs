#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
const skillFile = path.join(root, 'SKILL.md');
const errors = [];
const fail = (message) => errors.push(message);

if (!fs.existsSync(skillFile)) fail('SKILL.md is missing');
else {
  const text = fs.readFileSync(skillFile, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) fail('YAML frontmatter must start and end with ---');
  else {
    const frontmatter = match[1];
    const name = frontmatter.match(/^name:\s*(.+)$/m)?.[1]?.trim();
    const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim();
    if (!name || !/^[a-z0-9-]+$/.test(name)) fail('name must use lowercase letters, digits, and hyphens');
    if (name && name !== path.basename(root)) fail('folder name must match the name field');
    if (!description) fail('description is required');
    if (description && description.length > 1024) fail('description must be 1024 characters or fewer');
    if (description?.startsWith('>')) fail('description must be a single-line string');
  }
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
  if (body.split(/\r?\n/).length >= 500) fail('SKILL.md body must be under 500 lines');
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

if (fs.existsSync(root)) {
  for (const file of walk(root)) {
    if (/^(?:README|CHANGELOG|INSTALLATION_GUIDE)\.md$/i.test(path.basename(file))) fail(`extraneous file: ${path.relative(root, file)}`);
    if (/TO(?:DO):|FI(?:XME)/.test(fs.readFileSync(file, 'utf8'))) fail(`unfinished marker: ${path.relative(root, file)}`);
    if (path.extname(file) === '.mjs') {
      const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
      if (result.status !== 0) fail(`script syntax error in ${path.relative(root, file)}: ${result.stderr.trim()}`);
    }
  }
}

const requiredResources = [
  'references/art-direction.md',
  'references/copy.md',
  'references/previews.md',
  'references/snippets.md',
  'references/github.md',
  'references/quality.md',
  'scripts/capture.mjs',
  'scripts/make-preview.mjs',
  'scripts/verify.mjs',
  'scripts/validate-skill.mjs',
  'assets/live-preview.html',
];
for (const resource of requiredResources) {
  if (!fs.existsSync(path.join(root, resource))) fail(`required resource is missing: ${resource}`);
}

if (errors.length) {
  for (const error of errors) console.error(`FAIL ${error}`);
  process.exit(1);
}
console.log(`Skill valid: ${path.basename(root)}`);
