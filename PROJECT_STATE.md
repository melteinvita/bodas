# MELTEINVITA · Estado del proyecto

## Fase 3

- La rama autorizada es `feature/melteinvita-editor-v1`. El estado de partida es `0611ecab0d02b42e35aaee14f6558f8fdf9e89cb` y la última revisión de código probada es `d456f008f4b884c7f945cbec78ac1011e64a8622`.
- PostgreSQL 17 desechable y Chromium pasaron 2/2 jobs en CI. Las 21 composiciones se publicaron y abrieron con credenciales ficticias en el servidor de loopback. La ejecución cubrió permisos, fotos, actualización, calendario, RSVP y menús. [GitHub Actions](https://github.com/melteinvita/bodas/actions/runs/50637001657)
- El cierre técnico en CI está verificado. La fase sigue abierta para la validación en staging HTTPS.

## Verificación de staging HTTPS

- El proyecto aislado `melteinvita-fase3-staging` (`fjkysnpxtwdmvszhbrkg`) está activo y la cotización de alta fue 0 al mes. El catálogo confirma cuatro registros de migración, 15 tablas CORE con RLS forzada, cuatro políticas de publicación y el bucket `melte-core-photos-v1` privado con una política restrictiva para clientes directos. El esquema tenía cero bodas antes del ensayo. La primera aplicación de borradores creó los objetos pero no registró el historial, por lo que su migración de registro comprobó las tablas, la RLS y sus políticas antes de asentarlas.
- Cloudflare muestra Workers Free. El Hyperdrive anterior `melteinvita-core-staging` apunta al Supabase original. Para el nuevo destino se creó el rol `melte_fase3_staging_worker` exclusivamente en el Supabase de staging, miembro de `melte_core_app`, sin superusuario ni bypass de RLS. Quedó con `NOLOGIN` hasta que el propietario establezca su contraseña.
- `staging/phase3/build.py` prepara dos bundles con nombres independientes. El Worker de aplicación reúne editor, catálogo, invitación y API del CORE. El Worker de arte usa un origen HTTPS distinto y verifica los blobs de los respaldos fijados en `registry.json`. La compilación de Python y la generación local del bundle de aplicación con un ID de prueba pasaron. Falta ejecutar el empaquetado con los siete respaldos Git y desplegar ambos bundles para comprobar sus rutas y los activos de arte.

### Puesta en marcha pendiente

1. En el SQL Editor de `melteinvita-fase3-staging`, el propietario habilita `melte_fase3_staging_worker` con `ALTER ROLE melte_fase3_staging_worker LOGIN PASSWORD '…';`, usando una contraseña aleatoria de su gestor. En Cloudflare crea `melteinvita-fase3-https` en **Hyperdrive → Conectar base de datos pública** contra `db.fjkysnpxtwdmvszhbrkg.supabase.co:5432/postgres` con ese usuario, TLS y caché desactivada. El único dato de ese formulario que se comparte para compilar es el ID del binding. [Conexión directa Supabase](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-database-providers/supabase/) · [Caché Hyperdrive](https://developers.cloudflare.com/hyperdrive/concepts/query-caching/)
2. Desde un checkout con los siete respaldos aprobados, ejecutar `python staging/phase3/build.py --repo . --output RUTA_NUEVA --app-origin URL_APP --art-origin URL_ARTE --hyperdrive-id ID` con los orígenes HTTPS de los Workers `melteinvita-fase3-https` y `melteinvita-fase3-arte`. Desplegar el arte estático y el Worker Python con la herramienta ya usada por el repositorio. Guardar la clave privada de Storage del proyecto de staging en el secreto `CORE_SUPABASE_STORAGE_SECRET` de Cloudflare.
3. Ejecutar el ensayo HTTPS con dos bodas ficticias. Quedan por validar la recuperación de sesión, la publicación y actualización, el enlace de invitado, el acceso cruzado denegado, las fotos privadas y los módulos CORE publicados. Hasta entonces la fase sigue abierta.

## Continuidad local

- Copia de trabajo de la fase 3 en `C:\Desarrollo\MELTEINVITA\fase-03-publicacion\core-v1`. La revisión de los checkouts locales conocidos no encontró el checkpoint. El intento de clon independiente en `C:\Desarrollo\MELTEINVITA\bodas-checkout` falló por falta de conexión de la terminal a GitHub por HTTPS. El conector sí permite consultar y respaldar la rama. Para recuperar un checkout completo y actualizado hace falta acceso Git al remoto desde la terminal o un bundle Git del repositorio que incluya la rama y su historial.
- Registrar la URL de staging, la revisión y el resultado del ensayo en esta página sin guardar credenciales.
