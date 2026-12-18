# Instalación local de VerificaRacks Pro en Windows 10/11

Cada PC tendrá una instalación independiente de la aplicación y su propia base de datos. Los catálogos no se sincronizan automáticamente: los nuevos fabricantes, componentes y evidencias se introducen manualmente en cada equipo, según el procedimiento interno de GSA.

## Requisitos

Instalar Docker Desktop para Windows con backend WSL 2. Durante el uso diario Docker Desktop debe estar iniciado. No es necesario exponer ningún puerto a Internet.

## Primera instalación

1. Copiar el proyecto completo a una carpeta local, por ejemplo `C:\VerificaRacks`.
2. Abrir PowerShell en esa carpeta.
3. Crear la configuración:

   ```powershell
   Copy-Item .env.local.example .env
   notepad .env
   ```

4. Cambiar `LOCAL_AUTH_SECRET`, `LOCAL_OFFICE_PASSWORD`, `MARIADB_PASSWORD` y `MARIADB_ROOT_PASSWORD`. No compartir el archivo `.env` fuera del equipo.
5. Ejecutar:

   ```powershell
   .\scripts\install-local.ps1
   ```

6. Abrir `http://localhost:3000` en el navegador. La aplicación aplica las migraciones al arrancar.

## Uso diario

- Iniciar: `docker compose up -d`.
- Detener: `docker compose down` (el volumen de datos se conserva).
- Actualizar tras recibir una nueva versión: `git pull` y `docker compose up -d --build`.
- Ver estado: `docker compose ps`.
- Ver logs: `docker compose logs -f app`.

La base de datos queda en el volumen Docker `verificaracks_db`. No borrar ese volumen salvo que se quiera eliminar toda la información del PC.

## Backup y restauración

Desde PowerShell, con Docker Compose levantado:

```powershell
$env:MARIADB_ROOT_PASSWORD = 'la-contraseña-root-del-.env'
$env:MARIADB_DATABASE = 'verificaracks'
.\scripts\backup-local.ps1
.\scripts\restore-local.ps1 -File .\backups\verificaracks-20261218-183000.sql
```

Guardar los `.sql` en una ubicación protegida. Antes de restaurar se solicita confirmación y se recomienda realizar primero un backup del estado actual.

## Criterio técnico

Los datos introducidos en el catálogo deben conservar fabricante, referencia, revisión, fuente, página y estado documental. La aplicación no considera verificada una capacidad solo por haberla introducido; el estado `pendiente` o `en_revision` debe mantenerse hasta la revisión competente.
