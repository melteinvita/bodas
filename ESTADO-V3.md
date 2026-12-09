# French Romance — Lettres d’Amour V3 Adaptive Edition
Fecha: 2026-12-09.
## Fase actual
1 — Recuperación completada; auditoría estática parcial. Pendiente ejecución visual y funcional real antes de fase 2.
## Respaldo y referencia
- V2: feature/french-romance-v2, commit 55e2f2ebfdfef486216b1c95b899b67636d0ff63.
- backup/french-romance-v2-2026-12-09 creado y verificado en el mismo SHA.
- feature/french-romance-v3-adaptive creado desde el mismo SHA y verificado antes de este documento.
- Sin cambios en producción, V2, backend ni recursos. Último commit base: SHA anterior; commit anterior del registro: 27d733fe3c2638ea60a84f1407e90f91a7d647b1; el actual se obtiene con git log -1.
## Inventario
invitacion.html 15.244 bytes; js/invite.js 60.487; css/french-lettres.css 8.946. Diez WebP originales externos en img/plantillas/french-romance/ (1.404.110 bytes, suma del inventario GitHub); cuatro JPG demo externos. No se detectó Base64 data URI en estos tres archivos ni en js/novios.js, js/plantillas.js, supabase/schema.sql. No equivale a medir descarga inicial.
## Evidencias de código
- Sobre: js/invite.js 183–240: estado local por modo, temporización de 1550 ms y rama reduced-motion. CSS específico contiene carta, lacre, solapa, lazo y flores. No comprobado en navegador.
- Portada: css/french-lettres.css 52–91: carta, lazo, flores, sello, foto en esquina de 72–188 px. Evaluar protagonismo visual sin alterar la identidad.
- js/invite.js 500–518: si no hay fotos de galería usa DEFAULT_GALLERY. Corregir para Les Promesses y evitar fotos ajenas en invitaciones reales. La Galerie, Le Souvenir y Les Promesses son nombres provisionales. Mantener un solo motor y composición manual.
- invitacion.html 83–228: cuenta atrás, calendario, historia, ubicación, itinerario, galería, detalles, regalos, RSVP, acompañantes, menú, alergias y petición musical. js/invite.js 778–794 distingue demo local de envío remoto. No se ha ejecutado ningún envío.
- Música: petición textual RSVP (invitacion.html 220–222), no equivale a motor inteligente ni sección independiente. js/novios.js contiene lectura de RSVP y exportación con canción. No se identificó implementación de mensajes, cápsula, mesas, Polaroid, álbum compartido, moderación, proyección, postal o agradecimiento en los archivos auditados.
- Idiomas es/val/en presentes en js/idiomas.js; cobertura real pendiente.
- supabase/schema.sql 390–418: función de limpieza RSVP con valor por defecto 30 días tras boda. No implica que se ejecute ni que la invitación expire entonces. Revisar coherencia privacidad/ciclo de vida de 18 meses, sin modificar políticas ni backend unilateralmente.
## CORE de referencia
Backup Foto Cotidiana V5.2, 3d13e7daa7618ec2df441903b5ecfc9950d89a77: prototypes/foto-cotidiana/js/core.js, v5/auditoria-core.md y v5/core-essence.json. La documentación de ese prototipo registra flujos locales y limitaciones de backend y valenciano; sus resultados no son pruebas de French Romance. CORE de negocio conforme al megaprompt: 18 meses, mensajes antes de boda con desbloqueo al inicio; no implementar propuestas no aprobadas. Verificar integración y privacidad.
## Pruebas y resultados
Comparación de referencias GitHub: coincidentes antes de añadir este documento. Inventario y lectura estática acotada realizados sin volcar datos binarios. No hay ejecución en navegador ni Playwright en esta sesión; no hay notas visuales ni pruebas funcionales superadas. No se ha modificado código.
## Siguiente paso
Abrir V2 mediante servidor local con ?demo=french-romance&replay=1, capturar sobre y recorrido a 320/390/768/1440 px, probar teclado y reduced-motion, RSVP demo y ausencia de fotos; registrar evidencias y notas únicamente verificadas. Después fase 2: dirección artística y plan de reutilización del CORE compartido. No tocar producción ni fusionar ramas.

## Continuación 2026-12-09
- Verificadas 21 referencias de ramas, búsqueda histórica French Romance y árboles de las ramas recientes de otras plantillas: no se encontró una V2 posterior. El commit original 55e2f2ebfdfef486216b1c95b899b67636d0ff63 es del 6 de diciembre de 2026 a las 19:02:41 UTC, mensaje «Añade French Romance V2 — Lettres d'Amour». No confundir la copia creada el 9 con una versión nueva.
- Añadido tools/qa/french-v2-audit.cjs (9fb46e1b7d89abb6fb63e21b03305cb5683a5405): Playwright Chromium, 320/390/768/1440, perfiles iPhone/Android emulados, movimiento reducido, apertura, overflow, portada, enlaces, RSVP demo y recarga. Capturas y JSON.
- Añadido .github/workflows/french-v2-audit.yml (b62e98987ee8497658df5c2d69a19507e00a8c2b): CI aislada, checkout exacto V2, permisos de lectura, sin despliegue. Workflow activo; ejecución https://github.com/melteinvita/bodas/actions/runs/48297287927 observada en progreso, sin conclusión. No hay resultados todavía; no puntuar. El entorno de chat no tiene acceso directo de red a GitHub ni Playwright local.
- Siguiente paso: comprobar conclusión y artefacto de CI (report.json y capturas), ampliar pruebas que falten (idiomas, ausencia de recursos, baja velocidad, acompañantes, ausencias, foto/no foto, etc.), revisar visualmente y cerrar auditoría antes de implementar. Los perfiles emulados no equivalen a dispositivos físicos. No se ha modificado la invitación.

## Incidencia CI — 2026-12-09
- Run 48297287927, job 148279944970: falló en instalación de dependencias, antes de servir V2; sin capturas ni resultados de navegador. Log: Playwright 1.58.2 no admite Chromium en ubuntu26.04-x64.
- Corregido únicamente el runner de CI: ubuntu-24.04 en commit b260fbbadc454d1dd50698fe974f31d9f2b60dcd. Sin cambios en V2 ni producción.
- Siguiente paso: verificar la nueva ejecución, leer resultados reales, completar pruebas y auditoría visual. No confundir un fallo de infraestructura con un defecto de la invitación.
