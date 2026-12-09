# Black Tie V3 — The Editorial · cierre de fase 3
Fecha: 2026-12-09.
## Implementación y protección
- Prototipo: prototypes/black-tie/editorial.html. Implementación b8d1109fbee60554b92096bf474c4cf6614c0d26; CSS corregido 526c6fba2848165d18e6e89ca2d582cc157ed973.
- Base original 3f856f2e2b7b160946b8ee842de266a72cdbe563; backup/black-tie-v2.7.2-2026-12-09 permanece intacto. SHA-256 original verificado: 6ac405967934886025caf146da71f3c34fa1c577793b3661a5766777226c04ca.
- 14 recursos (12 WebP, 2 WOFF2) extraídos sin recomprimir: 14/14 byte a byte; 1.189.612 bytes de recursos. HTML original 1.680.797 bytes, Editorial 24.578 bytes (−98,54%). No es una medición de descarga total. CSS y JS separados. reference.html conserva estructura original externalizada.
- Primer baile en portada, retrato distinto en siguiente capítulo; hotel, paleta, materiales, estuche, programa, vestuario, Concierge, correspondencia, RSVP y cierre conservados. CTA RSVP desde la portada. Pie de foto y tipografía secundaria refinados. Configuración de fotos, encuadre y tratamiento en editorial-config.js, admite fotos adicionales; sin editor universal todavía.
## Auditoría real
- Runs 48336829023 y 48337024862 cancelados por fallo del guion: Array.map(PNG.sync.read) pasaba el índice como opciones, provocaba TypeError y dejaba Chromium abierto. No era un fallo de la invitación. Corregido en 6d5e0a21fafe51fbaad678122d83bc5f836ac7c0 (callback explícito, salida al fallar, evidencia incremental).
- Copia de fuente descargada por run 48338792209, artefacto 16301632393, para verificar bytes y preparar QA. Chromium local bloqueado por política de navegación del entorno; no se atribuyen pruebas locales no ejecutadas.
- Run definitivo: https://github.com/melteinvita/bodas/actions/runs/48339203163, job 148428624640. Paso Browser audit: success; 48/48, cero errores JavaScript, 320/390/768/1440 px, 12 pruebas por ancho. Artefacto 16302179891: https://github.com/melteinvita/bodas/actions/runs/48339203163/artifacts/16302179891 (12 capturas, results.json y fidelity.json; retención 7 días).
| Ancho | Checks | Errores JS | Carga local CI | Sobre Editorial vs V2 | Referencia extraída vs V2: sobre / hero |
|---|---:|---:|---:|---:|---:|
| 320 | 12/12 | 0 | 176 ms | 0% píxeles distintos | 0% / 0% |
| 390 | 12/12 | 0 | 181 ms | 0% | 0% / 0% |
| 768 | 12/12 | 0 | 132 ms | 0% | 0% / 0% |
| 1440 | 12/12 | 0 | 208 ms | 0% | 0% / 0% |
- Pruebas: bloqueo antes de abrir, apertura automática, dos fotos y acceso RSVP, no overflow, imágenes visibles decodificadas, ampliación/cierre, selector ES/EN/VAL (no cobertura lingüística total), descarga .ics, RSVP local con acompañante y canción, mensaje local, replay/reduced-motion, configuración de encuadre/tratamiento de hero y foto adicional ampliable. No son pruebas en dispositivos físicos, lector de pantalla ni red móvil.
- Capturas descargadas y revisión visual del hero a los cuatro anchos y recorrido 390 px (390×9355, carta abierta y RSVP enviado); también revisión preliminar 320 px. Sobre idéntico en estado inicial con reduced-motion; no equivale a comprobar cada fotograma. La portada sí cambia deliberadamente (98,91–99,67% de píxeles distintos según ancho). Carga desde goto hasta fuentes listas, muestra única local CI; no es Core Web Vitals.
## Valoración artística provisional
Mismos ocho criterios visuales de la referencia V2.7.2. Valoración subjetiva, no certificación.
| Criterio | V2 | Editorial |
|---|---:|---:|
| Primera impresión | 9,5 | 9,5 |
| Identidad artística | 9,6 | 9,6 |
| Dirección creativa | 9,4 | 9,5 |
| Protagonismo de los novios | 8,6 | 9,5 |
| Composición visual | 9,2 | 9,3 |
| Tipografía | 9,2 | 9,2 |
| Paleta | 9,5 | 9,5 |
| Emoción | 9,1 | 9,4 |
Media V2 9,26; V3 9,44. En escritorio, nombres y retrato forman dos planos; en móvil, retrato, monograma y nombres aparecen antes de los detalles. El fondo del hotel es complejo y algunos microtextos permanecen pequeños; a 320/390 el CTA queda tras un breve desplazamiento. Revisar ritmo, contraste y acceso RSVP en fases 7–9; objetivo artístico final >=9,5 aún no alcanzado en esta evaluación. No se asigna nota global ni se afirma cumplimiento CORE. 
## Cierre
Fase 3 cerrada como evolución del prototipo y regresión inicial verificada. La configuración admite fotos pero no sustituye al futuro panel. RSVP/carta/música siguen locales, las demás funciones CORE requieren fase 6. Auditoría integral de accesibilidad, rendimiento, dispositivos físicos y refinamiento artístico en fases 7–9. No tocar main, ni desplegar ni fusionar. Próximo: fase 4, The Private Moment, con personalidad distinta y mismo estuche/recursos.
