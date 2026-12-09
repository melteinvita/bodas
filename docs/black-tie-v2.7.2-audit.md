# Black Tie — The Private Gala V2.7.2 · Auditoría inicial
Fecha: 2026-12-09.
## Recuperación y protección
- Commit aprobado 3f856f2e2b7b160946b8ee842de266a72cdbe563, 2026-12-07 13:22:01 UTC, «Archive approved Black Tie — The Private Gala V2.7.2».
- Original: feature/black-tie-v2. Backup independiente: backup/black-tie-v2.7.2-2026-12-09, comparado con el SHA original: identical, 0 ahead, 0 behind, sin archivos distintos.
- Se revisaron las 25 referencias de ramas devueltas por la búsqueda, los commits encontrados de Black Tie y comparaciones con main y claude/black-tie-grand-evening. Main está un commit por detrás del respaldo; la rama alternativa diverge (1 por delante, 4 por detrás), no es continuación de la aprobada. No se hallaron tres composiciones adaptativas de Black Tie en las referencias relevantes revisadas.
- Desarrollo independiente feature/black-tie-v3-adaptive. No modificar main, ni desplegar ni fusionar.
- HTML original 1.680.797 bytes, blob e9f551fa5d83d7d7460060f5acabf21baa41e3b9, SHA-256 6ac405967934886025caf146da71f3c34fa1c577793b3661a5766777226c04ca; comprobado con sha256sum en Actions.
- Conservadas las 14 referencias Base64 originales en el HTML: 12 WebP (Polaroid, cristal, hotel, papel, sello, retrato, baile, lámpara, vestuario, concierge, carta, salón final) y 2 WOFF2 (normal e itálica). Extracción física a archivos externos corresponde al desarrollo V3; el original no se reescribe.
## Evidencias reales
- Workflow aislado .github/workflows/black-tie-original-audit.yml; versión corregida del test 495b6f5c3f888aaae76c8b61150e60f2f9e454ad. El primer run 48332575284 se reemplazó porque el guion no abría el acordeón de carta antes de rellenar y comprobaba lazy images sin desplazarse. No se atribuyen esos problemas del guion al producto.
- Run válido [48332739645](https://github.com/melteinvita/bodas/actions/runs/48332739645), job 148405360978. Paso Browser audit: success. Chromium Playwright por HTTP local. Cuatro viewports emulados 320, 390, 768 y 1440 px, no dispositivos físicos ni perfiles Safari/Android específicos. 40/40 comprobaciones superadas, 0 pageerror.
- Cada ancho: contenido bloqueado antes de abrir, apertura automática y liberación, sin overflow horizontal, imágenes visibles decodificadas al desplazar, diálogo fotográfico, selector en/val/es (atributo lang), descarga .ics, RSVP con acompañante y canción guardado local, carta local guardada, reapertura y reduced-motion. La prueba de idioma no verifica cobertura total de traducción; la del calendario verifica descarga y extensión, no importación en calendarios externos.
- Tiempos desde goto hasta document.fonts.ready: 320:363 ms; 390:175 ms; 768:189 ms; 1440:192 ms. Una muestra por ancho, servidor local de CI; no son métricas de conexión móvil ni Core Web Vitals.
- Artefacto [16298203422](https://github.com/melteinvita/bodas/actions/runs/48332739645/artifacts/16298203422) contiene results.json y 12 capturas reales (intro, hero, página completa para cada ancho), retención 7 días. Descargado y revisado visualmente: sobre y hero en los cuatro anchos; recorrido íntegro móvil de 390 px, incluida carta desplegada y RSVP tras enviar.
## Puntuación inicial independiente
Notas subjetivas de diseño y de implementación, no certificación. Histórica del propietario 9,5/10 artística; evaluación nueva separada.
| Criterio | Nota | Evidencia y limitaciones |
|---|---:|---|
| Primera impresión | 9,5 | Estuche negro con banda metálica, medallón y fondo de gala, elegante en 320/390/768/1440. |
| Apertura del sobre | 9,0 | Antes/después visibles y apertura automática probada cuatro veces, no se examinó vídeo fotograma a fotograma. |
| Identidad artística | 9,6 | Hotel, champagne, carbón, papel y motivos geométricos coherentes. |
| Dirección creativa | 9,4 | Hotel, vestuario, Concierge y salón final construyen una misma gala. |
| Protagonismo de los novios | 8,6 | Nombres grandes al inicio; la primera pantalla prioriza el hotel, el primer retrato aparece en el capítulo siguiente. |
| Composición visual | 9,2 | Jerarquía y alternancia papel/fotos; recorrido móvil extenso, retratos pueden ganar protagonismo antes. |
| Tipografía | 9,2 | Serif editorial y contraste de tamaños; microetiquetas pequeñas. |
| Paleta cromática | 9,5 | Negro/bronce/champagne/marfil consistente, sin dorado excesivo. |
| Capacidad emocional | 9,1 | Retratos, carta, cuenta atrás y despedida con firma; el hotel domina el comienzo. |
| Animaciones y transiciones | NE | Apertura y reduced-motion funcionales; fluidez artística no evaluada con vídeo. |
| Legibilidad | 8,8 | Cuerpo legible, microtextos y etiquetas secundarias pequeñas; hotel ocupa dos líneas a 320, no overflow. |
| Experiencia móvil | 9,0 | 320/390 sin overflow, imágenes y flujo correcto; recorrido 9.074 px en captura 390 con carta abierta y RSVP enviado; no móvil físico. |
| Facilidad de confirmación | 8,8 | Tres pasos probados, botón visible, RSVP después de detalles y ruta larga; menú presente, navegación por menú no probada. |
| Personalización | 3,0 | Datos demo fijados en wedding, retratos incrustados, no hay editor universal, ni encuadre editable, ni modos adaptativos en el HTML. |
| Implementación del CORE | 4,0 | Demostración local de RSVP, canción y carta; faltan backend, aislamiento, gestión invitados/mesas, algoritmo musical, desbloqueo efectivo, álbum colectivo/proyección, cápsula, ciclo de vida efectivo y panel. |
| Rendimiento | NE | Tiempos locales buenos; faltan red limitada, métricas web y dispositivos reales. |
| Accesibilidad | NE | Controles semánticos, labels, focus, inert, reduced-motion; falta auditoría de contraste, teclado completo y lector de pantalla. |
| Estabilidad funcional | 9,0 (local, alcance probado) | 40/40, 0 errores JS; no cubre servidor ni todos los estados. |
Nota artística de referencia nueva: 9,26/10, media simple de primera impresión, identidad, dirección, protagonismo, composición, tipografía, paleta y emoción (8 criterios visuales). No se calcula una nota global completa al quedar criterios NE. No comparar como equivalentes la nota artística histórica y la evaluación nueva.
## CORE comprobado en código y ejecución
RSVP (incluye acompañantes, menú, alergias) y petición textual de canción: localStorage, sin envío. La petición no es música inteligente. Carta: localStorage, sin control real del desbloqueo. Álbum: selección de archivo y URL de objeto para previsualización, no subida ni proyección. Cápsula y agradecimientos/18 meses: texto informativo. No hay panel universal, asignación de mesas, límites por invitado, moderación, ni ciclo de vida real en este HTML. Datos hardcodeados; las claves localStorage no aíslan bodas/invitados. Conservar diseño, incorporar CORE común después.
## Decisiones para V3
Conservar estuche, banda, sello, estructura ceremonial, tipografía, paleta, programa, vestuario, Concierge, carta y salón final. Mejorar protagonismo fotográfico temprano en Editorial sin sustituir arbitrariamente el hotel; evitar etiquetas demasiado pequeñas y facilitar acceso a RSVP. No cambiar estética únicamente por la nota. Externalizar recursos sin pérdida y verificar fidelidad con comparaciones de capturas. Reutilizar arquitectura común en French Romance V3.09 (css/french-adaptive.css, js/french-adaptive.js, js/core-demo.js, js/core-policy.js) y Foto Cotidiana V5.2 (css/adaptive.css, js/core.js y JS compartidos); se localizaron estos archivos comparando ramas y se revisaron sus documentos. Sus pruebas no certifican Black Tie.
## Cierre
Fase 1 completada como recuperación y auditoría inicial de prototipo, con 3 criterios NE y limitaciones registradas. No se declara producción ni cumplimiento del mínimo 9 en todos los apartados. Pendientes: evaluación de fluidez, accesibilidad completa, rendimiento real, dispositivos físicos y cobertura CORE; se repetirán durante el desarrollo. Fase 2 ya definida; fase 3 puede comenzar sin alterar el original.
