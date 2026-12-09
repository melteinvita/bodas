# Black Tie V3 — The Private Moment · cierre de fase 4
Fecha: 2026-12-09.
## Diseño y alcance
- Implementación b309597e75e35ac13ea3bb929310d93359ba4a53; entrada prototypes/black-tie/private-moment.html (24.158 bytes, sin Base64 incrustado). Recursos y código original compartidos con Editorial; ni Editorial ni V2.7.2 modificados.
- Hero de correspondencia: carta marfil con textura original, monograma bronce, nombres centrales, fotografía pequeña, dedicatoria, fecha, lugar y CTA RSVP. Segundo capítulo: carta personal firmada con recuerdos adicionales opcionales. Se conservan estuche, programa, vestuario, Concierge, RSVP, recuerdos y despedida. Una fotografía demo predeterminada; no exige exactamente una. Los textos son de demostración.
- private-moment-config.js: main opcional, additional[]; aspecto original por defecto, tamaño máximo 164×168 px, límite por dimensiones naturales, encuadre opcional y tratamiento mono/color reversible. Configuración de datos, no editor universal. La demo contiene una referencia inicial a la foto de muestra; la configuración nula elimina su src y oculta el marco después de inicializar JS. No usar la demo hardcodeada como invitación real.
## Evidencias
- Workflow .github/workflows/black-tie-private-moment-audit.yml, commit 89baa1d1cd97a86271267ce84102a4fc622a0d1f; [run 48343717950](https://github.com/melteinvita/bodas/actions/runs/48343717950), job 148444912476: completed/success.
- SHA-256 V2.7.2 verificado. 14/14 recursos idénticos byte a byte; sobre cerrado de Private Moment idéntico píxel a píxel al original a 320/390/768/1440 px, con reduced-motion; referencia externalizada también idéntica en sobre y hero. La comparación usa el campo editorialDifference heredado del guion, que en este run corresponde a Private Moment.
- 56/56 (14 por ancho); 0 errores JS registrados en páginas principales. Carga local CI: 320=227 ms, 390=192 ms, 768=136 ms, 1440=138 ms; no son métricas de conexión móvil ni Web Vitals.
- Pruebas: bloqueo/apertura/replay, reduced-motion, foto y CTA, overflow, imágenes, ampliación, selector de idiomas, calendario .ics, RSVP local con acompañante y canción, carta local. Adicionalmente foto sintética SVG 72×48 sin ampliar, recorte limitado por dimensiones y foco, dos imágenes adicionales y modal, ausencia de foto sin marco visible, nuevas frases traducidas EN/VAL. SVG es una prueba de dimensiones, no una evaluación de calidad visual de imágenes de móvil. Sin pruebas de dispositivos físicos ni traducción completa.
- [Artefacto 16304352624](https://github.com/melteinvita/bodas/actions/runs/48343717950/artifacts/16304352624), 12 capturas + results.json + fidelity.json. Revisados hero de los cuatro anchos y recorrido móvil completo 390×8628 px. Captura muestra RSVP y carta de prueba tras envío local.
- Fuente empaquetada por run 48344014980, artefacto 16303089194 (ambas composiciones, no desplegadas).
## Nota artística provisional
| Criterio | Private Moment |
|---|---:|
| Primera impresión | 9,5 |
| Identidad artística | 9,5 |
| Dirección creativa | 9,5 |
| Protagonismo de los novios | 9,4 |
| Composición visual | 9,4 |
| Tipografía | 9,3 |
| Paleta | 9,5 |
| Emoción | 9,5 |
Media 9,45/10, subjetiva, basada en las capturas de la demo, no certificación. La portada clara contrasta con el entorno oscuro de hotel; foto en pequeño formato y firma crean narrativa de recuerdo, no galería. En móvil la carta inicial es larga y CTA requiere desplazamiento; en escritorio la tarjeta aprovecha el espacio negativo. Microetiquetas y ritmo vertical requieren refinamiento. Mantener el tratamiento diferenciado; meta artística >=9,5 pendiente de fase 9.
## Cierre
Fase 4 cerrada como implementación y regresión inicial, no aprobación comercial. CORE compartido completo, panel, seguridad, persistencia, accesibilidad y rendimiento real pendientes de fases 6–9. No cambios de producción, no fusión. Siguiente fase 5: The Signature, sin fotos de pareja ni retratos ficticios, con monograma, nombres y promesas protagonistas.
