#define AppName "GO WABLAST"
#ifndef AppVersion
  #define AppVersion "0.1.0"
#endif
#ifndef SourceDir
  #define SourceDir "..\\..\\dist\\windows"
#endif

[Setup]
AppId={{F4D89E3D-CC43-4E0C-AB8E-5F50C7B8B8B2}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=GO WABLAST
DefaultDirName={autopf}\\GO WABLAST
DefaultGroupName=GO WABLAST
OutputDir=..\\..\\dist\\installer
OutputBaseFilename=GO-WABLAST-Setup-{#AppVersion}-x64
ArchitecturesInstallIn64BitMode=x64
ArchitecturesAllowed=x64
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin
UninstallDisplayIcon={app}\\GO WABLAST.exe

[Files]
Source: "{#SourceDir}\\GO WABLAST.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#SourceDir}\\whatsapp.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#SourceDir}\\MicrosoftEdgeWebView2Setup.exe"; DestDir: "{tmp}"; Flags: deleteafterinstall

[Icons]
Name: "{group}\\GO WABLAST"; Filename: "{app}\\GO WABLAST.exe"
Name: "{autodesktop}\\GO WABLAST"; Filename: "{app}\\GO WABLAST.exe"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Buat shortcut di Desktop"; GroupDescription: "Shortcut:"

[Run]
Filename: "{tmp}\\MicrosoftEdgeWebView2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "Memasang Microsoft Edge WebView2 Runtime..."; Flags: waituntilterminated; Check: not WebView2Installed
Filename: "{app}\\GO WABLAST.exe"; Description: "Jalankan GO WABLAST"; Flags: postinstall nowait skipifsilent

[Code]
function WebView2Installed: Boolean;
var
  Version: String;
begin
  Result := RegQueryStringValue(HKLM, 'SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{F1E5E4D7-5E3D-4A5B-9A0B-6D2C8F5A3B7D}', 'pv', Version)
    or RegQueryStringValue(HKCU, 'Software\\Microsoft\\EdgeUpdate\\Clients\\{F1E5E4D7-5E3D-4A5B-9A0B-6D2C8F5A3B7D}', 'pv', Version);
  if not Result then
    Result := RegKeyExists(HKLM, 'SOFTWARE\\Microsoft\\EdgeUpdate\\Clients\\{F1E5E4D7-5E3D-4A5B-9A0B-6D2C8F5A3B7D}');
end;
