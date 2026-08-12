#!/usr/bin/env node
/**
 * Syncs GitHub-held secrets and variables to a Fly app, so GitHub is the single
 * source of truth and nothing sensitive lives in the repo. Called by the deploy
 * workflow with the full GitHub `secrets` and `vars` contexts serialized as
 * JSON.
 *
 * Naming convention:
 *   - a GitHub *secret*   named  APP_SECRET_<NAME>  ->  Fly secret  <NAME>
 *   - a GitHub *variable* named  APP_VAR_<NAME>     ->  Fly secret  <NAME>
 * Control secrets (FLY_API_TOKEN, FLY_ORG, GITHUB_TOKEN, ...) have no prefix and
 * are therefore ignored — they never reach the app.
 *
 * Values are piped to `flyctl secrets import` via stdin (never placed on the
 * command line) and staged with --stage, so the deploy that follows releases
 * them without a separate restart. Values are single-line.
 *
 * Env:
 *   SECRETS_JSON  JSON object of the GitHub `secrets` context (toJSON(secrets))
 *   VARS_JSON     JSON object of the GitHub `vars` context    (toJSON(vars))
 *   FLY_CONFIG    path to the target fly.toml
 */
import { spawnSync } from 'node:child_process';

const secrets = JSON.parse(process.env.SECRETS_JSON || '{}');
const vars = JSON.parse(process.env.VARS_JSON || '{}');
const config = process.env.FLY_CONFIG;

if (!config) {
  console.error('FLY_CONFIG is required');
  process.exit(1);
}

const collect = (obj, prefix) =>
  Object.entries(obj)
    .filter(([k]) => k.startsWith(prefix))
    .map(([k, v]) => [k.slice(prefix.length), v]);

const entries = [...collect(secrets, 'APP_SECRET_'), ...collect(vars, 'APP_VAR_')].filter(
  ([, v]) => v !== undefined && v !== null && v !== '',
);

if (entries.length === 0) {
  console.log('No APP_SECRET_* / APP_VAR_* entries to sync — nothing to do.');
  process.exit(0);
}

// Log key names only; never values.
console.log(
  `Syncing ${entries.length} key(s) to Fly (${config}): ${entries.map(([k]) => k).join(', ')}`,
);

const stdin = `${entries.map(([k, v]) => `${k}=${v}`).join('\n')}\n`;
const res = spawnSync('flyctl', ['secrets', 'import', '--stage', '--config', config], {
  input: stdin,
  stdio: ['pipe', 'inherit', 'inherit'],
});

if (res.error) {
  console.error(`Failed to run flyctl: ${res.error.message}`);
  process.exit(1);
}
process.exit(res.status ?? 1);
