# Recuperar MELTEINVITA · colección consolidada
Rama `integration/collection-v1`. Requiere Git autenticado y Python 3; no desactivar TLS ni usar datos reales.

## Procedimiento reproducible
1. Clonar el repositorio oficial (o usar copia existente con origin y acceso), obtener la rama sin fusionarla en main.
2. Desde la raíz de la rama de integración: `python collection/recover.py --fetch` verifica los siete respaldos fijados, commits de producto, blobs, rutas directas y hashes SHA-256 de los 25 fragmentos y sus concatenaciones.
3. `python collection/recover.py --fetch --restore ../melteinvita-collection` crea siete worktrees detached desde los respaldos aprobados. Git comparte el almacén de objetos; las rutas quedan intactas, sin colisión. No sobrescribe rutas ni worktrees distintos o modificados. Los siete incluyen fuentes, arte, fuentes tipográficas, configuración y QA correspondientes.
4. Para el navegador, desde cada worktree ejecutar `python -m http.server 8147 --bind 127.0.0.1` (uno a la vez o puerto distinto); acceder con `demo_path` del manifiesto. French admite servidor histórico `python tools/qa/serve-french.py --port 8147`. No usar file:// para pruebas que requieren IndexedDB/canvas.
5. Blooming Garden histórico: dentro del worktree, `cd blooming-garden/v1.6 && python restaurar_respaldo.py`. Ver RECONSTRUIR_DEMOS.md; no confundir demos históricas reconstruidas con candidate/ aprobado. Verificación de hashes en recover.py no reconstruye físicamente esas demos.
6. Si una ref cambia, STOP: el manifiesto nunca se mueve silenciosamente. Recuperar el SHA exacto y cotejar acta. Conservar históricos. No borrar worktrees, ni hacer reset, ni sobrescribir backups.

## Hitos
- 1: refs y actas definitivas confirmadas.
- 2: árboles/blobs, 25/25 SHA-256 partes, 7/7 concatenaciones y 3/3 ZIP íntegros comprobados.
- 3: 21 entradas indexadas.
- 4: integración independiente, script reproducible; 7/7 worktrees materializados, limpios y con HEAD exacto. Se corrigió sparse-checkout heredado y se verificó la recuperación.
- 5: matriz CORE y divergencias documentadas.
- 6: 269/269 blobs materializados, 21/21 HTTP 200 local e historial CI; SSL resuelto usando CA del entorno sin desactivar TLS. Navegador, dispositivos físicos y proveedor externo no retest.
- 7: documentación y matriz maestra actualizada.
- 8: primer commit de integración e0b93716fa4affe214f5f0dd235dd033cf115245 confirmado; resultados de recuperación se guardan en commit posterior de cierre.

Fase 1 cerrada en alcance técnico de prototipo. Para repetir, seguir pasos 1–6. Mantener congelado el arte. Siguiente fase: arquitectura universal CORE, no iniciada.


## Continuación de fase 2 (16/12/2026)
La base artística queda congelada. Ver [RECOVERY-CORE.md](RECOVERY-CORE.md) para el estado actualizado del CORE; no iniciar fase 3.


## Fase 2 · actualización
Ver [RECOVERY-CORE.md](RECOVERY-CORE.md). Cuenta Supabase conectada; proyecto histórico activo. Migración aislada aplicada; evidencia SQL en CORE-V1-SUPABASE-EVIDENCE.md. API productiva y módulos UI restantes pendientes. No iniciar fase 3.

Actualización: CI de los 21 módulos comunes y servidor WSGI exitosas. Bucket privado Supabase real creado; adaptador comprobado en laboratorio, alojamiento y secretos pendientes. Ver RECOVERY-CORE.md.
