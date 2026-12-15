# Foto Cotidiana — matriz de 19 criterios

Fecha: 2026-12-15. Revisión del candidato integrado `c311e9324514b479c0930e5d93a69a4b894513ae`. Alcance de prototipo profesional local; no es certificación de producción, evaluación de clientes ni certificación WCAG. Notas subjetivas de revisión propias sobre capturas y resultados reproducibles, no equivalencia automática de PASS a 10. Regresión final superada en la misma revisión. Valoración del alcance local observado.

| # | Criterio | Story | Moment | Essence | Evidencia y juicio |
|---|---|---:|---:|---:|---|
| 1 | Primera impresión | 9,3 | 9,3 | 9,3 | Sobre común: papel, sombra vegetal y sello burdeos transmiten materialidad; selector discreto. |
| 2 | Experiencia de apertura | 9,2 | 9,2 | 9,2 | Secuencia 01–48 conservada, paso automático y foco H1; 4,36–4,39 s en condiciones normales. Alternativa cuando faltan recursos. |
| 3 | Identidad artística | 9,3 | 9,2 | 9,2 | Álbum editorial de lo cotidiano; foto a sangre, impresión analógica y carta tipográfica son interpretaciones distintas. |
| 4 | Originalidad | 9,1 | 9,2 | 9,1 | Valoración creativa interna, no investigación de exclusividad comercial. Moment convierte una foto diminuta en objeto; Essence evita retratos ficticios. |
| 5 | Protagonismo de los novios | 9,3 | 9,2 | 9,3 | Story centra foto y nombres; Moment equilibra foto y firma; Essence concede toda la jerarquía al monograma y nombres. |
| 6 | Composición visual | 9,3 | 9,1 | 9,1 | Portadas y cartas verificadas a 390; la composición sin foto respira, aunque es más austera; el álbum Moment conserva coherencia incluso con miniatura. |
| 7 | Tipografía | 9,2 | 9,1 | 9,2 | Contraste sans monumental/serif emocional. Nombres largos completos en 320/390; Moment queda más denso con cinco líneas. |
| 8 | Paleta cromática | 9,3 | 9,3 | 9,3 | Marfil, vino y marrón en las tres; se conserva textura y papel. Story incorpora los colores de la fotografía. |
| 9 | Emoción | 9,4 | 9,2 | 9,3 | Story narra con imágenes; Moment evoca una foto guardada y una risa; Essence utiliza carta y recuerdos domésticos. Juicio subjetivo, no medición de clientes. |
| 10 | Animaciones | 9,1 | 9,0 | 9,0 | Sobre alcanza resultado animated en normal; vídeo Story reproduce tras precarga diferida; adaptativas tienen escenas estáticas intencionales. Fluidez física no evaluada. |
| 11 | Legibilidad móvil | 9,1 | 9,1 | 9,2 | Capturas reales de nombres largos y formularios ES/EN/VAL; metadatos Story ahora con fondo oscuro (contraste teórico peor fondo blanco 7,65:1). |
| 12 | Navegación | 9,1 | 9,1 | 9,1 | Fecha clara, acceso anticipado a RSVP, enlaces de calendario y detalles desplegables. Panel de prueba no es navegación definitiva de invitado. |
| 13 | Confirmación de asistencia | 9,2 | 9,2 | 9,2 | RSVP afirmativo/negativo, grupo, alergias, menús, límites, consentimiento y cambio de idioma ejercitados; formulario largo pero legible. |
| 14 | Adaptabilidad fotográfica | 9,1 | 9,2 | 9,1 | Story encuadre y tratamientos reversibles; Moment no amplía miniaturas; Essence mantiene calidad sin foto. Fotografías derivadas de demo, no clientes reales. |
| 15 | Personalización | 9,1 | 9,1 | 9,2 | 18 comprobaciones adicionales de nombres largos reales vía parámetros, portada, firmas, calendario y PNG; se corrige coherencia Story/Moment. |
| 16 | Compatibilidad CORE local | 9,1 | 9,1 | 9,1 | 39 bloques superados en el candidato integrado; música heurística, panel y backend central no evaluados como producto definitivo. |
| 17 | Rendimiento local | 9,0 | 9,1 | 9,2 | Transferencia inicial reducida 26,4/13,1/14,0%; 48 fotogramas intactos. Red lenta entra por fallback; no es rendimiento de alojamiento real. |
| 18 | Accesibilidad observada | 9,0 | 9,0 | 9,0 | 81 auditorías de secciones sin violaciones axe detectadas; grupos ARIA corregidos, foco y Escape, movimiento reducido. Contraste complejo no completamente certificable; no equivale a conformidad WCAG. |
| 19 | Estabilidad local | 9,1 | 9,1 | 9,1 | QA 49550423714: los cinco scripts de regresión terminaron con éxito en el mismo commit que CORE, idiomas, rendimiento y revisión visual. Dispositivos físicos no evaluados. |

