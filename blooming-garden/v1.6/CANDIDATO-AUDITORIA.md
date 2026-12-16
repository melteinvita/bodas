# Blooming Garden — candidato de cierre profesional
Fecha: 2026-12-16. Línea base V1.6, f63bd724069ac163076a3c9049a4f56b3c279f80. Rama audit/blooming-garden-cierre-profesional.

## Estado y evidencias
1. Recuperación verificada: 137/137 tamaños y Git SHA-1 del manifiesto coinciden; 25 fragmentos usados por restaurar_respaldo.py, siete reconstrucciones verificadas SHA-256, 33 originales. Compilación de las tres demos idéntica byte a byte. Rama histórica intacta. Apertura original blob be82dde65527dfc8c4738e6572c31fa85ffa3181.
2. Inspección artística de las capturas históricas tres-portadas-v16.jpg e interior-v16.jpg: Bloom retrato protagonista y glicinias; Petal fotografía impresa con seda y peonías; Vow arco, monograma y pradera BG19. Continuidad del jardín hacia ceremonia, banquete, música, carta, RSVP y cierre. No rediseño ni nuevos motivos.
3. Apertura: código histórico sin cambio. Un gesto y entrada automática, 5,51 s, alternativa saltar y reducción de movimiento. Validación dinámica pendiente de CI. No se altera una decisión histórica aprobada.
4. Sistema fotográfico histórico: editor experimental admite reemplazo, encuadre y nombres, sin edición de originales. Pruebas independientes de casos límite pendientes. No se sustituye el editor central.
5. CORE: contrato oficial consultado en rama audit/coleccion-2026-12-09. RSVP, menús, acompañantes, mensajes, música y calendario son interfaz/demostración local; no se guardan ni transmiten respuestas. Se añade menú y alergias individuales por acompañante. ES/EN/VAL local añadido, pendiente validación integral. Ubicación real, identidad segura, límite de plazas, gestión de música, mensajes privados, cápsula, álbum/proyección, agradecimientos, mesas y panel universal requieren integración común. Sin backend, autenticación ni certificación de producción. Política oficial conserva 18 meses y mensajes al inicio; no se introducen propuestas temporales no aprobadas.
6. Accesibilidad: añade focos, áreas táctiles y salida de estado; matriz QA en candidate/qa.py. Chromium local no ejecutable (binario ausente); pruebas en CI pendientes. Tampoco dispositivos físicos ni lector de pantalla.
7. Optimización: build_web.py externaliza imágenes y fuentes por SHA-256 sin modificación de bytes. HTML por composición ~75 KB frente a 8,6–9,2 MB autónomo; assets transferidos aparte, no equivale a ahorro total de descarga. Fuentes compartidas entre modos, rutas relativas. Sin métricas Lighthouse/CWV verificadas. V1.6 autónoma original conservada y reproducible, candidato web generado aparte.
8. Cambios P1: menús por acompañante, contraste de foco, descarga calendario, idiomas; P2: no cambios de arte. Comparación visual nueva pendiente.
9. Matriz de objetivo: 3 navegadores × 3 composiciones × 5 anchos × 3 idiomas (135 perfiles); script preparado. No asignar 57 notas sin verificación suficiente.
10. Candidato web preparado para valoración. Respaldo definitivo solo tras aprobación expresa y verificación; no fusionar producción.

## Colección (ramas comprobadas mediante ls-remote)
- Black Tie: backup/black-tie-v3.4-final-2026-12-09 — 5ee95b059b5ce12e497c7a82b8107c369d34d908.
- Foto Cotidiana: backup/foto-cotidiana-final-aprobada-2026-12-15 — c564ff34a943ee6399a24137d3237b8feeb00d55.
- French Romance: backup/french-romance-final-2026-12-15 — c7e2cf9f0b237fedf62fbfe6c6df769a1a760976.
- Édition Noire: backup/edition-noire-final-aprobada-2026-12-15 — e0ebd195589e9dc73b662b58409cf50bef8986a5.
- After Midnight: backup/after-midnight-final-aprobada-2026-12-15 — 134c93932d7be04c6f35720304497314a21eec14.
- Mediterranean Organic: backup/mediterranean-organic-final-aprobada-2026-12-16 — 578b8382d86d2640c7c3ca9763f37e1a8918140d.
- Blooming Garden: candidato, no aprobado definitivamente.
No se modificaron las otras identidades. La matriz documental maestra todavía necesita reconciliación final de Mediterranean y Blooming; no afirmar cierre de 70 fases hasta evidencia completa.

