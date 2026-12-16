# Integración de la colección — resultados y pendientes
Se preservaron los 19 HTML originales, sus ramas de respaldo y sus CSS/recursos. Las pruebas recuperan 7 commits aprobados desde GitHub y sirven el arte intacto con un adaptador en memoria. 21/21 IDs registrados, con comprobación automatizada del contrato de RSVP afirmativo y negativo, menú y calendario (CI 49874044133). Para 18 se ejercitó técnicamente el DOM y el envío final — no todo el recorrido visual; Mediterranean se probó con apertura/interacción Chromium a 390 px.
| Composición | RSVP + menú | Calendario servidor | Otros módulos UI |
|---|---|---|---|
| black-tie.editorial | Verificado | Verificado | Parcial / no certificado |
| black-tie.private-moment | Verificado | Verificado | Parcial / no certificado |
| black-tie.signature | Verificado | Verificado | Parcial / no certificado |
| foto-cotidiana.story | Verificado | Verificado | Parcial / no certificado |
| foto-cotidiana.moment | Verificado | Verificado | Parcial / no certificado |
| foto-cotidiana.essence | Verificado | Verificado | Parcial / no certificado |
| french-romance.galerie | Verificado | Verificado | Parcial / no certificado |
| french-romance.souvenir | Verificado | Verificado | Parcial / no certificado |
| french-romance.promesses | Verificado | Verificado | Parcial / no certificado |
| edition-noire.photographic | Verificado | Verificado | Parcial / no certificado |
| edition-noire.intimate | Verificado | Verificado | Parcial / no certificado |
| edition-noire.typographic | Verificado | Verificado | Parcial / no certificado |
| after-midnight.portrait | Verificado | Verificado | Parcial / no certificado |
| after-midnight.memory | Verificado | Verificado | Parcial / no certificado |
| after-midnight.vow | Verificado | Verificado | Parcial / no certificado |
| mediterranean-organic.roots | Verificado | Verificado | Música, mensaje y cápsula verificados; álbum Roots probado |
| mediterranean-organic.keepsake | Verificado | Verificado | Música, mensaje y cápsula verificados; álbum Roots probado |
| mediterranean-organic.promise | Verificado | Verificado | Música, mensaje y cápsula verificados; álbum Roots probado |
| blooming-garden.bloom | Verificado | Verificado | Parcial / no certificado |
| blooming-garden.petal | Verificado | Verificado | Parcial / no certificado |
| blooming-garden.vow | Verificado | Verificado | Parcial / no certificado |
Mediterranean: las tres composiciones abren el sobre, entran a invitación, confirman titular/acompañante con menús, envían canción y mensajes/cápsula y descargan ICS. Prueba específica Roots en fase de boda: PNG sintético válido convertido a JPEG, subida, galería privada de dueño, ausencia en proyección antes de moderar y disponibilidad tras aprobación. No certifica cámara real, iOS/Safari/Firefox ni proyección visual en salón.
Otras 18: family.mjs usa contratos y mapeos por familia, controla envío final sin fallback a localStorage para ese RSVP, muestra estado, asocia menú, limita plazas en servidor, y descarga ICS. En las pruebas de DOM se prepararon algunos pasos programáticamente; no equivalen a recorrido completo real. Formularios de música/mensajes explícitos de algunas familias tienen adaptadores parciales aún no certificados, otros controles siguen en modo demo. No cargar datos reales. Binding de nombres, agenda, fotos de novios, idioma, agradecimientos, álbum completo y gestión de módulos en todas las familias siguen pendientes. Los adaptadores se montan por sesión privada en QA, no existe cargador productivo de todas las invitaciones.
Bloqueo de producción: conexión Supabase denegada; terminar integración de funcionalidades restantes y regresión visual antes de certificar. No mezclar los resultados de persistencia PostgreSQL de CI con una base remota en producción.


## Extensión universal de funcionalidades (4fc465d)
CI 49917118256, 8/8 trabajos: en los 21 documentos aprobados se montó el mismo componente técnico `guest-tools.mjs` (Shadow DOM, host explícito, sin editar HTML), y se verificaron música, mensajes, cápsulas, idiomas ES/EN/VAL, calendario, álbum real con imagen sintética, moderación, proyección, agradecimiento y aislamiento. Se mantuvieron los recorridos RSVP/menú/calendario previos. Los componentes artísticos propios no son equivalentes a una integración visual certificada de cada módulo; el widget es una interfaz técnica reutilizable, no el diseño final. `launch.mjs` proporciona un punto de entrada común, sesión invitado en memoria y enlace de fragmento. La CI de esta revisión del lanzador queda por confirmar.
