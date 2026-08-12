# syntax=docker/dockerfile:1
# Build context is the REPO ROOT (same as apps/web/Dockerfile), so both apps
# deploy uniformly with `flyctl deploy --config infra/fly/<app>.fly.toml` from
# the repo root. See docs/deployment.md.

# --- build stage ---
FROM golang:1.24-alpine AS build
WORKDIR /src

# Module files first for layer caching.
COPY services/api/go.mod services/api/go.sum* ./services/api/
RUN cd services/api && go mod download || true

COPY services/api ./services/api
# Static binary, no CGO, stripped. GOWORK=off so the service module builds on its
# own (the workspace file isn't part of the image context).
RUN cd services/api && CGO_ENABLED=0 GOWORK=off \
    go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

# --- runtime stage ---
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/api /api
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/api"]
