#!/usr/bin/env node
/**
 * Acceptance-criteria traceability gate. Collects every AC id (AC-<capability>-<n>) declared
 * in current-truth specs (openspec/specs) and in active change deltas
 * (openspec/changes/<id>/specs), then asserts each id is referenced by at least
 * one test file. An AC with no covering test fails the build.
 *
 * Test files scanned: *_test.go, *.test.ts(x), *.spec.ts(x) under services/ and
 * apps/. See docs/testing.md and docs/agentic-workflow.md.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();

function walk(dir, pred) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.git') continue;
    const p = join(dir, entry);
    const s = statSync(p);
    if (s.isDirectory()) out.push(...walk(p, pred));
    else if (pred(p)) out.push(p);
  }
  return out;
}

// 1. Collect declared AC ids and where they were declared.
const specSources = [join(ROOT, 'openspec', 'specs'), join(ROOT, 'openspec', 'changes')];
const declared = new Map(); // AC id -> Set(files it was declared in)
for (const base of specSources) {
  // Skip the archive: those changes are already shipped and folded in.
  const files = walk(base, (p) => p.endsWith('spec.md') && !p.includes('/archive/'));
  for (const f of files) {
    const ids = readFileSync(f, 'utf8').match(/\bAC-[a-z][a-z-]*-\d+\b/g) ?? [];
    for (const id of ids) {
      if (!declared.has(id)) declared.set(id, new Set());
      declared.get(id).add(f);
    }
  }
}

if (declared.size === 0) {
  console.log('✓ AC traceability: no acceptance criteria declared yet.');
  process.exit(0);
}

// 2. Collect AC ids referenced in test files.
const isTest = (p) =>
  p.endsWith('_test.go') ||
  p.endsWith('.test.ts') ||
  p.endsWith('.test.tsx') ||
  p.endsWith('.spec.ts') ||
  p.endsWith('.spec.tsx');

const testFiles = [
  ...walk(join(ROOT, 'services'), isTest),
  ...walk(join(ROOT, 'apps'), isTest),
  ...walk(join(ROOT, 'packages'), isTest),
];

const referenced = new Set();
for (const f of testFiles) {
  const ids = readFileSync(f, 'utf8').match(/\bAC-[a-z][a-z-]*-\d+\b/g) ?? [];
  for (const id of ids) referenced.add(id);
}

// 3. Report untested ACs.
const missing = [...declared.keys()].filter((id) => !referenced.has(id)).sort();

if (missing.length > 0) {
  console.error('✖ AC traceability failed — these acceptance criteria have no test:\n');
  for (const id of missing) {
    const where = [...declared.get(id)].map((f) => f.replace(`${ROOT}/`, '')).join(', ');
    console.error(`  - ${id}  (declared in: ${where})`);
  }
  console.error(`\n${missing.length} untested AC(s). Add a test referencing the AC id.`);
  process.exit(1);
}

console.log(
  `✓ AC traceability passed (${declared.size} AC(s), ${testFiles.length} test file(s) scanned).`,
);
