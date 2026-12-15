# Édition Noire — auditoría profesional (en curso)
Fecha: 15/12/2026. Alcance: prototipo; no aprobado ni certificado.
- Versión real V0.9. Respaldo y rama feature verificados: ambos apuntan a `8c3f65b515998c7c542008043a70cfc09f98531e`.
- Rama independiente: `audit/edition-noire-cierre-profesional`. No modificar respaldo, feature, main ni producción.
- Árbol no truncado; blobs de los tres HTML coinciden con referencias históricas. Editor blob cc32c18a50b7a767ffbdc3720cc2dfea49ecb635.
- Leídos NOTAS.md, estándar, CORE y auditoría de colección. NOTAS.md decía pendiente; se recuperó la aprobación explícita anterior de las tres composiciones del 07/12/2026 y el respaldo autorizado inmediatamente posterior. Conservar estética; aprobación de cierre de esta auditoría sigue pendiente. Mantener estilo existente y recursos. No introducir esculturas ni rellenos eliminados.
- Política CORE vigente: 18 meses, desbloqueo mensajes al comienzo; cápsula anual es hipótesis demo.
## Inventario estático
| HTML | bytes Git |
|---|---:|
| photographic | 805877 |
| intimate | 805873 |
| typographic | 805876 |
| editor | 805895 |
Se verificaron 8 data URI reales por archivo, no 9: el noveno marcador corresponde a la expresión regular del adaptador. Dos WOFF2 y seis WebP. Las ocho cadenas coinciden exactamente, en orden, en los cuatro HTML. Total 32 ocurrencias, 8 recursos únicos. Longitud Base64 real por archivo: 703620 caracteres. JS común; el HTML difiere en atributos de composición/editor. El adaptador solo contempla dos slots personales principales en el editor; recomienda Intimate para foto pequeña; falta verificar ampliación y elección manual. No se encontraron referencias localStorage/IndexedDB/playlist. No equivale por sí solo a prueba funcional.
## Contrato artístico recuperado
Editorial de alta costura, nombres/fecha protagonistas, dos columnas de historia sin fotos y una en móvil, tacones decorativos comunes; separación de recursos personales y decorativos. Conservar decor.couture y alias couple.detail. Prohibido reintroducir story-type, rsvp-type, memory-type, place-art y type-cover. Photographic, Intimate y Typographic deben tener el mismo valor.
## Matriz
| Fase | Estado |
|---|---|
| 1 Recuperación | SUPERADA Y VERIFICADA: respaldo íntegro, recursos hash, capturas originales, pruebas iniciales |
| 2 Dirección artística | SUPERADA Y VERIFICADA en contrato artístico recuperado; equivalencia final debe reevaluarse en fase 9 |
| 3 Photographic | INCOMPLETA |
| 4 Intimate | INCOMPLETA |
| 5 Typographic | REALIZADA, PENDIENTE DE VERIFICACIÓN |
| 6 CORE | INCOMPLETA |
| 7 Optimización/accesibilidad | INCOMPLETA |
| 8 Pruebas | INCOMPLETA |
| 9 Puntuación | INCOMPLETA; 0/57 notas acreditadas |
| 10 Cierre | INCOMPLETA; aprobación final pendiente |
## QA
Se incorpora una matriz básica reproducible de 108 perfiles (36 por motor), inventario SHA256 de binarios, capturas de referencia y resultados JSON. No se contabiliza ninguna prueba como ejecutada hasta verificar los jobs. Emulación no equivale a dispositivos físicos. El entorno local no resuelve github.com; se usa GitHub Actions para comprobar el producto por HTTP.
## Siguiente acción exacta
Verificar ejecución de baseline y artefactos, investigar fallos, obtener capturas y cerrar fase 1 solo si cumple. Después extraer recursos sin pérdida y preservar la apertura y el editor, integrar CORE local a partir de módulos auditados, completar personalización, ejecutar pruebas y valorar los 57 criterios sin inflar notas. No detener por decisiones menores; solo aprobación final. No imprimir Base64.

