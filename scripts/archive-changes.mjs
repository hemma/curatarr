#!/usr/bin/env node
/**
 * Archive-on-merge. For each ACTIVE change whose tasks.md has every checkbox
 * checked, this:
 *   1. Folds its spec delta(s) into current truth (openspec/specs):
 *        - ADDED capability spec that doesn't exist yet  -> created.
 *        - ADDED requirement in an existing capability     -> appended.
 *        - MODIFIED / REMOVED requirements                 -> flagged for a
 *          human/agent /archive pass (not auto-merged, to avoid corrupting
 *          truth) but the change is still archived.
 *   2. Moves the change dir to openspec/changes/archive/<date>-<id>.
 *
 * Prints what it did; the workflow commits the result. Run locally as a dry-run
 * with --dry. See docs/agentic-workflow.md.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry');
const CHANGES = join(ROOT, 'openspec', 'changes');
const SPECS = join(ROOT, 'openspec', 'specs');
const ARCHIVE = join(CHANGES, 'archive');
const today = new Date().toISOString().slice(0, 10);

function activeChanges() {
  if (!existsSync(CHANGES)) return [];
  return readdirSync(CHANGES)
    .filter((n) => !['templates', 'archive'].includes(n))
    .filter((n) => statSync(join(CHANGES, n)).isDirectory());
}

function isComplete(id) {
  const tasks = join(CHANGES, id, 'tasks.md');
  if (!existsSync(tasks)) return false;
  const body = readFileSync(tasks, 'utf8');
  const unchecked = (body.match(/^- \[ \]/gim) ?? []).length;
  const total = (body.match(/^- \[[ xX]\]/gim) ?? []).length;
  return total > 0 && unchecked === 0;
}

function deltaSpecFiles(id) {
  const dir = join(CHANGES, id, 'specs');
  if (!existsSync(dir)) return [];
  const out = [];
  for (const cap of readdirSync(dir)) {
    const f = join(dir, cap, 'spec.md');
    if (existsSync(f)) out.push({ capability: cap, file: f });
  }
  return out;
}

const warnings = [];

function fold(id) {
  for (const { capability, file } of deltaSpecFiles(id)) {
    const delta = readFileSync(file, 'utf8');
    const target = join(SPECS, capability, 'spec.md');

    if (/^##\s+(MODIFIED|REMOVED)\b/im.test(delta)) {
      warnings.push(
        `change "${id}" capability "${capability}" has MODIFIED/REMOVED requirements — fold these into current truth manually or with the /archive command.`,
      );
    }

    const added = delta.replace(/^##\s+ADDED\s+/gim, '## ');
    if (!existsSync(target)) {
      if (!DRY) {
        mkdirSync(join(SPECS, capability), { recursive: true });
        writeFileSync(target, `# Capability: ${capability}\n\n${stripDeltaHeader(added)}`);
      }
      console.log(`  + created current truth: openspec/specs/${capability}/spec.md`);
    } else {
      if (!DRY) {
        const addedReqs = extractRequirements(added);
        if (addedReqs.trim())
          writeFileSync(target, `${readFileSync(target, 'utf8')}\n${addedReqs}`);
      }
      console.log(`  ~ appended ADDED requirements to openspec/specs/${capability}/spec.md`);
    }
  }
}

function stripDeltaHeader(md) {
  // Drop the leading "# Spec delta: ..." title and any leading blockquote note.
  return md
    .replace(/^#\s+Spec delta:.*$/im, '')
    .replace(/^>.*$/gim, '')
    .trim();
}

function extractRequirements(md) {
  // Keep only "## Requirement:" sections (the ADDED ones, header already
  // normalised) for appending to an existing capability spec.
  const parts = md.split(/^(?=##\s+Requirement:)/im).filter((p) => /^##\s+Requirement:/i.test(p));
  return parts.join('\n');
}

let archived = 0;
for (const id of activeChanges()) {
  if (!isComplete(id)) {
    console.log(`- skip "${id}" (unchecked tasks)`);
    continue;
  }
  console.log(`archiving "${id}":`);
  fold(id);
  const dest = join(ARCHIVE, `${today}-${basename(id)}`);
  if (!DRY) {
    mkdirSync(ARCHIVE, { recursive: true });
    try {
      renameSync(join(CHANGES, id), dest);
    } catch {
      cpSync(join(CHANGES, id), dest, { recursive: true });
    }
  }
  console.log(`  → moved to openspec/changes/archive/${today}-${basename(id)}`);
  archived++;
}

for (const w of warnings) console.warn(`! ${w}`);
console.log(`\n${DRY ? '[dry-run] ' : ''}archived ${archived} change(s).`);
