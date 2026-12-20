# MELTEINVITA · Estado del proyecto

## Fase 3

- La rama autorizada es `feature/melteinvita-editor-v1`. El estado de partida es `0611ecab0d02b42e35aaee14f6558f8fdf9e89cb` y la última revisión de código probada es `d456f008f4b884c7f945cbec78ac1011e64a8622`.
- PostgreSQL 17 desechable y Chromium pasaron 2/2 jobs en CI. Las 21 composiciones se publicaron y abrieron con credenciales ficticias en el servidor de loopback. La ejecución cubrió permisos, fotos, actualización, calendario, RSVP y menús. [GitHub Actions](https://github.com/melteinvita/bodas/actions/runs/50637001657)
- El cierre técnico en CI está verificado. La fase sigue abierta para la validación en staging HTTPS.

## Verificación de staging HTTPS

- El conector de la cuenta MELTEINVITA devolvió un único proyecto Supabase, `Invitaciones-Boda`, el mismo proyecto que identifica la configuración de Storage del Worker. La documentación del repositorio vincula también `melteinvita-core-staging` a ese Supabase original. La consulta de ramas de desarrollo no estuvo disponible en el conector. No hay un destino aislado verificado para este ensayo. [Configuración del Worker](https://github.com/melteinvita/bodas/blob/0611ecab/core-v1/prepare_cloudflare.py) · [Configuración de Cloudflare documentada](https://github.com/melteinvita/bodas/blob/0611ecab/core-v1/deploy/CLOUDFLARE.md)
- El Worker del checkpoint delega en el adaptador WSGI, que expone la API del CORE. La página de invitado y el render de composiciones aprobadas todavía se sirven desde `editor_preview.py` en loopback. Para el ensayo HTTPS hay que conectar la página, el editor y la API bajo el origen HTTPS de staging y ofrecer el arte aprobado desde su origen aislado.
- En HTTPS quedan por comprobar autenticación y recuperación de sesión, publicación y actualización, entrega de enlaces, permisos y fotografías privadas, y los módulos CORE publicados. Esta revisión se limitó a consultar configuración y evidencia.
- Para continuar, identificar un proyecto o rama Supabase existente y vacío con base de datos y Storage separados, junto con un Worker y un binding Hyperdrive exclusivos de staging. Si falta infraestructura, confirmar que se puede habilitar sin coste y autorizar su alta y el despliegue. El operador debe configurar los secretos en Cloudflare y el acceso de ejecución limitado a ese destino. Una rama de Supabase solo es candidata si se comprueba que tiene credenciales propias y está vacía de datos reales. [Aislamiento de ramas Supabase](https://supabase.com/docs/guides/deployment/branching)

## Continuidad local

- Copia de trabajo de la fase 3 en `C:\Desarrollo\MELTEINVITA\fase-03-publicacion\core-v1`. La revisión de los checkouts locales conocidos no encontró el checkpoint. El intento de clon independiente en `C:\Desarrollo\MELTEINVITA\bodas-checkout` falló por falta de conexión de la terminal a GitHub por HTTPS. El conector sí permite consultar y respaldar la rama. Para recuperar un checkout completo y actualizado hace falta acceso Git al remoto desde la terminal o un bundle Git del repositorio que incluya la rama y su historial.
- Una vez acreditado el destino, ejecutar un solo ensayo HTTPS con dos bodas ficticias. Recuperar la sesión de pareja, publicar y actualizar una invitación, abrir el enlace desde una sesión de invitado independiente, verificar el acceso cruzado denegado y las fotos privadas, y confirmar el funcionamiento de los módulos CORE habilitados. Registrar el Worker, la revisión y los resultados sin guardar credenciales.
