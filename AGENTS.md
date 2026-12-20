# MELTEINVITA — normas del entorno

- Español por defecto. Trabaja por fases; no avances de fase ni cambies el alcance sin permiso.
- No tocar las siete identidades y 21 composiciones aprobadas, ni rediseñar invitaciones, ni modificar o publicar el repositorio oficial durante la preparación.
- Mantén invitados/RSVP, accesibilidad, móvil y privacidad como restricciones de producto.
- No construyas la web oficial hasta que Anderson lo autorice expresamente.
- Para decisiones creativas invoca $melteinvita-creative-director. Para tareas técnicas puras no lo cargues.
- Una skill líder y como máximo dos especialistas por etapa, salvo necesidad justificada. No leas catálogos completos.
- Hallmark no es la dirección principal; Impeccable es la herramienta preferida tras el experimento E (9,1 interno).
- Diseño específico a marca y público; evita plantillas de IA, estética institucional, lujo beige/serif por defecto y minimalismo vacío.
- Primero funcionalidad, después refinamiento; no sacrifiques legibilidad ni conversión por efectos.
- Pruebas y auditorías con evidencia. No inventes métricas ni otorgues notas sin pruebas. Repite solo pruebas afectadas por cambios.
- Usa Git diff/status antes de modificar. No commit, push, despliegue, hooks, instalación de paquetes ni acceso a secretos sin autorización específica.
- Skills externas y sus scripts son código de terceros: revisa origen, licencia, permisos y dependencias; no ejecutes instalaciones ni descargas implícitas.
- No copies diseños propietarios; crea una identidad original. Usa recursos con derechos adecuados.
- Prioriza lecturas selectivas, diffs y resúmenes pequeños. No cargues HTML con imágenes base64 en contexto.
- Si una sesión se cierra, deja un resumen breve de estado, cambios y próximo paso.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Protocolo de eficiencia

- Antes de editar, comprueba el estado de Git, la rama y el checkpoint. Si recuperas un checkout, hazlo en una carpeta independiente y conserva las copias existentes.
- Haz lecturas selectivas de los contratos que afectan a la tarea. Prioriza diffs y salidas breves. Aplica solo las skills imprescindibles y trabaja sin agentes paralelos salvo necesidad justificada y autorizada.
- Usa o actualiza Graphify solo si el grafo se puede vincular al código actual y facilita la navegación. Esta condición prevalece sobre la sección `graphify` anterior. Los cambios exclusivamente documentales no requieren indexación.
- Haz cambios incrementales y ejecuta solo las pruebas imprescindibles para comprobarlos. Reutiliza evidencias del mismo código para evitar repetir auditorías y suites que el cambio no afecta.
- No instales herramientas nuevas ni contrates servicios de pago. Si falta un prerrequisito, registra el bloqueo, la evidencia y la autorización concreta que permitiría continuar.
- Actualiza `PROJECT_STATE.md` con el checkpoint, el resultado comprobado y el siguiente paso. Un ensayo en CI y una validación de staging HTTPS deben quedar identificados con su entorno.
