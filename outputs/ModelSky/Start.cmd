@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; if(Get-Process ChatGPT -ErrorAction SilentlyContinue){Write-Host 'Exit ChatGPT from the system tray first, then run again.';exit 1}; $pkg=Get-AppxPackage OpenAI.Codex; if($pkg.SignatureKind -ne 'Store'){throw 'Store package required'}; $exe=Join-Path $pkg.InstallLocation 'app\ChatGPT.exe'; if((Get-AuthenticodeSignature $exe).Status -ne 'Valid'){throw 'Invalid signature'}; $node=Join-Path $env:ProgramFiles 'nodejs\node.exe'; & $node .\launch.cjs $exe; exit $LASTEXITCODE"
if errorlevel 1 pause
