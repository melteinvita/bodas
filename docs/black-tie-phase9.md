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

## Fase 9 — auditoría de llegada y siguiente experimento
Run 48399650368: 44/48, 0 errores JS. Cuatro comprobaciones de nombres de Editorial fallan por comparación literal de innerText con capitalización mixta; CSS original .hero h1 usa text-transform:uppercase. Las otras comprobaciones, incluida visibilidad con movimiento reducido y acceso CTA, pasan. Signature supera aparición de nombres en cuatro anchuras, la captura previa era transitoria. Se corrige el test para comprobar los dos spans, texto fuente y renderizado normalizado sin distinguir mayúsculas, dimensiones, visibilidad y opacidad, sin tocar producto. Repetición pendiente. CTA 390x844: Editorial y=890–934, Moment 918–962, Signature 629–673; los tres botones 44 px y navegación funcional. No alterar portadas aprobadas para acortar desplazamiento sin autorización.
Rendimiento: nuevo experimento aislado con copias de cinco recursos de fondo/arquitectura (papel negro, cinta, marfil, hotel, papel original). Se reducen dimensiones y recodifican solo en directorio de prueba de CI; sin tocar fotos personales, originales ni entradas. Se usa HTTP normal para comparar transferencia real bajo red limitada, no respuestas interceptadas. 12 comparaciones en 320/390 DPR2/DPR3/1440, estuche, portada y capítulo, límite propuesto conservador media absoluta <=1/255 y fracción con diferencia >12 <=0,25%; 18 medidas lentas emparejadas, tres muestras por versión y composición, FCP/LCP candidato/CLS/bytes/materiales/apertura. El candidato NO se adoptará si falta ahorro y mejora consistente, o si no conserva fidelidad visual; inspección de capturas necesaria. No afirmar cumplimiento de CWV. Fase 9 abierta; producción y arte intactos.

## Fase 9 — cobertura de accesibilidad ampliada
Runs 48400520949 (nombres/animación) y 48400521065 (derivados de recursos) todavía en ejecución en la observación actual. Se amplía la auditoría sin modificar producto: 72 escaneos axe previstos en las tres composiciones, ES/EN/VAL, interior, menú abierto, RSVP acompañantes, RSVP música, cartas/cápsula desplegadas, subida del día de boda, después y expiración (idioma inicial). Guardar targets y detalles de violaciones e incompletos, no solo recuentos, para localizar problemas reales. Datos ficticios, almacenamiento local, no certificar WCAG ni lectores de pantalla. No sumar escaneos como notas de calidad. Fase 9 abierta, arte y producción intactos.

## Fase 9 — intervención accesible, 2026-12-09
Run 48400520949: 48/48 llegada visual. Run 48401110600: 72/72 escaneos dinámicos limpios, cero infracciones/errores; no certificación total. Revisión de código confirma etiquetas aria-label estáticas en español para menú, diálogo, cuenta atrás y otros controles, además de ausencia de retorno de foco por Escape en menú. Se corrigen en adaptador CORE exclusivo Black Tie: etiquetas localizadas ES/EN/VAL, aria-controls, Escape cierra y devuelve foco, activación por teclado de enlace lleva foco a sección, indicador explícito de foco para summary y formularios claros. Cabecera absoluta (no fija); verificar foco visible en pasos RSVP, no afirmar defecto de solapamiento sin medida. Sin cambiar arte en estado normal. Nueva regresión teclado multiengine, 60 checks por motor, 180 previstos; reactivar 72 escaneos con cambios. No atribuir puntuación >=9 hasta confirmar. Experimento de imágenes run 48400521065 en curso al observar. Sin producción/merge.

