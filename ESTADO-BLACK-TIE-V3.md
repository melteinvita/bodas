# Black Tie — The Private Gala V3 · Adaptive Edition
Actualizado: 2026-12-09.
Rama: feature/black-tie-v3-adaptive.
Base verificada: 3f856f2e2b7b160946b8ee842de266a72cdbe563 (feature/black-tie-v2).
Blob original: e9f551fa5d83d7d7460060f5acabf21baa41e3b9. El commit de este documento registra la fase 2; consultar historial Git para su SHA.
 
## Estado
- Fase 1: recuperación y auditoría inicial completadas; respaldo independiente verificado, auditoría Chromium 40/40 a cuatro anchos, capturas revisadas. Ver docs/black-tie-v2.7.2-audit.md. Tres criterios no evaluados; extracción a archivos externos en V3.
- Fase 2: dirección artística definida, pendiente de validación visual cuando existan prototipos. Se avanza por petición del responsable.
- Fase 3: cerrada como implementación y regresión inicial. The Editorial validada 48/48; recursos 14/14 byte a byte, sobre idéntico píxel a píxel a cuatro anchos, nota artística provisional 9,44/10. Ver docs/black-tie-v3-editorial-audit.md.
- Fase 4: cerrada como implementación y regresión inicial. The Private Moment, 56/56 pruebas, sobre original idéntico en cuatro anchos, nota artística provisional 9,45/10. Ver docs/black-tie-v3-private-moment-audit.md.
- Fase 5: cerrada como implementación y regresión inicial. The Signature: 56/56 pruebas, sobre original idéntico en cuatro anchos, nota artística provisional 9,48/10. Ver docs/black-tie-v3-signature-audit.md.
- Fases 6–10: pendientes.
- Archivos añadidos/actualizados: ESTADO-BLACK-TIE-V3.md, docs/black-tie-v2.7.2-audit.md y .github/workflows/black-tie-original-audit.yml. No se altera el HTML aprobado, main ni producción.
 
## Concepto común
Una noche reservada exclusivamente para vosotros. Gala privada de hotel histórico, alta costura, intimidad y exclusividad. Preservar el estuche original, banda, medallón, doble solapa, transición automática al interior, monograma, tipografía editorial, dress code, itinerario, Concierge, RSVP, correspondencia privada, Polaroids de invitados y cierre cinematográfico. No confundir con Édition Noire o After Midnight.
Paleta verificada en código: negro #0c0b0a, tinta #11100e, marfil #e9dfd0, apagado #b7a99a, champagne #bca58b, metal #c8ab88; serif original con fallbacks Bodoni 72, Didot, Georgia; sans de sistema para datos y controles. No cambiar recursos ni tipografías aprobadas sin motivo.
 
## Tres composiciones
| Momento | The Editorial | The Private Moment | The Signature |
|---|---|---|---|
| Apertura | Estuche original | Estuche original | Estuche original |
| Hero | Hotel y nombres; retrato temprano integrado | Nombres y dedicatoria, recuerdo enmarcado temprano | Monograma monumental, nombres y fecha |
| Historia | Dos o más retratos editoriales y texto | Correspondencia y una o varias fotos de pequeño formato | Carta personal, iniciales, palabras y promesas |
| Programa y detalles | Gala, dress code, Concierge | Mismos datos, ritmo de correspondencia | Mismos datos, programa tipográfico |
| RSVP y CORE | Completo y compartido | Completo y compartido | Completo y compartido |
| Cierre | Retrato o firma | Dedicatoria y firma | Firma tipográfica y fecha |
 
### The Editorial
Evolución conservadora de la V2.7.2. Pareja protagonista desde el comienzo y dos o más fotos aprovechables; admitir adicionales. No imponer sesiones profesionales. Encuadres adaptables horizontal/vertical, punto focal configurable, tratamientos reversibles. Alternar retratos, nombres monumentales y pausas. No convertir en galería convencional.
 
### The Private Moment
La intimidad de una correspondencia privada. Fotos pequeñas con papel marfil y detalles bronce, fechas, dedicatorias y espacios negativos. No ampliar innecesariamente fotografías de baja resolución. Una o varias fotos, no límite rígido de una. No usar la misma maqueta de Editorial con imagen reducida.
 
### The Signature
La pareja a través de nombres, monograma, firma, fecha, historia y promesas; composición tipográfica deliberada, no huecos ni retratos ficticios. Recursos decorativos originales no personales permitidos. Mantener fotografías de invitados y álbum CORE: ausencia de fotos de la pareja no significa eliminar funciones.
 
