# Fase 3 · checkpoint del editor universal

Cierre técnico de publicación verificado en staging efímero de CI. El historial siguiente recoge el checkpoint inicial y las verificaciones posteriores. La base declarada del checkpoint fue feature/melteinvita-core-v1 en la revisión 337f40b91573dbb80c3f3f44dbc98ba08e91f3e0. La terminal quedó sin acceso a GitHub y C:\Desarrollo\MELTEINVITA no contenía un checkout. Se recuperaron los archivos de trabajo por el conector de GitHub.

## Qué se puede probar

- Editor web separado, con cinco pasos para la colección, la pareja, el programa, los detalles y la revisión.
- Las siete identidades y 21 composiciones salen del registro del CORE. Las opciones con varias fotos, una foto protagonista y sin fotos tienen el mismo peso. El cambio conserva el contenido y la selección.
- Borrador versionado por boda. El servidor comprueba la revisión y devuelve 409 ante cambios concurrentes. Volver a abrir recupera la versión guardada. El navegador mantiene la credencial en memoria.
- Nombres, orden, iniciales, textos, fecha y hora, zona horaria, ceremonia, celebración, ubicaciones, programa, vestimenta, transporte, alojamiento, información, contacto, regalos y traducción opcional de textos. La vista del contenido permite alternar idiomas y tamaños.
- Biblioteca de hasta ocho fotos privadas de la pareja. Usa el decodificador y saneador de fotos del CORE. Conserva el JPEG saneado sin aplicar el encuadre al archivo. El encuadre se guarda como dos porcentajes, y quitar una foto de la selección permite conservarla en la biblioteca hasta que se decida borrarla.
- Revisión previa en privado. La interfaz indica si ya hay una invitación publicada. Guardar el borrador no cambia las fechas operativas, la invitación publicada, los cierres de RSVP/música ni la base de invitados.

## Arquitectura

El frontend funciona con HTML, CSS y módulos JavaScript, sin dependencias nuevas. editor_fields.py valida el contrato de borrador v1. editor.py reutiliza la transacción, el token de pareja, la autorización por boda, el registro y el saneador multimedia del CORE. Las tablas editor_draft y editor_photo guardan datos privados separados de wedding y de la galería colectiva. Los binarios JPEG están acotados y se guardan con la boda; su lectura y eliminación pasan por la misma autorización del servidor. Se eligió almacenamiento transaccional en esta etapa para mantener el borrador y sus fotos de pareja dentro del aislamiento existente. La migración aditiva contiene políticas PostgreSQL propuestas con RLS forzada. Requiere validación sobre una base desechable antes de cualquier aplicación.

La referencia de arte se sirve en origen independiente desde objetos Git fijados. El servidor local compara HEAD y los blobs con registry.json, y el iframe muestra datos de muestra. La vista personalizada es una prueba de contenido independiente. Los adaptadores nativos aún deben llevar esos datos al arte aprobado y aplicar los límites, las ranuras, los tratamientos y los elementos opcionales que autorice cada identidad. La invitación publicada y los módulos de gestión siguen usando el CORE existente. El editor no concede sesiones ni publica. El acoplamiento con el alta y renovación de cuenta se hará con el flujo de autenticación autorizado del CORE.

## Evidencia

