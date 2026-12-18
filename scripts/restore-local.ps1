param([Parameter(Mandatory=$true)][string]$File)
$ErrorActionPreference = 'Stop'

if (-not (Test-Path $File)) { throw "No existe el archivo de backup: $File" }
Write-Host 'La restauración reemplazará los datos actuales de esta instalación.' -ForegroundColor Yellow
$answer = Read-Host 'Escribe RESTAURAR para continuar'
if ($answer -ne 'RESTAURAR') { throw 'Restauración cancelada.' }

Get-Content -Raw $File | docker compose exec -T db sh -c 'mariadb -u root -p"$MARIADB_ROOT_PASSWORD" "$MARIADB_DATABASE"'
Write-Host 'Backup restaurado correctamente.' -ForegroundColor Green