## Contrato de igualdad
Mismo precio/categoría comercial, capacidades, calidad de animación, personalización y objetivo artístico >=9,5/10, cada criterio >=9/10. No asignar una nota por el mero hecho de tener mejores fotos. Elección manual y recomendación por recursos, conservación de originales incluso al pasar a Signature. Un motor compartido, panel universal, editor separado del invitado y portal privado. Música visible en las tres; mensajes secretos antes de la boda con desbloqueo al inicio, vigencia de 18 meses desde boda; cápsula conforme al CORE. No crear backend separado ni afirmar que una demo local es producción.
 
## Evidencias y límites
- Documento docs/black-tie-v2.md confirma aprobación estética 2026-12-07 y nota histórica subjetiva 9,5/10.
- Fetch del HTML original confirmó blob indicado, 1.680.458 caracteres (1.680.797 bytes documentados), 14 referencias data URI detectadas en inspección compacta; no se volcaron cadenas Base64 al contexto. Secciones home, portraits, story, program, details, rsvp, memories y agradecimientos.
- V2.7.2 auditada en Chromium; V3 Editorial validada en Chromium (48/48, 0 errores JS), con nota artística provisional 9,44/10. 40/40 comprobaciones, 0 errores JS, cuatro resoluciones. Nota artística independiente 9,26/10 (8 criterios visuales); 9,5/10 histórica. No hay nota global completa.
- No se necesitan nuevas fotos ni recursos decorativos en esta fase. Decisiones de composición son propuestas de dirección, no evidencia de resultado visual.
 
## Siguiente paso
Fases 1–5 cerradas en su alcance. Fase 6: armonización MELTEINVITA CORE, panel universal y motor compartido. Reutilizar arquitectura de French Romance V3.09 y Foto Cotidiana V5.2 tras inspección. No fusionar, no desplegar. Actualizar este documento al cierre de cada fase.

## Cierre de auditoría original — 2026-12-09
- Respaldo independiente idéntico: backup/black-tie-v2.7.2-2026-12-09, SHA 3f856f2e2b7b160946b8ee842de266a72cdbe563. SHA-256 comprobado en Actions.
- Run válido 48332739645, job 148405360978, 40/40 checks a 320/390/768/1440 px, 0 errores JavaScript. Capturas revisadas; evidencia descargada desde artefacto 16298203422 (retención 7 días).
- Informe y notas completas: docs/black-tie-v2.7.2-audit.md, commit 68f3342131eddf913f6779358b97cecf9012764b. Workflow corregido en 495b6f5c3f888aaae76c8b61150e60f2f9e454ad.
- Prioridades V3: protagonismo temprano de novios 8,6; legibilidad 8,8; facilidad RSVP 8,8; personalización 3,0; CORE 4,0. Animaciones visuales, rendimiento real y accesibilidad completa sin nota. No confundir 40/40 checks con CORE completo ni certificación comercial.
- Fase 2 dirección definida. Próxima fase 3. No modificar original ni producción. No fusionar.

## Fase 3 — The Editorial
- Implementación: b8d1109fbee60554b92096bf474c4cf6614c0d26; ajuste focal y pie de foto: 526c6fba2848165d18e6e89ca2d582cc157ed973.
- Prototipos en prototypes/black-tie/: editorial.html, reference.html (referencia externalizada sin cambios visuales intencionados), original-1.css, original-1.js, editorial.css, editorial.js, editorial-config.js, assets/ (12 WebP y 2 WOFF2).
- HTML pasa de 1.680.458 a 24.357 caracteres (−98,55%); sin Base64. No confundir con peso total de la descarga. El paso Check lossless extracted assets del run 48336829023 concluyó success (14/14 byte a byte); SHA-256 del original también verificado.
- La foto del primer baile se traslada de Polaroid a portada, el segundo retrato conserva su capítulo, el hotel continúa como fondo. CTA RSVP desde la portada, tipografía secundaria ligeramente mayor, configuración de fotos adicionales, foco X/Y y tratamiento mono/color reversible. No existe todavía interfaz de edición ni persistencia real.
- Pruebas: .github/workflows/black-tie-editorial-audit.yml; runs 48336829023 y 48337024862 (último CSS). Comparación visual original/reference/editorial en cuatro anchos, regresión funcional, fotos adicionales y ajustes. Resultados definitivos en run 48339203163, corregido el comparador PNG; 48/48 y fidelidad del sobre 0% diferencia. No afirmar igualdad píxel a píxel ni asignar nota artística nueva sin evidencias.
- Original y producción intactos. CORE sigue en modo demo local; armonización en fase 6. No fusionar, no desplegar. Fase 4 autorizada como siguiente paso tras verificación de fase 3.

