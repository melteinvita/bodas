# Mediterranean Organic — The Olive Estate | Estado de cierre
Fecha: 2026-12-15. **Candidato técnico, no certificación final ni producción.**

## Línea base y trazabilidad
- Original aprobado estéticamente el 2026-12-08: commit 5abe7ecac8bec217d4068415b91ef2ce66e993f5.
- Rama original sin cambios; respaldo independiente backup/mediterranean-organic-v1.06-original-2026-12-15.
- Rama de trabajo audit/mediterranean-organic-cierre-profesional.
- Dos ZIP recuperados: 14.038.437 y 13.880.320 bytes; SHA256 3268ba4d30e6edd1dfff9c59725a0c3aaef0a022675c599098f129387dc4b45c y 08233ab984011acae8af7f8e6a6a62db9497849b00030d284e27220e08138d77. Integridad ZIP correcta.
- 49/49 archivos locales coinciden con blob SHA del árbol Git original. Los cuatro HTML se regeneran byte a byte con assemble.py.
- Estándar y CORE oficiales (5ee95b0), auditoría de colección vigente consultada; referencias After Midnight y Édition Noire localizadas; módulos After Midnight recuperados para posterior integración.
- Evidencia histórica: 45 combinaciones de tamaño/idioma/composición, 3 nombres largos, 3 formularios con almacenamiento bloqueado; no son pruebas nuevas.
- Candidato aislado en candidate/; originales, originales gráficos, preparados y fuentes de ensamblado intactos.

## Contrato artístico
Ver comparativa aprobada screenshots/The_Olive_Estate_V1.06_audit.jpg y seis capturas. Papel marfil, verde oliva profundo, motivos de olivo, lino y texturas, contraste entre zona editorial y verde, serif Cormorant prevista y sans Jost, composición cálida, sobre artesanal en dos acciones. Roots: retrato grande y segunda foto en relato; Keepsake: retrato de tamaño dependiente de resolución, marco, lazo y material prensado; Promise: monograma editorial, árbol y pieza prensada, sin retratos. Mismos hitos informativos y sección de participación. No hay jerarquía comercial. No recurrir a abundancia floral. Imágenes originales conservadas; marco y punto focal configurables en editor; pendiente validar tratamiento y conservación de originales de usuario. No rediseñar ni sustituir imágenes.

## Cambios técnicos experimentales
- Build reproducible: candidate/ contiene 36 recursos únicos extraídos byte a byte, CSS/JS comunes y HTML separados. Los HTML pasan de ~4,23 MB a ~10,5 KB cada uno; editor de ~6,35 MB a ~6,9 KB. Manifest de imágenes con hash y dimensiones. Sin recodificación de imagen. El HTML original y los JSON gigantes no se cargan en contexto.
- Editor usa iframe de la demo externa en vez de HTML Base64 anidado. Se permite origen de imágenes demo local conocido. Guardado de canción/mensaje no borra campos en error; memoria no muta ante fallo de escritura; guardas de fase.
- No se ha certificado que la fidelidad visual sea idéntica en ejecución. Fuente remota aún no validada. No se debe cambiar el arte aprobado.
- Entorno local tiene Playwright, pero /usr/bin/chromium apunta a /usr/lib/chromium/chromium inexistente. QA remota necesaria. No afirmar pruebas de navegador nuevas hasta que se ejecuten.

## Matriz
| Fase | Estado | Evidencia / pendiente |
|---|---|---|
| 1 Recuperación | VERIFICACIÓN DE INTEGRIDAD COMPLETA; funcional pendiente | 49/49, 4/4 reproducibles, rama protegida; faltan nuevas pruebas de navegador iniciales. |
| 2 Dirección artística | CONTRATO DOCUMENTADO; verificación parcial | Comparativa histórica observada; pendiente contrastar candidato renderizado. |
| 3 Roots | REALIZADA, pendiente QA | Dos fotos y adicionales en código; probar casos. |
| 4 Keepsake | REALIZADA, pendiente QA | Marco adaptativo y fotos adicionales; probar baja resolución. |
| 5 Promise | REALIZADA, pendiente QA | Monograma y árbol; probar ausencia de retratos. |
| 6 CORE | INCOMPLETA | Formularios locales existentes; faltan invitado/grupos, mesas, persistencia completa, cápsula y panel universal de laboratorio reutilizado; no backend. |
| 7 Optimización/accesibilidad | EN CURSO | Externalización sin pérdida; comprobar fidelidad, fuentes, navegación, contraste y métricas. |
| 8 QA integral | PENDIENTE | Ejecutar Chromium/Firefox/WebKit en CI; no dispositivos físicos. |
| 9 Puntuación | PENDIENTE | No asignar >9 sin evidencia. |
| 10 Cierre | PENDIENTE | Requiere candidato validado y aprobación de Anderson. |

## Política CORE conservada
18 meses, mensajes desbloqueados al comienzo; cápsula primer aniversario solo hipótesis demo. No adoptar propuestas sin autorización. Demo local no sustituye autenticación, confidencialidad, sincronización ni servidor.

