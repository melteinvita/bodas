# Auditoría V1.03 — 7/12/2026

Referencia visual: V1.02, capturas de la auditoría anterior y diez recursos aprobados. No existe maqueta pixel-perfect separada. Implementación: cuatro HTML con mismos recursos WebP; las pruebas se realizaron en Chromium/Playwright sobre las versiones autónomas usando `set_content` (en memoria). No equivale a comprobar alojamiento, archivo local en dispositivos físicos o backend.

## Evidencia visual
- `comparison-mobile.jpg`: tres portadas de 390 × 844 capturadas tras abrir la invitación, escala original.
- `comparison-desktop.jpg`: tres portadas de 1440 × 1000, reducidas para comparación; las capturas individuales conservan dimensiones originales.
- `opening-mid.png` y `opening-late.png`: fotogramas durante la apertura, 390 × 844. La carta queda detrás del bolsillo y no asoma por la base; aparece sola cuando el sobre se desvanece. No es una simulación física 3D.
- `horizontal-memory.png`: foto sintética horizontal 800×400 para prueba del marco, no fotografía de cliente. La imagen queda íntegra con margen discreto por el límite de proporción.

## Pruebas ejecutadas
45 combinaciones: 3 composiciones × 3 idiomas (ES/EN/VA) × 5 anchuras (320, 360, 390, 768, 1440). En todas se verificó ausencia de desbordamiento horizontal y el número de fotos visibles esperado (2,1,0). Sin excepciones JS durante la ejecución final. Ver `test-results.json`.

Se probaron: idioma antes de la apertura; texto alternativo en inglés; editor oculto en los tres archivos de invitado; RSVP con nombre de espacios rechazado, recorte de espacios, aceptación/negativa, dos acompañantes, menú vegano, alergia, canción, conservación de respuestas en inglés, limpieza del mensaje al editar; subida de dos imágenes de prueba (cuatro en total), recorte X móvil de la tercera, eliminación de fotos, modo automático 4→1→0→2 y marco horizontal; nombres largos sin desbordamiento; hora de ceremonia editable, descarga de ICS y conversión 20:15 Madrid → 18:15 UTC el 19/06/2027; apertura, desactivación de botón, clip en el fotograma intermedio, traspaso de foco, movimiento reducido, ocultación y reapertura del editor.

## Revisión y ajustes
- Detectado durante la primera prueba: inicialización fallaba porque el botón de retorno estaba después del script. Se movió antes y se volvió a probar.
- Se ajustó la máscara de borde de la escena, tras observar el límite rectangular de la fotografía. Se repitió la matriz y se regeneraron capturas.
- Portadas: se conserva la composición artística, se reduce la altura del texto móvil de Portrait; Memory cambia a borde de nueve segmentos y Vow elimina repeticiones. La tipografía sigue siendo del sistema; no se ha probado una fuente nueva. Los cambios de encuadre admiten `cover` y `contain`; la prueba automatizada verificó la posición X móvil, no todos los controles individualmente.
- No se garantiza que todas las proporciones, idiomas, nombres y fotos arbitrarios estén cubiertos por 45 combinaciones con datos de demo; se hicieron pruebas adicionales específicas.

## Límites
Sin servidor ni integración de CORE. No se ha certificado WCAG, lector de pantalla, Safari/Firefox, dispositivos físicos, persistencia, rendimiento de red ni Web Vitals. La animación todavía utiliza fotografías y transiciones, no un movimiento 3D continuo. El editor está separado como interfaz, no como control de acceso real. No se ha probado el máximo de 12 fotos ni el efecto visual de todos los ajustes en todos los tamaños. El horario del resto de actos es fijo de demo. Aprobación artística de usuario pendiente.

final result: blocked

El prototipo pasa las comprobaciones enumeradas y es candidato de cierre visual, pero no se declara listo para producción debido a las limitaciones señaladas.