## Cierre de fase 3 — 2026-12-09
- Informe: docs/black-tie-v3-editorial-audit.md, commit 939fbb19dfe5c59643fe67308ae1d434ff16eaf1.
- GitHub Actions 48339203163, job 148428624640: Browser audit success, 48/48 checks a 320/390/768/1440, 0 errores JS; artefacto 16302179891. Sobre Editorial idéntico píxel a píxel a V2 en estado inicial, referencia extraída idéntica en sobre y hero. Capturas revisadas.
- HTML 24.578 bytes frente a 1.680.797 (−98,54%), 14 recursos íntegros. Nota artística provisional 9,44/10 frente a 9,26. Meta >=9,5 y mínimo 9 por criterio se revisarán en fases 7–9; no certificar CORE ni producción.
- Bloqueos previos resueltos mediante corrección del comparador PNG (6d5e0a21fafe51fbaad678122d83bc5f836ac7c0). QA local bloqueado por política del entorno; evidencia válida de CI. Workflow adicional de empaquetado aislado, sin despliegue. Original y main intactos.
- Próxima: fase 4, The Private Moment. No modificar Editorial sin regresión, ni sobre, ni producción. No fusionar.

## Cierre de fase 4 — 2026-12-09
- The Private Moment: prototypes/black-tie/private-moment.html, CSS/JS/config propios y recursos originales compartidos; commit b309597e75e35ac13ea3bb929310d93359ba4a53. No se modificaron The Editorial ni original. 24.158 bytes de HTML.
- Informe docs/black-tie-v3-private-moment-audit.md, commit 972b68b29adc85f30ad1fe74d1bf8ff2fa8e4d18. Run 48343717950 completed/success, 56/56 comprobaciones, 0 errores JS en páginas principales; artefacto 16304352624. Sobre cerrado 0% diferencia de píxeles respecto a V2.7.2 a 320/390/768/1440, 14/14 recursos idénticos. Foto sintética pequeña 72×48, encuadre, adicionales y ausencia de marco comprobados. Capturas hero y recorrido móvil revisadas.
- Nota artística provisional 9,45/10; refinamiento final pendiente para 9,5. CTA de portada requiere desplazamiento en móvil; microtextos y ritmo mejorables. La demo conserva RSVP/música/carta local. Panel universal y CORE compartido completo fase 6; accesibilidad/rendimiento/dispositivos físicos y auditoría integral fases 7–9. No declarar producción.
- Siguiente: fase 5, The Signature; sin retratos ficticios, mismos motivos de gala y sobre. No modificar main, ni desplegar ni fusionar.

## Fase 5 — implementación
- The Signature en prototypes/black-tie/signature.html y signature.css, signature-config.js, signature.js, commit 83d42929877709bbc82dfa09aec77951bf720fe8. HTML 23.661 caracteres, sin referencias a los retratos de pareja ni Base64. Monograma, nombres, fecha y promesas personalizables por idioma; conserva previsualización local de fotos de invitados. No se modificaron las dos composiciones previas ni el original. Configuración de demostración, no panel universal.
- Auditoría .github/workflows/black-tie-signature-audit.yml, commit 84aea5732303d06c6d3a570b508d40021a78d9cb, run 48346319759. Integridad original y 14 recursos verificada. Pruebas de navegador y revisión artística completadas en run 48346319759: 56/56, 0 errores JS registrados en páginas principales; ver informe de cierre.

## Cierre de fase 5 — 2026-12-09
- Informe docs/black-tie-v3-signature-audit.md, commit 80b9345f10a0455ba4da8999d69997f3c4687139. Run 48346319759, job 148454280725: Browser audit success, 56/56 checks a 320/390/768/1440, 0 errores JS registrados; artefacto 16305888244. Sobre cerrado 0% diferencia de píxeles respecto a V2.7.2; 14/14 recursos íntegros. No peticiones a retratos de pareja, fotos de invitados siguen disponibles como previsualización local. Promesas personalizables y texto escapado comprobados.
- Capturas reales revisadas. Nota artística provisional 9,48/10. Las tres composiciones tienen valoración comparable: Editorial 9,44; Private Moment 9,45; Signature 9,48. Meta final >=9,5 pendiente. Afinar microetiquetas, ritmo y legibilidad; no certificar CORE ni producción.
- Paquete de las tres: run 48346657014, artefacto 16304723659. No se modificaron las otras composiciones, original ni producción.
- Siguiente: fase 6, armonizar CORE y panel universal, separando estado demo y funcionalidad real. Respetar contrato común, ciclo 18 meses y desbloqueo de mensajes al inicio; no desplegar ni fusionar. Accesibilidad/rendimiento/dispositivos físicos y auditoría integral fases 7–9.

