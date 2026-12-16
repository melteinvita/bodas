# Estado de integración: 21 composiciones registradas, 0 integradas visualmente
Selección recomendada de piloto: After Midnight (familia core-demo con bridge y HTML separados). Se inspeccionaron bridge.js, core-demo.js y core-demo-event.js del respaldo fijado; tienen contratos de fechas/eventos reutilizables, pero read/save usan localStorage síncrono y IndexedDB. No sustituir esas APIs por fetch síncrono ni fingir persistencia. El adaptador necesita controlar estados asíncronos, deshabilitar doble envío y conservar estilos y apertura. No se modificaron los 19 HTML ni sus recursos.
El registro core-v1/registry.json conserva los 21 IDs, SHA, rutas y modalidad de foto del manifiesto. El backend reconoce todos y el cliente común valida el ID al cargar. Pruebas de contrato de registro 21/21; integración funcional de interfaz 0/21. La matriz siguiente describe pendiente por composición, no un fallo artístico.
| Composición | Contrato registrado | UI conectada |
|---|---|---|
| black-tie.editorial | Sí | Pendiente |
| black-tie.private-moment | Sí | Pendiente |
| black-tie.signature | Sí | Pendiente |
| foto-cotidiana.story | Sí | Pendiente |
| foto-cotidiana.moment | Sí | Pendiente |
| foto-cotidiana.essence | Sí | Pendiente |
| french-romance.galerie | Sí | Pendiente |
| french-romance.souvenir | Sí | Pendiente |
| french-romance.promesses | Sí | Pendiente |
| edition-noire.photographic | Sí | Pendiente |
| edition-noire.intimate | Sí | Pendiente |
| edition-noire.typographic | Sí | Pendiente |
| after-midnight.portrait | Sí | Pendiente |
| after-midnight.memory | Sí | Pendiente |
| after-midnight.vow | Sí | Pendiente |
| mediterranean-organic.roots | Sí | Pendiente |
| mediterranean-organic.keepsake | Sí | Pendiente |
| mediterranean-organic.promise | Sí | Pendiente |
| blooming-garden.bloom | Sí | Pendiente |
| blooming-garden.petal | Sí | Pendiente |
| blooming-garden.vow | Sí | Pendiente |
Próximo: obtener los siete worktrees con collection/recover.py, puerto local de prueba y acceso al proyecto Supabase configurado. Integrar y comprobar piloto; luego reutilizar los adaptadores por familias y verificar todos los formularios, idiomas, errores y regresión visual. No publicar ninguna invitación con datos reales.
