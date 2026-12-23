# GO WABLAST for Windows

GO WABLAST Desktop is a Wails v2 Windows application with a standalone GO WABLAST interface and the existing GOWA Go service running locally in the background.

## Runtime design

- Wails owns the single native Windows window.
- On Windows, Wails uses Microsoft Edge WebView2; it does not bundle or launch Google Chrome.
- The desktop process starts the companion `whatsapp.exe rest` service bound to `127.0.0.1` on an available local port.
- The desktop UI is embedded in `desktop/frontend/dist`; it does not iframe or display the separate GOWA dashboard.
- The GOWA dashboard auto-downloader is disabled for the desktop process (`APP_UI_ENABLED=false`, `APP_UI_AUTO_UPDATE=false`). The backend REST API remains the service layer for the custom UI.
- User data and SQLite files live under the current user's config directory in `GO WABLAST/storages`; they are not written beside the installed binaries.

## Custom UI status

The current UI milestone provides the GO WABLAST branded shell, Indonesian navigation, dashboard layout, local-service status, and module entry points. The menu structure is in place, but live API workflows (device QR, chat, contacts, blast, schedules, automation, reports, and settings) must be integrated and tested against the matching GOWA API endpoints before being treated as operational.

Do not display mock statistics as real data. The dashboard uses em dashes until live API integration is complete.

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

For a release build, build the backend executable first and place it beside the Wails executable:

```powershell
cd src
go build -trimpath -ldflags="-s -w" -o ..\\dist\\windows\\whatsapp.exe .
cd ..\\desktop
wails build -clean -platform windows/amd64
Copy-Item "build\\bin\\GO WABLAST.exe" ..\\dist\\windows\\
```

The GitHub Actions workflow builds the Windows x64 application and packages it with Inno Setup. The installer includes Microsoft's WebView2 Evergreen bootstrapper so it can install the runtime if it is missing.

## Data and troubleshooting

The desktop wrapper writes backend logs to `%APPDATA%\\GO WABLAST\\backend.log`. WhatsApp session databases are stored under `%APPDATA%\\GO WABLAST\\storages`. Back up this directory before reinstalling Windows or moving to another computer.

The first start may take longer while the backend initializes. The backend listens only on loopback; it is not exposed to the LAN.
