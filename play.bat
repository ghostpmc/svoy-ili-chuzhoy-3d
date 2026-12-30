@echo off
rem Svoy ili chuzhoy 3D: the same as play.exe, but without an exe. Nothing is installed.
rem Windows itself builds the small program from play.cs, which lies next to this file.
set "SVOY=%~dp0"
start "" /min powershell -NoProfile -ExecutionPolicy Bypass -STA -WindowStyle Hidden -Command "Add-Type -TypeDefinition ([IO.File]::ReadAllText($env:SVOY+'play.cs')) -ReferencedAssemblies System.Windows.Forms; [Play]::Run($env:SVOY)"
