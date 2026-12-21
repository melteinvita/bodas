# MELTEINVITA · Estado del proyecto

## Fase 3

- La rama autorizada es `feature/melteinvita-editor-v1`. El estado de partida es `0611ecab0d02b42e35aaee14f6558f8fdf9e89cb` y la última revisión de código probada es `d456f008f4b884c7f945cbec78ac1011e64a8622`.
- PostgreSQL 17 desechable y Chromium pasaron 2/2 jobs en CI. Las 21 composiciones se publicaron y abrieron con credenciales ficticias en el servidor de loopback. La ejecución cubrió permisos, fotos, actualización, calendario, RSVP y menús. [GitHub Actions](https://github.com/melteinvita/bodas/actions/runs/50637001657)
- Fase 3 cerrada en staging HTTPS tras validar el flujo publicado y retirar los datos ficticios.

## Verificación de staging HTTPS

- Checkpoint de código `3ede2d1a4a3bcaf54468e0e425da255dbcb5d11c`. La ejecución [GitHub Actions 50653964117](https://github.com/melteinvita/bodas/actions/runs/50653964117) empaquetó los dos Workers y comprobó las 21 composiciones. El 21/12/2026 se descargó el [artefacto 17376982454](https://github.com/melteinvita/bodas/actions/runs/50653964117/artifacts/17376982454) y se verificó su SHA-256 `1ef6840b7aaa777fcd1679e97335b3adca44bf2bc3b2ab714cffdc777e7398ed`. El ZIP verificado quedó en `%TEMP%/phase3-17376982454.zip`, con las carpetas `app` y `art` extraídas en `%TEMP%/melteinvita-fase3-17376982454`. GitHub indica caducidad del artefacto el 22/12/2026 a las 17:02 UTC.
- Supabase de staging `fjkysnpxtwdmvszhbrkg` con esquema CORE y bucket privado `melte-core-photos-v1` ya provisionados. El propietario recuperó el acceso y facilitó el ID de Hyperdrive `91ecbe8102ac4ccab4f41cd941a2a1bb`. La configuración del paquete de aplicación coincide con ambos identificadores. El 21/12/2026, una consulta de solo lectura confirmó que `melte_fase3_staging_worker` admite `LOGIN`, pertenece a `melte_core_app` y carece de superusuario y `BYPASSRLS`. La conexión efectiva se verificó con `/healthz` en el Worker.
- Cloudflare Workers Free. `melteinvita-fase3-arte` quedó publicado con la versión `9b05224f-dcb4-4eb1-acb7-90d187a6030e`. El [HTML de arte por HTTPS](https://melteinvita-fase3-arte.oralejo87.workers.dev/invitacion-invitacion-galerie.html) respondió HTTP 200 con `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow` y `frame-ancestors` limitado al origen HTTPS de aplicación.
- [`melteinvita-fase3-https`](https://melteinvita-fase3-https.oralejo87.workers.dev/) quedó publicado con la versión `00b971de-5c79-4422-a76a-4ddfa3684a5a`. El Worker usa el rol efectivo `melte_fase3_staging_worker` y la credencial privada como secreto de Cloudflare. [`/healthz`](https://melteinvita-fase3-https.oralejo87.workers.dev/healthz) respondió HTTP 200.
- La reapertura en Edge reprodujo el HTTP 500. Cloudflare devolvió el error 1101 y los registros confirmaron que el runtime cancelaba la petición que quedaba pendiente con el bloqueo compartido. La corrección conserva la serialización y da a cada petición en espera un temporizador propio. [Commit 750e48a](https://github.com/melteinvita/bodas/commit/750e48a78f0cbaf635a25a344b7f643b365a2f52)
- Tras desplegar la corrección pasaron cuatro rondas concurrentes de ambas invitaciones y ambas fotos publicadas, con 16 respuestas HTTP 200. Las lecturas cruzadas entre bodas y la lectura anónima de una foto privada devolvieron HTTP 403. Se conservó la evidencia previa del ensayo de API para recuperación de sesión, publicación, actualización, calendario, RSVP, menú y Storage privado.
- Playwright con Edge en modo headless y perfiles aislados verificó el flujo de invitación publicado. Black Tie Editorial (1440 × 900) mostró la portada, abrió la invitación, recibió dos fotos autenticadas y mostró el formulario de RSVP activo. Foto Cotidiana The Essence (412 × 839) mostró la portada, ejecutó la apertura y mostró RSVP cerrado según la fecha ficticia. Ambos enlaces eliminaron el fragmento de acceso de la URL tras consumirlo. Las capturas quedaron en `%TEMP%/melteinvita-fase3-17376982454/`.

### Limpieza verificada

- Se retiraron exclusivamente las dos bodas de la validación, sus filas CORE y la credencial efímera de administrador. La consulta final comprobó 0 bodas, 0 filas relacionadas, 0 credenciales del ensayo y 0 objetos de Storage asociados a esas bodas.

## Continuidad local

- El checkout `bodas-activo` está en `40734b2`. El workflow local sin seguimiento coincide por hash con el del checkpoint remoto `3ede2d1a`. El artefacto permite continuar el despliegue sin recuperar un checkout completo ni repetir el empaquetado.
