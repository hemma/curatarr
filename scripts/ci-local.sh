#!/usr/bin/env bash
#
# Local mirror of the PR-check workflows (ci.yml, spec-check.yml, and — with
# --security — security.yml). Run this when CI is switched off (repo variable
# RUN_CI=false, e.g. out of Actions minutes): it runs the same gates locally so
# you can prove a change is green BEFORE opening a PR and BEFORE merging one.
#
#   npm run ci                 # spec gates + web + go, scoped to changed paths
#   npm run ci -- --all        # run every section regardless of what changed
#   npm run ci -- --security   # also run govulncheck + npm audit
#   npm run ci -- --base main  # diff against a specific base ref (default: origin/main)
#   npm run ci -- --no-e2e     # skip Playwright (e.g. no browser available)
#
# Exit code is non-zero if any gate fails. Missing optional toolchains (Docker,
# golangci-lint, go-test-coverage) are reported as SKIPPED, not failures — but a
# real check failure always fails the run. Mirrors .github/workflows/*.yml; keep
# the two in sync when either changes.
set -uo pipefail

cd "$(dirname "$0")/.." || exit 2
ROOT="$(pwd)"

RUN_ALL=0
RUN_SECURITY=0
RUN_E2E=1
BASE_REF="${BASE_REF:-origin/main}"

while [ $# -gt 0 ]; do
  case "$1" in
    --all) RUN_ALL=1 ;;
    --security) RUN_SECURITY=1 ;;
    --no-e2e) RUN_E2E=0 ;;
    --base) shift; BASE_REF="${1:?--base needs a ref}" ;;
    --base=*) BASE_REF="${1#--base=}" ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
  shift
done

# --- result tracking --------------------------------------------------------
FAILED=()
SKIPPED=()
PASSED=()
section() { printf '\n\033[1m▶ %s\033[0m\n' "$1"; }
have() { command -v "$1" >/dev/null 2>&1; }
run() { # run "<label>" cmd...
  local label="$1"; shift
  echo "  \$ $*"
  if "$@"; then PASSED+=("$label"); else FAILED+=("$label"); fi
}
skip() { echo "  ⏭  $2"; SKIPPED+=("$1"); }

# --- which sections to run --------------------------------------------------
# Resolve a base ref to diff against so we only run affected sections (mirrors
# dorny/paths-filter in ci.yml). Falls back to running everything if we can't.
CHANGED=""
if [ "$RUN_ALL" -eq 0 ]; then
  if git rev-parse --verify --quiet "$BASE_REF" >/dev/null; then
    CHANGED="$(git diff --name-only "$BASE_REF"...HEAD 2>/dev/null)"
  else
    echo "note: base ref '$BASE_REF' not found — running all sections (use --base <ref>)."
    RUN_ALL=1
  fi
fi
changed_matches() { [ "$RUN_ALL" -eq 1 ] || grep -qE "$1" <<<"$CHANGED"; }

WEB=0; GO=0
if [ "$RUN_ALL" -eq 1 ]; then WEB=1; GO=1; else
  changed_matches '^(apps/|packages/|package\.json|package-lock\.json|biome\.json)' && WEB=1
  changed_matches '^(services/|go\.work)' && GO=1
fi

# --- spec gates (always; cheap, no toolchain) -------------------------------
section "Spec structure + AC traceability"
run "spec:validate" node scripts/validate-specs.mjs
run "spec:trace" node scripts/check-ac-traceability.mjs

# Change gate: only meaningful with a base to diff against.
if [ -n "$CHANGED" ] || [ "$RUN_ALL" -eq 1 ]; then
  section "Change gate (spec required + all tasks checked)"
  if git rev-parse --verify --quiet "$BASE_REF" >/dev/null; then
    CHANGED_FILES="$(git diff --name-only "$BASE_REF"...HEAD)" \
    CHANGE_REF="$(git rev-parse --abbrev-ref HEAD 2>/dev/null); $(git log -1 --pretty=%B 2>/dev/null)" \
    PR_LABELS="${PR_LABELS:-}" \
      run "change-gate" node scripts/check-change-gate.mjs
  else
    skip "change-gate" "no base ref to diff against"
  fi