## Evidencias de recuperación y candidato estructural
- Run 49591534906: los tres motores completaron 36 perfiles cada uno; 396/432 comprobaciones por motor. Único fallo: aserción de nombres sobre innerText transformado a mayúsculas por CSS. Los recursos y el producto no se cambiaron. Se corrigió el test a comprobación de los dos nodos semánticos. Run 49591850068: Chromium, Firefox y WebKit success. No se cierra fase 8: falta cobertura funcional y accesibilidad.
- Capturas de referencia reales en artefactos 16904928934 (Chromium), 16904759034 (Firefox), 16905376941 (WebKit). Portadas de 390 px inspeccionadas: protagonista foto a sangre, impresión de una foto y portada tipográfica con nombres/fecha; comparten tipografía y paginación editorial. Intimate y Typographic conservan ritmo propio y tacones. Contrato aprobado preservado. Fases 3–5 requieren más personalización y pruebas.
- Los ocho recursos decodificados suman 527708 bytes y sus SHA256 coinciden entre los cuatro originales. Candidato exclusivamente estructural: se externalizan ocho archivos sin recomprimir, cuatro bloques CSS comunes (uno inicial y tres finales consolidados), bloque de titulares con variante de editor recuperada (se detectó diferencia de tamaño de fuente, se conserva expresamente), JS común y entradas independientes. Se mantiene la licencia en el HTML y todo el arte. Manifest con SHA256 históricos; comprobación binaria y regresión pixel a pixel añadidas. No se afirma todavía equivalencia visual ni mejora de rendimiento hasta confirmar CI.
- French Romance reconciliada en la matriz maestra, commit 73a1815f0f0a41fed08a9ddc6d03fc74be016a2d; 30/70 antes de contabilizar Édition Noire.

## Candidato de personalización (pendiente de pruebas)
Se añade API de datos de boda (nombres y fechas), controles de editor, fotos adicionales con composición editorial, recomendación por cantidad y resolución y fallback a Typographic para recursos inutilizables (<120 px en lado corto). Se conservan originales al cambiar composición; los tratamientos siguen siendo reversibles. Se preserva el diseño de las demos. Los límites de resolución y el formato ISO del laboratorio son decisiones técnicas conservadoras, no reglas comerciales. Se añaden pruebas multimotor de fotos, nombres largos, fecha y ausencia de recursos personales. No se cierra ninguna fase adicional sin resultados.

## Correcciones de QA y sintaxis
Se detectó y corrigió antes de validación una expresión regular doblemente escapada en el candidato de personalización; el JavaScript resultante supera análisis sintáctico. El editor se abre de forma automática, por lo que la prueba de regresión no debe pulsar un control oculto. Se fija la comparación visual al SHA exclusivamente estructural 5210b4cd17f606bb968cdbc9ec10d6744604a53f para no mezclar con mejoras funcionales posteriores. Run baseline corregido 49591850068: 108/108 perfiles, 1296/1296 aserciones básicas, confirmado por logs de los tres motores. No equivale a auditoría integral.

## Integración CORE candidata (sin certificar)
Adaptación de los módulos de French Romance auditados (SHA c7e2cf9f0b237fedf62fbfe6c6df769a1a760976), con puentes mínimos a RSVP y estilos Noir: persistencia local compartida por boda y composición, consentimiento, música, cartas, estados, grupos y plazas, mesas, Polaroids/moderación/álbum y proyección. Se conserva el mecanismo ArrayBuffer de IndexedDB usado en WebKit. El laboratorio CORE es local, no panel comercial. No se conectan datos reales, servidor, Spotify ni IA. La integración cambia secciones funcionales y añade controles; requiere pruebas y revisión visual. No se declara fase 6 superada.

