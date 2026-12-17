# Fase 02 — CORE técnico validado; integración de presentación pendiente
Base fase 1: 7588874; rama feature/melteinvita-core-v1. Código comprobado: bf6ac8494c9fbe98966cd9868ebcb0214c33789e (CI 49874044133, 8/8 jobs exitosos). Revisión temporal adicional: 09535dd0fd9ab29533eded2b7959fea7a176840d, CI 49874301204: al guardar este informe 7/8 jobs exitosos y Édition Noire aún en curso. No se repiten auditorías artísticas.
| Hito | Resultado |
|---|---|
| 1 | Completo: manifiesto, principios, respaldo y 7 referencias recuperados. |
| 2 | Modelo relacional y API implementados; contratos y adaptadores comunes. |
| 3 | Persistencia real SQLite y PostgreSQL desechable, aislamiento verificable entre bodas y grupos, RLS en esquema privado, credenciales hash. Persistencia Supabase real verificada (ver evidencia); conexión del backend y login real pendientes. |
| 4 | Servicios funcionales preliminares para los 11 módulos; ventanas y controles servidor; no están certificados todos los flujos de producto. |
| 5 | Mediterranean 3/3: Chromium móvil, apertura, RSVP titular/acompañante, menú, música, mensaje, cápsula e ICS; flujo álbum Roots, moderación y acceso de proyección. No certificación de producción ni de todos los flujos. |
| 6 | 21/21: RSVP afirmativo y negativo, menú y calendario en Chromium. 18 pruebas de DOM programáticas, no recorrido visual completo. Funciones restantes, idioma, datos de boda/arte y álbum en todas aún pendientes. |
| 7 | Documentación, versión GitHub, CI repetible. No cerrar fase con requisitos pendientes. |
Pruebas: 8/8 Python en último trabajo piloto, 3/3 mapeos piloto JS, 3/3 mapeos familias JS por cada trabajo; PostgreSQL 17 con pruebas de persistencia, RLS por boda/grupo, y liberación de plaza. 21 composiciones en evidencia CI 49874044133; consulta https://github.com/melteinvita/bodas/actions/runs/49874044133. Última revisión https://github.com/melteinvita/bodas/actions/runs/49874301204. Los intentos fallidos previos permitieron corregir apertura de acordeón música y alias classic/veggie de Black Tie; no ocultar que las pruebas no son certificación de producción.
No se modifica arte aprobado ni se fusiona main; datos ficticios únicamente. El bloqueo histórico de acceso Supabase fue resuelto. Git local sin DNS, resuelto para pruebas mediante worktrees fijados de GitHub Actions. La migración privada sí está aplicada en el proyecto original; no se usaron proyectos ajenos ni se publicaron datos. Aún se requiere conexión autorizada del backend, autenticación/entrega de enlaces y almacenamiento seguros, completar adaptadores y regresión visual. Fase 3 no iniciada.


## Recuperación de acceso Supabase (16/12/2026)
- Conector de la cuenta MELTEINVITA confirmado. Proyecto histórico `Invitaciones-Boda` localizado; estaba pausado. Restauración aceptada por Supabase; estado finalmente `ACTIVE_HEALTHY`.
- Segunda ejecución CI 49874301204 confirmada: **8/8 trabajos exitosos**.
- Migración inicial versionada y prueba SQL con fixtures ficticios y rollback preparadas en `core-v1/migrations/`; nueva CI comprueba SQL exacto en PostgreSQL desechable y ausencia de accesos directos API. Aplicada y verificada en Supabase real; nueva CI exitosa. Véase CORE-V1-SUPABASE-EVIDENCE.md.

## Verificación posterior
Migración registrada, 11 tablas/políticas RLS forzadas, aislamiento SQL y persistencia de dos bodas sintéticas confirmados en Supabase real; fixtures retirados. La API y almacenamiento de producción no están conectados, y los módulos restantes de 18 composiciones siguen pendientes. No declarar cierre.