## Decisión de compra simulada
Story: parejas con buenas fotografías y deseo de una historia visual potente. Moment: parejas con pocas imágenes, incluso pequeñas; convierte la foto en un recuerdo. Essence: parejas sin fotos o que prefieren discreción, carta y monograma. No se penaliza la ausencia de fotos. La identidad común funciona; la postal de Moment es más sobria que la de Essence y el título de Moment con nombres largos ocupa más líneas. No rediseñar por décimas: objetivo artístico 9,5 aún no alcanzado. Se recomienda probar las tres demos reales antes de aprobación.

## Evidencias verificadas
- Fase 7 baseline 49545690670; optimización 49547680683 y regresión 49547680973; candidato integrado 49550423816 (27 escenarios). En 390 px, transferencia subrecursos en 2 s sin HTML: Story 2.826.405→2.080.246 B, Moment 2.095.608→1.821.443 B, Essence 1.950.871→1.676.943 B. FCP 80–144 ms, LCP 80–156 ms, CLS 0–0,0462 antes de apertura en CI local; no métricas de producción.
- CORE integrado 49550423875, 39 bloques. Álbum persistente WebKit, consentimiento, aprobación y cambio ES/EN.
- Idiomas y casos largos 49550423836, 135 PASS: 108 perfiles, 9 recorridos VAL, 18 identidades largas. Artefacto 16884317165; capturas de 320/390 inspeccionadas.
- Revisión final 49550423795, 27 combinaciones diseño/motor/idioma, 3 secciones axe cada una (81 análisis) sin violaciones detectadas y sin pendientes ARIA; 81 registros de revisión manual de contraste complejo, no cero incidencias certificadas. Prueba de vídeo Story PASS. Artefacto 16884047185, capturas de sobre, portada, relato y postal revisadas. Vista privada 16885490906, tres pruebas offline PASS; ZIP contiene también modo HTTP.
- Regresión final 49550423714: completed/success; artefacto 16885182082. La rama candidata anterior 49547877831 completó los seis scripts de regresión.

## Límites y cierre
No se han probado iPhone/Android físicos en este commit ni lectores de pantalla reales; contraste de imágenes variables requiere revisión manual y alojamiento real. Los textos del panel de prueba permanecen en ES; el panel autenticado universal trilingüe, servidor, autorización, borrado efectivo, música inteligente real y sincronización remota están fuera del prototipo. Fecha de demo y vigencia 18 meses conservadas. No se autoriza main, despliegue ni congelación artística sin aprobación explícita. Fase 9 superada y verificada en alcance local. Fase 10 cerrada: conformidad del usuario tras visualizar las tres demos; congelación del prototipo local. No implica autorización de despliegue.

## Resultado local consolidado
57/57 valoraciones cumplen el mínimo (19 criterios × 3 composiciones). Medias aritméticas orientativas: Story 9,17, Moment 9,15, Essence 9,17. No se ha alcanzado 9,5 artístico; no se confunde la media de criterios mixtos con una nota puramente artística. No se asignan notas de producción ni a dispositivos o tecnologías de asistencia no probados. Conformidad registrada el 15 de diciembre de 2026: «perfecto», después de visualizar las tres invitaciones. Objetivo 9,5 permanece aspiracional.
