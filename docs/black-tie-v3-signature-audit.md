# Black Tie V3 — The Signature · cierre de fase 5
Fecha: 2026-12-09.
## Diseño y alcance
- Implementación 83d42929877709bbc82dfa09aec77951bf720fe8. Entrada prototypes/black-tie/signature.html (23.661 caracteres, sin Base64); signature.css, signature-config.js y signature.js. Recursos y motor de referencia compartidos; las dos composiciones previas y V2.7.2 no se alteraron.
- Portada carbón, doble marco fino de bronce, monograma monumental derivado de iniciales, nombres, fecha y lugar, CTA RSVP y edición/año. Capítulo propio de promesas con papel marfil, firma y texto personalizado; mantiene ceremonia, programa, vestuario, Concierge, RSVP y recuerdos.
- Configuración de promesas por idioma es/en/val con escapado de texto plano para el motor compartido. Nombres y fecha usan datos de boda existentes. Sin fotos de pareja ni marcos vacíos; recursos de ambiente permitidos. Se conserva la previsualización local de fotos de invitados. No es panel universal ni integración de servidor.
## Evidencias verificadas
- Workflow .github/workflows/black-tie-signature-audit.yml, commit 84aea5732303d06c6d3a570b508d40021a78d9cb; run [48346319759](https://github.com/melteinvita/bodas/actions/runs/48346319759), job 148454280725. Browser audit: success; 56/56 (14 por ancho), 0 errores JS registrados en páginas principales. SHA-256 del original y 14 recursos íntegros.
| Ancho | Checks | Errores JS | Carga local CI | Diferencia de píxeles sobre cerrado |
|---|---:|---:|---:|---:|
| 320 | 14/14 | 0 | 150 ms | 0% |
| 390 | 14/14 | 0 | 123 ms | 0% |
| 768 | 14/14 | 0 | 95 ms | 0% |
| 1440 | 14/14 | 0 | 153 ms | 0% |
- Comparación en estado inicial con reduced-motion; referencia externalizada también idéntica en sobre y hero. El campo editorialDifference del guion representa Signature en este run. No implica identidad fotograma a fotograma de la animación.
- Apertura, bloqueo, replay, reduced-motion, monograma/nombres/CTA, overflow, imágenes, selector idiomas, calendario .ics, RSVP local con acompañante y canción, mensaje local, previsualización y retirada de foto de invitado, ausencia de elementos fotográficos de pareja y de peticiones a couple-portrait/couple-dance, personalización de promesas con texto literal escapado, nuevas frases traducidas EN/VAL. La foto de invitado se verifica mediante archivo de prueba y URL blob, no subida a servidor.
- Artefacto [16305888244](https://github.com/melteinvita/bodas/actions/runs/48346319759/artifacts/16305888244): 12 capturas reales, results.json y fidelity.json, retención 7 días. Descargadas y revisadas portadas 320/390/768/1440 y recorrido completo 390×8825 px. Captura muestra RSVP y carta tras prueba local y álbum desplegado.
- Paquete de las tres composiciones, run 48346657014, artefacto 16304723659. No despliegue. Carga local CI hasta document.fonts.ready; no son métricas de conexión real.
## Nota artística provisional
| Criterio | Signature |
|---|---:|
| Primera impresión | 9,5 |
| Identidad artística | 9,6 |
| Dirección creativa | 9,5 |
| Protagonismo de los novios | 9,5 |
| Composición visual | 9,4 |
| Tipografía | 9,4 |
| Paleta | 9,5 |
| Emoción | 9,4 |
Media simple 9,475, redondeada 9,48/10. Subjetiva y basada en capturas. Monograma, marco y nombres dominan sin fotos; promesas y firma sustituyen el capítulo fotográfico. CTA visible en las cuatro capturas de portada; a 768 px la continuación inferior queda cerca del límite de viewport. Microetiquetas pequeñas y dos capítulos de papel marfil relativamente seguidos: revisar ritmo y jerarquía en refinamiento. No se asigna nota global ni certificación comercial.
## Cierre
Fase 5 cerrada como implementación y regresión inicial. Las tres composiciones existen y se han validado individualmente: Editorial 48/48, Private Moment 56/56, Signature 56/56. Las notas artísticas provisionales 9,44/9,45/9,48 son equivalentes, objetivo 9,5 final pendiente. No certificar CORE por las pruebas locales. Siguiente fase 6: armonización MELTEINVITA CORE y panel universal, motor compartido, datos por boda/invitado; conservar identidades artísticas y sobre. Mantener original y main intactos. Accesibilidad completa, rendimiento real, traducción integral y dispositivos físicos pendientes fases 7–9.
