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

## Auditoría V2 — resultados reales
Run 48298753452, job 148285076064: success. 30/30 comprobaciones registradas en 7 perfiles, cero errores JS y cero recursos fallidos observados. 320/390/768/1440, iPhone 13 y Pixel 7 emulados y reduced-motion. Apertura con un toque, scroll desbloqueado, portada visible, enlaces HTTPS, sin overflow; a 390 RSVP demo con menú vegano y canción September y recarga exitosa. Evidencias: artefacto 16280884934 (15 archivos, 55.954.316 bytes; retención 14 días), descargado y examinado directamente por el asistente; no se solicitaron capturas al usuario.
### Auditoría visual de 390 y 1440
- Sobre rosa artesanal con relieve y lacre botánico, papel marfil convincente y carta con bordes irregulares. Mantener identidad, sobre, carta, lazo, paleta y RSVP en papel con sello postal.
- Aviso de almacenamiento/cookies blanco con botones verdes distrae y oculta parte baja de la primera pantalla; adaptar visualmente sin ocultar información ni impedir rechazo/cierre.
- Nombres protagonistas tipográficos, foto pequeña casi oculta al pie en móvil; galería demo muestra pétalos, vela y rama, no retratos. La Galerie debe integrar retratos reales de demo debidamente identificados como ficticios o autorizados, sin hacerlos obligatorios; Le Souvenir usar recuerdo pequeño; Les Promesses no cargar imágenes de personas ni galería de relleno.
- Paisaje parisino muy integrado artísticamente pero puede confundirse con lugar real (Finca Los Olivos, Elche). Mantener como correspondencia ilustrada, distinguir de imagen del recinto.
- Itinerario de iconos lineales y formulario legibles en general, aunque mayúsculas espaciadas y texto fino/contraste requieren revisión; recorrido largo hasta RSVP, introducir acceso directo discreto. Textura repetitiva visible en escritorio; ajustar escala y continuidad.
### Notas iniciales parciales (juicio visual y estático; no auditoría final)
Primera impresión 8.7; apertura funcional comprobada pero fluidez visual no puntuada; identidad 9.2; dirección creativa 8.8; protagonismo 7.4; composición 8.5; tipografía 8.8; paleta 9.2; emoción 8.2; animaciones sin nota; legibilidad 8.4; móvil 8.6; facilidad RSVP 8.3 (envío demo comprobado); personalización y rendimiento sin nota completa; CORE incompleto, sin nota global. Pendiente inspección de animación en vídeo/frames y métricas de rendimiento, validación de accesibilidad y flujos restantes. No certificar notas objetivo.
### Siguiente paso
Completar fase 1 con pruebas ampliadas y métricas; definir fase 2 utilizando la dirección preliminar anterior. No modificar V2, no publicar. El contenedor dispone de Chromium/Playwright pero no resuelve github.com; GitHub Actions permite ejecutar la fuente real y materializar sus artefactos para inspección directa sin intervención del usuario.

## V3 — primera iteración editorial, no aprobada
Dirección: La Galerie = carta y fotografía protagonista, recuerdos adicionales en papel; Le Souvenir = copia impresa íntima, tamaño contenido, admite adicionales; Les Promesses = carta con monograma, sin retratos ni galería de relleno. Mismo sobre, motor RSVP y recursos originales. Cambio real: CSS y JS específicos, selección por frenchComposition en datos y composition en demo; recomendación por cantidad, sin fotos predeterminadas en bodas French Romance; encuadre y tratamiento reversibles mediante frenchPhotoSettings (todavía sin panel universal). CTA directo RSVP, contraste y aviso de cookies armonizado, ilustración del lugar identificada como ilustración. Dos fotos provisionales de prueba de Foto Cotidiana, no se afirma que representen a la misma pareja; sustituir por retratos coherentes ficticios antes de cierre. No se han incorporado aún los módulos CORE faltantes. No elevar notas hasta revisar la nueva ejecución y las composiciones en navegador. V2 y producción intactas. Fase 1 con evidencias iniciales, ampliación de pruebas pendiente; Fases 2–5 primera implementación provisional.

- Primer commit de implementación: e5514e14e34bf36d95e018294bb4701a27f53cf9. Pruebas V3: 122ef17bed56de36c61979d3ea92c384b47b3178, workflow French Romance V3 adaptive audit, 3 composiciones × 4 anchuras, apertura, overflow, fotos, enlace RSVP y envío demo, capturas JPEG compactas. La ejecución aún no ha sido verificada; notas originales sin cambios. Revisar resultados y capturas, corregir, completar CORE y pruebas pendientes. No aprobar V3 hasta superar criterios reales.