## Recuperación
Continuar en la rama audit/mediterranean-organic-cierre-profesional, arte V1.06 congelado. Ver ESTADO-AUDITORIA.md, inventario original y candidate/asset-manifest.json. No abrir HTML/JSON gigantes; originales verificados contra 5abe7ec. Terminar validación de candidato en CI, adaptar módulos comunes de After Midnight para CORE, ejecutar pruebas y comparar capturas; luego notas y revisión visual de Anderson. No fusionar ni desplegar.

## Hito 2: candidato optimizado verificado
Commit 89126125ca9e5515bce42df327e7a9b769b44975: GitHub Actions 49649693347, éxito; original 54/54 y candidato 54/54, sin errores JS (Chromium, cinco anchos, tres idiomas, apertura reducida y persistencia de canción tras recarga). La primera fase queda recuperada y comprobada en ese alcance. No equivale al QA total ni a la aceptación visual del candidato. El candidato lossless se mantiene intacto en candidate/.

## Hito 3: CORE experimental independiente
Commit 89b39e7028ad656a87730024a40d04523a876f73: candidate-core/ con adaptadores del CORE común de After Midnight; registro de RSVP, grupos y plazas, mesas, cartas, cápsula, música, álbum moderado, proyección separada, agradecimiento y laboratorio. Se conserva la estructura original y no se modifica main. La variante del editor permite tratamientos CSS (sin transformar original) y descarga del original cargado durante la sesión. Las fuentes locales están bajo SIL OFL, con versiones 4.001 Cormorant Garamond y 3.710 Jost; disponibles pesos 400/700, no equivalen exactamente a las variantes solicitadas 500/600. Los CSS se cargan al entrar como antes; debe verificarse la fidelidad y el impacto de estas variantes, no se declara aprobación artística. CORE y fuentes siguen pendientes de QA y visual.

## Resultado de verificación visual
Artefacto 16929604086 de la ejecución 49649693347, capturas 390×844: Roots y Keepsake idénticas píxel a píxel; Promise 0,0781% de píxeles superan diferencia de 12 niveles, correspondiente visualmente al cambio de segundos de la cuenta atrás. Comparativa preservada. Es evidencia del candidato optimizado sin fuentes nuevas, no del CORE experimental.
## CORE: resultados intermedios
Ejecución 49650766705: Chromium y WebKit pasan 50 comprobaciones cada uno hasta el formulario de Polaroid, pero la persistencia de fotografía no pudo verificarse (timeout de 30 s). No aprobar fase 6. Se conserva el candidato optimizado 54/54 sin cambios y se añade diagnóstico de fotografía y nuevas pruebas de editor. No se asignan puntuaciones finales.

## Corrección de QA y nuevo estado de CORE
Commit 8260119abe7b6359d42ab2d095b29e427aefdbd7, run 49651288790. Chromium y Firefox completaron 60/60 cada uno, sin errores, incluyendo subida Polaroid, moderación, proyección, agradecimiento, caducidad y editor con original retenido/tratamiento reversible. Se ajustaron selector de botón y condición de comprobación; ahora se confirma el registro y las operaciones posteriores. No se ha aislado una única causa de la prueba fallida anterior. No extrapolar a producción ni a WebKit hasta obtener su resultado. Se amplían pruebas de grupos, RSVP negativo, enlace inválido, apertura normal por teclado y capturas nuevas; checkbox de consentimiento y foco adaptados al CSS aprobado.

## Resultado candidato CORE e889c6f
GitHub Actions 49651640919: **éxito**. 66/66 Chromium, 63/63 Firefox, 63/63 WebKit; total 192/192 CORE y 108/108 original + optimizado, 300/300 comprobaciones en el alcance del script. Evidencia: artefactos de la ejecución y captura Chromium de tres portadas con Cormorant Garamond y Jost locales realmente cargados. Confirmación manual en navegador web: los tres enlaces raw.githack abren sus sobres en dos acciones y muestran el interior correctamente. El cambio tipográfico respecto al fallback histórico requiere revisión estética de Anderson, aunque las familias corresponden a V1.06. El panel local no es un producto definitivo; funciones centrales de servidor, protección de datos, sincronización y autenticación no certificadas. No se ha modificado la política CORE.

## Auditoría WCAG automatizada y corrección localizada
Run 49652118172, job quality 152927481448, axe-core 4.10.3 tags WCAG 2 A/AA y 2.1 A/AA. 6 escenarios (3 composiciones × 390/1440), 26 reglas pasadas por escenario y 3 textos de la sección recuerdos con contraste 4,14:1, común a las tres. Se propone oscurecer exclusivamente chapter6, memoryText, memoryDemo de #263020 a #1b2517 sobre #879174. La modificación se realiza en candidato CORE aislado, conservando el original. No es rediseño ni cambio de recurso. Se requiere repetir axe. Permanecen elementos que axe no puede clasificar automáticamente por fondos/texturas: requieren comprobación manual; no certificar WCAG íntegra.
Datos de laboratorio local: HTML invitado ~11 KB, 2,73–2,97 MB transferidos (incluidos medios y fuentes), 70–364 ms load en runner local sin limitación de red; 0 imágenes rotas, 0 peticiones fallidas y 0 desbordamiento en los 6 escenarios. No extrapolar a 4G, hosting comercial ni dispositivos físicos.
