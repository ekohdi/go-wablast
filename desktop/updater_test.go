package main

import "testing"

func TestIsNewerVersion(t *testing.T) {
	tests := []struct{ candidate, current string; want bool }{
		{"0.2.0", "0.1.9", true},
		{"v1.0.0", "0.9.9", true},
		{"0.1.0", "0.1.0", false},
		{"0.0.9", "0.1.0", false},
		{"not-a-version", "0.1.0", false},
		{"1.0.0-rc.1", "0.9.9", false},
		{"1.0", "0.9.9", false},
	}
	for _, tt := range tests {
		if got := isNewerVersion(tt.candidate, tt.current); got != tt.want {
			t.Errorf("isNewerVersion(%q, %q) = %v, want %v", tt.candidate, tt.current, got, tt.want)
		}
	}
}
