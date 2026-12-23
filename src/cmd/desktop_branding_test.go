package cmd

import (
	"strings"
	"testing"
)

func TestApplyDesktopBranding(t *testing.T) {
	input := []byte("<!doctype html><html><head><title>gowa</title></head><body><div id=\"root\"></div></body></html>")
	got := string(applyDesktopBranding(input))
	if !strings.Contains(got, `id="go-wablast-desktop-branding"`) {
		t.Fatal("desktop branding script was not injected")
	}
	if strings.Index(got, `id="go-wablast-desktop-branding"`) > strings.Index(got, "</body>") {
		t.Fatal("desktop branding script must be placed before closing body")
	}
}

func TestApplyDesktopBrandingWithoutBodyIsUnchanged(t *testing.T) {
	input := []byte("<html><head></head></html>")
	got := applyDesktopBranding(input)
	if string(got) != string(input) {
		t.Fatalf("expected unchanged HTML, got %q", got)
	}
}
