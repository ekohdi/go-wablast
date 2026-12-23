package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"os/exec"
	"net/url"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	wailsruntime "github.com/wailsapp/wails/v2/pkg/runtime"
)

const (
	releaseAPI = "https://api.github.com/repos/ekohdi/go-wablast/releases/latest"
)

type ReleaseInfo struct {
	TagName string `json:"tag_name"`
	HTMLURL string `json:"html_url"`
	Prerelease bool `json:"prerelease"`
	Draft bool `json:"draft"`
	Assets []struct {
		Name string `json:"name"`
		BrowserDownloadURL string `json:"browser_download_url"`
	} `json:"assets"`
}

type UpdateStatus struct {
	CurrentVersion string `json:"currentVersion"`
	LatestVersion string `json:"latestVersion"`
	Available bool `json:"available"`
	ReleaseURL string `json:"releaseUrl"`
	Notes string `json:"notes"`
}

type updatePreferences struct {
	AutoCheck bool `json:"autoCheck"`
}

func (a *App) GetAppVersion() string { return appVersion }

func (a *App) GetAutoUpdateEnabled() bool {
	prefs := a.readUpdatePreferences()
	return prefs.AutoCheck
}

func (a *App) SetAutoUpdateEnabled(enabled bool) error {
	prefs := updatePreferences{AutoCheck: enabled}
	if a.dataDir == "" {
		return errors.New("direktori data belum siap")
	}
	if err := os.MkdirAll(a.dataDir, 0o700); err != nil { return err }
	data, err := json.MarshalIndent(prefs, "", "  ")
	if err != nil { return err }
	return os.WriteFile(filepath.Join(a.dataDir, "update-settings.json"), data, 0o600)
}

func (a *App) readUpdatePreferences() updatePreferences {
	prefs := updatePreferences{AutoCheck: true}
	if a.dataDir == "" { return prefs }
	data, err := os.ReadFile(filepath.Join(a.dataDir, "update-settings.json"))
	if err != nil { return prefs }
	if json.Unmarshal(data, &prefs) != nil { return updatePreferences{AutoCheck: true} }
	return prefs
}

func (a *App) CheckForUpdates() (UpdateStatus, error) {
	status := UpdateStatus{CurrentVersion: appVersion}
	req, err := http.NewRequest(http.MethodGet, releaseAPI, nil)
	if err != nil { return status, err }
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("X-GitHub-Api-Version", "2022-11-28")
	client := &http.Client{Timeout: 12 * time.Second}
	resp, err := client.Do(req)
	if err != nil { return status, fmt.Errorf("tidak dapat memeriksa GitHub Releases: %w", err) }
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return status, fmt.Errorf("GitHub Releases mengembalikan status %s", resp.Status)
	}
	var release ReleaseInfo
	if err := json.NewDecoder(io.LimitReader(resp.Body, 2<<20)).Decode(&release); err != nil { return status, err }
	if release.Draft || release.Prerelease || release.TagName == "" {
		return status, errors.New("rilis Stable tidak ditemukan")
	}
	status.LatestVersion = strings.TrimPrefix(release.TagName, "v")
	status.ReleaseURL = release.HTMLURL
	status.Available = isNewerVersion(status.LatestVersion, status.CurrentVersion)
	return status, nil
}