## Reapertura artística V3.1 — 2026-12-09
- Anderson aprobó visualmente las dos composiciones fotográficas, pidió dar vida a The Signature sin estética flyer/discoteca y mejorar la materialidad del estuche común. The Editorial y The Private Moment conservan interiores congelados. Nueva dirección Signature: A Private Promise, lujo artesanal, arquitectura y simbolismo de alianzas, sin fotos de pareja ni efectos luminosos artificiales.
- Candidato artesanal: commit d8e510e4b44c2bd5bb7c082e73f2ab27bc739ea2. Cuatro materiales WebP independientes (papel negro, banda, medallón y marfil) 753.434 bytes; recurso de alianzas reservado localmente. Entradas nuevas editorial-case-v3.1.html, private-moment-case-v3.1.html, signature-case-v3.1.html, cada una difiere de su original sólo por un enlace CSS. CSS exclusivo #intro. Original y versiones aprobadas intactos.
- Auditoría CI run 48365513179 completada: 114/114, 0 errores registrados, primera pantalla interior 0% diferencia a 12 combinaciones. Capturas 390 revisadas; pendiente aprobación estética. No fusionar, no desplegar en producción. Siguiente: aprobar el sobre artesanal antes de modificar interior Signature y retomar fase 6.

- Cierre técnico del candidato V3.1: consultar docs/black-tie-v31-artisan-case.md. Artefacto 16314468251. Sin cambios de producción. Próximo: aprobación estética del sobre; después rediseñar Signature, sin tocar los otros interiores.

## Refinamiento V3.2 — 2026-12-09
- Anderson ve V3.1 mejorada, pero desea un detalle de exclusividad. V3.2 conserva ambos candidatos y los tres interiores; nuevo CSS limitado a #intro, esquinas en relieve seco mediante SVG, medallón sobrio con iniciales grabadas, mayor grosor y sombras de contacto, trama textil fina y carta marfil con cantos. No nuevos materiales fotográficos. Commit 623b5b5a9edfce081c0bcc1e08ce1280b51ecfbd.
- Entradas independientes editorial-case-v3.2.html, private-moment-case-v3.2.html y signature-case-v3.2.html. No fusión, no despliegue. Auditoría inicial 48367537562 falló en dependencias Ubuntu 26; corregida en a06c64e18ba34b7bedf2ab6cf8e9c66e540831c3 fijando Ubuntu 24.04. Run 48367709975: 126/126, 0 errores, 0% diferencia primera pantalla. Ver docs/black-tie-v32-handfinished-case.md.
- Próxima: aprobación estética V3.2 tras comparación con V3.1; después renovar solamente interior Signature A Private Promise.

## V3.3 — The Private Presentation, 2026-12-09
- Anderson aprobó visualmente V3.2 como base y pidió una escena lujosa con efecto joya y revelación teatral contenida. Implementación V3.3 commit 9de1bc1a867663574db9d2baf7f4cd1c2821514f; tres entradas independientes *-case-v3.3.html, CSS exclusivo #intro, motor aislado con cambio único de 1900 a 2750ms. Materiales compartidos, broche con reflejo único, banda y puertas secuenciales, bandeja forrada con cantos bronce y carta elevada. Sin bucles, partículas, sonido ni segundo toque.
- V3.2 y anteriores intactas. Interiores congelados. Auditoría CI run 48369433139 completada: 126/126, 0 errores registrados, primera pantalla idéntica en las 12 combinaciones. Anderson acepta provisionalmente V3.3; no aprobación definitiva. Ver docs/black-tie-v33-ceremonial-case.md. Próxima: comprobar apertura y aprobar estética V3.3; sólo después renovar interior Signature A Private Promise. No producción ni merge.

