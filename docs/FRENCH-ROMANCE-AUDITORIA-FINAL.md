# French Romance — Lettres d’Amour: auditoría profesional
Fecha de corte: 15/12/2026. **Candidato de cierre, no aprobado definitivamente.**
Versión de partida V3.09, respaldo intacto `backup/french-romance-v3.09-2026-12-09`, SHA 913a5cc90612f1f4809b3a02b94f830481555d6b. Rama de auditoría: audit/french-romance-cierre-profesional. Código candidato de19b4fd02c5709e19aec1720a99a2f454484a86; las modificaciones posteriores de documentación no cambian el producto. No se asigna número de versión definitivo. No se ha desplegado ni fusionado.
## Diez fases
| Fase | Estado | Evidencia y límite |
|---|---|---|
| 1 Recuperación | SUPERADA Y VERIFICADA | Rama de origen y respaldo coinciden; histórico, estándar y CORE recuperados. |
| 2 Dirección artística | SUPERADA Y VERIFICADA | Aprobación histórica, capturas recuperadas y recursos originales conservados. No implica nueva nota 9,5. |
| 3 La Galerie | REALIZADA, PENDIENTE DE VERIFICACIÓN | Pruebas de fotos sintéticas y nombres largos pasan en Chromium y Firefox del candidato anterior; falta verificación integral del SHA actual. |
| 4 Le Souvenir | REALIZADA, PENDIENTE DE VERIFICACIÓN | Igual, una foto y tratamiento reversible; sin validación artística exhaustiva de fotos de clientes. |
| 5 Les Promesses | REALIZADA, PENDIENTE DE VERIFICACIÓN | Sin foto, monograma y carta personalizados; pruebas sintéticas pasan Chromium/Firefox anteriores. |
| 6 CORE | REALIZADA, PENDIENTE DE VERIFICACIÓN | Cambios de RSVP y álbum binario; repetir pruebas completas, especialmente WebKit y recarga. |
| 7 Rendimiento y accesibilidad | INCOMPLETA | LCP lento de 10,97–12,05 s; axe sin violaciones reportadas en 18 escaneos anteriores, no certificación WCAG. |
| 8 Compatibilidad | INCOMPLETA | Chromium/Firefox de baseline pasan; WebKit falla en álbum, candidato corregido todavía sin confirmación. Idiomas ampliados; QA pendiente. |
| 9 Puntuación | INCOMPLETA | Matriz provisional más abajo; no hay 57 notas certificadas ≥9. |
| 10 Cierre | BLOQUEADA | Requiere 1–9 verificadas y conformidad visual explícita de Anderson. No crear respaldo final aprobado todavía. |

