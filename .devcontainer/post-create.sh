#!/usr/bin/env bash
# Runs once when the dev container is created. Installs the toolchain the repo
# expects (Go already in the base image; Node via the node feature; Docker via
# docker-in-docker for testcontainers). Idempotent — safe to re-run.
set -euo pipefail

echo "==> Installing Go tools (golangci-lint, goose, govulncheck)"
# golangci-lint v2 via the official installer (pinned to a known-good version).
curl -sSfL https://raw.githubusercontent.com/golangci/golangci-lint/HEAD/install.sh \
  | sh -s -- -b "$(go env GOPATH)/bin" v2.1.6
go install github.com/pressly/goose/v3/cmd/goose@latest
go install golang.org/x/vuln/cmd/govulncheck@latest

echo "==> Syncing Go workspace"
go work sync || true
(cd services/api && go mod download || true)

echo "==> Installing Node dependencies (Biome, lefthook, commitlint, web app)"
npm install

echo "==> Installing git hooks (lefthook)"
npx lefthook install || true

echo "==> Installing Playwright browser (chromium)"
npx --workspace web playwright install --with-deps chromium || \
  echo "  (skipped Playwright browser install — run 'npx playwright install' later)"

cat <<'EOF'

Dev container ready.

Next:
  docker compose up -d          # start Postgres (with extensions)
  (cd services/api && go run ./cmd/api)   # http://localhost:8080/healthz
  npm run dev --workspace web             # http://localhost:3000

Verify the toolchain:
  npm run lint && npm run test
  (cd services/api && go test ./...)
  node scripts/validate-specs.mjs
EOF
