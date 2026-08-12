// Package widgets is the example domain capability that ships with the
// template. It demonstrates the layout — a domain type, a Repository interface
// defined at the point of use, and a Service holding the business logic — that
// every real capability should follow. Delete it when you start your project.
//
// The Repository is an interface so the Service can be unit-tested against an
// in-memory fake (see MemoryRepository) with no database, while production
// wires a pgx-backed implementation. See docs/guidelines/go.md.
package widgets

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"strings"
	"sync"
)

// ErrInvalidName is returned when a widget name is empty or whitespace-only.
var ErrInvalidName = errors.New("widget name must not be empty")

// Widget is the core entity of the example domain.
type Widget struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// Repository is the persistence port for widgets. It is intentionally defined
// here, where it is consumed, so the Service depends on an interface it owns.
type Repository interface {
	Create(ctx context.Context, w Widget) error
	List(ctx context.Context) ([]Widget, error)
}

// Service holds widget business logic. Construct it with NewService.
type Service struct {
	repo Repository
	// newID lets tests inject deterministic ids; defaults to a random id.
	newID func() string
}

// NewService wires a Service to its repository.
func NewService(repo Repository) *Service {
	return &Service{repo: repo, newID: randomID}
}

// Create validates and stores a widget, returning the stored value. A blank
// name is rejected with ErrInvalidName and nothing is written (AC-widgets-1, AC-widgets-2).
func (s *Service) Create(ctx context.Context, name string) (Widget, error) {
	if strings.TrimSpace(name) == "" {
		return Widget{}, ErrInvalidName
	}
	w := Widget{ID: s.newID(), Name: name}
	if err := s.repo.Create(ctx, w); err != nil {
		return Widget{}, err
	}
	return w, nil
}

// List returns all widgets (AC-widgets-3).
func (s *Service) List(ctx context.Context) ([]Widget, error) {
	return s.repo.List(ctx)
}

func randomID() string {
	b := make([]byte, 12)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

// MemoryRepository is an in-memory Repository for tests and local demos. A
// production repository implements the same interface over pgx.
type MemoryRepository struct {
	mu      sync.Mutex
	widgets []Widget
}

// NewMemoryRepository returns an empty in-memory repository.
func NewMemoryRepository() *MemoryRepository { return &MemoryRepository{} }

// Create appends a widget.
func (r *MemoryRepository) Create(_ context.Context, w Widget) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.widgets = append(r.widgets, w)
	return nil
}

// List returns a copy of all stored widgets.
func (r *MemoryRepository) List(_ context.Context) ([]Widget, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	out := make([]Widget, len(r.widgets))
	copy(out, r.widgets)
	return out, nil
}
