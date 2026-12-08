# Revisión de sombras y CORE

Las dos invitaciones reservan la fotografía de las sombras para el lugar. Regalos usa papel marfil, el brindis incorpora un dibujo de dos copas y la postal tiene su propio diseño. Se recuperó la fotografía nocturna del programa.

Pruebas de esta revisión en Chrome a 390 px en ambas composiciones: abrir, cuenta atrás visible, RSVP, petición musical reflejada en el panel, envío y desbloqueo de mensaje, guardado de una Polaroid, acceso a las vistas de mesas y álbum, proyección, agradecimiento, descarga PNG por la vía sin menú de compartir, aniversario y cierre. Ningún error JavaScript observado. Las pruebas de mesas y moderación no cubren la reasignación ni la aprobación de la imagen. Evidencia: [Moment](core-moment.json) y [Essence](core-essence.json). El backend compartido y el valenciano siguen pendientes.
# Foto Cotidiana · segunda revisión

The Moment y The Essence ya incluyen el recorrido completo derivado de V4.1. Las descripciones de «maquetas de portada» más abajo corresponden a la primera revisión. Las dos composiciones conservan el sobre, la fecha, la historia, el lugar, el programa, los detalles, los regalos, el brindis, el RSVP, las peticiones musicales, la postal y los estados CORE. The Moment utiliza una fotografía de demostración. The Essence utiliza papel con sombras procedente de la propia V4.1. Ambas incluyen una breve nota ficticia para esta demostración.

Las pruebas específicas están en [The Moment](pruebas-moment.json) y [The Essence](pruebas-essence.json). Las pruebas anteriores de música, mensajes y proyección corresponden únicamente a los casos expresamente documentados para The Story. La integración con el panel universal, la configuración fotográfica por pareja, el valenciano y la validación en dispositivos físicos siguen pendientes. Aprobación artística pendiente.

## Registro histórico de la primera revisión
# Foto Cotidiana · recuperación, pruebas y propuestas

Original recuperado de `version/foto-cotidiana-v4.1`, commit `2df9d55e9f8a73a52749ba0544c950f8ec320ada`. El HTML coincide con el blob aprobado `ad58740313e137b20f15667d90e2effdf8549634`. README verificado en el blob `af7b9dafbd27111e208c1eaf594bb71419290cf8`. La copia local está limpia. Sin publicaciones.

## Vista y progreso

| Composición | Estética | Implementación | CORE | Pruebas | Nota | GitHub |
|---|---|---|---|---|---|---|
| The Story | V4.1 aprobada | Demo original ejecutable | Demo local | 8 tamaños y flujos descritos abajo | Pendiente de evaluación artística completa | Original verificado |
| The Moment | Copia impresa, papel cálido y nombres sans | Maqueta navegable de portada | Pendiente | 8 tamaños, ejemplo vertical | Pendiente de evaluación artística completa | Local |
| The Essence | Tinta vino, sello de iniciales y nombres en serif | Maqueta navegable de portada sin fotos | Pendiente | 8 tamaños, cero fotos en la portada | Pendiente de evaluación artística completa | Local |

The Moment reutiliza una fotografía de demostración original. El marco compacto y el espacio alrededor permiten tratarla como una copia que la pareja guardaría. Para implementarla, el mismo motivo admite varias copias, formatos distintos y un ajuste de encuadre por foto. The Essence convierte el sello y los nombres en el centro visual, con fecha y una línea de historia. Ambos conservan la paleta y la combinación Georgia/Arial de Foto Cotidiana. El sobre original está disponible en The Story. Su integración en ambas maquetas queda para la fase de implementación. Esta ronda no requiere imágenes nuevas.

## Inventario V4.1

Archivo HTML autónomo de 3,71 MB con CSS, JavaScript, siete recursos WebP, un JPEG, un SVG embebido y un MP4. El sobre se dibuja en canvas, con fotogramas de un atlas y texto dinámico en la carta. Usa Georgia, Arial y alternativas del sistema. Hero y foto de historia diferenciadas, además de foto reutilizada para regalos y postal, tratamiento fijo y animación de desplazamiento. No se encontró un selector de composición ni edición de punto focal para una pareja. Los enlaces a mapa y calendario son externos.

## Auditoría inicial de CORE

**V** Implementada y probada. **I** Implementada sin probar. **S** Simulación local. **P** Implementación parcial. **N** No implementada. **U** Pendiente de CORE universal. **?** No verificada. Las propuestas son maquetas artísticas. Su funcionalidad de portada corresponde a las dos primeras filas. La columna backend se refiere a la V4.1 recuperada.