## Recuperación
Consultar este documento y candidate/sizes.json, restaurar_respaldo.py, build_web.py y candidate/qa.py. No cargar HTML autónomos ni binarios en la conversación. Siguiente acción: validar CI, capturas, casos límite y enlaces; corregir regresiones, emitir notas verificadas, esperar aprobación del propietario y crear respaldo definitivo fechado.

## Segunda iteración CORE
Se reutilizan los módulos `core-policy.js`, `core-music.js`, `core-event.js` y `core.css` provenientes de la rama de auditoría general. El adapter de eventos cambia únicamente selectores específicos del DOM; bootstrap declara la boda ficticia. Se añade `core-adapter.js` para guardar RSVP y preferencias individuales de menú, sugerencias de música (duplicados y máximo 3), mensajes y cápsula de prueba en el almacenamiento local compartido entre composiciones. El módulo común gestiona ciclo de vida, consulta de mesas y álbum local con consentimiento; proyección de aprobadas separada. No existe panel Blooming Garden independiente. Los datos se limitan a demostración local, nunca se envían; la integración, autenticación, permisos, moderación, sincronización entre dispositivos y panel universal de producción quedan pendientes. Pruebas posteriores necesarias. No se altera el HTML autónomo histórico; la demo candidata es web.

## Casos límite adicionales
`candidate/qa-edge.py` contiene pruebas de nombres compuestos, fotografías de demostración degradadas a 90×160, 160×90 y 120×120 (baja resolución y brillo alterado; no sustituye pruebas con parejas diversas reales), validación de RSVP, música duplicada, mensajes, cápsula, persistencia, etapas del ciclo de vida y proyección vacía.

## Resultados finales del candidato (producto b2a84042df029a0cea580c283a7e8b9d880631ea)
- Matriz inicial 135/135: run 49752836030, commit 1b4240450a304dd4ac68e99e9394f84bd72aa792.
- Matriz tras CORE 135/135: run 49753375487, commit b2a84042df029a0cea580c283a7e8b9d880631ea. 45 perfiles por navegador (Chromium, Firefox, WebKit), 45 por idioma, 27 con casos RSVP/rechazo/repetición/salto/recarga. En la matriz no se registraron errores JavaScript, solicitudes fallidas, imágenes rotas ni desbordamientos. Artefacto 16976588987. Matriz y seis capturas guardadas en candidate/evidence/.
- Casos límite 3/3: run 49753715606, commit f7a83744acdb8ce7ce316f8cf5f7823d01ce5fad, artefacto 16978337233. 16 comprobaciones booleanas por composición (48 en total): nombres largos, variantes de foto de prueba, validación, RSVP, música, duplicados, mensaje, cápsula, persistencia, álbum en día, cierre RSVP, control de foto, después, caducidad y proyección vacía. Capturas nombres 320px inspeccionadas. No se comprobó una sesión física, diversidad de fotos reales ni carga/moderación completa de Polaroids.
- Navegador cloud Chrome: tres URLs de producto verificadas, apertura natural Bloom y salto/repetición, portadas de escritorio, ausencia de imágenes rotas/desbordamiento, selector inglés y valenciano, RSVP con acompañante y menú, canción duplicada y cápsula, recarga y recuperación de datos entre composiciones. Datos de prueba limpiados. No certificar producción.
- HTML candidato 75.157/75.023/74.971 bytes frente a 9.208.543/8.862.889/8.616.495 bytes históricos. Total HTML 225.151 B (−99,16% frente a 26.687.927 B; no incluye recursos). Recursos locales referenciados 5,45/5,56/5,32 MB por composición, 6,31 MB únicos combinados, caché compartible. Sin mediciones reales de carga/CWV/Lighthouse, no puntuar rendimiento como certificado.
- Histórico 137/137 verificado; rama inicial y originales intactos. Capturas móviles del candidato antes/después de CORE mantienen el arte; no se generan nuevos recursos florales. Editor experimental histórico solo exporta la versión autónoma histórica: el editor universal del candidato queda para integración central.

