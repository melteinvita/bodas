# Black Tie — Fase 7: optimización y accesibilidad
Inicio 2026-12-09. Estética congelada; no rediseñar ni cambiar el panel global. Auditoría de línea base sobre las tres entradas CORE. La fase 6 permanece abierta técnicamente por la comprobación del álbum (47/48 iniciales) y los pendientes de integración universal. No confundir avance de auditoría con cierre completo.

## Pruebas
- 320, 390, 768 y 1440 px: overflow, apertura con teclado, foco tras apertura, navegación de menú, movimiento reducido, recursos y errores.
- axe-core (WCAG 2.0/2.1 A/AA): estuche y documento abierto; registrar violaciones e incompletos sin ocultarlos.
- 390 px con latencia 150 ms, descarga 1,6 Mbit/s, subida 750 kbit/s y CPU 4x (laboratorio Chromium): navegación fría, FCP, LCP candidato antes de interacción, CLS observado, transferencia y recursos. No es RUM, ni INP, ni prueba física; no usar para afirmar cumplimiento de Core Web Vitals.
- Preservar HTML/CSS/JS de las versiones aprobadas, evitar recursos incrustados. Los resultados dictarán correcciones mínimas y pruebas de regresión.
- No fijar una nota definitiva hasta tener evidencia. Guardar JSON y capturas en CI.