## Identidad y arquitectura
La Galerie (2+ fotos), Le Souvenir (una o pocas), Les Promesses (sin fotos). Sobre rosa, textura papel, sello, tipografía editorial, carta, decoración y navegación compartidas; sin sustituir ni rediseñar recursos aprobados. Motor compartido `invitacion.html`, CSS `css/french-lettres.css`, `css/french-adaptive.css`, adaptación `js/french-adaptive.js`, CORE local `js/core-demo.js`, `js/core-demo-event.js`, `js/core-demo-panel.js`, `js/core-policy.js`. Panel y proyección de demostración locales. Inventario verificado: 10 recursos WebP de papelería y decoración y dos retratos demo en img/plantillas/french-romance; tipografías locales WOFF2. No imágenes embebidas nuevas ni cambios CSS. CORE comercial, autenticación, sincronización entre dispositivos, cifrado real, pagos y producción fuera del alcance. Se conserva política vigente de la rama; propuestas futuras de duración y mensajes no se implementan sin aprobación de CORE.
## Evidencias y correcciones
- Histórico [48322025245](https://github.com/melteinvita/bodas/actions/runs/48322025245): artefacto 16294299322 descargado e inspeccionado, 106/106 PASS, 12 perfiles Chromium, cero errores JS o recursos inesperados. Código probado 8b57dbf1a404ccca0f82b679d7f6d3d5d0a79c60; diferencia con respaldo únicamente ESTADO-V3.md. Capturas reales de sobre, portada móvil/escritorio, historia, lugar y RSVP examinadas.
- [49558354377](https://github.com/melteinvita/bodas/actions/runs/49558354377): baseline Chromium y Firefox success; WebKit 103/106, falla subida de Polaroid en las tres composiciones (no aparece Aprobar en panel).
- [49558617104](https://github.com/melteinvita/bodas/actions/runs/49558617104): Chromium y Firefox 118/121 cada uno; pasan escenarios de fotos sintéticas/nombres largos. Fallan tres pruebas de edición RSVP por motor en localizador mc-rsvp-edit. Se detectó que el test intentaba simular recarga con otra pestaña, que tiene otro ID de invitado (sessionStorage). Se corrige para recargar la misma página, sin alterar el contrato de identidad de invitado.
- Código 31cdc68 y c99120e: guardar RSVP antes de mostrar éxito, acompañantes con menú y alergia individual, validación de nombres y plazas, edición y restauración en sesión, eliminación de asientos sobrantes y bloqueo del campo duplicado de música. No modifica otras plantillas fuera de la condición francesa.
- Código e1c08fa: traducciones de textos ficticios (itinerario, vestimenta, transporte, agradecimiento, sobre y otros), y etiquetas accesibles. Se preserva texto real de usuario.
- [49559157369](https://github.com/melteinvita/bodas/actions/runs/49559157369): 18 escaneos axe de invitación/sobre sin violaciones reportadas; nueve fallos de aserción de texto de sobre oculto tras apertura. Se cambia innerText a textContent en 94548b6; requiere confirmación. El resto de bloques ejecutados no reportó fallo.
- Código 67b7175: álbum persiste ArrayBuffer y MIME en vez de Blob directo; restaura Blob al leer y soporta registros antiguos. Patrón validado previamente en Foto Cotidiana; no afirmar corrección de French hasta que WebKit pase. QA corregida de recarga real.
- Verificación de producto candidato [49559699644](https://github.com/melteinvita/bodas/actions/runs/49559699644) y verificación de calidad [49559940581](https://github.com/melteinvita/bodas/actions/runs/49559940581), todavía sin resultados finales confirmados en este corte.
## Rendimiento objetivo (run 49559157369, Chromium 390 px, local, caché fría)
| Composición | LCP normal | LCP lento (1,6 Mbps/150 ms, CPU x4) | CLS lento | transferencia lenta |
|---|---:|---:|---:|---:|
| La Galerie | 228 ms | 11880 ms | 0,043 | 2.757.734 B |
| Le Souvenir | 212 ms | 12048 ms | 0,010 | 2.609.956 B |
| Les Promesses | 220 ms | 10968 ms | 0,021 | 2.409.199 B |
Mediciones de laboratorio, no de producción. Apertura en torno a 1,6 s una vez cargada. Rendimiento lento claramente pendiente. No eliminar arte para reducir peso sin medir; priorizar carga del sobre, diferir recursos interiores y medir regresión.
## Matriz 19 × 3, provisional
Notas artísticas históricas globales (no certificación actual): 9,2 / 9,1 / 9,2. Personalización histórica 8,8, CORE local 8,6. NE = no evaluado con evidencia suficiente para nota actual. Las puntuaciones visuales de esta tabla son observaciones subjetivas de capturas del respaldo, no validación del candidato ni notas de usuario.
| Criterio | Galerie | Souvenir | Promesses | Fundamento |
|---|---:|---:|---:|---|
| Primera impresión | 9,1 | 9,1 | 9,1 | Sobre y sello comunes, papelería artesanal; aviso inferior reduce limpieza inicial. |
| Experiencia apertura | NE | NE | NE | QA histórica y foco, falta verificar movimiento del candidato. |
| Identidad artística | 9,2 | 9,2 | 9,2 | Materiales y carta coherentes entre las tres. |
| Originalidad | 9,1 | 9,1 | 9,2 | Fotografía en papel, recuerdo y carta/monograma diferenciados. |
| Protagonismo de novios | 9,2 | 9,1 | 9,2 | Nombres, foto o carta/monograma; no se premia cantidad de fotos. |
| Composición visual | 9,1 | 9,1 | 9,1 | Portadas diferenciadas, mismas jerarquías y remates. |
| Tipografía | 9,1 | 9,1 | 9,1 | Serif editorial y contraste de estilos; falta estrés extremo. |
| Paleta cromática | 9,2 | 9,2 | 9,2 | Marfil, rosa empolvado y burdeos coherentes. |
| Emoción | 9,1 | 9,2 | 9,2 | Historia fotográfica, recuerdo íntimo, carta personal. |
| Animaciones | NE | NE | NE | Sin inspección directa del movimiento actual. |
| Legibilidad móvil | NE | NE | NE | Capturas normales y geometría favorables, faltan estrés y validación actual. |
| Navegación | NE | NE | NE | CTA y secciones históricamente operativas, pendiente integral. |
| Confirmación asistencia | NE | NE | NE | Correcciones y QA actuales pendientes. |
| Adaptabilidad fotográfica | NE | NE | NE | Pruebas sintéticas parciales; en Promesses verificar ausencia de fotos en portada y CORE fotográfico. |
| Personalización | NE | NE | NE | Histórica 8,8; no elevar automáticamente. |
| Compatibilidad CORE | NE | NE | NE | Histórica 8,6; álbum WebKit y recarga pendientes. |
| Rendimiento | NE | NE | NE | LCP lento insuficiente; sin nota inventada. |
| Accesibilidad | NE | NE | NE | Axe anterior sin violaciones, pruebas manuales y cierre de candidato pendientes. |
| Estabilidad | NE | NE | NE | CI anterior no íntegramente verde. |

## Siguiente acción exacta
Leer resultados y artefactos de 49559699644 y 49559940581, corregir fallos reales sin debilitar tests, comprobar idiomas, mejorar LCP lento preservando recursos, completar matriz de 57 notas fundamentadas, presentar tres visualizaciones para aprobación y solo entonces crear respaldo final independiente. No hay excepciones autorizadas. No se ha comprobado un preview alojado. Para reproducir: clonar rama de auditoría, ejecutar `python -m http.server 8147` en la raíz y abrir `http://localhost:8147/invitacion.html?demo=french-romance&composition=galerie&replay=1`, sustituyendo galerie por souvenir o promesses. Las capturas históricas están en el artefacto de 48322025245; las del candidato en sus runs. No confundir enlaces de código con demo renderizada.

## 15/12/2026 — verificación de correcciones y optimización de entrega
Se han recuperado informes JSON y capturas reales de los artefactos 16888717288 (Chromium), 16888507197 (WebKit) y 16890780620 (calidad). Run [49559699644](https://github.com/melteinvita/bodas/actions/runs/49559699644), commit 67b717524e0b2cc6c08841bbcb156d77c55fc2c2: **363/363** comprobaciones (121 por motor, 36 perfiles en total); los tres motores completados con éxito, incluidos álbum/moderación/proyección, RSVP edición/recarga y acompañantes, fotos sintéticas y nombres largos. No hubo errores JS reportados. La persistencia binaria del álbum resuelve el fallo anterior de WebKit en el alcance ejercitado. Run [49559940581](https://github.com/melteinvita/bodas/actions/runs/49559940581), commit 94548b654584aa4b032f8d7a04e931ee65644147: **36/36** comprobaciones, 18 escaneos axe sin violaciones reportadas (3 composiciones × 3 idiomas × sobre/interior), seis perfiles de rendimiento. No sumar pruebas históricas al resultado actual. Entre ambos commits solo cambió el script de calidad. La base funcional está verificada; la nueva modificación de rendimiento aún requiere regresión.
### Observación directa de capturas
Revisadas las tres composiciones, sobre, portadas 390 px, ejemplos sintéticos de baja resolución con nombres largos, historia, localización y formulario. La Galerie mantiene el retrato impreso y una segunda imagen en la narrativa. Le Souvenir conserva la dedicatoria junto a la fotografía; el caso de baja resolución reduce el tamaño del recuerdo sin desplazar a los nombres. Les Promesses no utiliza retrato ni marco vacío y hace protagonista el monograma y la carta. En las tres la papelería y el lacre mantienen identidad común; la información práctica y RSVP se reconocen de forma uniforme. El aviso técnico ocupa espacio en el caso extremo; no retirar consentimiento ni aviso. Las pruebas sintéticas no certifican el resultado de todas las fotos de clientes. Las capturas son de navegador automatizado, no teléfonos físicos.
### Rendimiento reproducido, antes de nueva optimización
En run 49559940581, caché fría, Chromium 390 px, red 1,6 Mbps / 150 ms y CPU x4: LCP lento Galerie 10.068 ms, Souvenir 12.116 ms, Promesses 10.952 ms; FCP 4.000/3.984/3.992 ms; transferencia 2.758.167/2.610.389/2.409.632 bytes. LCP normal 316/212/204 ms. Apertura lenta una vez cargada 1.611/1.613/1.611 ms. Rendimiento aún insuficiente para el objetivo de calidad. En artefacto 16888915563, inspección de waterfall confirma recursos decorativos interiores solicitados antes de abrir, en particular ilustración de lugar (302 KB), flores (200 KB), carta vintage (167 KB), además de CSS compartido.
### Candidato de optimización
Commit de producto de19b4fd02c5709e19aec1720a99a2f454484a86: precarga de recursos originales del sobre en demo francesa; no renderizar fondos interiores mientras está cerrado, restaurar antes de terminar la animación; bajar prioridad de descarga de retrato mientras el sobre está cerrado. No se elimina ni sustituye ningún recurso. Se registra también el elemento LCP. Pruebas [49562150182](https://github.com/melteinvita/bodas/actions/runs/49562150182) y [49562150287](https://github.com/melteinvita/bodas/actions/runs/49562150287) iniciadas, resultado no confirmado al redactar esta entrada. Evaluar ahorro y fidelidad visual, especialmente transición en red lenta; revertir cambios de entrega si hay regresión. El código de producto y el respaldo histórico permanecen separados.

### Resultado de regresión y acción correctiva
Runs 49562150182 y 49562150287 fallaron: ocultar todo el main con display:none dejó el body sin altura medible (timeouts de selector en los tres motores) y produjo CLS lento 0,293 en las tres composiciones. LCP lento mejoró a 7,56–7,79 s, todavía insuficiente. Se descarta ese enfoque; no se flexibilizan los tests ni se concede nota 9. Nuevo candidato conserva la geometría y prioridad original del retrato y solo retrasa fondos decorativos de historia/localización, por debajo de la portada, hasta abrir el sobre. Se mantienen los recursos y la base funcional previamente verificada. Pendiente comprobar nueva regresión y rendimiento; no aprobar mientras haya criterios inferiores a 9.

### Verificación completa del candidato a2135b5
Runs 49577234778 y 49577234845 completados correctamente: tres motores, 36 perfiles, 363/363 comprobaciones y 36/36 de calidad, 18 escaneos axe. LCP normal 220/196/208 ms; lento 11.440/10.980/10.048 ms, CLS 0,043/0,010/0,021, transferencia lenta 2.289.437/2.141.659/1.940.902 bytes. Se confirma que el LCP registrado era hero-content bajo el sobre opaco. La reducción de transferencia no es por sí sola una mejora suficiente de LCP. Se conserva este SHA como base funcional y visual segura. Capturas actuales: artefactos 16897358074 (Chromium), 16899670855 (WebKit), 16898772545 (Firefox), 16897882649 (calidad). Se examinaron portadas y nombres largos de Chromium. Siguiente optimización conservadora: no pintar el interior bajo el sobre cerrado, conservar su geometría, priorizar CSS de fuentes y reutilizar fuentes de idéntico SHA únicamente en demo francesa; comparar capturas y regresión antes de aceptar. No se retira ningún recurso ni se cambian fuentes aprobadas. Aliases verificados por hashes Git, 16 URL redundantes potenciales. Rendimiento aún no aprobado.
