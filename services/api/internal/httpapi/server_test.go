package httpapi

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/hemma/agentic-base-template/services/api/internal/widgets"
)

func newTestServer() http.Handler {
	svc := widgets.NewService(widgets.NewMemoryRepository())
	return NewRouter(svc, nil)
}

// stubReadiness lets us exercise both readiness branches.
type stubReadiness struct{ err error }

func (s stubReadiness) Ready(context.Context) error { return s.err }

func do(t *testing.T, srv http.Handler, method, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	rec := httptest.NewRecorder()
	var r *http.Request
	if body == "" {
		r = httptest.NewRequest(method, path, nil)
	} else {
		r = httptest.NewRequest(method, path, strings.NewReader(body))
	}
	srv.ServeHTTP(rec, r)
	return rec
}

func TestHealthz(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/healthz", nil)
	newTestServer().ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Errorf("status = %d, want 200", rec.Code)
	}
}

func TestCreateWidget_Invalid422(t *testing.T) {
	// AC-widgets-2 at the HTTP boundary: empty name → 422.
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/widgets", strings.NewReader(`{"name":""}`))
	newTestServer().ServeHTTP(rec, req)
	if rec.Code != http.StatusUnprocessableEntity {
		t.Errorf("status = %d, want 422", rec.Code)
	}
}

func TestCreateAndList(t *testing.T) {
	// AC-widgets-1 + AC-widgets-3 at the HTTP boundary.
	srv := newTestServer()

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/widgets", strings.NewReader(`{"name":"gadget"}`))
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusCreated {
		t.Fatalf("create status = %d, want 201", rec.Code)
	}

	rec = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodGet, "/widgets", nil)
	srv.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("list status = %d, want 200", rec.Code)
	}
	if !strings.Contains(rec.Body.String(), "gadget") {
		t.Errorf("list body missing created widget: %s", rec.Body.String())
	}
}

func TestReadyz(t *testing.T) {
	svc := widgets.NewService(widgets.NewMemoryRepository())

	ready := NewRouter(svc, stubReadiness{err: nil})
	if rec := do(t, ready, http.MethodGet, "/readyz", ""); rec.Code != http.StatusOK {
		t.Errorf("ready status = %d, want 200", rec.Code)
	}

	unready := NewRouter(svc, stubReadiness{err: errors.New("db down")})
	if rec := do(t, unready, http.MethodGet, "/readyz", ""); rec.Code != http.StatusServiceUnavailable {
		t.Errorf("unready status = %d, want 503", rec.Code)
	}
}

func TestCreateWidget_BadJSON400(t *testing.T) {
	rec := do(t, newTestServer(), http.MethodPost, "/widgets", `{not json`)
	if rec.Code != http.StatusBadRequest {
		t.Errorf("status = %d, want 400", rec.Code)
	}
}
