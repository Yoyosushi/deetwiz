<#
.SYNOPSIS
  Deploys DeetWiz to Google Cloud Run + Firebase Hosting (Windows PowerShell 5.1).

.EXAMPLE
  .\deploy-firebase.ps1 -ProjectId deetwiz
  .\deploy-firebase.ps1 -ProjectId deetwiz-fisd -HostingOnly
#>
param(
  [string]$ProjectId = "",
  [string]$Region = "us-central1",
  [string]$ServiceName = "deetwiz",
  [switch]$HostingOnly,
  [switch]$CloudRunOnly
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not $ProjectId) {
  try {
    $rc = Get-Content ".\.firebaserc" -Raw | ConvertFrom-Json
    $ProjectId = $rc.projects.default
  } catch { }
}
if (-not $ProjectId) {
  Write-Error "Provide -ProjectId (your Firebase project ID, e.g. -ProjectId deetwiz)."
  exit 1
}

Write-Host ""
Write-Host "=== DeetWiz Firebase + Cloud Run Deploy ===" -ForegroundColor Cyan
Write-Host "  Project : $ProjectId"
Write-Host "  Region  : $Region"
Write-Host "  Service : $ServiceName"
Write-Host ""

# Keep .firebaserc in sync with chosen project ID
@{ projects = @{ default = $ProjectId } } | ConvertTo-Json -Depth 3 | Set-Content ".\.firebaserc" -Encoding UTF8

if (-not $HostingOnly) {
  $gcloud = Get-Command gcloud -ErrorAction SilentlyContinue
  if (-not $gcloud) {
    Write-Host "[!] Google Cloud CLI (gcloud) is not installed on this PC." -ForegroundColor Yellow
    Write-Host "    You have two easy options to deploy the Cloud Run backend:"
    Write-Host "      A) Easiest (no CLI install): In Google Cloud Console -> Cloud Run -> Create Service"
    Write-Host "         -> 'Continuously deploy from a repository' -> pick Yoyosushi/deetwiz (main, Dockerfile)."
    Write-Host "         Then re-run this script with -HostingOnly to deploy Firebase Hosting!"
    Write-Host "      B) Or install Google Cloud CLI from https://cloud.google.com/sdk/docs/install and re-run."
    exit 1
  }

  Write-Host "1/2 Deploying backend container to Cloud Run ($ServiceName in $Region)..." -ForegroundColor Green
  & gcloud run deploy $ServiceName `
    --project $ProjectId `
    --source . `
    --region $Region `
    --allow-unauthenticated `
    --memory 512Mi `
    --cpu 1 `
    --min-instances 0 `
    --max-instances 5 `
    --timeout 120 `
    --concurrency 80 `
    --cpu-boost
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Cloud Run deployment failed (exit code $LASTEXITCODE)."
    exit $LASTEXITCODE
  }
}

if (-not $CloudRunOnly) {
  Write-Host "2/2 Deploying static CDN + Cloud Run rewrites to Firebase Hosting..." -ForegroundColor Green
  $fb = Get-Command firebase -ErrorAction SilentlyContinue
  if ($fb) {
    & firebase deploy --only hosting --project $ProjectId
  } else {
    & npx --yes firebase-tools deploy --only hosting --project $ProjectId
  }
  if ($LASTEXITCODE -ne 0) {
    Write-Error "Firebase Hosting deployment failed (exit code $LASTEXITCODE)."
    exit $LASTEXITCODE
  }
}

$liveUrl = "https://$ProjectId.web.app"
Write-Host ""
Write-Host "Verifying live health at $liveUrl/api/health ..." -ForegroundColor Cyan
try {
  $health = Invoke-RestMethod -Uri "$liveUrl/api/health" -TimeoutSec 20
  Write-Host ("  OK -> " + ($health | ConvertTo-Json -Compress)) -ForegroundColor Green
} catch {
  Write-Host "  Could not reach $liveUrl/api/health yet (may take ~15s after first deploy): $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Next step (activates zero-user-loss Render -> Firebase migration):" -ForegroundColor Cyan
Write-Host "  In Render -> deetwiz -> Environment, add:"
Write-Host "    CANONICAL_URL = $liveUrl" -ForegroundColor White
Write-Host ""
