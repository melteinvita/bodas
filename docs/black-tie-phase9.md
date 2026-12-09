# Black Tie — Fase 9, auditoría de calidad (abierta)
Referencia: V3.4, commit df0e2b84b8259010d8bc4e4fbf11e17b82aa3971. Estándar MELTEINVITA V1.0.
## Evidencias confirmadas
- CORE 52/52, run 48393311249. Accesibilidad automática/adaptación 84/84, run 48393311456. Cross-engine 144/144, run 48394264536 (48 por motor Chromium/Firefox/WebKit). Cero errores registrados. No sumar pruebas solapadas como si fueran requisitos independientes. Móviles emulados, no físicos.
- Comparación de texturas en 18 perfiles (run 48391898963), interiores conservados; V3.4 marfil Signature verificado en cuatro anchuras.
- Laboratorio lento FCP 1,608 / 1,724 / 1,348 s; LCP candidato 4,936 / 6,568 / 6,364 s. CLS 0,0330 / 0,00153 / 0,03239. Transferencia aproximada 1,270 / 1,347 / 1,247 MB. No RUM, ni certificación de CWV.
## Revisión visual y contraste
Revisión directa de las nueve capturas de 390 px de artefacto 16327274268 (portada/RSVP/música). Editorial: protagonismo fotográfico y arquitectura, CTA queda por debajo de primer pliegue. Moment: carta y recuerdo con fotos pequeñas, nombres visibles, CTA también bajo pliegue. Signature: arquitectura y tarjeta con CTA visible y promesa propia; ausencia de retratos personales. Formularios compartidos y coherentes con identidad. No se asigna todavía nota final.
Axe devuelve cero violaciones pero comprobaciones incompletas: contraste intro 12 nodos, interior 83/88/86 nodos a 390 px; además aria-prohibited-attr y label-content-name-mismatch pendientes de revisión manual (incomplete no es fallo confirmado).
Estimación de contraste a partir de captura Moment y color CSS nominal, mediana de fondo local (se excluyen píxeles oscuros): overline 3,69:1, fecha 3,43:1, firma 2,89:1. No sustituye una medida completa. Se prepara candidato aislado qa-contrast-candidate.css (marrón #3f3024) para esos textos, ciudad, número de capítulo y ampersand. No está enlazado desde ninguna invitación. QA mide fondo real con texto temporalmente transparente y color nominal, mínimo/percentil 5/mediana en rectángulos de texto y verifica geometría exacta en 4 anchuras; los controles se registran sin certificar todo WCAG. Capturas antes/después, adopción solo después de comprobar y aprobar estética. No se altera producción.
## Puertas de cierre fase 9
1. Resolver contraste y revisar comprobaciones incompletas relevantes.
2. Rendimiento móvil lento: no asignar >=9 por una mejora de peso; todavía hay margen, evaluar carga inicial no bloqueante si procede.
3. Auditoría comparable de las tres composiciones según el estándar maestro, distinguir estética observada de límites técnicos. No cerrar criterios no evaluados ni inventar puntuaciones. Confirmar con Anderson, conservar aprobación artística.
4. Fase 10 posterior: documentación, respaldo fechado, sin desplegar. Panel y backend centrales fuera del prototipo.
