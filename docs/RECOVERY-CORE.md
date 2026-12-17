# RECOVERY · fase 2 abierta
Rama feature/melteinvita-core-v1. Base fase 1 7588874; CI 49917118256 (4fc465d) 8/8 y 49918075064 (9064191) success. 21 composiciones con RSVP/menú propios y widget común para música, mensajes, cápsulas, idiomas, fotos, moderación, proyección, agradecimiento y calendario. Supabase real activo: migración 20261216215818, 11 tablas con RLS, dos bodas sintéticas verificadas y retiradas. Migración 20261216221350: bucket privado y política restrictiva de acceso directo verificados. WSGI y lanzador común implementados. Adaptador Storage preparado. CI 49918599229 y 49918599305 success (753162d). Falta host Python/secretos de runtime, prueba real API y foto, personalización artística nativa pendiente. Blueprint gratuito Render preparado, sin desplegar; falta conexión del propietario. Entorno local desconectado; acceso GitHub/Supabase disponible. No iniciar fase 3.


## Cloudflare — 17/12/2026
Render descartado. Adaptador Python Worker aislado y CI de compilación exitosa 49930654999 (92d673f); suite piloto automática 49930654962 success. Supabase: rol dedicado melte_core_cloudflare creado sin BYPASSRLS ni privilegios administrativos, miembro de melte_core_app y con acceso al esquema privado verificado. Hyperdrive melteinvita-core-staging, ID 91e7944b42fc4c0b877bd86fd1b61f0f, conexión directa aceptada y caché desactivada. No se modificó LUDUX ni se contrató un plan. Cloudflare solo tenía instalada la cuenta personal GitHub; usuario autorizó vincular exclusivamente melteinvita/bodas. El acceso al formulario de inicio de sesión GitHub fue rechazado por autorización del navegador; pendiente completar login e instalación manual del conector para ese único repo. No desplegado aún. Próximo paso: configurar Worker melteinvita-core-staging, rama feature/melteinvita-core-v1, raíz core-v1, build `uv run --no-project --python 3.13 python prepare_cloudflare.py`, deploy `cd cloudflare_build && uv run --python 3.13 pywrangler deploy`, secreto privado Storage y pruebas HTTP reales. Faltan integración nativa restante y cierre. No certificar aún fase 2.


## Avance de despliegue 17/12/2026
Cloudflare Worker `melteinvita-core-staging` creado y conectado al repo oficial. Primer build bff0a590 compiló correctamente y falló únicamente por fecha UTC futura; corregida compatibilidad al 15/12 en commit 44a45c8. Configuración de compilación guardada: rama feature/melteinvita-core-v1, raíz core-v1, `uv run --no-project --python 3.13 python prepare_cloudflare.py`, deploy `cd cloudflare_build && uv run --python 3.13 pywrangler deploy`, sin builds de vista previa. Se autorizó y creó token administrado por Cloudflare. Clave de almacenamiento dedicada pendiente de rotación y vinculación segura; no utilizar ni exponer datos de credenciales. Este commit activa el build de la rama; falta confirmación de publicación, prueba /healthz y pruebas funcionales reales. Fase 2 abierta.

Cloudflare build 319982b5 falló durante instalación automática de psycopg nativo. Corregida raíz a `/` (compilación `cd core-v1 && uv run --no-project --python 3.13 python prepare_cloudflare.py`; deploy `cd core-v1/cloudflare_build && uv run --python 3.13 pywrangler deploy`). Se conserva branch exclusivo. El push activa compilación corregida; aún no certificada.


### Último estado (17/12/2026)
- Commit `188031b955408513ce868b2fdb67279f08221336`: adaptador pg8000 exclusivo del bundle Cloudflare para resolver ausencia de libpq; no cambia el adaptador normal.
- Cloudflare confirmó el secreto cifrado `CORE_SUPABASE_STORAGE_SECRET` (clave dedicada `melte_core_runtime`).
- El endpoint real `/healthz` responde `{"error":"core_unavailable"}`. El Worker existe, pero no se ha certificado el acceso efectivo a PostgreSQL/storage ni las pruebas E2E. No declarar Fase 2 cerrada.
- Próxima acción única: instrumentar fallo por etapa sin exponer credenciales y verificar runtime (Hyperdrive, role assertion, WSGI). No repetir auditorías artísticas o CI ya aprobadas. Revocar clave antigua sobrante `melte_core_cloudflare` tras confirmación inequívoca; no eliminar el usuario PostgreSQL homónimo.


### RESUELTO — conexión real (17/12/2026)
- Diagnóstico temporal en commit `768a4671cb4e109f5e7d83dac855acdfca399af9`: `storage_config / AttributeError`; el secreto se había perdido con el despliegue. El login PostgreSQL dedicado fue verificado, con permisos de rol limitados y sin BYPASSRLS.
- Commit `f64b68d6418114f7a051624d25c5c7d3554d8b2a`: `keep_vars: true`, declaración del secreto requerido, secreto restaurado cifrado en Cloudflare; despliegue 525de814 correcto (versión `8cbc1494-0a0d-4aed-b3e1-dd33895bfa1d`).
- `/healthz`: `{"status":"ok"}` verificado antes y después de dicho despliegue. Este endpoint incluye comprobación del rol real vía Hyperdrive; no acredita operaciones de bucket ni E2E de invitados/novios.
- Siguiente paso: pruebas funcionales reales E2E con dos bodas de prueba y limpieza, sin volver a las auditorías previas. Retirar diagnóstico temporal público de staging antes del cierre final; revocar clave API sobrante previa autorización inequívoca.