| Comprobación | Resultado |
| --- | --- |
| Modelo JavaScript y SQLite local | 4 pruebas aprobadas. Matriz de 21 composiciones, datos incompletos, nombres reordenados, selección, encuadre, recomendación y restricciones de tablas SQLite. |
| Regresión de launch, pilot y family | 8 pruebas JavaScript existentes aprobadas. |
| Modelo Python | 4 pruebas aprobadas con Python 3.9 de LibreOffice. Se comprobaron las 21 opciones, validación de fecha y mapa, límite de texto, campos incompletos, idioma y datos compatibles. |
| Sintaxis y empaquetado | Sintaxis de seis archivos Python, compilación del paquete generado por prepare_cloudflare.py y sintaxis JS comprobadas. La compilación no valida Hyperdrive. |
| API real, aislamiento y fotos | Suite test_editor.py preparada. Pendiente de ejecución con Python que incluya sqlite3 y las dependencias del CORE. Python de LibreOffice no incluía sqlite3. El límite en SQLite se comprobó con Node. |
| Navegador | Chrome y Edge abrieron el canal de diagnóstico. Runtime.evaluate agotó el tiempo de espera en ambos. Sin resultado visual, táctil ni de teclado. Se incluye un ensayo con API ficticia y cinco anchos. |
| Arte aprobado | Las 21 entradas son seleccionables y están cubiertas por el modelo. Sin revisión visual ni verificación de los siete worktrees en esta sesión. El informe de fase 2 sigue siendo la evidencia para sus controles nativos de RSVP, menú y calendario y el componente común. |
| PostgreSQL y staging | Migración preparada. No aplicada. No se hicieron llamadas de prueba ni despliegues en staging. |

## Recuperación en un checkout con acceso

1. Recuperar el repositorio oficial y la rama feature/melteinvita-core-v1. Verificar que está disponible el commit indicado al principio.
2. En un checkout limpio, crear una rama local desde esa revisión con git switch -c feature/melteinvita-editor-v1 337f40b91573dbb80c3f3f44dbc98ba08e91f3e0.
3. Ejecutar git apply --check con la ruta absoluta de fase-03-editor.patch. Aplicar el mismo archivo con git apply y comprobar git diff --check y git status --short. El parche no contiene cambios en los archivos aprobados ni en producción.
4. En core-v1, con Python 3.12 y las dependencias existentes disponibles, ejecutar python -m unittest -v test_editor_fields test_editor test_core test_wsgi test_photo_store. Con Node 22.13+ ejecutar node --test editor_ui/model.test.mjs launch.test.mjs family.test.mjs pilot.test.mjs.
5. Arrancar el editor desde core-v1 con python editor_preview.py RUTA_PRIVADA_DEMO.sqlite --new-demo. El archivo debe ser nuevo y estar fuera del contenido servido. Abrir la URL de loopback indicada y usar el ID ficticio y la credencial emitidos al arrancar. Para recuperar esa misma base en otro arranque, pasar la misma ruta sin --new-demo y usar la credencial vigente. Evitar datos reales.
6. Recuperar los worktrees de los respaldos fijados conforme a docs/RECOVERY.md. Arrancar con un argumento --art IDENTIDAD=RUTA_WORKTREE por identidad disponible. Para probar el frontend con datos ficticios y una API simulada, ejecutar node editor_ui/editor.browser.mjs RUTA_DE_CHROME.
7. Validar en un PostgreSQL desechable conforme a core-v1/migrations/README.md. Aplicar allí el esquema original y 20261218_editor_private_drafts.sql. Ejecutar core-v1/migrations/verify_editor_rls.sql con psql y ON_ERROR_STOP para comprobar el aislamiento y los roles con rollback. No usar la migración experimental sobre datos reales.

## Siguiente paso

Ejecutar primero test_editor.py sobre SQLite real y las pruebas de PostgreSQL desechable. Después validar en Chromium la ruta local junto a un respaldo exacto, con Mediterranean Organic como primera integración nativa. Vincular vista y formulario con los campos y las ranuras permitidas en cada composición. Mantener publicación desactivada hasta validar la proyección a la invitación, la coherencia de fechas con RSVP y calendario, las fotos autorizadas y la recuperación de sesión. Certificar las demás familias con pruebas de contenido realista y conservar las referencias artísticas intactas.

Rama propuesta para recuperación: feature/melteinvita-editor-v1. Este checkpoint no creó un commit oficial ni publicó la rama.

## Continuacion del 18 de diciembre: respaldo y primer adaptador nativo