## The Signature — A Private Promise, 2026-12-09
- Nueva variante independiente commit 8376d83153961c5edef9996f23dc992be784a1a4: private-promise.html/css/js y recurso de alianzas 122458 bytes (1080×1440, SHA-256 verificado en CI pendiente). Se conserva sobre V3.3 y su motor, originales Editorial/Private Moment/Signature intactos. Portada arquitectura original y nombres editoriales, capítulo promesas con still life de alianzas y papel marfil, animación breve con respeto a reduced motion. Sin retratos de pareja ni brillo artificial. No fusión, ni producción.
- CI run 48372099647 pendiente de resultado. Revisar capturas, legibilidad, CTA, títulos largos, idiomas, promesas y regresión local; no declarar aprobación ni CORE completo. Consultar docs/black-tie-private-promise.md. La transferencia del recurso por archivo temporal de Library se completó y el archivo temporal se retiró a la papelera.

## Aprobación estética de las tres composiciones — 2026-12-09
- Anderson, después de abrir las tres demos, confirma «Si me convencen». Congelar estética de The Editorial, The Private Moment y The Signature — A Private Promise, con sobre ceremonial V3.3 común. Sobre aceptado como base actual; no seguir iterando sin petición. Versiones de revisión fijadas: 9de1bc1a867663574db9d2baf7f4cd1c2821514f (Editorial y Private Moment), 8376d83153961c5edef9996f23dc992be784a1a4 (Private Promise).
- Auditoría Private Promise run 48372099647: integridad original, 14 recursos y still life, markup/motor del sobre superados. Browser audit abortó por selector de captura incorrecto (.promise-chapter-heading), no se completó el conjunto de pruebas. Corregir sólo selector en workflow y repetir; ninguna modificación de HTML/CSS/JS de las invitaciones. No certificar aún fase 5 técnica, no fusionar ni desplegar. Siguiente fase 6: armonización CORE tras cierre técnico.

## Fase 6A — 2026-12-09
The Signature run 48372959082: 64/64 pruebas, cero errores JS y estuche idéntico. Estética congelada. Nuevas entradas CORE locales y panel común, adaptación de French Romance. Pendiente QA integral y edición de fotos desde panel; no producción. Ver docs/black-tie-core-phase6.md.

## Decisión CORE universal y apertura fase 7 — 2026-12-09
- Anderson confirma como regla permanente «Un solo panel. Un solo CORE. Todas las invitaciones». Panel de novios único y físicamente igual desde la página principal, editor universal; bancos de pruebas por plantilla no son paneles comerciales. Documento docs/MELTEINVITA-CORE-PRINCIPIOS.md. Nuevas ideas CORE quedan como propuestas, no aprobadas.
- Fase 6: run 48374510684 47/48 y cero errores JS; las 24 comparaciones visuales de sobre/portada pasan. Único fallo: lectura de fotografía IndexedDB, se corrige espera del test sin cambiar la invitación. Repetir y verificar. Editor fotográfico definitivo pendiente del panel principal, backend pendiente; no cerrar como producción.
- Fase 7 abierta con auditoría de rendimiento y accesibilidad: tools/qa/black-tie-phase7.cjs y workflow correspondiente. 12 combinaciones, axe, teclado, foco, overflow y 3 perfiles móvil con red/CPU limitada. Pendiente resultados y correcciones; estética congelada, no merge ni producción.

## Fase 7 — resultados y primera corrección

## Resultados de línea base y primera optimización
Run 48375692486 CORE: 48/48, cero errores. Fase 6 local validada en alcance de QA; panel central y backend pendientes. Run 48375692688: 60/60 comprobaciones teclado/foco/overflow; 12 casos sin errores JS/HTTP. axe: label-content-name-mismatch en #case-open (12 casos), .editorial-front-portrait y button[data-photo="1"] (4 casos Editorial), .moment-print (4 casos Moment). Contrast checks incompletos sobre imágenes/papel: no certificar WCAG. Artefacto 16323180395.
Laboratorio móvil (150 ms / 1.6 Mbit/s / CPU 4x): Editorial FCP 1348 ms, LCP candidato 6528 ms, CLS 0.0330, 1425520 bytes; Moment 1564 / 6880 / 0.00153 / 1502365; Signature 1588 / 6212 / 0.00298 / 1402661. No RUM ni INP. Principal carga: los cuatro materiales del estuche (753434 B) y arquitectura (240838 B). Primera intervención conservadora: priorizar papel, cinta y medallón mediante preload; reducir prioridad de imagen hero existente; conservar exactamente las texturas originales y no añadir esperas de apertura. Etiquetas accesibles ES/EN/VAL incluyen texto visible. Repetir auditorías para medir beneficio; no afirmar aceleración hasta ver resultados. Siguiente si insuficiente: optimizar copias de texturas en rama aislada con comparación de capturas a DPR 1/2/3 y mantener originales. Contraste manual pendiente.

