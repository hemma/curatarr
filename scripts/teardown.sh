#!/usr/bin/env bash
# Destroy a project's Fly resources: api, web, Postgres, and any leftover PR
# preview apps. DESTRUCTIVE and irreversible — the database goes with it.
# Account-level cleanup (Grafana, GitHub secrets, tokens) is manual by design;
# see docs/teardown.md.
#
# Usage:
#   ./scripts/teardown.sh <app-slug>         # interactive confirmation
#   ./scripts/teardown.sh <app-slug> --yes   # non-interactive
set -euo pipefail

SLUG="${1:-}"
ASSUME_YES="${2:-}"

if [ -z "$SLUG" ]; then
  echo "usage: $0 <app-slug> [--yes]" >&2
  exit 2
fi

if ! command -v flyctl >/dev/null 2>&1; then
  echo "flyctl not found — install it and 'flyctl auth login' first." >&2
  exit 1
fi

# Fixed apps + any preview apps discovered from `flyctl apps list`.
FIXED_APPS=("${SLUG}-api" "${SLUG}-web" "${SLUG}-db")
PREVIEW_APPS=()
if flyctl apps list 2>/dev/null | grep -Eq "${SLUG}-(api|web)-pr-"; then
  while read -r name; do
    [ -n "$name" ] && PREVIEW_APPS+=("$name")
  done < <(flyctl apps list 2>/dev/null | awk '{print $1}' | grep -E "^${SLUG}-(api|web)-pr-" || true)
fi

ALL_APPS=("${FIXED_APPS[@]}" "${PREVIEW_APPS[@]}")

echo "About to DESTROY these Fly apps (includes the database — data is lost):"
for a in "${ALL_APPS[@]}"; do echo "  - $a"; done
echo

if [ "$ASSUME_YES" != "--yes" ]; then
  read -r -p "Type the app slug ('${SLUG}') to confirm: " reply
  if [ "$reply" != "$SLUG" ]; then
    echo "Aborted."
    exit 1
  fi
fi

for a in "${ALL_APPS[@]}"; do
  echo "==> destroying $a"
  flyctl apps destroy "$a" --yes || echo "  (skip: $a not found or already gone)"
done

echo
echo "Fly resources destroyed. Remaining MANUAL steps (see docs/teardown.md):"
echo "  - flyctl tokens revoke <id>   # revoke the CI deploy token"
echo "  - delete the Grafana Cloud stack"
echo "  - delete GitHub env/preview secrets; archive or delete the repo"
echo "  - remove DNS records"
echo "  - update the Teardown section of PROJECT.md"