## Punto de control verificable — candidato actual
Código candidato `f5e730c436fda46f607131cc2272bf653270958d`. Baseline original corregido `28d022d8ba1001eccc5f8ae85519849dc41603bc`, run 49591850068 concluido success, 108/108 perfiles y 1296/1296 aserciones básicas. Esto prueba únicamente el baseline original, no el código candidato. Candidato estructural `5210b4cd17f606bb968cdbc9ec10d6744604a53f`; candidato de personalización y CORE acumulados en rama de auditoría. Los cuatro HTML del candidato suman 68.806 bytes frente a 3.223.521 bytes originales (reducción 97,87%); 8 recursos únicos suman 527.708 bytes. No confundir tamaño HTML con transferencia total ni afirmar fidelidad visual hasta confirmar la regresión. Se mantienen los originales en respaldo V0.9 intacto.
- QA actual: pruebas de personalización, conservación de fotos al cambiar composición, nombres/fecha, RSVP con consentimiento, persistencia entre composiciones, música, cartas/cápsula, mesas, moderación/álbum/proyección, aislamiento y caducidad; scripts escritos y enviados a Actions. No se contabilizan como aprobados sin logs y artefactos del SHA candidato.
- Estado: fases 1 y 2 verificadas; 3–8 en trabajo con candidaturas técnicas; 9 pendiente de valoración completa y 10 pendiente de cierre. No certificar notas ≥9 por ausencia de evidencia completa. El usuario ha delegado correcciones conservadoras y solicita no pedir aprobaciones intermedias. Se conserva la aprobación histórica del estilo; no equivale a aprobación del candidato.
- Siguiente acción exacta: localizar run de `f5e730c436fda46f607131cc2272bf653270958d`; inspeccionar logs de CORE y personalización, corregir fallos, luego baseline actual y regresión fijada. Completar cobertura de editor, rendimiento, accesibilidad manual/automática y revisión visual comparativa. Puntuar los 57 criterios individualmente con evidencias; corregir toda nota inferior a 9. Solo entonces presentar candidato final y pedir aprobación única. No main, producción, ni respaldo final aprobado anticipado.

## Continuación de auditoría — 15/12/2026
- Se reparó una iteración con error de selección de nodos que impedía iniciar JS. Se corrigieron posteriormente la decodificación del álbum en Firefox, la sincronización de pruebas, el foco y el salto de layout inicial en conexión lenta. No se cambiaron recursos gráficos. Se amplió la personalización de historia, lugar y cierre; los textos son seguros y admiten localizaciones. Se ensayaron editor, nombre largo, fecha, fotos extra, encuadre, color reversible, imagen rota y cambio de composición. CORE local con RSVP positivo/negativo, modificación, acompañantes, mesas, cartas, álbum y proyección.
- Extracción estructural: 48/48 comparaciones visuales exactamente iguales en Chromium, Firefox y WebKit (16 por motor), 8/8 binarios verificados, run 49594619105, pruebas de SHA estructural 5210b4cd17f606bb968cdbc9ec10d6744604a53f. No extrapolar identidad píxel a píxel a los cambios funcionales posteriores.
- Candidato e61e875 (árbol de producto 8e72f607997a0665cef51835c642cda7e1b91738): 108/108 perfiles y 1296/1296 aserciones básicas, 60/60 CORE en run 49600760775, aunque ese run falló por aserción de tamaño nominal de fuente en casos largos. 108/108 extras (apertura animada, teclado, calendario, fallback) en 49600385094. Auditoría calidad 49600385246: 18 escaneos axe sin violaciones reportadas, LCP inicial del sobre normal 76–84 ms, lento 1504–1520 ms; CLS máximo 0,002970; portada lista en 6/6 ensayos. No certifica alojamiento ni conformidad WCAG completa.
- Se mejoró la prueba de nombres largos usando geometría de cada palabra, no solo tamaño de fuente. Detectó un defecto real de WebKit en Photographic; la corrección de 1dd20bd superó ese caso y reveló desbordamiento de glifos en dos variantes restantes. La última corrección 14db463 extiende escala 25–28 px y aire vertical a las tres composiciones en 360 px o menos. Conserva toda estética habitual. No se rebaja la aserción de geometría.
- Último candidato de código: `14db463048ae2f6a43225fff4f2c4596c0a96386`. Runs 49602243366 (personalización), 49602243293 (matriz multimotor y regresión), 49602243287 (extras), y auditoría calidad del mismo SHA (consultar runs). No declarar cerrado hasta confirmar los resultados; no usar medias para esconder defectos. Las 3 entradas y editor suman 70.090 bytes HTML frente a 3.223.521 originales. No se ha modificado main, producción ni respaldos anteriores.

