# Fase 01 · informe técnico de consolidación
16/12/2026. Rama integration/collection-v1 basada en auditoría maestra histórica 4349fdf7ce477f086c9a6f4e22a0d7b9a89786b2, sin fusión.

| Paso | Estado | Resultado |
|---|---|---|
| 1 | Completo | Siete ramas de respaldo, productos exactos y actas, verificados por API. |
| 2 | Completo | 7/7 respaldos recuperados localmente; 3/3 ZIP íntegros por CRC, 25/25 hashes de fragmentos y 7/7 hashes de concatenaciones. |
| 3 | Completo | 21 IDs, 19 HTML, modalidades, fuentes/entradas, commits y dependencias registrados. |
| 4 | Completo | Rama independiente; recuperación física comprobada en siete worktrees detached y limpios. Git comparte objetos; no se duplica arte en integración. |
| 5 | Completo diagnóstico | CORE local, divergencias, riesgos y matriz; cero implementación nueva. |
| 6 | Completo en alcance rápido | 19/19 HTML, 28/28 CSS, 269/269 rutas/blobs materializados e iguales; 21/21 HTTP 200 local. Reutilización CI exacta (EN: 26/26 blobs producto idénticos con SHA de CI). No navegador nuevo ni comprobación en vivo del proveedor externo. |
| 7 | Completo | Inventario, matriz, transición, recuperación y actualización matriz histórica. |
| 8 | Publicación independiente | Este informe viaja con el commit documental; verificar que el HEAD remoto contiene los nueve archivos. |

## Evidencia y límites
| Black Tie — The Private Gala | V3.4 final (Adaptive Edition) | `7cf9d73128f3` | `5ee95b059b5c` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/5ee95b059b5ce12e497c7a82b8107c369d34d908/docs/black-tie-phase10.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/48403235825) |
| Foto Cotidiana — Adaptive Edition | V5.2 (base); edición final 15/12/2026 | `c311e9324514` | `c564ff34a943` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/c564ff34a943ee6399a24137d3237b8feeb00d55/docs/FOTO-COTIDIANA-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49550423714) |
| French Romance — Lettres d’Amour | V3 Adaptive, edición final auditada 15/12/2026 | `ce0ea4d902cc` | `c7e2cf9f0b23` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/c7e2cf9f0b237fedf62fbfe6c6df769a1a760976/docs/FRENCH-ROMANCE-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49584094625) |
| Édition Noire | Cierre aprobado a partir de V0.9 | `c63c98e0702c` | `e0ebd195589e` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/e0ebd195589e9dc73b662b58409cf50bef8986a5/docs/EDITION-NOIRE-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49609114195) |
| After Midnight — The Night We Chose | V1.04 | `0ace02eb0fd6` | `134c93932d7b` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/134c93932d7be04c6f35720304497314a21eec14/docs/AFTER-MIDNIGHT-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49638148266) |
| Mediterranean Organic — The Olive Estate | V1.06 | `2d316d860f86` | `578b8382d86d` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/578b8382d86d2640c7c3ca9763f37e1a8918140d/mediterranean-organic/audit/APROBACION-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49652473378) |
| Blooming Garden — The Enchanted Experience | V1.6 | `3d094f31885d` | `8edd678896db` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/8edd678896db3f8476250dec350355e011638219/blooming-garden/v1.6/APROBACION-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49756523147) |

- Blooming Garden: 7 archivos históricos, 25/25 partes presentes; sumas de tamaños por archivo correctas. Manifest contiene SHA-256 y procedimiento. Verificación local ejecutada: 25/25 SHA-256 de partes y 7/7 SHA-256 de concatenaciones, sin volcar bytes en conversación. El candidato aprobado es ligero y distinto del respaldo original fragmentado.
- Se comprobaron 406 referencias HTML (con repeticiones), 28 CSS, y módulos de cada identidad. Dos falsos positivos del CSS French eran filtros internos de SVG, no recursos perdidos. Rutas de fuentes declaradas literalmente verificadas por Git; carga real de fuentes, animaciones, JavaScript y funciones principales se sustentan en CI histórica, no retest.
- Git local: error de confianza SSL inicial resuelto con la CA suministrada por el entorno, manteniendo TLS. Clon parcial, descarga agrupada, 7/7 worktrees completos limpios y 269/269 hashes de archivos materializados. Se corrigió el script para desactivar sparse-checkout solo en los worktrees de recuperación. ZIP presentes: Foto Cotidiana V51 (79 entradas), Mediterranean demos (4) y recursos/código (45), todos CRC correctos.
- Las demos están fijadas a commits; 21/21 rutas HTTP local respondieron 200. Disponibilidad del proveedor RawGitHack no se comprobó. No hay certificación de producción/hosting/dispositivos físicos/WCAG. Excepción vigente Black Tie (rendimiento lento). No alterar fuentes, versiones ni notas.
- No se tocó arte, HTML, JS, CSS de producto ni ramas de origen; no main ni Secret Garden. La rama contiene el histórico Black Tie de su base y la nueva capa documental; demás identidades se recuperan por manifiesto.

Cierre: Fase 1 completada en el alcance de consolidación técnica de prototipos. Recuperación física y verificación binaria ejecutadas con éxito. Fase 2 preparada y no iniciada; limitaciones comerciales y de producción permanecen documentadas.