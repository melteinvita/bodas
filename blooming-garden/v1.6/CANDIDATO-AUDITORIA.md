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
