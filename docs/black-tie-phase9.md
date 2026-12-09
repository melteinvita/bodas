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

## Retorno obligatorio a fase 7 — 2026-12-09
Anderson indica que debe terminarse fase 7 antes de puntuación final. Fase 9 en pausa. Contraste candidato run 48395889025: 4/4 anchuras; 24 medidas objetivo >=5,67:1, geometría idéntica. Controles adicionales mínimo 4,74:1. Captura real 390 px artefacto 16330004733 revisada: mejora legibilidad sin alterar composición. Se incorpora solo CSS de color en private-moment-core.html, no cambios en arte original; se añade regresión de contraste enlazado y fidelidad con referencia corregida explícitamente. Pendiente resultado tras incorporación. No equivale a WCAG completa. Experimento de rendimiento en CI sin modificar entradas: esconder temporalmente interior solo mientras se descargan materiales, lazy de imgs, liberar inmediatamente ante interacción o al completar materiales con fallback 6,5 s; 3 repeticiones por variante y composición, 18 muestras con red/CPU limitada. Medir final de descarga de recursos del estuche, FCP/LCP candidato con elemento, CLS, transferencia y apertura; revisar skip, capturas y regresión antes de adoptar. No añadir espera artificial al invitado. Si no mejora de forma consistente, descartar. Fase 7 permanece abierta; fase 8 validada para V3.4 previo, repetir tras cambios. No producción, no merge.

## Cierre técnico fase 7 y regresión fase 8 — 2026-12-09
CORE run 48397673163, job 148638437795: 52/52, 0 errores. Comparación de Moment frente a referencia con el mismo CSS de contraste aplicado: remaining=0 en 320/390/768/1440. Diferencia intencional de color frente a original, media absoluta 0,16349/0,13900/0,08637/0,05285 (escala 0–255). Se confirma el fallo anterior de sincronización de estilos de referencia, no se modifica umbral ni producto. Evidencias reales: artefacto 16331781473, capturas de tres portadas a 390px, Moment antes/referencia corregida/candidato a cuatro anchuras, marfil Signature, resultados JSON. Los tres colores/materiales ligeros conservan originales; contraste de seis elementos Moment 24 medidas >=5,67:1; auditoría 4/4 (48396662838). Accesibilidad/adaptación 84/84 (48396663062), 0 violaciones axe detectadas en estados examinados; cross-engine 144/144 (48396663005) tras aplicar contraste, 0 errores. Las auditorías se solapan y no equivalen a certificación integral. Experimento de carga en etapas descartado según 18 mediciones, no incorporado. Producto estable V3.4 con corrección de contraste commit 01631ce32364d682b34073ce26fc98a7e0c08366, sin cambios de invitación posteriores.
Fase 7 cerrada en alcance de optimización y regresión de prototipo: no quedan fallos de las comprobaciones ejecutadas. Fase 8 validada para esa misma versión. Límites explícitos: contraste manual completo y estados no escaneados no certificados, pruebas de lectores de pantalla y móviles físicos pendientes, rendimiento de red lenta aún mejorable (LCP candidato 4,948/6,624/6,352 s; no RUM ni CWV); confirmar en hosting definitivo. No asignar nota >=9 automáticamente. Evaluación de rendimiento y accesibilidad restante bajo estándar de fase 9, no aprobación comercial ni despliegue. Usuario debe revisar capturas y versión actualizada. CORE central/editor universal/backend siguen fuera del alcance. Sin merge ni producción.

