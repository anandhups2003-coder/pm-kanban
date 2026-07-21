$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ImageName = "pm-app"
$ContainerName = "pm-app"
$Port = 8000

Set-Location $Root

docker info *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Error "Docker is not running. Start Docker Desktop, then run this script again."
}

Write-Host "Building $ImageName..."
docker build -t $ImageName .
if ($LASTEXITCODE -ne 0) {
  Write-Error "Docker build failed."
}

$existing = docker ps -a --format "{{.Names}}" | Where-Object { $_ -eq $ContainerName }
if ($existing) {
  Write-Host "Removing existing container $ContainerName..."
  docker rm -f $ContainerName | Out-Null
}

$runArgs = @(
  "run", "-d",
  "--name", $ContainerName,
  "-p", "${Port}:8000",
  "-v", "pm-data:/data",
  "-e", "DATABASE_PATH=/data/app.db"
)

$envFile = Join-Path $Root ".env"
if (Test-Path $envFile) {
  $runArgs += @("--env-file", $envFile)
} else {
  Write-Host "Warning: .env not found; continuing without OPENROUTER_API_KEY"
}

Write-Host "Starting $ContainerName on port $Port..."
docker @runArgs $ImageName
if ($LASTEXITCODE -ne 0) {
  Write-Error "Failed to start container."
}

Write-Host "App running at http://localhost:${Port}/"
Write-Host "Sign in with username 'user' and password 'password'."