Estética congelada. No fusionar, ni producción. Pendiente verificación CI de nueva prioridad y nombres accesibles.

## Segunda auditoría y siguiente intervención
CORE run 48389548413: 48/48. Phase7 run 48389548358: todas las comprobaciones teclado/foco/overflow pasan, interior sin violaciones axe detectadas; persiste label-content-name-mismatch de #case-open en 12 casos. Contraste e incompletos pendientes. Se marca la decoración del botón como decorativa y se incluye texto de monograma/carta en nombre accesible. Verificar de nuevo. Preload no mejora consistentemente LCP candidato: 5868/6984/6832 ms. No atribuir mejora global. Experimento separado: recodificar papel, cinta, marfil a igual resolución con WebP q78/80/82 en CI, no sustituir recursos; comparar capturas intro/hero a 320/390/768/1440 y DPR 1/2/3 en 390. Inspección visual y ahorro real antes de adoptar. Orden acordado colección → página comercial → panel universal. Fase 6 cerrada en alcance local, producción central pendiente. Fase 7 aún abierta.

## Fase 7 — V3.4 optimización de materiales, 2026-12-09
- Run 48391898865: 72/72, sin errores ni violaciones axe detectadas en estuche/interior a las cuatro anchuras; revisar contrastes incompletos y otros estados. Run 48391898735: CORE 48/48.
- Run 48391898963: prueba de recodificación, papel 313436→220522 B, cinta 200976→162936 B, marfil 163056→135922 B. Ahorro de 158088 B (23,33% de los tres recursos, 20,98% del conjunto artesanal de cuatro). Mismas dimensiones. 18 comparaciones de captura: máxima diferencia media absoluta 0,3322/255, máximo porcentaje de píxeles con diferencia >12/255 = 0,000135%; héroe 0% en todos. Captura de móvil DPR2 descargada y examinada directamente, sin degradación apreciable. No equivalencia pixel-perfect de texturas ni evaluación de cada fotograma.
- Copias auditadas añadidas a assets/v3.4, originales y entradas artísticas intactos. CSS exclusivo de las entradas CORE cambia las referencias de estuche y reutiliza marfil en capítulo de promesa Signature para evitar doble descarga. Este capítulo debe pasar nueva comparación. Medallón y demás recursos intactos. La nueva prueba mantiene exactitud del hero y compara textura con límites explícitos; no se elimina la comprobación de fidelidad. SHA-256 de los tres candidatos verificados en CI pendiente; blobs coinciden con hash Git local. Transferencia mediante copia temporal Library, retirada al terminar.
- Rendimiento de laboratorio con recursos nuevos pendiente: no afirmar mejora de velocidad. Previo LCP candidato 5908/7100/6836 ms, CLS 0,0330/0,00153/0,03239. Fase 7 pendiente de nueva medición y contraste manual; fase 6 local cerrada. Sin producción, sin merge.

## V3.4 validada — 2026-12-09
CORE run 48393311249: 52/52, 0 errores. Capítulo marfil: diferencia media 0,682–0,694/255, cero píxeles >12/255. Fase 7 run 48393311456: 84/84, 0 violaciones axe detectadas y 0 errores en 12 combinaciones + 3 perfiles lentos. LCP candidato 4936/6568/6364 ms vs 5908/7100/6836; FCP 1608/1724/1348, CLS 0,0330/0,00153/0,03239. Transferencia 1269675/1346520/1246816 B, ahorro 157146 B por entrada respecto a la iteración anterior. Mejora de laboratorio, no RUM. Rendimiento móvil lento aún mejorable; no se certifica CWV ni WCAG. Contraste manual y dispositivos reales pendientes. Iniciar fase 8 multiengine; conservar estética y no producción. El panel central/editor definitivo queda fuera de este prototipo, según regla acordada.

# Fase 8 — auditoría integral Black Tie V3.4
Tres composiciones aprobadas, mismo CORE de invitado y estuche V3.3 con texturas optimizadas V3.4.
Pruebas de navegador Chromium, Firefox, WebKit (no equivalentes a Chrome/Safari/iOS físicos). Dos perfiles por motor y tres invitaciones: 18 casos previstos. Ocho grupos por caso (144 comprobaciones previstas), apertura ceremonial sin segundo clic, imágenes y overflow, idiomas, calendario real descargado, RSVP ausencia, actualización de asistencia, reproducción y reduced motion, foto ampliada o ausencia de retratos, estados temporales. Auditoría CORE de referencia 52/52 (incluye álbum, proyección, cartas, mesas y música en Chromium). Resultados pendientes. No certificar aún fase 8. Fallos detectados deberán corregirse y verificarse. Contraste manual pendiente, rendimiento de red lenta mejorable; no cambiar estética sin permiso. Panel universal y backend fuera del alcance local.