El checkpoint original quedo preservado en GitHub, rama feature/melteinvita-editor-v1, commit dc48f122efcea481b443a52ce292b699d6fc2dd2. Verificacion de arbol: 17 archivos con blobs identicos al parche; ningun otro archivo cambiado.

Se amplio el contrato de textos con ocho campos editoriales (dedicatoria, titulos, cierre de historia, confirmacion, despedida), con traducciones opcionales y limites de longitud. Se implemento una proyeccion privada para las tres composiciones Mediterranean Organic, reutilizando el renderizador aprobado en una respuesta derivada de un respaldo fijado, con puente independiente, origen de loopback exacto, fotos saneadas y seleccion sin degradacion silenciosa. Los textos variables se asignan con textContent (no HTML del usuario). La interfaz de invitado se mantiene separada y las acciones de envio quedan bloqueadas en la vista privada. Las demas familias aun no tienen adaptador nativo.

Evidencia local: 19 de 21 pruebas Python exitosas (dos bloqueadas por Pillow ausente); 15 de 15 pruebas JS exitosas, incluyendo las tres composiciones mediterraneas, seleccion, texto, UTC/Madrid y rechazo de hora inexistente. No se pudo instalar Pillow en el entorno aislado porque el registro de paquetes no es accesible. Chromium local no respondio a Target.getTargets. Python Windows no tiene datos IANA de zonas horarias; validar en Linux y resolver la distribucion de tzdata si se mantiene el editor local Windows. No se ha certificado la apariencia visual ni el funcionamiento real del puente en Chromium.
Siguiente: ejecutar CI de editor con PostgreSQL 17 desechable y Chromium contra el worktree aprobado. Reparar cualquier fallo antes de extender los adaptadores. La publicacion, autenticacion de produccion, visual QA y seis familias restantes permanecen pendientes. No aplicar migraciones reales ni desplegar.

### Evidencia CI verificada (18/12/2026)
- Rama: feature/melteinvita-editor-v1. Revision de codigo probada: ff7015d10d84ab102f09ec1c25cfa1116dd15bef.
- GitHub Actions https://github.com/melteinvita/bodas/actions/runs/50400340894: success, 2/2 jobs. Python 21/21, JavaScript 15/15, PostgreSQL 17 RLS en base desechable aprobado.
- Chromium/Playwright: las tres composiciones mediterraneas aprobadas (worktree exacto), textos personalizados incluyendo texto con marcado tratado literalmente, fotos privadas filtradas por composicion, sobre, datos de lugar y programa, guardar y recuperar el borrador. La prueba comprobaba overflow del editor exterior en movil, no una auditoria visual exhaustiva de las invitaciones.
- La primera ejecucion fallo por el selector de identidad del ensayo; se sustituyo por un selector estable y la segunda ejecucion completa termino con exito.
- No se ha tocado el arte original, main, Supabase real ni Cloudflare. Siguiente: aplicar y comprobar el patron en las otras seis identidades, revisar los textos restantes por identidad, auditoria visual con casos limitantes y desarrollar el flujo de publicacion autenticado.

## Black Tie · integración técnica verificada

- Rama de fase 3. Editorial, Private Moment y Signature se vinculan al renderizador nativo mediante `core-v1/editor_ui/black-tie-bridge.js` y la proyección privada compartida. Los tres blobs de arte coinciden con el registro del respaldo `5ee95b0`.
- Editorial usa dos ranuras principales más las fotos adicionales. Private Moment admite una foto y fotos adicionales. Signature conserva sus bodegones y no recibe fotos privadas.
- Local: 16 pruebas JS pasan, incluida la matriz de ranuras, encuadre, traducción y zona horaria. El entorno local no dispone de un intérprete Python utilizable para el servidor. La prueba añadida a GitHub Actions cubre las tres variantes con el respaldo exacto y toma capturas en dos anchos.
- CI https://github.com/melteinvita/bodas/actions/runs/50405279660, revisión `29431a2`: Chromium y PostgreSQL desechable aprobados. Se generaron capturas móviles y de escritorio para la revisión posterior.

