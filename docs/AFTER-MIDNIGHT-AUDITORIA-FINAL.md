# After Midnight · The Night We Chose
## V1.04 · Edición aprobada el 15 de diciembre de 2026

[Repositorio](https://github.com/melteinvita/bodas) · rama `audit/after-midnight-cierre-profesional` · [producto probado](https://github.com/melteinvita/bodas/tree/0ace02eb0fd60b4304bfd8d2970110ed3ba987c4/after-midnight) · [evidencias](https://github.com/melteinvita/bodas/actions/runs/49638148266).

La V1.03 fue aprobada estéticamente según NOTAS.md aunque design-qa.md todavía registraba pendiente la aprobación. Se respetan su fotografía, tipografías de sistema y el gesto único con entrada automática del estándar A6, salto y repetición. No se impone el segundo toque de otras identidades. Anderson aprobó visualmente las tres composiciones tras abrir las demos el 15 de diciembre de 2026: «Son perfectas».

### Alcance y fases

|Fase|Estado|Comprobación|
|---|---|---|
|1 Recuperación|SUPERADA Y VERIFICADA|[Respaldo original](https://github.com/melteinvita/bodas/tree/backup/after-midnight-v1.03-original-2026-12-15) de feature/after-midnight-v1, a5c8ef0d3b7f9350abdb9c08b47603fdbc2b25e4. Recuperados cuatro HTML, NOTAS y design-qa. Las 45 pruebas históricas se consideran documentadas. La comparación nueva utiliza ese SHA original.|
|2 Dirección artística|SUPERADA Y VERIFICADA|El lacre, la carta marfil y la paleta de vino enlazan las tres portadas.|
|3 The Portrait|SUPERADA Y VERIFICADA|Dos retratos en demo, fotos adicionales tras la historia, enfoque móvil y escritorio, ajustes y filtros opcionales sin alterar el original.|
|4 The Memory|SUPERADA Y VERIFICADA|El marco de nueve segmentos usa el mismo WebP. Admite una imagen pequeña y varias en el editor, con límite de ampliación y ajuste reversible.|
|5 The Vow|SUPERADA Y VERIFICADA|Sin peticiones de fotos personales. Iniciales, promesa, fecha e historia editables. Conserva la mesa ambiental. La nota histórica dice que retiró repeticiones sin enumerarlas. Se mantiene la solución visible de V1.03, iniciales y promesa sin volver a imprimir nombres completos y fecha en la tarjeta.|
|6 CORE|SUPERADA Y VERIFICADA|Laboratorio local sobre el contrato de Édition Noire e0ebd19, heredado de French Romance c7e2cf9 y Foto Cotidiana. Un solo estado por boda en los tres diseños.|
|7 Optimización y accesibilidad|SUPERADA Y VERIFICADA|Extracción binaria, control de foco, texto alternativo, validación, salto, movimiento reducido, comparación de portada y red. Sin certificación WCAG.|
|8 Pruebas|SUPERADA Y VERIFICADA|Alcance de prototipo HTTP automatizado. Ver resultados y límites.|
|9 Valoración|SUPERADA Y VERIFICADA|57 criterios evaluados con mínimo interno de 9. Meta aspiracional de 9,5 pendiente.|
|10 Cierre|SUPERADA Y VERIFICADA|Aprobación visual expresa de Anderson. El producto probado queda congelado; respaldo independiente de cierre.|

### Arquitectura e inventario

[Manifiesto de 11 WebP](../after-midnight/manifest.json) con dimensiones, función, bytes y SHA de blob Git. Los 10 recursos artísticos citados en NOTAS y sus derivados no equivalen a 10 ficheros únicos. Las cuatro páginas repetían 20 referencias por página, 11 binarios diferentes, 997 688 bytes únicos. Se cotejaron 11/11 por lectura binaria tras la extracción sin recomprimir. No se dispone de una correspondencia completa con los másteres de estudio ni de los scripts y capturas locales de 7 de diciembre. Las fuentes permanecen en la familia Georgia, Times y sistema. CSS y lógica comunes en night.css y night.js. Las entradas definen modo inicial y permiso de interfaz de editor.

|Entrada|Blob original|Bytes nuevos|
|---|---|---:|
|portrait.html|e3d4437ce819db13368c5341ae194cda7f51bd0e|11583|
|memory.html|164351d34620e7b6155fd7f5be44097087dbede5|11586|
|vow.html|8904ad5f8df700e50e6b70612338f6461edf3df8|11589|
|editor.html|a21aec9eb9616e612790b9f70903b2f9b72150f7|11360|

[Editor](../after-midnight/editor.html) experimental. Ensayo de 4 → 1 → 0 → 2 y 12 fotos más exceso, reordenación disponible, selección de composición, encuadre, restauración y vista de invitado. La edición de fotos usa URL temporales de sesión. El resultado editorial no se publica ni se sincroniza. [Panel](../after-midnight/panel.html) y [proyección](../after-midnight/projection.html) de ensayo separados. Solo datos ficticios. El mismo origen y parámetro coreWedding comparten respuestas, grupos, mesas, planificación musical, mensajes y estado en localStorage, y fotografías en IndexedDB. El parámetro grupo identifica un enlace nominal simulado. No hay autenticación, cifrado, correo, backend ni sincronización entre dispositivos.

El panel simula antes, durante, después, aniversario y cierre. Apertura de mensajes al inicio, cápsula al primer aniversario como hipótesis y caducidad a 18 meses. La agenda de demostración conserva intervalos de 60, 150 y 270 minutos desde la ceremonia, con indicación del día siguiente. El calendario exporta la ceremonia en UTC a partir de Europe/Madrid. Los demás actos siguen siendo referencias de demo. El siguiente paso comercial será integrar el editor y panel universales y validar seguridad, consentimientos y persistencia real.

### Pruebas y rendimiento

[Script](../after-midnight/qa.cjs) y [entorno reproducible](../.github/workflows/after-midnight.yml). El workflow recupera una copia del original, instala Playwright 1.56.1 y prueba HTTP en el puerto 8080. Para visualizar localmente, extraer el ZIP del repositorio, entrar en after-midnight, ejecutar `python -m http.server 8080 --bind 127.0.0.1` y abrir http://127.0.0.1:8080/portrait.html, memory.html o vow.html desde el mismo origen.

- [Primera ejecución](https://github.com/melteinvita/bodas/actions/runs/49635990970) interrumpida por HOME de Firefox. La comparación del original se recuperó posteriormente. [Extracción](https://github.com/melteinvita/bodas/actions/runs/49636323744) 117/117. [Primera integración](https://github.com/melteinvita/bodas/actions/runs/49636831516) 135/138, fallo de desbordamiento de nombres extremos en tres motores. [Corrección](https://github.com/melteinvita/bodas/actions/runs/49637203800) 142/142.
- 158/158 bloques superados. [after-midnight](https://github.com/melteinvita/bodas/actions/runs/49638148266/artifacts/16925658412) · [After-Midnight-V1.04](https://github.com/melteinvita/bodas/actions/runs/49638148266/artifacts/16925578645). Matriz de 108 combinaciones de 3 diseños, 3 motores, 320/390/768/1440 px y ES/EN/VA. Se añaden 9 a 360 px en ES. El resto son bloques funcionales, no combinaciones de pantalla. Se simulan pantallas táctiles y densidad 2 a 390 px.
- Chromium a 390 px, medición en HTTP local. portrait 1103871 bytes, 17 recursos, FCP 128 ms, LCP 128 ms, CLS 0.000. memory 11886 bytes, 16 recursos, FCP 124 ms, LCP 124 ms, CLS 0.000. vow 16389 bytes, 16 recursos, FCP 184 ms, LCP 204 ms, CLS 0.002. Comparación PNG exacta a 390 px en Portrait y Memory. En The Vow el PNG difiere. Al contrastar ambas capturas a 390 px se mantienen los nombres, la posición de la carta, el monograma y la promesa sin cortes visibles. No se afirma identidad píxel a píxel. El fallo deliberado de retrato se verificó en contexto aislado con una petición bloqueada y transición a la composición tipográfica. Las demos autónomas se abrieron en Chromium por file://. El proveedor raw.githack respondió con un aviso externo HTTP 200 en los tres casos. La reproducción alojada no quedó verificada. Las 158 pruebas excluyen esa comprobación informativa.
- Las mediciones son muestras de laboratorio. Se reutiliza caché tras Portrait. No equivalen a tráfico móvil real. Los ensayos incluyen apertura temprana con imágenes demoradas y fallo de retrato en Memory. No se ha certificado fluidez en equipos de gama baja, contraste exhaustivo, lector de pantalla, Safari físico ni Chrome Android físico. Los casos sintéticos de tamaño y orientación no cubren todos los móviles ni todos los encuadres posibles.

### Valoración editorial

|Criterio|Portrait|Memory|Vow|Motivo|
|---|---:|---:|---:|---|
|Primera impresión|9.6|9.6|9.6|El relieve del sello dorado se distingue sobre el terciopelo y la luz lateral.|
|Apertura|9.4|9.4|9.4|La carta sube detrás del bolsillo y deja ver los nombres antes del fundido. Se puede omitir y repetir.|
|Identidad|9.6|9.6|9.6|Terciopelo, papel irregular y metal unen sobre e interior.|
|Originalidad|9.2|9.3|9.5|El retrato usa un encuadre editorial. Memory convierte la foto en objeto. Vow recupera la carta como pieza principal.|
|Protagonismo|9.6|9.5|9.5|Elena y Gabriel aparecen en el centro y en la carta. En Vow el monograma les da una segunda presencia.|
|Composición|9.4|9.5|9.5|La foto de Portrait va a sangre dentro de su recuadro. El marco de Memory deja aire. En Vow el papel inclinado equilibra los nombres.|
|Tipografía|9.2|9.2|9.2|La serif contrasta con las versales espaciadas. Las fuentes cambian según el sistema.|
|Paleta|9.6|9.6|9.6|Marfil sobre burdeos para leer y dorado reservado a ornamentos y sello.|
|Emoción|9.5|9.5|9.5|La mirada compartida, la foto enmarcada y la promesa representada por las iniciales cuentan historias distintas.|
|Animaciones|9.2|9.2|9.2|La extracción fotografiada conserva el recorte. El modo de movimiento reducido permite entrar directamente.|
|Legibilidad móvil|9.1|9.1|9.1|Buena jerarquía de nombres y texto. Fecha y rótulos del sobre son pequeños.|
|Navegación|9.2|9.2|9.2|Asistencia en cabecera y portada. Volver a abrir al pie y salto accesible.|
|Asistencia|9.2|9.2|9.2|Tres pasos, revisión y consentimiento. La respuesta negativa omite los menús.|
|Adaptabilidad|9.3|9.4|9.4|Encuadres separados, ajuste sin recorte y filtros reversibles. Memory limita la ampliación. Vow no pide retratos.|
|Personalización|9.1|9.1|9.2|Se editan nombres, fecha, historia, frase, lugar, transporte y regalos. Vow permite editar su promesa.|
|CORE local|9.1|9.1|9.1|Respuesta restaurada entre composiciones, mesas asignadas y álbum sujeto a aprobación.|
|Rendimiento|9.2|9.3|9.4|Los recursos se reutilizan y se cargan dos, uno o cero retratos en las demos.|
|Accesibilidad|9.0|9.0|9.0|Foco en título, teclado, movimiento reducido, etiquetas y validación. Juicio limitado al recorrido probado.|
|Estabilidad|9.2|9.2|9.2|Tres motores, nombres extremos y sustitución de foto fallida. No cubre todos los dispositivos.|
|Media|9.30|9.32|9.34|Sin ponderación|

Como pareja elegiría The Memory para guardar una imagen especialmente querida. The Portrait funciona cuando dos momentos distintos cuentan la historia. The Vow atrae por la carta y el monograma incluso con un buen álbum disponible. No percibo una versión de menor categoría. La principal razón de compra es la continuidad entre abrir correspondencia privada y reconocer la propia historia dentro. El principal motivo de rechazo sería buscar una boda diurna y luminosa. Frente a la gala formal de Black Tie y la austeridad editorial de Édition Noire, aquí mandan el tacto del papel y la intimidad nocturna. El sobre concentra el movimiento y el interior mantiene el nivel mediante la composición. La confirmación en papel claro da una pausa de lectura. Son juicios editoriales, sin estudio de clientes.

### Evidencias visuales

|The Portrait|The Memory|The Vow|
|---|---|---|
|<img src="after-midnight-evidencias/portraitcover.jpg" width="275" alt="The Portrait">|<img src="after-midnight-evidencias/memorycover.jpg" width="275" alt="The Memory">|<img src="after-midnight-evidencias/vowcover.jpg" width="275" alt="The Vow">|

|El sobre|La carta|El fundido|
|---|---|---|
|<img src="after-midnight-evidencias/portraitclosed.jpg" width="275" alt="El sobre">|<img src="after-midnight-evidencias/portraitmid.jpg" width="275" alt="La carta">|<img src="after-midnight-evidencias/portraitlate.jpg" width="275" alt="El fundido">|

|Historia|Asistencia|
|---|---|
|<img src="after-midnight-evidencias/portraitchapter.jpg" width="275" alt="Historia">|<img src="after-midnight-evidencias/portraitreply.jpg" width="275" alt="Asistencia">|

|Música|Cierre|
|---|---|
|<img src="after-midnight-evidencias/portraitmusic.jpg" width="275" alt="Música">|<img src="after-midnight-evidencias/portraitending.jpg" width="275" alt="Cierre">|

Las tres demos se abrieron en el navegador; el aviso de raw.githack se resolvió mediante el botón Open the page y cargaron las tres experiencias. Anderson expresó su aprobación. Se da por cerrada la identidad artística en alcance de prototipo. No se modifican archivos del producto aprobado. Sin cambios en main, producción, otras identidades o reglas generales.