## Extensión de cobertura técnica de las 21 composiciones
CI 49917118256, 8/8: además del RSVP/menú y calendario, las 21 composiciones probaron el componente común guest-tools (música, mensajes, cápsula, idiomas, subida de fotografía, galería, moderación, proyección, agradecimientos y aislamiento) con datos ficticios. El widget no sustituye los diseños originales ni certifica que los controles artísticos propios estén vinculados. Se añadió WSGI reutilizando las reglas Python existentes, validación de rol servidor, caducidad de enlace conforme a vigencia, renovación operativa de credenciales, lanzador de fragmento sin persistencia navegador. Pruebas locales de WSGI, HTTP, aislamiento, revocación y enlaces pasaron. Suite local completa limitada por ausencia de Pillow; CI anterior sí verificó fotografía. CI 49918075064 de WSGI/lanzador: success. No existe host Python conectado al Supabase real. No iniciar fase 3.

## Storage real y contrato multimedia
Bucket privado Supabase creado y verificado, migración 20261216221350. Backend `SupabasePhotoStore` usa objeto boda/ID.jpg y clave privada de servidor; alternativa filesystem persistente. Sin prueba de subida/lectura contra la instancia real por falta de credencial de ejecución y host. El entorno de ejecución local se desconectó, la CI remota permite verificar los cambios. No declarar cierre.

CI final del adaptador de Storage 49918599229 y comprobación de migración inicial 49918599305: success (753162d); la prueba de transporte Storage es simulada, no subida a la instancia. Preparado Blueprint staging gratuito Render con variables secretas sin valor y sin auto-deploy; no se ha conectado ni creado servicio. No basta para cerrar fase 2.


## Cloudflare — 17/12/2026
Render descartado. Adaptador Python Worker aislado y CI de compilación exitosa 49930654999 (92d673f); suite piloto automática 49930654962 success. Supabase: rol dedicado melte_core_cloudflare creado sin BYPASSRLS ni privilegios administrativos, miembro de melte_core_app y con acceso al esquema privado verificado. Hyperdrive melteinvita-core-staging, ID 91e7944b42fc4c0b877bd86fd1b61f0f, conexión directa aceptada y caché desactivada. No se modificó LUDUX ni se contrató un plan. Cloudflare solo tenía instalada la cuenta personal GitHub; usuario autorizó vincular exclusivamente melteinvita/bodas. El acceso al formulario de inicio de sesión GitHub fue rechazado por autorización del navegador; pendiente completar login e instalación manual del conector para ese único repo. No desplegado aún. Próximo paso: configurar Worker melteinvita-core-staging, rama feature/melteinvita-core-v1, raíz core-v1, build `uv run --no-project --python 3.13 python prepare_cloudflare.py`, deploy `cd cloudflare_build && uv run --python 3.13 pywrangler deploy`, secreto privado Storage y pruebas HTTP reales. Faltan integración nativa restante y cierre. No certificar aún fase 2.


## Cierre técnico del CORE — 17/12/2026
- Cloudflare Worker de staging conectado a Supabase a través de Hyperdrive; `/healthz` real 200 OK. Solución de pg8000 y persistencia de secreto cifrado en despliegues (`f64b68d`).
- Prueba HTTP real mediante dos bodas sintéticas separadas: autenticación y aislamiento cruzado, invitación, menú, RSVP de titular y acompañante, asignación de mesa, canción, mensaje, cápsula bloqueada, ICS; fotografía privada (subida, estado pendiente, moderación, proyección, descarga JPEG, acceso cruzado denegado), agradecimiento y revocación. Pasaron los siete bloques funcionales. Se corrigió incompatibilidad de construcción Fetch binario mediante Fetch nativo y buffers tipados (`04529ad`).
- Evidencia adicional Supabase: 2 asistentes, 1 asiento, 2 recuerdos, 1 foto aprobada, 1 agradecimiento, 1 credencial revocada. Eliminadas exclusivamente las dos bodas de QA: 0 bodas, 0 credenciales, 0 objetos de prueba restantes.
- `d50666516ca7049b26898ce670643aedcf74d580` retira rutas de prueba y diagnóstico público, conserva transporte multimedia comprobado. No se toca `main`, las obras artísticas aprobadas ni LUDUX; no Render ni servicios de pago.
- Estado: CORE técnico y servicios reales validados; 21 composiciones tienen cobertura del componente común y controles RSVP/menú/calendario. No se certifica integración artística nativa de todos los controles de las otras composiciones, ni editor universal, ni lanzamiento comercial; queda trabajo de integración de presentación antes de declarar el producto listo. Una clave API antigua sobrante requiere revocación autorizada; no confundir con el rol PostgreSQL homónimo.