## Fase 9 — valoración editorial independiente del candidato de cierre
Se evalúa el prototipo local, no una plataforma comercial. Décimas = juicio editorial, no precisión de instrumento. Las portadas habituales de 390 px y recorridos completos se inspeccionaron en capturas de la suite de calidad (e61e875 y variantes siguientes sin modificación de arte habitual); sobre de libro negro con relieve, banda marfil y monograma; Photographic usa retrato a sangre, Intimate una impresión física y Typographic nombres a gran escala y espacio negativo. Las tres conservan paginación, papel marfil, bloques negros y detalles de alta costura. Enlace directo a RSVP en portada. Las notas artísticas se fundamentan en estas evidencias; los criterios de técnica se cierran únicamente tras la última suite.
| Criterio | Photographic | Intimate | Typographic | Justificación |
|---|---:|---:|---:|---|
| Primera impresión | 9,5 | 9,5 | 9,5 | Estuche editorial negro, monograma y fajín con fecha, coherentes con interiores. |
| Experiencia de apertura | 9,3 | 9,3 | 9,3 | Transición de edición privada a interior, opción de saltar y foco; no es simulación física 3D. |
| Identidad artística | 9,5 | 9,5 | 9,5 | Tipos de alta costura, masthead y folios, blanco y negro, edición especial. |
| Originalidad | 9,4 | 9,4 | 9,5 | Publicación nupcial, no tarjeta genérica; Typographic convierte el texto en arte principal. |
| Protagonismo de los novios | 9,6 | 9,4 | 9,5 | Retrato y nombres, recuerdo en papel y nombres, o jerarquía exclusivamente nominal. |
| Composición visual | 9,4 | 9,4 | 9,4 | Portadas diferenciadas y ritmo alterno de secciones; la versión sin retrato no deja un hueco. |
| Tipografía | 9,4 | 9,4 | 9,5 | Contraste serif editorial / sans funcional, cursivas y numerales. Casos extremos se juzgan también en legibilidad. |
| Paleta cromática | 9,5 | 9,5 | 9,5 | Negro, marfil y escala de grises; recursos decorativos unificados. |
| Emoción | 9,4 | 9,3 | 9,2 | Gesto íntimo del retrato, recuerdo de una foto o promesa escrita; no presupone fotos profesionales. |
| Animaciones | 9,2 | 9,2 | 9,2 | Apertura medida, movimiento reducido, teclado y posibilidad de omitir; no se añade movimiento ornamental. |
| Legibilidad móvil | 9,1 | 9,2 | 9,3 | 320–1440 px, 108 perfiles, nombres largos con palabras completas en los tres motores; el retrato puede empujar la fecha por debajo del primer pliegue con nombres extremos. |
| Navegación | 9,2 | 9,2 | 9,2 | CTA temprano, calendario, capítulos y cambio de idioma; recorrido largo editorial deliberado. |
| Confirmación de asistencia | 9,3 | 9,3 | 9,3 | Respuesta sí/no, acompañantes, menú, alergias, edición y consentimiento en CORE local. |
| Adaptabilidad fotográfica | 9,3 | 9,3 | 9,3 | Selección por calidad/cantidad, originales conservados, foto rota a fallback, decor.couture no se confunde con foto de pareja. |
| Personalización | 9,2 | 9,2 | 9,2 | 189/189 comprobaciones en tres motores; editor, nombre largo, fecha, historia, restauración de composición, encuadre y filtro reversible. |
| Compatibilidad CORE | 9,2 | 9,2 | 9,2 | RSVP, música, cartas, mesas, moderación, álbum y proyección en almacenamiento local; backend y panel comercial no incluidos. |
| Rendimiento | 9,4 | 9,4 | 9,4 | LCP de sobre inicial 100–104 ms normal, 1552–1676 ms limitado; CLS máximo 0,002970; 6/6 portadas listas. Laboratorio, no métricas de campo. |
| Accesibilidad | 9,0 | 9,0 | 9,0 | 18 escaneos axe sin violaciones reportadas, teclado y movimiento reducido, foco y sin desbordamientos. Nota limitada al alcance probado; lectores físicos no evaluados. |
| Estabilidad | 9,2 | 9,2 | 9,2 | 1296/1296 aserciones básicas, 60/60 CORE, 189/189 personalización, 108/108 extras. Prototipo local en motores emulados; no disponibilidad de servicio real. |

