# Arquitectura y diseño

## Arquitectura

VerificaRacks Pro usa el starter gestionado React/Express/tRPC/Drizzle. La interfaz inicial vive en `client/src/pages/Home.tsx` y mantiene un motor de dominio separado en `client/src/lib/apr-engine.ts`. El servidor y Drizzle quedan preparados para persistir fabricantes, componentes, evidencias, tablas de carga, configuraciones y ejecuciones sin mezclar datos de demostración con datos validados.

La primera iteración mantiene el flujo usable en frontend para validar producto: catálogo, configurador APR y cálculo reproducible. Fabricantes, familias, sistemas y componentes ya viven en `drizzle/schema.ts`, la migración `0001_nostalgic_gorgon.sql` y procedimientos tRPC; las lecturas son consultables y las escrituras CRUD requieren sesión autenticada. Las tablas parten vacías para conservar la regla de no inventar capacidades ni procedencias.

## Despliegue local independiente

La distribución de oficina se ejecuta en cada PC Windows 10/11 mediante Docker Desktop. `docker-compose.yml` levanta un contenedor de aplicación y un contenedor MariaDB con el volumen persistente `verificaracks_db`; al iniciar, la aplicación aplica las migraciones Drizzle y queda disponible en `http://localhost:3000`.

El modo local se activa con `LOCAL_AUTH_ENABLED=true`. Usa un secreto JWT y una contraseña de oficina definidos en `.env`, cookie HTTP-only `SameSite=Lax` compatible con localhost y un usuario administrador local. El modo Manus/OAuth gestionado se conserva separado para preview y desarrollo. No se sincronizan datos entre PCs: cada instalación se alimenta y respalda de forma independiente.

## Motores de cálculo

El motor APR anterior (`APR_PRELIMINAR`) se conserva para comprobaciones aisladas de largueros. El libro `motor_calculo_estanterias.xlsx` se implementa como motor separado (`ESTANTERIAS_EN15512_EXCEL`, versión `1.0.0`) en `client/src/lib/rack-engine.ts`, con fórmulas explícitas, identificadores de comprobación, unidades, referencias de hoja/celda y advertencias de uso preliminar. La interfaz del configurador usa este nuevo motor y mantiene las tablas de tolerancias y holguras como datos de consulta, no como evidencias de fabricante.

## Dirección visual elegida

**Movimiento:** instrumentación industrial editorial, sobria y de alta legibilidad.

**Principios:** jerarquía tipográfica fuerte, densidad de oficina sin ruido, estados técnicos inequívocos y acciones concentradas en el flujo de verificación.

**Color:** base marfil fría y grafito para lectura prolongada; azul petróleo como firma de confianza; ámbar reservado para pendientes y alertas técnicas; verde únicamente para estados verificados.

**Layout:** navegación lateral persistente y paneles apilados con una columna de trabajo amplia; el configurador se comporta como una hoja técnica guiada, no como un formulario interminable.

**Firma:** línea de estado monoespaciada, etiquetas de procedencia y tarjetas con una franja lateral de color según DECLARADO/CALCULADO/VERIFICADO.

**Interacción:** cada acción debe revelar el estado, la fuente o la limitación que cambia. No hay animaciones decorativas; solo transiciones cortas para expansión, selección y feedback de cálculo.

**Tipografía:** Inter para lectura y títulos; IBM Plex Mono para unidades, estados, códigos de método y cifras.

**Esencia:** “capacidad con evidencia” para técnicos de oficina que necesitan consultar, comparar y justificar sin perder el origen del dato.