fi

# --- web (mirrors ci.yml: web + e2e) ----------------------------------------
if [ "$WEB" -eq 1 ]; then
  section "Web: lint, typecheck, unit+coverage, build"
  [ -d node_modules ] || run "npm ci" npm ci
  run "lint:ci" npm run lint:ci
  run "typecheck" npm run typecheck
  run "test:coverage" npm run test:coverage
  run "build web" npm run build --workspace web

  if [ "$RUN_E2E" -eq 1 ]; then
    section "Web: e2e (Playwright)"
    # Prefer the sandbox-provided browser if present (see playwright.config.ts).
    if [ -n "${PLAYWRIGHT_BROWSERS_PATH:-}" ] && [ -x /opt/pw-browsers/chromium ]; then
      export PW_EXECUTABLE_PATH="${PW_EXECUTABLE_PATH:-/opt/pw-browsers/chromium}"
    fi
    run "e2e" npm run e2e --workspace web
  else
    skip "e2e" "--no-e2e"
  fi
else
  echo "note: no web changes vs $BASE_REF — skipping web (use --all to force)."
fi

# --- go (mirrors ci.yml: go job) --------------------------------------------
if [ "$GO" -eq 1 ]; then
  if have go; then
    section "Go: lint, test+coverage, integration, coverage gate"
    if have golangci-lint; then
      ( cd services/api && golangci-lint run ) && PASSED+=("golangci-lint") || FAILED+=("golangci-lint")
    else
      skip "golangci-lint" "golangci-lint not installed"
    fi
    ( cd services/api && go test -race -coverprofile=coverage.out -covermode=atomic ./... ) \
      && PASSED+=("go test") || FAILED+=("go test")

    if docker info >/dev/null 2>&1; then
      ( cd services/api && go test -tags=integration -p 1 ./... ) \
        && PASSED+=("go integration") || FAILED+=("go integration")
    else
      skip "go integration" "Docker not running (testcontainers) — start dockerd to run"
    fi

    if have go-test-coverage; then
      ( cd services/api && go-test-coverage --config="$ROOT/.testcoverage.yml" ) \
        && PASSED+=("coverage gate") || FAILED+=("coverage gate")
    else
      skip "coverage gate" "go-test-coverage not installed (go install github.com/vladopajic/go-test-coverage/v2@latest)"
    fi
  else
    skip "go" "Go toolchain not installed"
  fi
else
  echo "note: no service changes vs $BASE_REF — skipping Go (use --all to force)."
fi

# --- security (opt-in; mirrors security.yml's non-scanner jobs) -------------
if [ "$RUN_SECURITY" -eq 1 ]; then
  section "Security: govulncheck + npm audit"
  if have go; then
    ( cd services/api && go run golang.org/x/vuln/cmd/govulncheck@latest ./... ) \
      && PASSED+=("govulncheck") || FAILED+=("govulncheck")
  else
    skip "govulncheck" "Go toolchain not installed"
  fi
  run "npm audit" npm audit --audit-level=high
fi

# --- summary ----------------------------------------------------------------
printf '\n\033[1m── ci-local summary ──\033[0m\n'
[ ${#PASSED[@]}  -gt 0 ] && printf '  \033[32m✓ pass\033[0m: %s\n' "${PASSED[*]}"
[ ${#SKIPPED[@]} -gt 0 ] && printf '  \033[33m⏭ skip\033[0m: %s\n' "${SKIPPED[*]}"
[ ${#FAILED[@]}  -gt 0 ] && printf '  \033[31m✗ fail\033[0m: %s\n' "${FAILED[*]}"

if [ ${#FAILED[@]} -gt 0 ]; then
  echo
  echo "✗ ci-local: ${#FAILED[@]} check(s) failed — fix before opening/merging a PR."
  exit 1
fi
echo
echo "✓ ci-local: all executed checks passed.${SKIPPED:+ (some checks skipped — see above)}"
