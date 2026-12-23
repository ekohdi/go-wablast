package main

import (
	"context"
	"embed"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"sync"
	"time"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
)

//go:embed all:frontend/dist
var assets embed.FS

type App struct {
	ctx          context.Context
	mu           sync.RWMutex
	backend      *exec.Cmd
	backendDone  chan error
	backendURL   string
	startError   string
	dataDir      string
}

func NewApp() *App { return &App{} }

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	if err := a.startBackend(); err != nil {
		a.mu.Lock()
		a.startError = err.Error()
		a.mu.Unlock()
	}
}

func (a *App) shutdown(context.Context) {
	a.mu.Lock()
	cmd, done := a.backend, a.backendDone
	a.mu.Unlock()
	if cmd == nil || cmd.Process == nil {
		return
	}
	_ = cmd.Process.Kill()
	if done != nil {
		select {
		case <-done:
		case <-time.After(5 * time.Second):
		}
	}
}

func (a *App) GetBackendURL() string {
	a.mu.RLock()
	defer a.mu.RUnlock()
	return a.backendURL
}

// Kept for compatibility with the original desktop shell bridge.
func (a *App) GetDashboardURL() string { return a.GetBackendURL() }

func (a *App) GetStartupError() string {
	a.mu.RLock()
	defer a.mu.RUnlock()
	return a.startError
}

func (a *App) GetDataDirectory() string { return a.dataDir }

func (a *App) startBackend() error {
	exe, err := os.Executable()
	if err != nil {
		return fmt.Errorf("resolve desktop executable: %w", err)
	}
	baseDir := filepath.Dir(exe)
	backendName := "whatsapp"
	if runtime.GOOS == "windows" {
		backendName += ".exe"
	}
	backendPath := filepath.Join(baseDir, backendName)
	if _, err := os.Stat(backendPath); err != nil {
		return fmt.Errorf("backend %s tidak ditemukan; instal ulang GO WABLAST", backendName)
	}

	dataDir, err := os.UserConfigDir()
	if err != nil {
		return fmt.Errorf("resolve user config directory: %w", err)
	}
	dataDir = filepath.Join(dataDir, "GO WABLAST")
	storageDir := filepath.Join(dataDir, "storages")
	if err := os.MkdirAll(storageDir, 0o700); err != nil {
		return fmt.Errorf("create data directory: %w", err)
	}
	a.dataDir = dataDir

	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return fmt.Errorf("reserve local port: %w", err)
	}
	port := listener.Addr().(*net.TCPAddr).Port
	_ = listener.Close()

	cmd := exec.Command(backendPath, "rest")
	cmd.Dir = dataDir
	cmd.Env = append(os.Environ(),
		"APP_HOST=127.0.0.1",
		"APP_PORT="+strconv.Itoa(port),
		// The desktop ships its own UI; keep the GOWA API service but
		// disable the separately downloaded GOWA dashboard.
		"APP_UI_ENABLED=false",
		"APP_UI_AUTO_UPDATE=false",
		"APP_TIMEZONE=Asia/Jakarta",
	)
	logFile, err := os.OpenFile(filepath.Join(dataDir, "backend.log"), os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o600)
	if err == nil {
		cmd.Stdout = logFile
		cmd.Stderr = logFile
	} else {
		cmd.Stdout = io.Discard
		cmd.Stderr = io.Discard
	}
	if err := cmd.Start(); err != nil {
		if logFile != nil {
			_ = logFile.Close()
		}
		return fmt.Errorf("start WhatsApp service: %w", err)
	}
	done := make(chan error, 1)
	a.mu.Lock()
	a.backend = cmd
	a.backendDone = done
	a.mu.Unlock()
	go func() {
		done <- cmd.Wait()
		if logFile != nil {
			_ = logFile.Close()
		}
		close(done)
	}()

	baseURL := fmt.Sprintf("http://127.0.0.1:%d", port)
	client := &http.Client{Timeout: 1200 * time.Millisecond}
	deadline := time.Now().Add(90 * time.Second)
	for time.Now().Before(deadline) {
		if a.ctx.Err() != nil {
			return errors.New("startup cancelled")
		}
		select {
		case waitErr := <-done:
			return fmt.Errorf("WhatsApp service berhenti saat startup (%v); periksa %s", waitErr, filepath.Join(dataDir, "backend.log"))
		default:
		}
		resp, reqErr := client.Get(baseURL + "/health")
		if reqErr == nil {
			_ = resp.Body.Close()
			if resp.StatusCode == http.StatusOK {
				a.mu.Lock()
				a.backendURL = baseURL
				a.mu.Unlock()
				return nil
			}
		}
		time.Sleep(500 * time.Millisecond)
	}
	return fmt.Errorf("WhatsApp service belum siap dalam 90 detik; periksa %s", filepath.Join(dataDir, "backend.log"))
}

func main() {
	app := NewApp()
	err := wails.Run(&options.App{
		Title:      "GO WABLAST",
		Width:      1440,
		Height:     900,
		MinWidth:   1024,
		MinHeight:  680,
		AssetServer: &assetserver.Options{Assets: assets},
		OnStartup:  app.startup,
		OnShutdown: app.shutdown,
		Bind:       []interface{}{app},
	})
	if err != nil {
		fmt.Println("GO WABLAST:", err)
	}
}