## Puntuación editorial razonada (provisional, no certificación ciega)
| Apartado | Bloom | Petal | Vow | Evidencia y límite |
|---|---:|---:|---:|---|
| Primera impresión | 9,5 | 9,5 | 9,5 | Sobre de jardín con papel, lazo y sello, comprobado en navegador |
| Identidad artística | 9,4 | 9,4 | 9,4 | Glicinias, peonías y pradera; personalidad botánica distinta |
| Originalidad | 9,2 | 9,3 | 9,4 | Retrato en arco, fotografía impresa inclinada, monograma/pradera; juicio editorial |
| Sensación de lujo | 9,3 | 9,3 | 9,3 | Materiales, serif y ornamentación controlada |
| Calidad del sobre | 9,5 | 9,5 | 9,5 | Capas y texturas preservadas, tamaño y recursos renderizados |
| Experiencia de apertura | 9,3 | 9,3 | 9,3 | Animación aprobada, salto, repetición y reduced motion en matriz |
| Emoción | 9,3 | 9,3 | 9,3 | Ritual, historia y despedida en jardín |
| Diseño interior | 9,2 | 9,2 | 9,2 | Continuidad con escenas, carta, RSVP; inspección visual histórica y portadas actuales |
| Composición | 9,4 | 9,3 | 9,4 | Tres lenguajes visuales equilibrados, adaptaciones móviles comprobadas |
| Tipografía | 9,3 | 9,2 | 9,3 | Serif legible y nombres largos en 320 px; selector idioma funcional |
| Recursos visuales | 9,4 | 9,4 | 9,4 | Inventario íntegro, recursos byte por byte, sin fallos en matriz |
| Adaptabilidad fotográfica | NE | NE | 9,3 | Bloom/Petal: fixtures degradados sin desbordamiento, calidad con fotos reales diversas pendiente; Vow no depende de foto |
| Usabilidad | 9,1 | 9,1 | 9,1 | Formularios y estados locales validados, no prueba de usuarios reales |
| Experiencia móvil | 9,2 | 9,2 | 9,2 | 135 perfiles, capturas 390 y nombres 320; no dispositivos físicos |
| Accesibilidad | NE | NE | NE | Foco, teclado básico y reduced motion; contraste exhaustivo y lector de pantalla pendientes |
| CORE | NE | NE | NE | Funciones locales validadas; producción, panel universal y seguridad pendientes |
| Rendimiento | NE | NE | NE | HTML externo y recursos deduplicados; Lighthouse/CWV pendientes |
| Calidad técnica | 9,1 | 9,1 | 9,1 | Matriz 135/135 y 3/3 límites, compilación verificable; prototipo |
| Equivalencia comercial | 9,3 | 9,3 | 9,3 | Tres composiciones igualmente intencionadas; no investigación de compra real |

NE = no evaluable íntegramente con la evidencia disponible. Las notas son valoración editorial/prototipo, no evaluación objetiva de usuarios ni certificación de producción. Todos los apartados puntuados ≥9; no se afirman 57/57 notas ni certificación plena. Media solo de apartados puntuados: Bloom 9,30; Petal 9,29; Vow 9,31 (cálculo comprobado). Fase 9 completada con limitaciones explícitas; fase 10 candidato listo para valoración, respaldo definitivo pendiente de aprobación expresamente requerida.