## Fase 9 — primera matriz de valoración (2026-12-09)
Se reabre fase 9 tras cierre técnico de fase 7 y validación fase 8. Base de producto V3.4 + contraste commit 01631ce32364d682b34073ce26fc98a7e0c08366, documentación e035804afc93f488b7e8b9cdd3d18cbc2a1da874. Estética congelada. Revisión de capturas reales a 390 px del artefacto 16331781473 y escritorio de Chromium del artefacto 16332780692.
Los recuentos 52/52, 84/84, 144/144 son comprobaciones superadas/ejecutadas, no notas; se solapan y no constituyen una certificación. 84 corresponde a 3 composiciones × 4 anchuras × 7 comprobaciones. 144 corresponde a 3 motores × 2 perfiles × 3 composiciones × 8 grupos de comprobación.
### Valoración artística provisional, escala subjetiva 1–10
Se aplican mismos ocho criterios de fases 3–5 para comparar; décimas son juicio editorial, no precisión de instrumento. Las notas no son certificación ni sustituyen aprobación de Anderson.
| Criterio | Editorial | Private Moment | Signature |
|---|---:|---:|---:|
| Primera impresión (estuche común) | 9,3 | 9,3 | 9,3 |
| Identidad | 9,6 | 9,5 | 9,5 |
| Originalidad/dirección creativa | 9,4 | 9,5 | 9,4 |
| Protagonismo de los novios | 9,5 | 9,4 | 9,3 |
| Composición | 9,4 | 9,3 | 9,4 |
| Tipografía | 9,2 | 9,3 | 9,3 |
| Paleta | 9,5 | 9,5 | 9,5 |
| Emoción | 9,4 | 9,5 | 9,4 |
| Media redondeada | 9,41 | 9,41 | 9,39 |
Editorial: retrato de baile protagonista integrado en arquitectura, nombres monumentales, fondo de hotel rico pero algo competido, CTA bajo primer pliegue a 390 px. Private Moment: correspondencia marfil, retrato pequeño y dedicatoria, mayor legibilidad con contraste corregido; carta larga antes del CTA móvil. Signature: arquitectura y tarjeta propia sin fotos personales, jerarquía clara y CTA visible a 390 px, alianzas y carta como capítulo de promesa. La captura desktop de fase 8 se tomó con h1 y frase de Signature todavía transparentes durante animación (CSS .17s/.7s y .27s/.65s); la captura estable de móvil muestra los nombres. No usar frame transitorio como portada final. Nueva prueba específica verifica opacidad, nombres, captura estable, acceso a RSVP y replay/reduced motion a 320/390/768/1440. 48 checks previstos, no ejecutados aún. No cambiar animación o arte por esa captura sin prueba.
### Aspectos técnicos (provisionales, alcance local)
| Criterio | Editorial | Private Moment | Signature |
|---|---:|---:|---:|
| Apertura/movimiento | Pendiente nueva evidencia | Pendiente | Pendiente |
| Lectura móvil | 9,0 | 9,1 | 9,2 |
| Navegación y RSVP | 9,0 | 9,0 | 9,3 |
| Adaptación de recursos por configuración | 9,1 | 9,2 | 9,2 |
| CORE invitado demo local | 9,2 | 9,2 | 9,2 |
| Estabilidad comprobada | 9,4 | 9,4 | 9,4 |
| Rendimiento lento de laboratorio | 7,5 | 7,0 | 7,0 |
| Accesibilidad completa | No evaluable completamente | No evaluable completamente | No evaluable completamente |
| Panel universal y backend | Fuera de alcance de plantilla | Fuera de alcance | Fuera de alcance |
La nota de rendimiento es evaluación provisional conservadora, por LCP candidato en perfil lento 4,948/6,624/6,352 s y ~1,25–1,35 MB; no es CWV de campo. No declarar objetivo mínimo 9 conseguido. En accesibilidad los tests automatizados y el contraste corregido pasan, pero persisten incompletos y no hay lector de pantalla ni dispositivo físico; no asignar nota final. Las notas de adaptación cubren configuración probada, no editor universal; CORE incluye solo flujos locales probados, no seguridad/servidor. No calcular promedio global de criterios pendientes. Objetivo artístico global 9,5 aún no alcanzado en valoración provisional, sin modificar arte aprobado. La diferencia <0,1 entre composiciones no es significativa.
### Siguiente decisión
Recuperar evidencias de la nueva prueba de llegada/estado estable y medir posición CTA. Si se verifica defecto corregirlo de forma aislada y con aprobación si afecta estética. No dar por cerrada fase 9 por recuentos de pruebas. Valorar con Anderson acceso más directo a RSVP en móvil y rendimiento antes de cierre; pruebas físicas/hosting y accesibilidad completa permanecen pendientes. No fusionar, ni producción. Panel principal central según regla universal.
