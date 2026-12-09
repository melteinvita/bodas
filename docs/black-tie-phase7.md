# Black Tie — Fase 7: optimización y accesibilidad
Inicio 2026-12-09. Estética congelada; no rediseñar ni cambiar el panel global. Auditoría de línea base sobre las tres entradas CORE. La fase 6 permanece abierta técnicamente por la comprobación del álbum (47/48 iniciales) y los pendientes de integración universal. No confundir avance de auditoría con cierre completo.

## Pruebas
- 320, 390, 768 y 1440 px: overflow, apertura con teclado, foco tras apertura, navegación de menú, movimiento reducido, recursos y errores.
- axe-core (WCAG 2.0/2.1 A/AA): estuche y documento abierto; registrar violaciones e incompletos sin ocultarlos.
- 390 px con latencia 150 ms, descarga 1,6 Mbit/s, subida 750 kbit/s y CPU 4x (laboratorio Chromium): navegación fría, FCP, LCP candidato antes de interacción, CLS observado, transferencia y recursos. No es RUM, ni INP, ni prueba física; no usar para afirmar cumplimiento de Core Web Vitals.
- Preservar HTML/CSS/JS de las versiones aprobadas, evitar recursos incrustados. Los resultados dictarán correcciones mínimas y pruebas de regresión.
- No fijar una nota definitiva hasta tener evidencia. Guardar JSON y capturas en CI.

## Resultados de línea base y primera optimización
Run 48375692486 CORE: 48/48, cero errores. Fase 6 local validada en alcance de QA; panel central y backend pendientes. Run 48375692688: 60/60 comprobaciones teclado/foco/overflow; 12 casos sin errores JS/HTTP. axe: label-content-name-mismatch en #case-open (12 casos), .editorial-front-portrait y button[data-photo="1"] (4 casos Editorial), .moment-print (4 casos Moment). Contrast checks incompletos sobre imágenes/papel: no certificar WCAG. Artefacto 16323180395.
Laboratorio móvil (150 ms / 1.6 Mbit/s / CPU 4x): Editorial FCP 1348 ms, LCP candidato 6528 ms, CLS 0.0330, 1425520 bytes; Moment 1564 / 6880 / 0.00153 / 1502365; Signature 1588 / 6212 / 0.00298 / 1402661. No RUM ni INP. Principal carga: los cuatro materiales del estuche (753434 B) y arquitectura (240838 B). Primera intervención conservadora: priorizar papel, cinta y medallón mediante preload; reducir prioridad de imagen hero existente; conservar exactamente las texturas originales y no añadir esperas de apertura. Etiquetas accesibles ES/EN/VAL incluyen texto visible. Repetir auditorías para medir beneficio; no afirmar aceleración hasta ver resultados. Siguiente si insuficiente: optimizar copias de texturas en rama aislada con comparación de capturas a DPR 1/2/3 y mantener originales. Contraste manual pendiente.