func (a *App) DownloadAndInstallUpdate() error {
	status, err := a.CheckForUpdates()
	if err != nil { return err }
	if !status.Available { return errors.New("GO WABLAST sudah menggunakan versi Stable terbaru") }

	tag := status.LatestVersion
	installerName := "GO-WABLAST-Setup-" + tag + "-x64.exe"
	assets := make(map[string]string)
	req, err := http.NewRequest(http.MethodGet, releaseAPI, nil)
	if err != nil { return err }
	req.Header.Set("Accept", "application/vnd.github+json")
	resp, err := (&http.Client{Timeout: 12 * time.Second}).Do(req)
	if err != nil { return err }
	if resp.StatusCode != http.StatusOK { resp.Body.Close(); return fmt.Errorf("GitHub Releases mengembalikan status %s", resp.Status) }
	var release ReleaseInfo
	decodeErr := json.NewDecoder(io.LimitReader(resp.Body, 2<<20)).Decode(&release)
	resp.Body.Close()
	if decodeErr != nil { return decodeErr }
	if release.TagName == "" || release.Prerelease || release.Draft || strings.TrimPrefix(release.TagName, "v") != status.LatestVersion { return errors.New("rilis Stable berubah saat proses pembaruan; periksa kembali") }
	for _, asset := range release.Assets { assets[asset.Name] = asset.BrowserDownloadURL }
	installerURL, ok := assets[installerName]
	if !ok { return fmt.Errorf("installer %s belum tersedia pada GitHub Release", installerName) }
	checksumURL, ok := assets[installerName+".sha256"]
	if !ok { return errors.New("file checksum SHA-256 tidak tersedia; pembaruan dibatalkan demi keamanan") }

	tempDir := filepath.Join(os.TempDir(), "GO-WABLAST-update")
	if err := os.MkdirAll(tempDir, 0o700); err != nil { return err }
	installerPath := filepath.Join(tempDir, installerName)
	checksumPath := installerPath + ".sha256"
	if err := downloadFile(installerURL, installerPath); err != nil { return fmt.Errorf("unduh installer gagal: %w", err) }
	if err := downloadFile(checksumURL, checksumPath); err != nil { _ = os.Remove(installerPath); return fmt.Errorf("unduh checksum gagal: %w", err) }
	expected, err := readExpectedChecksum(checksumPath)
	if err != nil { _ = os.Remove(installerPath); return err }
	actual, err := fileSHA256(installerPath)
	if err != nil { _ = os.Remove(installerPath); return err }
	if !strings.EqualFold(expected, actual) {
		_ = os.Remove(installerPath)
		return errors.New("verifikasi SHA-256 gagal; installer tidak akan dijalankan")
	}

	cmd := exec.Command(installerPath, "/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS", "/RESTARTAPPLICATIONS")
	if err := cmd.Start(); err != nil { return fmt.Errorf("menjalankan installer gagal: %w", err) }
	go func() { _ = cmd.Wait() }()
	wailsruntime.Quit(a.ctx)
	return nil
}

func downloadFile(downloadURL, destination string) error {
	parsed, err := url.Parse(downloadURL)
	if err != nil || parsed.Scheme != "https" || parsed.Host != "github.com" { return errors.New("alamat unduhan GitHub tidak valid") }
	req, err := http.NewRequest(http.MethodGet, downloadURL, nil)
	if err != nil { return err }
	client := &http.Client{Timeout: 2 * time.Minute, CheckRedirect: func(req *http.Request, via []*http.Request) error { if req.URL.Scheme != "https" { return errors.New("redirect unduhan non-HTTPS ditolak") }; if len(via) >= 10 { return errors.New("terlalu banyak redirect unduhan") }; return nil }}
	resp, err := client.Do(req)
	if err != nil { return err }
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK { return fmt.Errorf("server mengembalikan %s", resp.Status) }
	file, err := os.OpenFile(destination, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if err != nil { return err }
	written, copyErr := io.Copy(file, io.LimitReader(resp.Body, (500<<20)+1))
	closeErr := file.Close()
	if copyErr != nil { return copyErr }
	if closeErr != nil { return closeErr }
	if written > 500<<20 { _ = os.Remove(destination); return errors.New("ukuran installer melebihi batas 500 MB") }
	return nil
}

func readExpectedChecksum(path string) (string, error) {
	data, err := os.ReadFile(path)
	if err != nil { return "", err }
	fields := strings.Fields(string(data))
	if len(fields) == 0 { return "", errors.New("file checksum kosong") }
	value := strings.TrimPrefix(fields[0], "*")
	if len(value) != 64 {
		return "", errors.New("format checksum SHA-256 tidak valid")
	}
	if _, err := hex.DecodeString(value); err != nil { return "", errors.New("checksum SHA-256 tidak valid") }
	return value, nil
}

func fileSHA256(path string) (string, error) {
	file, err := os.Open(path)
	if err != nil { return "", err }
	defer file.Close()
	hash := sha256.New()
	if _, err := io.Copy(hash, file); err != nil { return "", err }
	return hex.EncodeToString(hash.Sum(nil)), nil
}

func isNewerVersion(candidate, current string) bool {
	parse := func(value string) ([]int, bool) {
		value = strings.TrimSpace(strings.TrimPrefix(value, "v"))
		parts := strings.Split(value, ".")
		if len(parts) != 3 { return nil, false }
		result := make([]int, 3)
		for i, part := range parts {
			if part == "" { return nil, false }
			for _, r := range part { if r < '0' || r > '9' { return nil, false } }
			n, err := strconv.Atoi(part)
			if err != nil { return nil, false }
			result[i] = n
		}
		return result, true
	}
	next, okNext := parse(candidate)
	old, okOld := parse(current)
	if !okNext || !okOld { return false }
	for i := range next {
		if next[i] > old[i] { return true }
		if next[i] < old[i] { return false }
	}
	return false
}
