$ErrorActionPreference = "Stop"

$ContainerName = "pm-app"
$existing = docker ps -a --format "{{.Names}}" | Where-Object { $_ -eq $ContainerName }

if ($existing) {
  Write-Host "Stopping and removing $ContainerName..."
  docker rm -f $ContainerName | Out-Null
  Write-Host "Stopped."
} else {
  Write-Host "Container $ContainerName is not running."
}