## Rendimiento — resultados y selección de recursos
Run 48400521065, job 148648632236: 18/18 mediciones, 12 comparaciones visuales, 4/12 dentro de los límites (solo Moment). No se adopta el paquete global.
| Composición | Transferencia estable → candidato | LCP candidato, mediana |
|---|---:|---:|
| Editorial | 1269675 → 985785 B | 4936 → 4244 ms |
| Moment | 1347137 → 1030817 B | 6636 → 5460 ms |
| Signature | 1246816 → 962926 B | 6364 → 3876 ms |
Candidato reduce transferencia 22,4%/23,5%/22,8%, LCP de laboratorio 14,0%/17,7%/39,1%; apertura ~2,9 s sin cambios relevantes. Pero Editorial y Signature superan límites de diferencia en hero, así que no sustituir imágenes. Las cifras no son mejoras de la versión publicada ni equivalen a CWV. Segunda variante test-only: conservar dimensiones de papel/marfil, compresión moderada; mantener arquitectura original en Editorial y Signature, optimizar hotel solo en Moment mediante variable CSS localizada en copia de prueba; mantener papel original y cinta según experimento anterior (papel original de fondo assets/paper.webp se recodifica solo en la copia). Repetir mismos límites, mismas 12 comparaciones y 18 muestras; no cambiar arte ni umbral. Regresión de nuevas mejoras de accesibilidad en commit 58a53a903c1ae5593ca62c3586875537fc1ace5d pendiente. Fase 9 abierta, no aumentar notas hasta medir.

## Fase 9 — segunda intervención de teclado
Run 48401898925: 144/180, 48/60 por motor. Fallan exclusivamente 36 pruebas de foco al navegar desde menú; etiquetas traducidas, Escape, foco de pasos RSVP y summary pasan. Otros runs del commit 58a53a9: CORE 48401898557, fase 7 48401898912, accesibilidad dinámica 48401899159, fase 8 48401898658 todos success. Causa probable del fallo: acción nativa de enlace de fragmento tras foco programático y cierre por listener anterior. Se intercepta únicamente activación teclado/asistencia (detail=0) en captura, cancela acción nativa, cierra menú, actualiza fragmento sin desplazamiento nativo, enfoca encabezado y desplaza sección; puntero conserva comportamiento anterior. Se mantiene criterio de foco exacto y añade comprobación de hash; nueva regresión pendiente. No cambios de arte. Variante de recursos 48402106732 todavía en ejecución. No aumentar notas sin resultados.

## Fase 9 — tercera intervención de teclado
Run 48402565408: Chromium 60/60 y WebKit 60/60, Firefox 48/60 (solo foco al elegir sección desde menú). Total 168/180. Regresiones CORE 48402565417, fase 7 48402565393, fase 8 48402565722 y accesibilidad dinámica 48402565635 completadas con success. Se corrige activación de Enter explícitamente (sin depender del click sintético), se mueve foco antes de ocultar menú y se protege ante pérdida a body/menú en siguiente frame. Se conserva click detail=0 para asistencia y navegación de puntero original. Prueba conserva foco exacto, hash y añade visibilidad/no solapamiento y diagnóstico de elemento activo en fallo. Pendiente nueva regresión; sin cambios de estética o producción.

## Fase 9 — variante selectiva de recursos supera los límites visuales
Run 48402106732 (job 148654340143): 12/12 comparaciones visuales dentro de límites, 18/18 mediciones, cero errores. Capturas artefacto 16335225405 revisadas (estuche común, hero Moment, capítulo de promesa Signature, 390 DPR2): sin deterioro apreciable en comparación directa a tamaño de revisión. Editorial y Signature hero exactos en las cuatro configuraciones; Moment diferencia media máxima 0,3753/255, estuche máximo 0,2811/255, capítulo Signature máximo 0,3907/255. Medianas estable → candidato:
| Composición | Bytes | LCP candidato ms | CLS |
|---|---:|---:|---:|
| Editorial | 1272056 → 1220186 | 4904 → 4284 | 0,01269 → 0,01269 |
| Moment | 1349518 → 1140044 | 6680 → 6004 | 0,00153 → 0,03495 |
| Signature | 1249197 → 1197327 | 6360 → 6140 | 0,03239 → 0,03239 |
Ahorros 51870/209474/51870 B; apertura ~2,9 s. CLS Moment aumenta pero queda bajo 0,1 en laboratorio. El objetivo de rendimiento >=9 sigue sin alcanzarse; LCP de laboratorio no es dato de campo y puede referirse a interior bajo estuche. No confundir mejora de candidato con versión actual. Se prepara exportación de los cinco derivados con manifiesto SHA256, blob Git y versiones Pillow/WebP; no estaban incluidos como binarios en el artefacto anterior. Copias regeneradas requieren verificar tamaños y nueva regresión al enlazarlas en una versión candidata, mantener originales intactos. Fase 9 abierta, teclado Firefox pendiente de regresión, sin producción.

