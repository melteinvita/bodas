# Cloudflare staging gratuito — adaptación candidata
No se despliega Render. El adaptador reutiliza CORE, PgCore y la API WSGI; no modifica invitaciones. Python Workers y Hyperdrive son compatibles a partir de 2026-09-08; no usar Containers ni planes de pago.

## Build dirigido
En core-v1, con Python 3.13, uv y Node disponibles:
1. `python prepare_cloudflare.py`
2. `cd cloudflare_build` y `uv run pywrangler deploy --dry-run`
3. Resolver dependencias compatibles con WASM si el build no las admite; guardar el lockfile verificado antes de desplegar.

## Provisionamiento pendiente
- Conexión Hyperdrive nueva exclusiva de MELTEINVITA, contra el Supabase original y usuario de ejecución dedicado miembro de melte_core_app, no superusuario ni BYPASSRLS. Desactivar caché de consultas (el contexto RLS es transaccional). TLS upstream obligatorio. No reutilizar configuración de LUDUX.
- Establecer MELTE_HYPERDRIVE_ID en el entorno de build y volver a generar wrangler.jsonc; nunca almacenar una contraseña o secreto en GitHub. Configurar CORE_SUPABASE_STORAGE_SECRET como secreto del Worker, no variable pública.
- Publicar solo el Worker nuevo tras build válido. Verificar /healthz y dos bodas sintéticas: persistencia, acceso independiente, subida/lectura/denegación de fotos y retirada de fixtures. Enrutamiento de invitaciones y API bajo mismo origen antes de publicar la experiencia invitado.
- Ningún despliegue o cierre está certificado mediante este documento.

## Evidencia 17/12/2026
- CI 49930058567: bundle Cloudflare compilado correctamente (dry-run). Dependencias WASM resueltas; se fijan versiones reales de Pillow 12.2.0, psycopg 3.3.10 y tzdata 2026.6.
- Rol dedicado `melte_core_cloudflare` creado en Supabase, acceso heredado a melte_core_app y BYPASSRLS desactivado; Hyperdrive `melteinvita-core-staging` creado con caché desactivada. No se modificó LUDUX ni se activó un plan de pago. ID de binding 91e7944b42fc4c0b877bd86fd1b61f0f; no contiene credenciales.
- Falta publicar el Worker, secreto de Storage y verificar HTTP, persistencia, aislamiento y foto reales; fase 2 permanece abierta.
