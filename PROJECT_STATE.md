# MELTEINVITA · Estado del proyecto

## Fase 3

- La rama autorizada es `feature/melteinvita-editor-v1`. El estado de partida es `0611ecab0d02b42e35aaee14f6558f8fdf9e89cb` y la última revisión de código probada es `d456f008f4b884c7f945cbec78ac1011e64a8622`.
- PostgreSQL 17 desechable y Chromium pasaron 2/2 jobs en CI. Las 21 composiciones se publicaron y abrieron con credenciales ficticias en el servidor de loopback. La ejecución cubrió permisos, fotos, actualización, calendario, RSVP y menús. [GitHub Actions](https://github.com/melteinvita/bodas/actions/runs/50637001657)
- El cierre técnico en CI está verificado. La fase sigue abierta para la validación en staging HTTPS.

## Verificación de staging HTTPS

- Checkpoint de código `3ede2d1a4a3bcaf54468e0e425da255dbcb5d11c`. La ejecución [GitHub Actions 50653964117](https://github.com/melteinvita/bodas/actions/runs/50653964117) empaquetó los dos Workers y comprobó las 21 composiciones. El 21/12/2026 se descargó el [artefacto 17376982454](https://github.com/melteinvita/bodas/actions/runs/50653964117/artifacts/17376982454) y se verificó su SHA-256 `1ef6840b7aaa777fcd1679e97335b3adca44bf2bc3b2ab714cffdc777e7398ed`. El ZIP verificado quedó en `%TEMP%/phase3-17376982454.zip`, con las carpetas `app` y `art` extraídas en `%TEMP%/melteinvita-fase3-17376982454`. GitHub indica caducidad del artefacto el 22/12/2026 a las 17:02 UTC.
- Supabase de staging `fjkysnpxtwdmvszhbrkg` con esquema CORE y bucket privado `melte-core-photos-v1` ya provisionados. El propietario recuperó el acceso y facilitó el ID de Hyperdrive `91ecbe8102ac4ccab4f41cd941a2a1bb`. La configuración del paquete de aplicación coincide con ambos identificadores. El 21/12/2026, una consulta de solo lectura confirmó que `melte_fase3_staging_worker` admite `LOGIN`, pertenece a `melte_core_app` y carece de superusuario y `BYPASSRLS`. La conexión efectiva por Hyperdrive queda pendiente de comprobar en el Worker.
- Cloudflare Workers Free. El 21/12/2026, `/healthz` en [el origen de aplicación](https://melteinvita-fase3-https.oralejo87.workers.dev/healthz) y una [ruta HTML del paquete de arte](https://melteinvita-fase3-arte.oralejo87.workers.dev/invitacion-invitacion-galerie.html) devolvieron HTTP 404. La comprobación de HTTPS se limitó a esos accesos; el ensayo funcional sigue pendiente.
- El propietario autorizó las herramientas oficiales en un entorno temporal. Wrangler `4.176.1` y PyWrangler `1.17.10` quedaron disponibles bajo `%TEMP%/melteinvita-fase3-17376982454`. Wrangler informó que no había sesión y se inició la autorización de dispositivo de Cloudflare. El despliegue espera su aprobación en la cuenta `Oralejo87`. [Autorización de Wrangler](https://developers.cloudflare.com/changelog/post/2026-08-04-wrangler-login-device-flow/)

### Puesta en marcha pendiente

1. Con Wrangler autenticado en Cloudflare, reutilizar el artefacto verificado. Desplegar `melteinvita-fase3-arte` con `art/wrangler.jsonc` y conservar las cabeceras del paquete y `html_handling: none`. Dar de alta `melteinvita-fase3-https` sin ruta pública para que el propietario pueda guardar el secreto requerido.
2. El propietario guarda la clave privada de Storage de Supabase de staging únicamente como secreto `CORE_SUPABASE_STORAGE_SECRET` de `melteinvita-fase3-https`. Desplegar la aplicación con `app/wrangler.jsonc` y verificar su conexión y la configuración aislada de Hyperdrive.
3. Ejecutar el ensayo HTTPS con dos bodas ficticias. Comprobar recuperación de sesión, publicación y actualización, enlace de invitado, denegación de acceso cruzado, fotos privadas y módulos CORE incluidos invitados y RSVP. Retirar los datos ficticios al cerrar la prueba. La fase sigue abierta hasta registrar el resultado.

## Continuidad local

- El checkout `bodas-activo` está en `40734b2`. El workflow local sin seguimiento coincide por hash con el del checkpoint remoto `3ede2d1a`. El artefacto permite continuar el despliegue sin recuperar un checkout completo ni repetir el empaquetado.
