// Command api is the example Go service. It wires configuration, the widgets
// domain, and the HTTP server, then runs until interrupted. Keep this file thin:
// it only wires dependencies together — logic lives in internal/.
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/hemma/agentic-base-template/services/api/internal/httpapi"
	"github.com/hemma/agentic-base-template/services/api/internal/widgets"
)

func main() {
	// The run/return-error pattern keeps main tiny and lets deferred cleanup run
	// before the process exits (os.Exit would skip defers).
	if err := run(); err != nil {
		slog.Error("fatal", "err", err)
		os.Exit(1)
	}
}

func run() error {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	addr := getenv("ADDR", ":8080")

	// In-memory repository by default. A real deployment wires a pgx-backed
	// repository here using DATABASE_URL. See docs/guidelines/go.md.
	repo := widgets.NewMemoryRepository()
	widgetSvc := widgets.NewService(repo)

	// TODO: initialise OpenTelemetry here (see docs/observability.md) and pass
	// an instrumented handler / readiness checker.
	router := httpapi.NewRouter(widgetSvc, nil)

	srv := &http.Server{
		Addr:              addr,
		Handler:           router,
		ReadHeaderTimeout: 10 * time.Second,
	}

	// Run the server and shut it down gracefully on SIGINT/SIGTERM.
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		logger.Info("http server starting", "addr", addr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("http server error", "err", err)
			stop()
		}
	}()

	<-ctx.Done()
	logger.Info("shutting down")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		return fmt.Errorf("graceful shutdown: %w", err)
	}
	return nil
}

func getenv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok {
		return v
	}
	return fallback
}
