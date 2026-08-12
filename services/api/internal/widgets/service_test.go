package widgets

import (
	"context"
	"errors"
	"testing"
)

// These unit tests are the executable proof of the widgets acceptance criteria
// declared in openspec/specs/widgets/spec.md. The AC ids in the comments are
// what scripts/check-ac-traceability.mjs looks for.

func TestCreate_ValidReturnsWidget(t *testing.T) {
	// AC-widgets-1 — a valid name yields a widget with a non-empty id and that name.
	svc := NewService(NewMemoryRepository())

	w, err := svc.Create(context.Background(), "gadget")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if w.ID == "" {
		t.Error("expected non-empty id")
	}
	if w.Name != "gadget" {
		t.Errorf("name = %q, want %q", w.Name, "gadget")
	}
}

func TestCreate_EmptyNameRejected(t *testing.T) {
	// AC-widgets-2 — a blank name is rejected and nothing is stored.
	repo := NewMemoryRepository()
	svc := NewService(repo)

	for _, name := range []string{"", "   ", "\t"} {
		if _, err := svc.Create(context.Background(), name); !errors.Is(err, ErrInvalidName) {
			t.Errorf("Create(%q) error = %v, want ErrInvalidName", name, err)
		}
	}
	got, err := repo.List(context.Background())
	if err != nil {
		t.Fatalf("List: %v", err)
	}
	if len(got) != 0 {
		t.Errorf("stored %d widgets, want 0", len(got))
	}
}

func TestList_ReturnsCreated(t *testing.T) {
	// AC-widgets-3 — created widgets are returned by List.
	svc := NewService(NewMemoryRepository())
	ctx := context.Background()

	if _, err := svc.Create(ctx, "one"); err != nil {
		t.Fatal(err)
	}
	if _, err := svc.Create(ctx, "two"); err != nil {
		t.Fatal(err)
	}

	got, err := svc.List(ctx)
	if err != nil {
		t.Fatalf("List: %v", err)
	}
	if len(got) != 2 {
		t.Fatalf("len = %d, want 2", len(got))
	}
}
