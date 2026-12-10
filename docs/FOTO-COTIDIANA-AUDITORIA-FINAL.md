# Foto Cotidiana — Auditoría profesional
Fecha: 2026-12-09. Alcance: prototipo local. No despliegue, no fusión, no cambios de estética.
## Línea base y referencias
- V5.2: `backup/foto-cotidiana-v5.2-2026-12-09` y `feature/foto-cotidiana-v5.2-refinamiento` apuntan a `3d13e7daa7618ec2df441903b5ecfc9950d89a77`. Listado de 28 ramas consultado; no apareció otra rama Foto Cotidiana posterior. Respaldos V4.1, V5, V5.1 conservados.
- Rama independiente: `audit/foto-cotidiana-cierre-profesional`, creada desde el SHA anterior.
- Normativa: [estándar](https://github.com/melteinvita/bodas/blob/5ee95b059b5ce12e497c7a82b8107c369d34d908/docs/MELTEINVITA-ESTANDAR-INVITACIONES.md), [CORE](https://github.com/melteinvita/bodas/blob/5ee95b059b5ce12e497c7a82b8107c369d34d908/docs/MELTEINVITA-CORE-PRINCIPIOS.md), [matriz maestra consultada](https://github.com/melteinvita/bodas/blob/699d9db7783eabf21c5dd74f43b81e2b82928868/docs/MELTEINVITA-AUDITORIA-COLECCION.md). Black Tie referencia metodológica, no estética.
## Fases
| Fase | Estado | Evidencia / pendiente |
|---|---|---|
| 1 Recuperación | SUPERADA Y VERIFICADA | Línea base, árbol, rutas, CI y artefacto localizados; inspección visual reservada para fase 2. |
| 2 Dirección artística | INCOMPLETA | Capturas evaluadas; desequilibrio de portadas; contrato propuesto y refinamiento pendiente de autorización. |
| 3 The Story | INCOMPLETA | Validación de fotos y tratamientos reversibles. |
| 4 The Moment | INCOMPLETA | Validación de fotos escasas y pequeñas. |
| 5 The Essence | INCOMPLETA | Equivalencia emocional sin fotos personales. |
| 6 CORE | INCOMPLETA | Matriz por composición, idioma y datos compartidos; pruebas locales. |
| 7 Optimización y accesibilidad | INCOMPLETA | Separación de recursos verificada; faltan métricas, carga lenta, accesibilidad. |
| 8 Pruebas | INCOMPLETA | CI V5.2 Chromium exitoso, cobertura incompleta. |
| 9 Puntuación | INCOMPLETA | Sin calificación nueva, requiere evidencia visual y técnica. |
| 10 Cierre | INCOMPLETA | Aprobación, documentación y respaldo final pendientes. |
## Inventario verificado
Raíz `prototypes/foto-cotidiana/`.
| Composición | Entrada | bytes | blob |
|---|---|---:|---|
| The Story | v4.1/index.html | 19973 | 57c74d43f90decac09ac8e07443f91cd98a423f2 |
| The Moment | v5/moment.html | 20080 | 63f985441d9da835db4fb67c5b662eacb912c555 |
| The Essence | v5/essence.html | 20662 | 47f6b80ae01be8e89cbed6d669cfa41cca2a0eec |
Total 60715 bytes, reducción 99,30 % frente a V5 histórico (8626999 bytes). No equivale al peso descargado. Ninguna entrada contiene data URI detectada. 2 CSS, 8 JS, 54 WebP (48 fotogramas 01–48 presentes), 7 JPG, 7 PNG, 2 SVG, 1 MP4, 7 scripts Python, 5 JSON, 4 MD, 4 HTML y un ZIP histórico. 51 referencias locales estáticas src/href/poster/url() verificadas en los tres HTML y dos CSS, 0 ausentes. No cubre todas las rutas dinámicas ni valida píxeles. Sobre.js declara 48 fotogramas consecutivos y precarga. No se repite extracción V5.1.
## Evidencias recuperadas
- [CI V5.2](https://github.com/melteinvita/bodas/actions/runs/48293678910), mismo SHA base, estado completed/success; [job](https://github.com/melteinvita/bodas/actions/runs/48293678910/job/148267414154) y [artefacto de capturas](https://github.com/melteinvita/bodas/actions/runs/48293678910/artifacts/16278492557) localizado, 7056207 bytes, no expirado al consultar, retención 7 días. No se descargó ni inspeccionó visualmente en fase 1.
- Workflow `.github/workflows/foto-cotidiana-v52-qa.yml` y script `v5/verificar-v52.py`: Chromium, tres composiciones x 320/390/1440 px, 9 combinaciones; captura sobre/portada/RSVP, ausencia de overflow, foto de portada, descarga PNG, comprobaciones de editor a 390 px, fecha y errores JS. Ejecución previa recuperada, no nueva ejecución. Firefox, WebKit, 768 y cobertura lingüística integral pendientes.
- [README V5.1](https://github.com/melteinvita/bodas/blob/3d13e7daa7618ec2df441903b5ecfc9950d89a77/prototypes/foto-cotidiana/v5/README.md), [auditoría CORE histórica](https://github.com/melteinvita/bodas/blob/3d13e7daa7618ec2df441903b5ecfc9950d89a77/prototypes/foto-cotidiana/v5/auditoria-core.md), JSON pruebas y CORE, scripts de QA, móviles, mesas/álbum. Los tres JSON pruebas comparten blob 93229ea9ebb6d348708855f2856f1064d9ca57e3; core-moment y core-essence comparten blob 00e503a5e8a8d9ebb61281304ed122deeb3c9711. No contar copias como ejecuciones independientes sin evidencia. Historial registra frame 48, foco H1, pruebas ES/EN y Android físico The Essence; no extrapolar al SHA V5.2 ni a otras composiciones.
## Decisiones y límites
Conservar estética original, papelería, postal, sobre, novios protagonistas. Tres composiciones de igual valor; fotos no obligatorias; originales y encuadres reversibles; elección manual. CORE común, 18 meses y mensajes al inicio; aniversario de cápsula solo hipótesis demo. Sin puntuaciones nuevas, sin excepciones autorizadas. No se ha modificado código de invitación. Sin acceso a pruebas físicas nuevas ni inspección visual en este bloque. No certificar backend, seguridad, sincronización ni producción.
## Siguiente acción exacta
Comprobar el nuevo QA del commit e17e5b9d18ee4b1172cb1a46feacee68b1683faf; recuperar capturas, reevaluar las portadas y nombres largos. No cerrar fase 2 hasta mínimo 9 en cada portada.

## Fase 2 — Evaluación visual V5.2 (2026-12-09)
Recuperado ZIP original de CI, [artefacto 16278492557](https://github.com/melteinvita/bodas/actions/runs/48293678910/artifacts/16278492557): 27 PNG, tres composiciones, 320/390/1440 px, sobre/portada/RSVP. Inspección comparativa de portadas y RSVP móvil; sobre compartido observado. Capturas estáticas de CI, no una prueba nueva ni recorrido completo. Scroll de captura puede diferir entre composiciones.
| Composición | Nota provisional de portada | Observación |
|---|---:|---|
| The Story | 9,3 | Foto a sangre, nombres sans monumentales y narrativa visual potente; probar fotos ordinarias. |
| The Moment | 8,7 | Foto impresa inclinada, papel marfil y nombres vino; excesiva separación vertical entre foto y nombres. |
| The Essence | 8,0 | Monograma circular vino, nombres serif, papel marfil; escala y separación debilitan jerarquía, sin retratos ficticios. |
Notas subjetivas de portada, no puntuaciones globales ni certificación fase 9. Barra negra de QA y selector de composiciones visibles en capturas de Moment/Essence, no en la captura equivalente de Story; no confundir con estética final ni asegurar que Story carece de controles. Repetir capturas en modo invitado comparable. Selector visible ES/EN, falta verificar valenciano. RSVP a 390 dos columnas y a 320 una, confirmación local visible en las tres; no acredita facilidad de localizar el formulario ni todas las funciones CORE. Animación y recorrido emocional completo no evaluables con capturas estáticas.
### Contrato artístico propuesto
Identidad cotidiana, íntima, editorial y cercana. Mantener papel, lacre, sombras, paleta vino/marfil, narrativa compartida, postal, sobre, novios protagonistas. Story: fotografía a sangre cuando proceda y recuerdos adicionales; Moment: recuerdo impreso con encuadre y escala adaptativos para fotos escasas/de baja resolución; Essence: nombres, monograma y papelería como relato propio, sin retratos ficticios ni huecos vacíos. Igual valor y CORE, elección manual y recomendación, originales conservados y tratamientos reversibles. No copiar otra identidad ni añadir ornamentos arbitrarios.
### Propuesta pendiente
Story: conservar estética. Moment: reforzar continuidad foto/nombres sin ampliar imágenes pequeñas. Essence: jerarquía más protagonista de nombres y monograma, reducir vacío y repetición de fecha; explorar composición tipográfica/papelería propia. No cambiar sobre. Presentar bocetos o pruebas comparables antes de adoptar. Separar controles de prueba del recorrido invitado. Fase 2 INCOMPLETA: no cumple aún igualdad artística ni objetivo mínimo 9 en portadas. No se modificó código ni estética.

## Fase 2 — Propuestas de refinamiento (bocetos, no implementación)
- Story: preservar íntegramente la portada y el sobre compartido.
- Moment: mantener fotografía impresa inclinada y nombres sans en vino; acercar los nombres al recuerdo, añadir el motivo narrativo existente «Lo bonito de coincidir» como pie de foto y mostrar la fecha una vez. No ampliar fotos de baja calidad. Adaptar encuadres y escala con originales intactos.
- Essence: composición tipográfica centrada con nombres serif de gran tamaño, ampersand separado y jerarquía clara, monograma circular contenido, fecha única y frase narrativa existente. Preservar textura y monograma originales en implementación; no añadir retratos ni elementos arbitrarios.
- Bocetos HTML locales aislados; foto de referencia extraída de la captura V5.2 únicamente para el boceto, no para el producto. El navegador local devolvió ERR_BLOCKED_BY_ADMINISTRATOR; se generaron representaciones estáticas a 390x844 mediante renderizador de impresión, no capturas de navegador. No se verificaron animación, responsive, controles de idioma ni CORE en los bocetos. Las sombras/texturas pueden diferir del resultado real. Sin nuevas calificaciones certificadas.
- Fase 2 permanece INCOMPLETA, 1/10 verificadas. No se modificaron las tres composiciones activas ni sus recursos. Propuestas pendientes de aprobación artística. Objetivo mínimo 9 en cada criterio evaluable, sin confundir intención con evidencia.

## Fase 2 — Refinamientos aprobados e implementados
Anderson aprobó explícitamente la dirección artística controlada de Moment/Essence y solicitó implementación real sin tocar Story ni sobre. Commit de producto `08b014dc2219c0c305922455f1d364d9a1c048a2` en la rama de auditoría. Cambios: v5/moment.html, v5/essence.html, nueva css/cover-refinement.css cargada exclusivamente por ambas, nuevo script v5/verificar-portadas-refinadas.py y workflow exclusivo de auditoría. Moment: recuerdo impreso con pie narrativo existente, tamaño intrínseco limitado por contenedor, nombres conectados, fecha única. Essence: monograma SVG original, nombres serif separados por ampersand, frase narrativa y fecha única. Se comprobó igualdad de bloques de sobre en HTML antes de escribir y coincidencia de blobs de Story, sobre.js, core.js, idiomas.js y CSS originales frente al respaldo V5.2. Árbol comparado: no se modificaron imágenes ni otras invitaciones. No se modificó main, respaldo ni producción. 
Pruebas: se conservó suite V5.2 y se añadió plan ejecutable de 24 combinaciones (2 composiciones x 4 anchos x 3 motores), geometría, imágenes pequeñas, nombres largos, idioma EN y capturas de portada con controles QA ocultos únicamente por el test. No equivale a implementación de modo invitado ni fase 8 completa. [Ejecución CI](https://github.com/melteinvita/bodas/actions/runs/48414608319), estado al registrar: in_progress/pendiente. No se otorgan notas nuevas hasta revisar capturas y resultados. Fase 2 INCOMPLETA, 1/10. Las pruebas físicas y valenciano siguen pendientes.

## Fase 2 — Reevaluación visual posterior a implementación
CI [48414608319](https://github.com/melteinvita/bodas/actions/runs/48414608319), commit de producto 08b014dc2219c0c305922455f1d364d9a1c048a2: éxito, regresiones V5.2 y pruebas de portadas. [Artefacto 16339678948](https://github.com/melteinvita/bodas/actions/runs/48414608319/artifacts/16339678948) descargado. results.json comprobado: 24/24 PASS, 8 por cada motor Chromium/Firefox/WebKit. Inspeccionadas portadas a 390 en tres motores, 320/768/1440 Chromium y seis casos de nombres largos. Capturas nuevas de hero aislado (390x744) frente a baseline viewport (390x844) con controles QA; no comparación píxel a píxel ni evidencia de modo invitado real.
| Portada | Antes | Después | Motivo |
|---|---:|---:|---|
| Story | 9,3 | 9,3 | Conservada; referencia original. |
| Moment | 8,7 | 9,1 | Foto impresa y dedicatoria integradas; nombres próximos, fecha única. |
| Essence | 8,0 | 8,8 | Monograma, nombres y frase componen una unidad; todavía espacio vertical excesivo y nombres contenidos, especialmente 320 px. |
Media 9,07, no oculta Essence inferior a 9. Puntuaciones subjetivas de portada únicamente. En pruebas sintéticas de nombres largos Moment tiene seis líneas pesadas y 940 px de alto: no se corta, pero requiere ajuste editorial; el test sustituye el texto incluyendo el ampersand, y en Essence mantiene iniciales C/M por ser sustitución parcial del H1, no prueba de personalización integral. Diferenciar de defecto demostrado en editor. Pruebas físicas, valenciano, recorrido completo, CORE y 19 criterios pendientes. Fase 2 INCOMPLETA, 1/10. No cambios de código en esta reevaluación.

## 2026-12-10 — Pulido final de portadas
Aplicado directamente en GitHub el parche CSS autorizado, commit de producto e17e5b9d18ee4b1172cb1a46feacee68b1683faf. Único archivo de producto modificado: prototypes/foto-cotidiana/css/cover-refinement.css. Moment: ajuste de escala y balance de texto. Essence: mayor escala tipográfica, monograma contenido, ritmo y márgenes compactos, regla específica hasta 360 px, legibilidad de pista conservada a 12 px. No tocar Story, sobre, recursos, CORE ni producción. Rama main y respaldo V5.2 comprobados sin cambio. QA: ejecución 48580618021, estado in_progress. No se han evaluado capturas de esta iteración, notas anteriores 9,3 / 9,1 / 8,8. Fase 2 INCOMPLETA, 1/10.
