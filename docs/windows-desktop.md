# GO WABLAST for Windows

GO WABLAST desktop is a Wails v2 shell around the existing GOWA Go service.

## Runtime design

- Wails owns the native Windows window and uses Microsoft Edge WebView2; Google Chrome and Electron are not used.
- The desktop process starts the companion `whatsapp.exe rest` service bound to `127.0.0.1` on an available local port.
- The companion backend is hidden and runs without a separate console window. Users launch only GO WABLAST.
- The existing dashboard is displayed inside WebView2. Desktop mode changes its branding to GO WABLAST and hides the temporary shell header/footer after load.
- User data and SQLite files live under `%APPDATA%\\GO WABLAST`; upgrades replace application binaries only and do not remove user data or WhatsApp sessions.

## Stable desktop auto update

- At startup, GO WABLAST can check the latest non-draft, non-prerelease GitHub Stable Release. Automatic checks can be turned off; users can also check manually.
- When an update is available, the app shows Update now / Later. Installation requires explicit confirmation.
- The updater downloads the versioned Inno Setup installer and its SHA-256 file over HTTPS. It refuses to run if the checksum is missing or does not match.
- The installer closes the running app during upgrade and restarts it afterward. Its file list only replaces GO WABLAST.exe and whatsapp.exe; it does not touch `%APPDATA%\\GO WABLAST`, sessions, settings, or logs.
- A tag such as `v0.2.0` triggers a Windows build, checksum generation, and publication of a Stable GitHub Release.
- SHA-256 protects against accidental corruption and mismatched assets; it is not a substitute for Authenticode code signing. Code signing is recommended before broad public distribution.

The existing `APP_UI_AUTO_UPDATE=true` dashboard updater is separate from the Wails desktop binary updater.

## Local development

Install Go, Wails CLI v2, and the Microsoft Edge WebView2 Runtime.

```powershell
cd src
go build -o ..\\desktop\\whatsapp.exe .
cd ..\\desktop
go mod tidy
wails dev
```

## Data and troubleshooting

Backend logs are stored at `%APPDATA%\\GO WABLAST\\backend.log`; WhatsApp session databases are under `%APPDATA%\\GO WABLAST\\storages`. Back up this directory before reinstalling Windows or moving to another computer.
