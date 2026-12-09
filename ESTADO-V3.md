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
