#!/usr/bin/env node
/**
 * Validates the structure of OpenSpec change proposals. Enforces that every
 * ACTIVE change (openspec/changes/<id>, excluding templates/ and archive/) has:
 *   - proposal.md
 *   - tasks.md
 *   - at least one spec delta (specs/<capability>/spec.md) with >= 1 acceptance
 *     criterion in the "AC-<n>" format.
 *
 * Also sanity-checks current-truth specs under openspec/specs. Exit non-zero on
 * any violation. See docs/agentic-workflow.md.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const CHANGES = join(ROOT, 'openspec', 'changes');
const SPECS = join(ROOT, 'openspec', 'specs');
// AC ids are capability-namespaced: AC-<capability>-<n> (see openspec/README.md).
// The prefix keeps ids globally unique so the traceability gate maps each to its
// own test.
const AC_RE = /\bAC-[a-z][a-z-]*-\d+\b/;
const AC_RE_G = /\bAC-[a-z][a-z-]*-\d+\b/g;
// A bare, unqualified AC-<n> (no capability prefix) is rejected: it re-introduces
// the cross-capability collision the prefix exists to prevent.
const BARE_AC_RE_G = /\bAC-\d+\b/g;

const errors = [];

function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function activeChangeDirs() {
  if (!existsSync(CHANGES)) return [];
  return readdirSync(CHANGES)
    .filter((name) => !['templates', 'archive'].includes(name))
    .map((name) => join(CHANGES, name))
    .filter((p) => statSync(p).isDirectory());
}

function validateChange(dir) {
  const id = dir.split('/').pop();
  if (!existsSync(join(dir, 'proposal.md'))) {
    errors.push(`change "${id}": missing proposal.md`);
  }
  if (!existsSync(join(dir, 'tasks.md'))) {
    errors.push(`change "${id}": missing tasks.md`);
  }

  const specFiles = walk(join(dir, 'specs')).filter((f) => f.endsWith('spec.md'));
  if (specFiles.length === 0) {
    errors.push(`change "${id}": no spec delta under specs/**/spec.md`);
    return;
  }
  let acCount = 0;
  for (const f of specFiles) {
    const body = readFileSync(f, 'utf8');
    acCount += (body.match(AC_RE_G) ?? []).length;
    for (const bad of body.match(BARE_AC_RE_G) ?? []) {
      errors.push(
        `change "${id}": unqualified AC id "${bad}" in ${f.replace(`${ROOT}/`, '')} — use AC-<capability>-<n>`,
      );
    }
  }
  if (acCount === 0) {
    errors.push(`change "${id}": spec delta has no acceptance criteria (AC-<capability>-<n>)`);
  }
}

function validateCurrentTruth() {
  const specFiles = walk(SPECS).filter((f) => f.endsWith('spec.md'));
  for (const f of specFiles) {
    const body = readFileSync(f, 'utf8');
    if (!/^#\s*Capability:/m.test(body) && !/^#\s/m.test(body)) {
      errors.push(`spec "${f}": missing a top-level heading`);
    }
    if (!AC_RE.test(body)) {
      errors.push(`spec "${f}": no acceptance criteria (AC-<capability>-<n>) found`);
    }
    for (const bad of body.match(BARE_AC_RE_G) ?? []) {
      errors.push(`spec "${f}": unqualified AC id "${bad}" — use AC-<capability>-<n>`);
    }
  }
}

const changes = activeChangeDirs();
for (const dir of changes) validateChange(dir);
validateCurrentTruth();

if (errors.length > 0) {
  console.error('✖ Spec validation failed:\n');
  for (const e of errors) console.error(`  - ${e}`);
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}

console.log(`✓ Spec validation passed (${changes.length} active change(s), current truth OK).`);