## Foto Cotidiana · integración técnica verificada

- The Story, The Moment y The Essence usan los tres blobs aprobados del respaldo `c564ff3`. El adaptador de la vista privada actualiza el texto del sobre, las escenas existentes, la fecha, la agenda y el encuadre. Las proyecciones privadas de los scripts del sobre y la fecha se generan en memoria.
- The Story usa dos fotos principales y admite hasta seis adicionales. The Moment usa una principal y admite hasta tres adicionales. The Essence no recibe fotos privadas.
- Pruebas locales de proyección: 5/5. CI https://github.com/melteinvita/bodas/actions/runs/50405949388, revisión `ab25961`: Chromium y PostgreSQL desechable aprobados. Evidencia visual generada para revisión.

## French Romance · integración técnica verificada

- Galerie, Souvenir y Promesses comparten el blob aprobado `4f4b2df` del respaldo `c7e2cf9`. La ruta de vista privada conserva el selector de cada composición. El adaptador usa el renderizador aprobado y la selección de fotos existente.
- CI https://github.com/melteinvita/bodas/actions/runs/50406082336, revisión `f0a23ef`: Chromium y PostgreSQL desechable aprobados. Se generaron capturas de las tres variantes para revisión visual.

## Édition Noire · integración técnica verificada

- Photographic, Intimate y Typographic usan los tres blobs aprobados del respaldo `e0ebd19`. El adaptador reutiliza la composición nativa, su tratamiento fotográfico y el encuadre del editor.
- CI https://github.com/melteinvita/bodas/actions/runs/50406412257, revisión `8023ed8`: Chromium y PostgreSQL desechable aprobados. Evidencia visual generada para revisión.

## After Midnight · integración técnica verificada

- The Portrait, The Memory y The Vow usan los tres blobs aprobados del respaldo `134c939`. El adaptador engancha el sobre, los nombres, la fecha, la cuenta atrás y el montaje fotográfico nativos.
- The Portrait usa dos fotos principales y ofrece ranuras adicionales. The Memory muestra una foto en la composición aprobada. The Vow no recibe fotos privadas.
- CI https://github.com/melteinvita/bodas/actions/runs/50406705312, revisión `327b61a`: Chromium y PostgreSQL desechable aprobados. Evidencia visual generada para revisión.

## Blooming Garden · integración técnica verificada

- Bloom, Petal y Vow usan los tres blobs aprobados del respaldo `8edd678`. La vista privada reutiliza sus dos, una y cero ranuras nativas respectivamente. Los ajustes del contador se aplican solo a la respuesta derivada.
- CI https://github.com/melteinvita/bodas/actions/runs/50407178096, revisión `b17bc0d`, pasó Chromium con las tres variantes de Blooming Garden y las 21 composiciones. La revisión de capturas detectó las iniciales de muestra en Vow y la barra de demostración en Foto Cotidiana. Se corrigieron en los adaptadores y se amplió la captura a un viewport real de escritorio para revisar ambos tamaños.

## Cierre de la integración de las 21 composiciones

