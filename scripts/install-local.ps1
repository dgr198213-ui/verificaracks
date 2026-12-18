$ErrorActionPreference = 'Stop'

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  throw 'Docker Desktop no está instalado o no está disponible en PATH.'
}

if (-not (Test-Path '.env')) {
  Copy-Item '.env.local.example' '.env'
  Write-Host 'Se ha creado .env desde .env.local.example. Edita las contraseñas antes de continuar.' -ForegroundColor Yellow
  exit 1
}

docker compose up -d --build
Write-Host 'VerificaRacks Pro está iniciando en http://localhost:3000' -ForegroundColor Green
Write-Host 'La primera ejecución aplica las migraciones automáticamente.'
