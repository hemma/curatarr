#!/usr/bin/env bash
# One-time rename after creating a project from this template.
#
# Usage: ./scripts/bootstrap.sh <go-module-base> <app-slug>
#   <go-module-base>  e.g. github.com/acme/coolthing
#   <app-slug>        e.g. coolthing   (used for Fly app names: coolthing-api, coolthing-web)
#
# Replaces the template's Go module path and Fly app placeholders. Review the
# diff before committing. Idempotent-ish: safe to re-run.
set -euo pipefail

OLD_MODULE="github.com/hemma/agentic-base-template"
NEW_MODULE="${1:?need go module base, e.g. github.com/acme/coolthing}"
APP_SLUG="${2:?need app slug, e.g. coolthing}"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Rewriting Go module path: $OLD_MODULE -> $NEW_MODULE"
# All Go files + go.mod + docs referencing the module path.
grep -rl --binary-files=without-match "$OLD_MODULE" \
  --include='*.go' --include='go.mod' --include='*.md' . \
  | while read -r f; do
      sed -i "s|$OLD_MODULE|$NEW_MODULE|g" "$f"
    done

echo "Setting Fly app names: ${APP_SLUG}-api / ${APP_SLUG}-web"
# Covers the prod fly configs and the per-PR preview workflow.
grep -rl "CHANGEME-" infra/fly .github/workflows \
  | while read -r f; do
      sed -i "s|CHANGEME-api|${APP_SLUG}-api|g; s|CHANGEME-web|${APP_SLUG}-web|g" "$f"
    done

echo
echo "Done. Next:"
echo "  1) go work sync && (cd services/api && go build ./...)"
echo "  2) npm install"
echo "  3) lefthook install"
echo "  4) Edit openspec/project.md and README.md for your project."
echo "  5) Review 'git diff' before committing."
echo
echo "Then do the MANUAL setup (accounts, tokens, secrets):"
echo "  → docs/bootstrap-checklist.md"
echo "  → record what you set up in PROJECT.md"
