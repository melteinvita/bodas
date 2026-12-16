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
- 2: árboles/blobs y tamaños de fragmentos confirmados; SHA-256 binario y ZIP pendientes de ejecución local.
- 3: 21 entradas indexadas.
- 4: integración independiente, script reproducible (sintaxis Python verificada).
- 5: matriz CORE y divergencias documentadas.
- 6: validación estática e historial CI; local Git bloqueado por SSL, pruebas físicas y proveedor demo no retest.
- 7: documentación y matriz maestra actualizada.
- 8: rama y commit de integración a verificar tras publicación.

Siguiente acción de cierre: ejecutar pasos 2 y 3 en entorno con Git autorizado; comprobar ZIP de origen con herramientas de archivo si corresponde y registrar resultados. Mantener congelado el arte.
