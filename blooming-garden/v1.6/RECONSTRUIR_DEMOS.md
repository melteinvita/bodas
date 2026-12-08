# Blooming Garden V1.6 — Respaldo completo

Rama independiente de desarrollo. Los 137 archivos locales de V1.6 se conservan: 130 directos y siete archivos grandes divididos en 25 fragmentos binarios. Las vistas web ligeras están en `preview/`.

## Restaurar archivos originales
Desde este directorio, ejecutar `python restaurar_respaldo.py`. El programa verifica SHA-256 de cada fragmento y del archivo final y no sobrescribe contenido distinto. Restaura los tres HTML autónomos y cuatro PNG originales. Después se puede abrir `ABRIR_INVITACIONES.html` o los archivos de `demos/`. Alternativamente, los HTML se pueden reconstruir con `python build.py bloom`, `python build.py petal` y `python build.py vow` tras crear el directorio `demos/`; las tres compilaciones locales coincidieron byte por byte con las demos.

El manifiesto registra los 137 archivos y sus Git blob SHA, incluidos los fragmentados. No se ha desplegado producción. La apertura V1.1.1 se conserva, y la aprobación artística de V1.6 continúa pendiente. CORE todavía no conectado; las interacciones son simulaciones locales. No se han certificado puntuaciones de 9,5 en todos los apartados.