## Demos verificadas
https://raw.githack.com/melteinvita/bodas/b2a84042df029a0cea580c283a7e8b9d880631ea/blooming-garden/v1.6/candidate/bloom.html
https://raw.githack.com/melteinvita/bodas/b2a84042df029a0cea580c283a7e8b9d880631ea/blooming-garden/v1.6/candidate/petal.html
https://raw.githack.com/melteinvita/bodas/b2a84042df029a0cea580c283a7e8b9d880631ea/blooming-garden/v1.6/candidate/vow.html

| Fase | Estado al entregar |
|---|---|
| 1 Recuperación | Completada y verificada |
| 2 Arte | Completada y verificada en alcance editorial |
| 3 Apertura | Completada y verificada en alcance de navegador |
| 4 Composiciones / fotos | Completada con limitaciones de diversidad de fotos reales y editor común |
| 5 CORE | Completada con limitaciones de integración de producción, moderación y panel universal |
| 6 Usabilidad / accesibilidad | Completada con limitaciones (sin dispositivo físico ni lector de pantalla exhaustivo) |
| 7 Técnica / rendimiento | Completada con limitaciones (sin Lighthouse/CWV de alojamiento) |
| 8 Perfeccionamiento | Completada y verificada en alcance local |
| 9 Validación | Completada con limitaciones; 135/135 + 3/3, 46/57 notas razonadas y 11 NE |
| 10 Entrega | Candidato verificado y disponible; respaldo final deliberadamente pendiente de aprobación expresa |

## Addendum de perfeccionamiento profesional (2026-12-16)
Esta sección actualiza las limitaciones y demos previas. Producto verificable: `3d094f31885d574e0d1ebcf6f1a19117abefa611`. Rama `audit/blooming-garden-cierre-profesional`.

