# MELTEINVITA · Estado del proyecto

## Fase 3

- La rama autorizada es `feature/melteinvita-editor-v1`. El estado de partida es `0611ecab0d02b42e35aaee14f6558f8fdf9e89cb` y la última revisión de código probada es `d456f008f4b884c7f945cbec78ac1011e64a8622`.
- PostgreSQL 17 desechable y Chromium pasaron 2/2 jobs en CI. Las 21 composiciones se publicaron y abrieron con credenciales ficticias en el servidor de loopback. La ejecución cubrió permisos, fotos, actualización, calendario, RSVP y menús. [GitHub Actions](https://github.com/melteinvita/bodas/actions/runs/50637001657)
- El cierre técnico en CI está verificado. La fase sigue abierta para la validación en staging HTTPS.

## Verificación de staging HTTPS

- Checkpoint de código `3ede2d1a4a3bcaf54468e0e425da255dbcb5d11c`. La ejecución [GitHub Actions 50653964117](https://github.com/melteinvita/bodas/actions/runs/50653964117) empaquetó los dos Workers y comprobó las 21 composiciones. El 21/12/2026 se descargó el [artefacto 17376982454](https://github.com/melteinvita/bodas/actions/runs/50653964117/artifacts/17376982454) y se verificó su SHA-256 `1ef6840b7aaa777fcd1679e97335b3adca44bf2bc3b2ab714cffdc777e7398ed`. El ZIP verificado quedó en `%TEMP%/phase3-17376982454.zip`, con las carpetas `app` y `art` extraídas en `%TEMP%/melteinvita-fase3-17376982454`. GitHub indica caducidad del artefacto el 22/12/2026 a las 17:02 UTC.
- Supabase de staging `fjkysnpxtwdmvszhbrkg` con esquema CORE y bucket privado `melte-core-photos-v1` ya provisionados. El propietario recuperó el acceso y facilitó el ID de Hyperdrive `91ecbe8102ac4ccab4f41cd941a2a1bb`. La configuración del paquete de aplicación coincide con ambos identificadores. El 21/12/2026, una consulta de solo lectura confirmó que `melte_fase3_staging_worker` admite `LOGIN`, pertenece a `melte_core_app` y carece de superusuario y `BYPASSRLS`. La conexión efectiva por Hyperdrive queda pendiente de comprobar en el Worker.
- Cloudflare Workers Free. `melteinvita-fase3-arte` quedó publicado con la versión `9b05224f-dcb4-4eb1-acb7-90d187a6030e`. El [HTML de arte por HTTPS](https://melteinvita-fase3-arte.oralejo87.workers.dev/invitacion-invitacion-galerie.html) respondió HTTP 200 con `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow` y `frame-ancestors` limitado al origen HTTPS de aplicación.
- `melteinvita-fase3-https` quedó publicado con la versión `0aecb3c4-83ef-466a-ab2c-2df23fdbab2c`, con la credencial privada configurada como secreto en Cloudflare. El editor respondió HTTP 200 y [`/healthz`](https://melteinvita-fase3-https.oralejo87.workers.dev/healthz) devolvió HTTP 200 con `{"status":"ok"}`. Se corrigió el 503 validando el rol efectivo de PostgreSQL, `melte_fase3_staging_worker`, además de los requisitos de privilegios del CORE. Cloudflare mostró la caché de Hyperdrive deshabilitada.
- El ensayo por API HTTPS con dos bodas ficticias pasó. Comprobó recuperación de sesión, publicación y actualización, datos independientes, denegación de acceso cruzado, calendario, persistencia de RSVP y menú, imagen de invitación privada y subida y lectura de una foto privada en Storage. Se reutilizó ese resultado para la revisión final.
- La comprobación visual en Microsoft Edge falló en los dos enlaces ficticios. Ambas páginas mostraron «La invitación no se pudo abrir por completo». Para la boda B, DevTools registró un HTTP 500 en `/v1/weddings/{id}/published-invitation`. El fallo queda abierto y bloquea el cierre de la fase.

### Limpieza y siguiente paso

- Limpieza de staging verificada. Supabase Storage confirmó el borrado del único JPEG ficticio y se retiró el marcador vacío de su carpeta. PostgreSQL confirmó 0 bodas del ensayo, 0 filas relacionadas en las tablas CORE, 0 credenciales de administrador del ensayo y 0 objetos de Storage asociados a esas dos bodas.
- Diagnosticar el HTTP 500 del flujo de invitación y repetir únicamente la comprobación visual afectada antes de declarar cerrada la fase.

## Continuidad local

- El checkout `bodas-activo` está en `40734b2`. El workflow local sin seguimiento coincide por hash con el del checkpoint remoto `3ede2d1a`. El artefacto permite continuar el despliegue sin recuperar un checkout completo ni repetir el empaquetado.
