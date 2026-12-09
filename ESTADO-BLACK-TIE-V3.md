# Black Tie — The Private Gala V3 · Adaptive Edition
Actualizado: 2026-12-09.
Rama: feature/black-tie-v3-adaptive.
Base verificada: 3f856f2e2b7b160946b8ee842de266a72cdbe563 (feature/black-tie-v2).
Blob original: e9f551fa5d83d7d7460060f5acabf21baa41e3b9. El commit de este documento registra la fase 2; consultar historial Git para su SHA.
 
## Estado
- Fase 1: recuperación y comprobación documental/de código completadas; auditoría real en navegador, extracción de recursos y respaldo adicional independiente pendientes. No atribuir pruebas no ejecutadas.
- Fase 2: dirección artística definida, pendiente de validación visual cuando existan prototipos. Se avanza por petición del responsable.
- Fases 3–10: pendientes.
- Único archivo nuevo en esta fase: ESTADO-BLACK-TIE-V3.md. No se altera el HTML aprobado, main ni producción.
 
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
- No se ha renderizado ni probado V3 en navegador; no hay puntuaciones nuevas, capturas ni pruebas funcionales.
- No se necesitan nuevas fotos ni recursos decorativos en esta fase. Decisiones de composición son propuestas de dirección, no evidencia de resultado visual.
 
## Siguiente paso
Completar auditoría original pendiente; extraer recursos a archivos independientes sin pérdida de calidad y verificar fidelidad. Fase 3: evolucionar The Editorial conservando el diseño original; probar apertura y recorrido, móvil y escritorio. Reutilizar arquitectura de French Romance V3.09 y Foto Cotidiana V5.2 tras inspección. No fusionar, no desplegar. Actualizar este documento al cierre de cada fase.
