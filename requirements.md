# Requisitos de VerificaRacks Pro

## Producto

VerificaRacks Pro es una herramienta interna de GSA para centralizar conocimiento técnico multimarca de sistemas de almacenamiento industrial y apoyar cálculos de capacidades de carga con trazabilidad documental.

## Primera entrega

- Panel de control con fabricantes, sistemas, cargas declaradas y cálculos recientes.
- Catálogo organizado por fabricantes, familias, modelos, componentes, tablas de carga y documentación.
- Configurador guiado para una instalación de estantería convencional para palets (APR).
- Motor APR preliminar con comprobaciones aisladas de flexión, cortante y flecha de largueros.
- Resultados separados entre datos declarados, resultados calculados y estados pendientes de verificación.
- Advertencias visibles cuando faltan propiedades, fuentes o comprobaciones globales.
- Preparación para historial de cálculos, informes técnicos y conexión posterior con base de datos.

## Catálogo gestionado implementado

Fabricantes, familias, sistemas y componentes tienen tablas Drizzle/MySQL y procedimientos tRPC. El listado es consultable desde la interfaz; las altas, ediciones y eliminaciones de fabricantes y componentes requieren sesión autenticada. Los registros no se rellenan automáticamente con valores del PDF: la base parte vacía para evitar inventar datos técnicos.

## Instalación local independiente por PC

- Cada PC Windows 10/11 tendrá su propia instalación de la aplicación y su propia base de datos local.
- La aplicación se usará desde el navegador en `http://localhost:3000`.
- El uso diario no dependerá de Internet ni de Manus.
- El acceso al catálogo y sus mutaciones CRUD requerirá autenticación local por contraseña de oficina.
- Los datos no se sincronizarán automáticamente entre equipos; el usuario alimentará manualmente cada catálogo.
- Cada equipo tendrá procedimientos documentados de backup y restauración.

## Motor de cálculo de estanterías incorporado

- El motor `ESTANTERIAS_EN15512_EXCEL` v1.0.0 reproduce las hojas `Resumen_y_Calculadora` y `Parametros_y_Diseno` del libro aportado.
- Calcula cargas características y mayoradas, flexión y flecha de largueros, interacción axial-flexión de puntales y amplificación de segundo orden.
- Incorpora las tablas de tolerancias y holguras de `Tolerancias_UNE15620` como consulta parametrizada.
- Sus resultados permanecen etiquetados como cálculo preliminar y no convierten los valores de ejemplo del Excel en datos verificados de fabricante.

## Reglas técnicas no negociables

- No emitir capacidades globales de bastidor, montante, anclaje o losa sin datos y método específicos.
- No inventar, extrapolar ni completar tablas de fabricantes sin fuente y condiciones de aplicación.
- Todo valor técnico debe conservar procedencia, revisión, página y estado documental.
- Las familias sin adaptador de cálculo específico permanecen en modo documental.
- La marca ficticia o demostrativa debe ser visible y nunca confundirse con un producto real.
- El motor preliminar no equivale a proyecto, certificación ni validación normativa.

## Fuente incorporada

El PDF técnico adjunto sirve como referencia de requisitos y criterios a revisar, pero sus valores no se cargan como datos validados de fabricante automáticamente. La información de fabricantes y capacidades debe incorporarse con evidencia primaria verificable.
