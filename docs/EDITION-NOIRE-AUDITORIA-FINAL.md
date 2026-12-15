# Édition Noire — auditoría profesional (en curso)
Fecha: 15/12/2026. Alcance: prototipo; no aprobado ni certificado.
- Versión real V0.9. Respaldo y rama feature verificados: ambos apuntan a `8c3f65b515998c7c542008043a70cfc09f98531e`.
- Rama independiente: `audit/edition-noire-cierre-profesional`. No modificar respaldo, feature, main ni producción.
- Árbol no truncado; blobs de los tres HTML coinciden con referencias históricas. Editor blob cc32c18a50b7a767ffbdc3720cc2dfea49ecb635.
- Leídos NOTAS.md, estándar, CORE y auditoría de colección. No consta aprobación artística posterior en el informe histórico; requiere aprobación final del usuario. Mantener estilo existente y recursos. No introducir esculturas ni rellenos eliminados.
- Política CORE vigente: 18 meses, desbloqueo mensajes al comienzo; cápsula anual es hipótesis demo.
## Inventario estático
| HTML | bytes Git |
|---|---:|
| photographic | 805877 |
| intimate | 805873 |
| typographic | 805876 |
| editor | 805895 |
Se verificaron 8 data URI reales por archivo, no 9: el noveno marcador corresponde a la expresión regular del adaptador. Dos WOFF2 y seis WebP. Las ocho cadenas coinciden exactamente, en orden, en los cuatro HTML. Total 32 ocurrencias, 8 recursos únicos. Longitud Base64 real por archivo: 703620 caracteres. JS común; el HTML difiere en atributos de composición/editor. El adaptador solo contempla dos slots personales principales en el editor; recomienda Intimate para foto pequeña; falta verificar ampliación y elección manual. No se encontraron referencias localStorage/IndexedDB/playlist. No equivale por sí solo a prueba funcional.
## Contrato artístico recuperado
Editorial de alta costura, nombres/fecha protagonistas, dos columnas de historia sin fotos y una en móvil, tacones decorativos comunes; separación de recursos personales y decorativos. Conservar decor.couture y alias couple.detail. Prohibido reintroducir story-type, rsvp-type, memory-type, place-art y type-cover. Photographic, Intimate y Typographic deben tener el mismo valor.
## Matriz
| Fase | Estado |
|---|---|
| 1 Recuperación | INCOMPLETA: integridad estática verificada; capturas y pruebas base pendientes |
| 2 Dirección artística | REALIZADA, PENDIENTE DE VERIFICACIÓN |
| 3 Photographic | INCOMPLETA |
| 4 Intimate | INCOMPLETA |
| 5 Typographic | REALIZADA, PENDIENTE DE VERIFICACIÓN |
| 6 CORE | INCOMPLETA |
| 7 Optimización/accesibilidad | INCOMPLETA |
| 8 Pruebas | INCOMPLETA |
| 9 Puntuación | INCOMPLETA; 0/57 notas acreditadas |
| 10 Cierre | INCOMPLETA; aprobación final pendiente |
## QA
Se incorpora una matriz básica reproducible de 108 perfiles (36 por motor), inventario SHA256 de binarios, capturas de referencia y resultados JSON. No se contabiliza ninguna prueba como ejecutada hasta verificar los jobs. Emulación no equivale a dispositivos físicos. El entorno local no resuelve github.com; se usa GitHub Actions para comprobar el producto por HTTP.
## Siguiente acción exacta
Verificar ejecución de baseline y artefactos, investigar fallos, obtener capturas y cerrar fase 1 solo si cumple. Después extraer recursos sin pérdida y preservar la apertura y el editor, integrar CORE local a partir de módulos auditados, completar personalización, ejecutar pruebas y valorar los 57 criterios sin inflar notas. No detener por decisiones menores; solo aprobación final. No imprimir Base64.