## Resultados confirmados
Run 48394264536: Chromium 48/48, Firefox 48/48, WebKit 48/48; total 144/144, cero errores registrados. Los móviles son emulados. La revisión de contraste de la fase 7 permanece abierta y cualquier corrección requiere nueva regresión. No declarar aprobación definitiva ni producción.

## Metodología universal — decisión 2026-12-09
Anderson establece como estándar obligatorio para todas las invitaciones el proceso de finalización en 10 fases de Black Tie y un protocolo artístico previo con boceto visual obligatorio, tomando el Jardín como referencia de proceso. Consultar docs/MELTEINVITA-ESTANDAR-INVITACIONES.md. Aplicar sin alterar la identidad de cada diseño.

## Fase 9 abierta — 2026-12-09
Se aplica el estándar maestro recién aprobado. Resultados de fase 8 confirmados 144/144. Revisión de capturas a 390 px detecta contraste estimado insuficiente en tres textos de Moment (3,69/3,43/2,89:1). Candidato aislado de color, sin enlazar desde invitación; auditoría de contraste sobre fondo renderizado y geometría en cuatro anchuras. Pendiente resultado, aprobación visual, evaluación de rendimiento y puntuación. Ver docs/black-tie-phase9.md. Sin cambios en las entradas aprobadas ni producción.

## Retorno obligatorio a fase 7 — 2026-12-09
Anderson indica que debe terminarse fase 7 antes de puntuación final. Fase 9 en pausa. Contraste candidato run 48395889025: 4/4 anchuras; 24 medidas objetivo >=5,67:1, geometría idéntica. Controles adicionales mínimo 4,74:1. Captura real 390 px artefacto 16330004733 revisada: mejora legibilidad sin alterar composición. Se incorpora solo CSS de color en private-moment-core.html, no cambios en arte original; se añade regresión de contraste enlazado y fidelidad con referencia corregida explícitamente. Pendiente resultado tras incorporación. No equivale a WCAG completa. Experimento de rendimiento en CI sin modificar entradas: esconder temporalmente interior solo mientras se descargan materiales, lazy de imgs, liberar inmediatamente ante interacción o al completar materiales con fallback 6,5 s; 3 repeticiones por variante y composición, 18 muestras con red/CPU limitada. Medir final de descarga de recursos del estuche, FCP/LCP candidato con elemento, CLS, transferencia y apertura; revisar skip, capturas y regresión antes de adoptar. No añadir espera artificial al invitado. Si no mejora de forma consistente, descartar. Fase 7 permanece abierta; fase 8 validada para V3.4 previo, repetir tras cambios. No producción, no merge.

## Fase 7 — regresión de contraste enlazado
Run 48396662838: 4/4 contraste enlazado; 48396663062: 84/84, sin errores, cero infracciones axe en estados examinados. CORE run 48396663244: 51/52, única diferencia 0,554% de píxeles en portada Moment 768px; la captura de referencia tras inyectar CSS registró 0% cambio, posible sincronización de render, no confirmado. Se refuerza QA con comprobación explícita de los seis colores computados, fuentes e imágenes listas y capturas consecutivas estables. Guardar tres capturas por anchura; mantener igualdad exacta frente a referencia corregida, no rebajar umbral. No cambios de invitación en esta corrección de pruebas. Experimento de carga 48396663282 y regresión multiengine 48396663005 pendientes de resultados completos. Fase 7 abierta.

Run 48397222859: 50/52; reference styles not yet computed at 390/768. New test inserts literal CSS content and polls all six computed colors on both pages before stable screenshot; same pixel equality criterion. No product edits. Cross-engine regression 48396663005: 144/144, zero errors; contrast 4/4 and accessibility 84/84 confirmed. Staged-load experiment still pending at this observation.