Diferenciación: Black Tie, según documentación de su auditoría V3.4, se orienta a estuche/carta ceremonial, arquitectura y gala; Noir a una revista privada de alta costura y narrativa en páginas. After Midnight V1.03, según design-qa.md, apuesta por escena nocturna, fotografía enmarcada y transiciones cinematográficas; Noir por contraste impreso, folios, titulares y estructura editorial. Comparación documental de versiones históricas, no prueba comercial simultánea.
Parejas: Photographic, quienes desean compartir su historia mediante varios retratos; Intimate, quienes tienen una fotografía significativa, aun sin sesión; Typographic, quienes prefieren privacidad, diseño gráfico y protagonismo de nombres. Ninguna parece un producto recortado; Typographic ofrece menos emoción fotográfica por elección, no menor calidad gráfica. Principal motivo de compra hipotético: sentirse protagonistas de una edición editorial propia. Principal motivo de rechazo hipotético: parejas que quieran una boda luminosa, colorida, floral o convencional. No son resultados de investigación de mercado.
Limitaciones: no se dispone de prueba física de iPhone, lector de pantalla ni entorno real alojado. El laboratorio local no implementa autenticación, seguridad servidor, integración Spotify/IA ni sincronización multi-dispositivo comercial. No se asigna nota a estas capacidades fuera de alcance. No se modifica la estética histórica sin autorización.

**Resumen de la valoración:** 57/57 criterios del alcance evaluado ≥9; medias Photographic 9,32, Intimate 9,31, Typographic 9,33. Objetivo de 9,5 no alcanzado como media; no se inflan notas ni se altera la estética aprobada para perseguirlo. Diferencia máxima 0,02. No equivale a aprobación del usuario.

## Evidencia del candidato c63c98e
- Código de producto `c63c98e0702c5b7ce8bfda1efc7bce8c74da2867`. La última solución de nombres usa flex y palabras atómicas, tamaño explícito y desactiva únicamente el autoajuste tipográfico del encabezado cuando es largo; conserva zoom. Capturas WebKit 320 px verificadas (artefacto 16914010429); fotos de prueba sintéticas, no personas reales.
- 49608456785: 189/189 pruebas de personalización (63 por motor), incluido editor y geometría de nombres largos. 49608456801: 108/108 pruebas extras. 49608456807: 18 escaneos sin violaciones reportadas, 9/9 foco y ancho, seis perfiles de rendimiento, LCP inicial 100–104/1552–1676 ms normal/lento, CLS máximo 0,002970. Artefactos 16913410786 (fuente ZIP) y 16913190528 (capturas y métricas).
- 49608456878: los tres motores pasan CORE 60/60, personalización 189/189, matriz 108/108 perfiles y 1296/1296 aserciones. El job WebKit completo quedó rojo únicamente en comparación histórica de editor inicial 390 px (original vs extracción 5210b4c, no candidato actual), 5.141 píxeles distintos en captura previa a decodificación; resto de comparaciones 47/48 y 8/8 binarios. La extracción ya tuvo 48/48 en ejecuciones anteriores. Se corrige sincronización del editor automático, sin rebajar umbrales, commit de solo pruebas `0d74bf95a16f5ec1b643baca1f0c3928bf8f8f01`; repetir 49609114195. No confundir regresión histórica con candidato actual.
- Estado actualizado: fases 1–7 y 9 SUPERADA Y VERIFICADA en alcance prototipo; fase 8 REALIZADA, PENDIENTE DE VERIFICACIÓN del último control histórico de captura; fase 10 REALIZADA, PENDIENTE DE VERIFICACIÓN/aprobación final. Sin despliegue. Backend central, datos reales, lectores físicos y métricas en hosting fuera del alcance.