- Las 18 composiciones pendientes quedaron conectadas a la vista previa privada y al borrador del editor universal. Los seis respaldos de identidad en la rama de fase 3 son Black Tie `29431a2`, Foto Cotidiana `ab25961`, French Romance `f0a23ef`, Édition Noire `8023ed8`, After Midnight `327b61a` y Blooming Garden `b17bc0d`.
- Verificación final del código `23a75fd` en [GitHub Actions](https://github.com/melteinvita/bodas/actions/runs/50408642824). 22 pruebas Python, 21 JavaScript, PostgreSQL 17 RLS en base desechable y Chromium contra las 21 composiciones fijadas. Las pruebas de navegador cubren datos ficticios, texto literal y traducciones, fotos privadas y encuadre, agenda, bloqueo de acciones de invitado y recuperación del borrador.
- Se revisaron las primeras pantallas de las 18 composiciones a tamaños de invitación móvil y escritorio. En las capturas se corrigieron el monograma de Vow y los controles de demostración de Foto Cotidiana. El último ajuste oculta también el selector de composiciones dentro de esa vista privada y se verifica en Chromium. Las capturas completas están en los artefactos de CI. Esta revisión se limita a las vistas capturadas con datos ficticios.
- El árbol de cambios contiene adaptadores, pruebas, documentación y CI de fase 3. El arte se sirve desde los blobs aprobados. La publicación y las verificaciones de producción quedan fuera de este checkpoint.

## Publicación autenticada en el entorno aislado

- En **Revisión**, la pareja guarda el borrador y publica su revisión exacta. La autorización se limita a su boda y el servidor rechaza revisiones desactualizadas. Volver a enviar una publicación ya confirmada devuelve la misma revisión. Al guardar otro borrador, sigue visible la versión publicada anterior.
- La transacción actualiza la invitación publicada y los datos operativos del CORE. Conserva los grupos, respuestas y credenciales vigentes. Los plazos que coincidían con el inicio anterior y siguen en el futuro acompañan al nuevo inicio. Los plazos explícitos, el vencimiento y el acceso de cada invitado conservan sus límites. Una combinación incompatible se rechaza. Las horas inexistentes o ambiguas por el cambio horario se rechazan.
- El invitado usa la ruta de staging `/invitacion?boda=ID#mi=CREDENCIAL` con el token de invitado emitido por CORE. El navegador retira el fragmento antes de pedir la invitación y mantiene el token en memoria. Solo envía al marco aislado los datos de presentación y las fotos saneadas que muestra esa composición. Cada foto publicada requiere una credencial de invitado válida de la misma boda y la revisión vigente. La biblioteca privada y las fotos fuera de la composición quedan en sus tablas privadas.
- El staging de loopback requiere una base nueva con datos ficticios y los siete respaldos fijados en `registry.json`. La composición se sirve desde sus blobs aprobados y los controles funcionales de RSVP, menú, calendario y participación usan CORE desde la página de invitado. El servidor generará una pareja y un grupo de prueba con `--new-demo --publication-demo`. La credencial del editor y el enlace del grupo son elementos distintos.

### Evidencias de esta revisión

| Comprobación | Estado |
| --- | --- |
| Regresión local existente | 21/21 Node. Compilación de los Python modificados y comprobación de sintaxis de los módulos del editor y del invitado. |
| Publicación persistente, permisos, fotos, actualización y fechas | 25 pruebas Python aprobadas en el job del editor. PostgreSQL 17 desechable aprobó la comprobación de RLS y las 3 pruebas de publicación, incluida la matriz de 21 composiciones, con un rol sin bypass de RLS. |
| Publicación y acceso en las 21 composiciones | 21/21 publicadas y renderizadas en Chromium desde los respaldos fijados en una prueba con datos sintéticos. Se verificaron la acción del editor, el enlace de invitado, el acceso a fotos, la continuidad de la versión, el calendario y el RSVP afirmativo con dos menús y posterior cambio a no asistencia. |

- [GitHub Actions 50637001657](https://github.com/melteinvita/bodas/actions/runs/50637001657) completó 2/2 jobs en `d456f008f4b884c7f945cbec78ac1011e64a8622`, con 21 pruebas JavaScript aprobadas. El [primer intento](https://github.com/melteinvita/bodas/actions/runs/50636448835) detectó el fallo de navegación a Revisión. Se corrigió y la nueva ejecución llegó al final del flujo.
- La validación usó un servidor de loopback y PostgreSQL desechable en CI, con datos ficticios. Queda pendiente integrar y validar la entrega de enlaces, las sesiones y el almacenamiento en un staging HTTPS alojado. Las pruebas de esta fase no aplican la migración ni publican invitaciones en producción.