| Funcionalidad | The Story | The Moment | The Essence | Backend | Observaciones |
|---|---|---|---|---|---|
| Sobre, salto, teclado y movimiento reducido | V | U | U | — | Animado llegó al fotograma 48 y devolvió el foco al H1. Salto y recarga comprobados. |
| Nombres, fecha, historia y selección artística de fotos | V | P | P | U | Foto insertada en The Moment y monograma de muestra en The Essence. Personalización pendiente. |
| Fotos opcionales, punto focal y cambio de composición | N | P | P | U | Maquetas con foto fija y cero fotos respectivamente. |
| Cuenta atrás | V | V | V | — | Contador original de días, horas, minutos y segundos comprobado en pantalla. |
| Ceremonia, celebración, ubicación y mapa | P | U | U | U | Ubicación ficticia y mapa genérico de Elche. |
| Programa e itinerario | I | U | U | U | Horarios presentes en HTML. |
| Cómo llegar, transporte, alojamiento y vestimenta | P | U | U | U | Acordeón con indicaciones y datos por completar. |
| Información práctica y secciones opcionales | P | U | U | U | Panel habilita detalles y ciertas funciones, sin configuración universal de cada sección. |
| Regalos, lista, enlace y contacto | P | U | U | U | Texto de regalos. Sin lista, enlace configurable o contacto localizado. |
| Añadir al calendario | I | U | U | — | Enlace de Google Calendar inspeccionado, sin abrir. |
| Idiomas | P | U | U | U | Español e inglés. Cambio de idioma probado en pantalla de música y estados. Valenciano ausente. Cobertura completa sin verificar. |
| RSVP afirmativo, negativo y edición | S | U | U | U | Dos plazas guardadas y respuesta modificada a cero. |
| Identificación, grupo y acompañantes | S | U | U | U | Acompañante de enlace abierto probado. Grupo restringido inspeccionado en código. |
| Menús, alergias, intolerancias, autobús y consentimiento | S | U | U | U | Alergia y consentimiento ejercitados. Variantes de menú y autobús inspeccionadas. |
| Validación, confirmación y errores de RSVP | S | U | U | U | Confirmaciones locales comprobadas. Validación de campos y plazas en JavaScript. |
| Peticiones musicales y revisión | S | U | U | U | Petición probada en invitación y panel. Catálogo local de 24 canciones y cola de revisión. |
| Playlist y exportación | S | U | U | U | Propuesta produjo la canción solicitada. Exportación CSV inspeccionada. Sin integración de streaming en la demo. |
| Mensajes privados y desbloqueo | S | U | U | U | Dedicatoria probada. Sellada antes, visible durante. Sección de escritura limitada a la etapa previa. |
| Panel de invitados, mesas, capacidad y asignaciones | S | U | U | U | Panel ejercitado con mensajes y música. Mesas inspeccionadas en código. |
| Presupuesto, proveedores, pagos, planificación y papelería | U | U | U | U | Sin panel universal verificado. |
| Polaroid, capturas, compresión y moderación | S | U | U | U | Código de compresión hasta 1080 px, IndexedDB y controles. Carga y moderación pendientes de prueba. |
| Álbum compartido, proyección y pantalla completa | S | U | U | U | Proyección y pantalla completa en código. Tiempo real multiusuario pendiente. |
| Agradecimientos, álbum posterior y descarga | S | U | U | U | Estado posterior probado. Descargas sin verificar. |
| Cápsula del tiempo | S | U | U | U | Demo del primer aniversario. Definición comercial pendiente. |
| Vigencia, avisos y cierre a 18 meses | S | U | U | U | Cierre demo verificado. Retención, avisos y borrado en servidor pendientes. |

## Incidencias y pruebas reales

1. **Sobre.** Chrome probó toque emulado a 390 px, clic, teclado en escritorio, salto a 375 px y movimiento reducido a 320 px. En la recarga reaparece el sobre. Sin fallo de entrada observado en esta serie.
2. **Interior.** Los ocho anchos (320, 360, 375, 390, 414, 430, 768 y 1440 px) terminaron sin desbordamiento horizontal, errores de página ni imágenes HTML rotas. A 390 px, la barra demo y el idioma desplazan la segunda línea del nombre por debajo del primer pliegue. Consulta la captura de portada.
3. **CORE.** Se probó RSVP, cambio a EN, sugerencia musical, dedicatoria, agradecimiento y cierre. El panel de prueba está disponible sin autenticación porque opera con datos ficticios locales. La persistencia compartida, plazas, permisos, mensajes, moderación y retención reales requieren integración de servidor.
4. **Maquetas.** Se probaron los mismos ocho anchos por portada. Se comprobó el ancho de documento, el título y la presencia/ausencia de imagen. El resultado representa 24 combinaciones de trazado y apertura o portada, sin equiparar el alcance funcional de las maquetas al original.

Se usó Chrome automatizado. Quedan sin verificar Safari/iOS, Android físico, lectores de pantalla, nombres largos y otras fechas, formatos fotográficos alternativos, resistencia a fallos de recursos y la evaluación artística de 20 criterios. El navegador integrado agotó la conexión con el servidor local de esta sesión. El comparador se puede abrir como archivo en el navegador de escritorio. Los PNG conservan la evidencia y los JSON guardan los resultados de las pruebas.


