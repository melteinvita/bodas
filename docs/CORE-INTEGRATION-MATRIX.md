# Diagnóstico CORE · fase 1
No es arquitectura de fase 2 ni certificación. Estados: 1 implementada y compartida entre identidades; 2 implementada individualmente; 3 simulada localmente; 4 requiere integración; 5 ausente; 6 no verificada. La misma función puede compartir código dentro de una identidad, sin ser un CORE universal. Un 3 exige integración futura. Código o etiquetas no prueban comportamiento.

BT Black Tie; FC Foto Cotidiana; FR French Romance; EN Édition Noire; AM After Midnight; MO Mediterranean; BG Blooming Garden.

| Función | BT | FC | FR | EN | AM | MO | BG | Universal |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Información boda | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 4 |
| Invitados | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| RSVP | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Acompañantes | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Menús | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Alergias | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Música inteligente | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Mensajes novios | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Cápsula del tiempo | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Polaroids digitales | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Álbum colectivo | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Proyección | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Agradecimientos | 6 | 6 | 6 | 6 | 6 | 6 | 6 | 4 |
| Idiomas | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 4 |
| Calendario | 6 | 2 | 2 | 2 | 2 | 6 | 6 | 4 |
| Editor | 4 | 3 | 3 | 3 | 3 | 3 | 6 | 4 |
| Panel novios | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |
| Gestión mesas | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 4 |

La clasificación 3 recoge laboratorio y código existente, no validación presencial nueva de cada combinación. Agradecimientos: marcadores de código, comportamiento completo no verificado específicamente. Editor BT: configuración/adaptador, pendiente editor universal; BG editor histórico y evidencia parcial del candidato, 6 por no confirmar conexión completa. Calendario 6 cuando no se aisló evidencia exacta. La matriz no afirma ausencia por falta de prueba.

## Hallazgos
- Los siete contienen módulos CORE de navegador. Black Tie/Blooming comparten blobs idénticos core-music.js y core-policy.js históricos; French comparte core-policy.js. EN/AM comparten blob core-demo-panel.js. Otros módulos de evento, policy y bridge divergen; copiar en masa no equivale a integrar.
- French/EN/AM/MO usan familia core-demo-event/core-demo-panel y coreWedding; Black/Bloom usan core-event/core-music. Foto Cotidiana tiene core.js, rsvp.js, idiomas.js y adaptadores específicos. Evidencia por cada módulo en validation.json. El prefijo melteinvita:core-demo: aparece en seis familias; EN/AM/MO incluyen melteinvita:client:. Foto usa claves propias. No asumir intercambiabilidad de esquemas ni migraciones automáticas.
- localStorage e IndexedDB: simulaciones por navegador/origen, no persistencia central segura; grupos, límites, bodas y reservas de plazas requieren contratos y pruebas de servidor. Riesgo de colisión, duplicados y estados divergentes; nunca usar PII real en demos.
- Reutilizables: adapter, políticas (con aprobación futura), planificación musical, moderación, invitado/RSVP, modelos de fotos y componentes comunes. No moverlos en fase 1.
- Riesgos: autorización y privacidad, sincronización entre dispositivos, reglas de tiempo divergentes, i18n por plantilla, horarios y zona horaria, fotos, permisos, separación panel/invitado/proyección. Validar formato persistido y contratos antes de unificar.
- Política confirmada en docs/MELTEINVITA-CORE-PRINCIPIOS.md: 18 meses, mensajes al inicio; aniversario de cápsula hipótesis demo. Propuestas de 2 meses/una semana aún no autorizadas en ese documento. Fase 2 debe resolver sin inventar.

Fuentes por identidad:
- Black Tie — The Private Gala: [Acta](https://github.com/melteinvita/bodas/blob/5ee95b059b5ce12e497c7a82b8107c369d34d908/docs/black-tie-phase10.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/48403235825)
- Foto Cotidiana — Adaptive Edition: [Acta](https://github.com/melteinvita/bodas/blob/c564ff34a943ee6399a24137d3237b8feeb00d55/docs/FOTO-COTIDIANA-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49550423714)
- French Romance — Lettres d’Amour: [Acta](https://github.com/melteinvita/bodas/blob/c7e2cf9f0b237fedf62fbfe6c6df769a1a760976/docs/FRENCH-ROMANCE-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49584094625)
- Édition Noire: [Acta](https://github.com/melteinvita/bodas/blob/e0ebd195589e9dc73b662b58409cf50bef8986a5/docs/EDITION-NOIRE-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49609114195)
- After Midnight — The Night We Chose: [Acta](https://github.com/melteinvita/bodas/blob/134c93932d7be04c6f35720304497314a21eec14/docs/AFTER-MIDNIGHT-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49638148266)
- Mediterranean Organic — The Olive Estate: [Acta](https://github.com/melteinvita/bodas/blob/578b8382d86d2640c7c3ca9763f37e1a8918140d/mediterranean-organic/audit/APROBACION-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49652473378)
- Blooming Garden — The Enchanted Experience: [Acta](https://github.com/melteinvita/bodas/blob/8edd678896db3f8476250dec350355e011638219/blooming-garden/v1.6/APROBACION-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49756523147)