## Cierre de fase 9 — decisión de Anderson, 2026-12-09
El usuario decide detener la optimización y continuar de fase, para proteger la experiencia artística. Se acepta explícitamente la excepción de rendimiento y el cierre de prototipo sin perseguir más décimas artísticas. Se conserva la estética previamente aprobada, con contraste corregido y accesibilidad validada. NO integrar derivados V3.5 ni carga diferida experimental, ni iniciar nuevas optimizaciones individuales. Los experimentos se conservan como evidencia y posibles recursos de trabajo futuro, no como producto.
### Evidencia final
Producto funcional fijado en 7cf9d73128f39178328e33b1fb01847b894f806d. Los commits posteriores de exportación y documentación no cambian entradas/arte/adaptador. Runs finales del producto:
- 48403236251: teclado 180/180, 60/60 por Chromium, Firefox, WebKit; cero errores.
- 48403236410: CORE y fidelidad 52/52, cero errores.
- 48403236522: 72/72 escaneos dinámicos limpios, cero infracciones/errores.
- 48403235951: fase 7, 84/84 checks, 15 casos incluyendo tres laboratorios lentos, sin fallos ni errores.
- 48403235825: integral 144/144, cero errores (48 por motor).
- 48400520949: llegada/animación 48/48, versión anterior con mismo arte; navegación y apertura regresadas en última integral.
- 48396662838: contraste de seis textos Moment 4/4 anchuras, mínimo 5,67:1.
Los recuentos se solapan; no equivalen a calificaciones ni a certificaciones.
### Valoración de cierre
Medias artísticas subjetivas Editorial 9,41, Private Moment 9,41, Signature 9,39. Se conserva arte aprobado, sin inflar notas para llegar al objetivo 9,5. Lectura móvil 9,0/9,1/9,2; navegación RSVP 9,0/9,0/9,3; adaptación por configuración 9,1/9,2/9,2; CORE demo 9,2; estabilidad comprobada 9,4. Rendimiento lento provisional 7,5/7,0/7,0, excepción autorizada; no prometer velocidad de campo ni atribuir mejoras no integradas. Accesibilidad del alcance verificado: valoración 9,0 en las tres (juicio técnico basado en las regresiones automáticas, teclado y contraste específico); accesibilidad completa WCAG, lector de pantalla y dispositivos físicos no evaluados de forma completa y sin nota definitiva. No calcular promedio global que esconda la excepción. Fase 9 cerrada por decisión explícita de alcance, no por alcanzar todos los objetivos.
### Fase 10 — respaldo
Nombre de versión: Black Tie — The Private Gala V3.4 final (Adaptive Edition), tres composiciones: The Editorial, The Private Moment, The Signature — A Private Promise. Se prepara rama fechada backup/black-tie-v3.4-final-2026-12-09 sobre commit de documentación de cierre, que incluye producto validado. No crear V3.5 ni cambiar originales. Mantener respaldo V2.7.2 original. No fusionar main, no desplegar. Confirmar creación y SHA mediante lectura de rama. Enlaces de previsualización fijados al producto 7cf9d73128f39178328e33b1fb01847b894f806d, proveedor externo no garantiza disponibilidad.
### Pendientes centrales
Auditoría de velocidad conjunta en alojamiento definitivo, dispositivos físicos y lectores de pantalla, y evaluación completa de contraste/accesibilidad. Panel universal, autenticación, permisos, sincronización, backend y publicación se desarrollan en proyecto principal después de completar colección y página comercial. No usar datos de bodas reales en demo. No considerar este cierre una certificación comercial.
