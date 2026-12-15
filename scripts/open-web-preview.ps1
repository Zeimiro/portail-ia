$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$previewUrl = "http://127.0.0.1:4173/"
$nodePath = "C:\Program Files\nodejs\node.exe"

function Test-PreviewServer {
  try {
    $response = Invoke-WebRequest -Uri $previewUrl -TimeoutSec 2 -UseBasicParsing
    return $response.StatusCode -eq 200 -and $response.Content.Contains("web-preview.js")
  } catch [System.Net.WebException] {
    return $false
  }
}

if (!(Test-PreviewServer)) {
  if (!(Test-Path -LiteralPath $nodePath)) {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show(
      "Node.js est introuvable. Installez Node.js puis réessayez.",
      "Portail web",
      [System.Windows.Forms.MessageBoxButtons]::OK,
      [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
    exit 1
  }

  Start-Process `
    -FilePath $nodePath `
    -ArgumentList "scripts\web-preview-server.cjs" `
    -WorkingDirectory $projectRoot `
    -WindowStyle Hidden

  $serverReady = $false
  for ($attempt = 0; $attempt -lt 20; $attempt++) {
    Start-Sleep -Milliseconds 500
    if (Test-PreviewServer) {
      $serverReady = $true
      break
    }
  }

  if (!$serverReady) {
    Add-Type -AssemblyName System.Windows.Forms
    [System.Windows.Forms.MessageBox]::Show(
      "Impossible de démarrer l’aperçu web local sur le port 4173.",
      "Portail web",
      [System.Windows.Forms.MessageBoxButtons]::OK,
      [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
    exit 1
  }
}

Start-Process -FilePath $previewUrl