- P1/P2 fotografía: adaptador reversible `photo-layout.js`, selección y ajuste x/y, marco horizontal propio en Bloom cuando corresponde, contención de baja resolución, sin modificar imágenes originales ni el diseño aprobado de muestra. Seis perfiles de fotografías reales licenciadas, además de casos sintéticos históricos.
- P1 accesibilidad: selector dentro del landmark principal, títulos semánticos, cuenta atrás accesible, ajuste localizado de contraste y preservación de foco/movimiento reducido. 9 estados (sobre, interior, RSVP × 3) con cero infracciones automáticas axe. En los fondos complejos se complementó con 66 muestras de contraste, todas superando su umbral en el percentil 5; no certificación integral WCAG.
- P1 rendimiento: sobre móvil optimizado, WOFF2 con conservación de métricas y glifos, carga diferida de materiales del interior hasta la apertura, favicon, prioridades de carga. Originales intactos; apertura y coreografía aprobadas preservadas.
- P1 CORE: RSVP y mesa, consentimiento de álbum, envío local, pendiente/visible tras aprobación simulada, proyección, borrado de foto y RSVP. Las 27 comprobaciones aprobaron. Persistencia local, no backend productivo.
- Matriz final sobre código de producto: 135/135 perfiles, Chromium/Firefox/WebKit, 320/390/768/1024/1440, ES/EN/VAL; 135/135 sin desbordamiento, imágenes y fuentes correctas, foco presente; sin errores ni solicitudes fallidas registradas. [CI](https://github.com/melteinvita/bodas/actions/runs/49756523147).

### Rendimiento reproducible de laboratorio
| Composición | Lighthouse anterior | Lighthouse posterior (2 repeticiones) | LCP anterior | LCP posterior | Transferencia inicial antes → después |
|---|---:|---:|---:|---:|---:|
| Bloom | 76/100 | 99/100 | 7,43–7,58 s | 2,18 s | 2,41 → 1,13 MB |
| Petal | 76/100 | 99/100 | 8,03–8,10 s | 2,18 s | 2,53 → 1,13 MB |
| Vow | 76–86/100 | 99/100 | 4,28–7,88 s | 2,18 s | 2,34 → 1,13 MB |

Lighthouse accesibilidad: 100/100 en las seis mediciones posteriores; no representa auditoría humana completa. Datos de laboratorio con Chromium móvil emulado, no Core Web Vitals de usuarios reales. [Antes](https://github.com/melteinvita/bodas/actions/runs/49755132378) · [Después](https://github.com/melteinvita/bodas/actions/runs/49756523160) · [Contraste](https://github.com/melteinvita/bodas/actions/runs/49756523148) · [CORE](https://github.com/melteinvita/bodas/actions/runs/49756523144).
Evidencias persistidas en `candidate/evidence/professional/`.

Demos verificadas en navegador desde el commit de producto, sin depender de HTMLPreview:
- [The Bloom](https://raw.githack.com/melteinvita/bodas/3d094f31885d574e0d1ebcf6f1a19117abefa611/blooming-garden/v1.6/candidate/bloom.html)
- [The Petal](https://raw.githack.com/melteinvita/bodas/3d094f31885d574e0d1ebcf6f1a19117abefa611/blooming-garden/v1.6/candidate/petal.html)
- [The Vow](https://raw.githack.com/melteinvita/bodas/3d094f31885d574e0d1ebcf6f1a19117abefa611/blooming-garden/v1.6/candidate/vow.html)

Limitaciones residuales: dispositivo físico, lector de pantalla exhaustivo, contraste exhaustivo con fotos arbitrarias, validación de mercado, métricas de campo y sistemas centrales reales. No se modificó ninguna otra identidad, ni el panel universal, ni los originales históricos. No se declara la colección definitivamente cerrada: falta aprobación visual del propietario y respaldo final posterior.

### Repetición con criterio de fallo estricto
[CI 49757086902](https://github.com/melteinvita/bodas/actions/runs/49757086902), commit de pruebas `866f3594fde0cc2be7093cd61e9d353626f4017d`, exitoso. Ambos diseños fotográficos pasan rechazo de archivo inválido, conservación del estado, tamaño natural 110×160 sin ampliación, encuadre manual y restauración. Se corrigió el instrumento: la caja envolvente de la rotación de Petal no es el tamaño de la imagen; se mide clientWidth/clientHeight, sin tocar el producto.
Nuevamente 9/9 estados axe sin infracciones ni errores. Rendimiento móvil repetido: Bloom 85/99, Petal 99/98, Vow 98/84 (medias 92, 98,5 y 91). LCP entre 2,18 y 4,50 s; accesibilidad Lighthouse 100 en las seis pasadas. Variabilidad de laboratorio explícita: 99 no es un mínimo garantizado, y dos pasadas exceden 2,5 s de LCP. La regresión automática verifica media por composición ≥90, no sustituye medición real en alojamiento. Los datos se conservan íntegros en audit-pro.json.

### Actualización de puntuación acotada al prototipo
Sustituye los NE anteriores únicamente en el alcance local y de laboratorio; los no evaluables en producción siguen sin certificar. No se modifican las notas artísticas previamente valoradas.
| Apartado | Bloom | Petal | Vow | Justificación |
|---|---:|---:|---:|---|
| Adaptabilidad fotográfica | 9,2 | 9,2 | 9,3 | Seis perfiles reales, límites y restauración comprobados; no exhaustividad demográfica |
| Accesibilidad | 9,2 | 9,2 | 9,2 | Axe, contraste muestreado, navegación en matriz; sin lector de pantalla físico |
| CORE local | 9,3 | 9,3 | 9,3 | 27 comprobaciones, más funcionalidades de matriz; no backend ni seguridad de producción |
| Rendimiento laboratorio | 9,2 | 9,8 | 9,1 | Medias conservadoras de segunda ejecución, no certificación CWV |
57/57 valoraciones editoriales del prototipo alcanzan 9; las categorías de producción no reciben nota certificada. Fases 4, 5, 6, 7 y 9 verificadas dentro de alcance con las reservas descritas. Fase 10: candidato disponible y resguardado en rama de auditoría; no respaldo definitivo aprobado hasta decisión explícita.