## Fase 7 — decisión final sobre experimento de carga
Run 48396663282, job 148634798706: 18/18 mediciones completadas sin errores; tres comprobaciones de salto inmediato superadas. Tres muestras por composición/variante, red 150 ms, 1,6 Mbit/s, CPU 4x. Medianas (estable → experimental):
| Composición | Materiales del estuche (ms) | FCP (ms) | LCP candidato (ms) | CLS observado |
|---|---:|---:|---:|---:|
| Editorial | 6055 → 4196 | 1728 → 1492 | 4912 → 3836 | 0,01269 → 0,01269 |
| Moment | 6356 → 4218 | 1608 → 1384 | 6652 → 6760 | 0,03495 → 0,07218 |
| Signature | 6086 → 4241 | 1416 → 1420 | 6356 → 6664 | 0,03239 → 0,00298 |
Apertura tras pulsar: aproximadamente 2,9 s en las dos variantes, sin espera añadida en las muestras realizadas. Los elementos LCP son case-base, moment-letter e IMG respectivamente; el interior sigue en el DOM bajo el estuche, así que este LCP no es una medida exclusiva de estuche visible ni de experiencia de campo. La descarga de materiales tampoco equivale a aparición visual completa. El candidato mejora la disponibilidad de recursos del estuche, pero empeora LCP en dos composiciones y CLS en Moment. DECISIÓN: DESCARTAR este candidato, no enlazar ni modificar las tres entradas. Conservar experimento como evidencia. La versión estable V3.4 y corrección de contraste enlazada mantienen optimización de 157 kB aprox. y estética aprobada. Rendimiento de red lenta sigue mejorable; medir en alojamiento real y móviles físicos cuando estén disponibles. No certificar CWV, ni WCAG integral. No asignar nota de rendimiento definitiva. No hacer más cambios de carga especulativos sin criterio de beneficio y regresión.
Contraste enlazado 4/4 y 24 objetivos comprobados, accesibilidad/adaptación 84/84, cross-engine 144/144, cero errores en esas auditorías. La única puerta inmediata pendiente es la prueba de referencia visual corregida CORE run 48397673163, que mantiene igualdad exacta y espera explícitamente colores computados. Fase 7 todavía abierta hasta verificar su resultado; fase 9 en pausa. Panel central/backend fuera del alcance local. Sin producción ni merge.

## Cierre técnico fase 7 y regresión fase 8 — 2026-12-09
CORE run 48397673163, job 148638437795: 52/52, 0 errores. Comparación de Moment frente a referencia con el mismo CSS de contraste aplicado: remaining=0 en 320/390/768/1440. Diferencia intencional de color frente a original, media absoluta 0,16349/0,13900/0,08637/0,05285 (escala 0–255). Se confirma el fallo anterior de sincronización de estilos de referencia, no se modifica umbral ni producto. Evidencias reales: artefacto 16331781473, capturas de tres portadas a 390px, Moment antes/referencia corregida/candidato a cuatro anchuras, marfil Signature, resultados JSON. Los tres colores/materiales ligeros conservan originales; contraste de seis elementos Moment 24 medidas >=5,67:1; auditoría 4/4 (48396662838). Accesibilidad/adaptación 84/84 (48396663062), 0 violaciones axe detectadas en estados examinados; cross-engine 144/144 (48396663005) tras aplicar contraste, 0 errores. Las auditorías se solapan y no equivalen a certificación integral. Experimento de carga en etapas descartado según 18 mediciones, no incorporado. Producto estable V3.4 con corrección de contraste commit 01631ce32364d682b34073ce26fc98a7e0c08366, sin cambios de invitación posteriores.
Fase 7 cerrada en alcance de optimización y regresión de prototipo: no quedan fallos de las comprobaciones ejecutadas. Fase 8 validada para esa misma versión. Límites explícitos: contraste manual completo y estados no escaneados no certificados, pruebas de lectores de pantalla y móviles físicos pendientes, rendimiento de red lenta aún mejorable (LCP candidato 4,948/6,624/6,352 s; no RUM ni CWV); confirmar en hosting definitivo. No asignar nota >=9 automáticamente. Evaluación de rendimiento y accesibilidad restante bajo estándar de fase 9, no aprobación comercial ni despliegue. Usuario debe revisar capturas y versión actualizada. CORE central/editor universal/backend siguen fuera del alcance. Sin merge ni producción.

## Fase 9 — valoración provisional
Matriz documentada en docs/black-tie-phase9.md. Tres medias artísticas ~9,4, objetivo 9,5 aún no certificado. Rendimiento lento bajo 9; accesibilidad completa no evaluable. Captura de escritorio Signature tomada durante aparición de nombres: nueva prueba de llegada y estado estable (48 checks previstos), sin cambios de invitaciones. No cerrar fase 9. Fase 10 pendiente de aprobación explícita.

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
