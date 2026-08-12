// Package httpapi wires the service's HTTP surface: health/readiness probes and
// the example widgets endpoints. It uses the stdlib router (Go 1.22+ method +
// path patterns) to keep dependencies minimal. Real services add middleware for
// OpenTelemetry, auth, and request logging here.
package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"github.com/hemma/agentic-base-template/services/api/internal/widgets"
)

// Readiness reports whether dependencies (e.g. the database) are reachable.
type Readiness interface {
	Ready(ctx context.Context) error
}

// NewRouter builds the HTTP handler for the service.
func NewRouter(w *widgets.Service, ready Readiness) http.Handler {
	mux := http.NewServeMux()

	// Liveness: the process is up.
	mux.HandleFunc("GET /healthz", func(rw http.ResponseWriter, _ *http.Request) {
		rw.WriteHeader(http.StatusOK)
		_, _ = rw.Write([]byte("ok"))
	})

	// Readiness: dependencies are healthy.
	mux.HandleFunc("GET /readyz", func(rw http.ResponseWriter, r *http.Request) {
		if ready != nil {
			if err := ready.Ready(r.Context()); err != nil {
				writeJSON(rw, http.StatusServiceUnavailable, map[string]string{"status": "unready"})
				return
			}
		}
		writeJSON(rw, http.StatusOK, map[string]string{"status": "ready"})
	})

	mux.HandleFunc("GET /widgets", func(rw http.ResponseWriter, r *http.Request) {
		items, err := w.List(r.Context())
		if err != nil {
			writeJSON(rw, http.StatusInternalServerError, errBody(err))
			return
		}
		writeJSON(rw, http.StatusOK, map[string]any{"widgets": items})
	})

	mux.HandleFunc("POST /widgets", func(rw http.ResponseWriter, r *http.Request) {
		var body struct {
			Name string `json:"name"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeJSON(rw, http.StatusBadRequest, errBody(err))
			return
		}
		created, err := w.Create(r.Context(), body.Name)
		if errors.Is(err, widgets.ErrInvalidName) {
			writeJSON(rw, http.StatusUnprocessableEntity, errBody(err))
			return
		}
		if err != nil {
			writeJSON(rw, http.StatusInternalServerError, errBody(err))
			return
		}
		writeJSON(rw, http.StatusCreated, created)
	})

	return mux
}

func writeJSON(rw http.ResponseWriter, status int, v any) {
	rw.Header().Set("Content-Type", "application/json")
	rw.WriteHeader(status)
	_ = json.NewEncoder(rw).Encode(v)
}

func errBody(err error) map[string]string { return map[string]string{"error": err.Error()} }
