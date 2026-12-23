# GO WABLAST for Windows

GO WABLAST desktop is a Wails v2 shell around the existing GOWA Go service.

## Runtime design

- Wails owns the native Windows window.
- Wails uses Microsoft Edge WebView2 on Windows; it does not bundle or launch Google Chrome.
- The desktop process starts the companion `whatsapp.exe rest` service bound to `127.0.0.1` on an available local port.
- The companion service is installed with Hidden and System file attributes and starts without a separate console window. Users launch only `GO WABLAST.exe` from the Start menu or desktop shortcut.
- The GOWA dashboard remains served by the existing backend and is displayed inside the WebView2 window. In desktop mode, its downloaded dashboard wordmark and document title are changed to GO WABLAST; the temporary Wails loading header and footer are hidden once the dashboard loads, avoiding duplicate branding.
- User data and SQLite files live under the current user's config directory in `GO WABLAST/storages`; they are not written beside the installed binaries.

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
Copy-Item build\\bin\\GO WABLAST.exe ..\\dist\\windows\\
```

The GitHub Actions workflow builds the Windows x64 application and packages it with Inno Setup. The installer includes Microsoft's WebView2 Evergreen bootstrapper so it can install the runtime if it is missing.

## Data and troubleshooting

The desktop wrapper writes backend logs to `%APPDATA%\\GO WABLAST\\backend.log`. The WhatsApp session databases are stored under `%APPDATA%\\GO WABLAST\\storages`. Back up this directory before reinstalling Windows or moving to another computer.

The first start may take longer because the backend may download the GOWA dashboard release. The backend listens only on loopback; it is not exposed to the LAN.
