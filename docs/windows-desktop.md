# GO WABLAST for Windows

GO WABLAST desktop is a Wails v2 shell around the existing GOWA Go service.

## Runtime design

- Wails owns the native Windows window and uses Microsoft Edge WebView2; Google Chrome and Electron are not used.
- The desktop process starts the companion `whatsapp.exe rest` service bound to `127.0.0.1` on an available local port.
- The existing GOWA dashboard is displayed inside the WebView2 window.
- User data and SQLite files live under `%APPDATA%\\GO WABLAST`; upgrades replace application binaries only and do not remove the user's data directory.

## Stable auto update

- The desktop shell checks the GitHub Releases endpoint for the latest non-draft, non-prerelease Stable release.
- Users can enable or disable automatic checks, run a manual check, or defer an available update.
- Installation always requires confirmation. The installer is downloaded from the release assets and checked against its accompanying SHA-256 file before execution.
- The Inno Setup installer closes/restarts the desktop app when needed. Its file list only replaces the installed desktop and backend executables; it does not touch `%APPDATA%\\GO WABLAST\\storages`, sessions, settings, or logs.
- Pushing a version tag such as `v0.2.0` builds the Windows x64 installer, generates its SHA-256 file, and publishes a Stable GitHub Release.
- SHA-256 protects against download corruption and mismatched assets; it is not a substitute for Authenticode code signing. A publisher certificate should be configured before broad public distribution.

The existing `APP_UI_AUTO_UPDATE=true` environment variable belongs to the GOWA dashboard UI updater. It is separate from this Wails desktop binary updater.

## Local development

Install Go, Node.js (only needed if replacing the static shell frontend), Wails CLI v2, and the Microsoft Edge WebView2 Runtime.

From the repository root:

```powershell
cd src
go build -o ..\\desktop\\whatsapp.exe .
cd ..\\desktop
go mod tidy
wails dev
```

For a release build, build the backend executable first and place it beside the Wails executable. The Windows workflow sets the desktop version at link time and packages the installer with Inno Setup.

## Data and troubleshooting

The desktop wrapper writes backend logs to `%APPDATA%\\GO WABLAST\\backend.log`. WhatsApp session databases are stored under `%APPDATA%\\GO WABLAST\\storages`. Back up this directory before reinstalling Windows or moving to another computer.

The first start may take longer because the backend may download the GOWA dashboard release. The backend listens only on loopback; it is not exposed to the LAN.
