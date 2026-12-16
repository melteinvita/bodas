# MELTEINVITA · Colección definitiva V1
Fecha: 16/12/2026. Aprobada por propietario; alcance prototipo, no producción.

| Identidad | Versión | Producto | Respaldo | Composiciones | Evidencia |
|---|---|---|---|---:|---|
| Black Tie — The Private Gala | V3.4 final (Adaptive Edition) | `7cf9d73128f3` | `5ee95b059b5c` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/5ee95b059b5ce12e497c7a82b8107c369d34d908/docs/black-tie-phase10.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/48403235825) |
| Foto Cotidiana — Adaptive Edition | V5.2 (base); edición final 15/12/2026 | `c311e9324514` | `c564ff34a943` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/c564ff34a943ee6399a24137d3237b8feeb00d55/docs/FOTO-COTIDIANA-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49550423714) |
| French Romance — Lettres d’Amour | V3 Adaptive, edición final auditada 15/12/2026 | `ce0ea4d902cc` | `c7e2cf9f0b23` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/c7e2cf9f0b237fedf62fbfe6c6df769a1a760976/docs/FRENCH-ROMANCE-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49584094625) |
| Édition Noire | Cierre aprobado a partir de V0.9 | `c63c98e0702c` | `e0ebd195589e` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/e0ebd195589e9dc73b662b58409cf50bef8986a5/docs/EDITION-NOIRE-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49609114195) |
| After Midnight — The Night We Chose | V1.04 | `0ace02eb0fd6` | `134c93932d7b` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/134c93932d7be04c6f35720304497314a21eec14/docs/AFTER-MIDNIGHT-AUDITORIA-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49638148266) |
| Mediterranean Organic — The Olive Estate | V1.06 | `2d316d860f86` | `578b8382d86d` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/578b8382d86d2640c7c3ca9763f37e1a8918140d/mediterranean-organic/audit/APROBACION-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49652473378) |
| Blooming Garden — The Enchanted Experience | V1.6 | `3d094f31885d` | `8edd678896db` | 3 | [Acta](https://github.com/melteinvita/bodas/blob/8edd678896db3f8476250dec350355e011638219/blooming-garden/v1.6/APROBACION-FINAL.md) · [CI](https://github.com/melteinvita/bodas/actions/runs/49756523147) |

## Estructura
- `collection/manifest.json`: IDs, modalidades, entradas, dependencias literales, commits y enlaces de demostración.
- `collection/validation.json`: resultados detallados de inspección, módulos, paquetes y evidencias.
- Identidades/composiciones/arte específico: árboles Git originales, sin transformación ni duplicación.
- CORE compartido futuro: solo diagnóstico en docs; adaptadores existentes quedan fijados al producto.
- Scripts de construcción/QA y documentos: en cada instantánea de respaldo. Recuperación por worktrees aislados, sin mezclar rutas ni versiones.
- Secret Garden excluido. Las 21 composiciones tienen igual nivel comercial por modalidad fotográfica; no se reevalúa arte.

### Entradas verificadas
- **The Editorial** (`black-tie.editorial`): [demo fijada](https://raw.githack.com/melteinvita/bodas/7cf9d73128f39178328e33b1fb01847b894f806d/prototypes/black-tie/editorial-core.html) · `prototypes/black-tie/editorial-core.html`
- **The Private Moment** (`black-tie.private-moment`): [demo fijada](https://raw.githack.com/melteinvita/bodas/7cf9d73128f39178328e33b1fb01847b894f806d/prototypes/black-tie/private-moment-core.html) · `prototypes/black-tie/private-moment-core.html`
- **The Signature — A Private Promise** (`black-tie.signature`): [demo fijada](https://raw.githack.com/melteinvita/bodas/7cf9d73128f39178328e33b1fb01847b894f806d/prototypes/black-tie/signature-core.html) · `prototypes/black-tie/signature-core.html`
- **The Story** (`foto-cotidiana.story`): [demo fijada](https://raw.githack.com/melteinvita/bodas/c311e9324514b479c0930e5d93a69a4b894513ae/prototypes/foto-cotidiana/v4.1/index.html) · `prototypes/foto-cotidiana/v4.1/index.html`
- **The Moment** (`foto-cotidiana.moment`): [demo fijada](https://raw.githack.com/melteinvita/bodas/c311e9324514b479c0930e5d93a69a4b894513ae/prototypes/foto-cotidiana/v5/moment.html) · `prototypes/foto-cotidiana/v5/moment.html`
- **The Essence** (`foto-cotidiana.essence`): [demo fijada](https://raw.githack.com/melteinvita/bodas/c311e9324514b479c0930e5d93a69a4b894513ae/prototypes/foto-cotidiana/v5/essence.html) · `prototypes/foto-cotidiana/v5/essence.html`
- **La Galerie** (`french-romance.galerie`): [demo fijada](https://raw.githack.com/melteinvita/bodas/ce0ea4d902cc451bc7d8fe9c20347f5d5ba71b2e/invitacion.html?demo=french-romance&composition=galerie&replay=1) · `invitacion.html`
- **Le Souvenir** (`french-romance.souvenir`): [demo fijada](https://raw.githack.com/melteinvita/bodas/ce0ea4d902cc451bc7d8fe9c20347f5d5ba71b2e/invitacion.html?demo=french-romance&composition=souvenir&replay=1) · `invitacion.html`
- **Les Promesses** (`french-romance.promesses`): [demo fijada](https://raw.githack.com/melteinvita/bodas/ce0ea4d902cc451bc7d8fe9c20347f5d5ba71b2e/invitacion.html?demo=french-romance&composition=promesses&replay=1) · `invitacion.html`
- **Photographic** (`edition-noire.photographic`): [demo fijada](https://raw.githack.com/melteinvita/bodas/c63c98e0702c5b7ce8bfda1efc7bce8c74da2867/edition-noire/photographic.html) · `edition-noire/photographic.html`
- **Intimate** (`edition-noire.intimate`): [demo fijada](https://raw.githack.com/melteinvita/bodas/c63c98e0702c5b7ce8bfda1efc7bce8c74da2867/edition-noire/intimate.html) · `edition-noire/intimate.html`
- **Typographic** (`edition-noire.typographic`): [demo fijada](https://raw.githack.com/melteinvita/bodas/c63c98e0702c5b7ce8bfda1efc7bce8c74da2867/edition-noire/typographic.html) · `edition-noire/typographic.html`
- **The Portrait** (`after-midnight.portrait`): [demo fijada](https://raw.githack.com/melteinvita/bodas/0ace02eb0fd60b4304bfd8d2970110ed3ba987c4/after-midnight/portrait.html) · `after-midnight/portrait.html`
- **The Memory** (`after-midnight.memory`): [demo fijada](https://raw.githack.com/melteinvita/bodas/0ace02eb0fd60b4304bfd8d2970110ed3ba987c4/after-midnight/memory.html) · `after-midnight/memory.html`
- **The Vow** (`after-midnight.vow`): [demo fijada](https://raw.githack.com/melteinvita/bodas/0ace02eb0fd60b4304bfd8d2970110ed3ba987c4/after-midnight/vow.html) · `after-midnight/vow.html`
- **The Roots** (`mediterranean-organic.roots`): [demo fijada](https://raw.githack.com/melteinvita/bodas/2d316d860f86d29d131d756e0723514e2341853a/mediterranean-organic/candidate-core/Mediterranean_Organic_V1.06.html) · `mediterranean-organic/candidate-core/Mediterranean_Organic_V1.06.html`
- **The Keepsake** (`mediterranean-organic.keepsake`): [demo fijada](https://raw.githack.com/melteinvita/bodas/2d316d860f86d29d131d756e0723514e2341853a/mediterranean-organic/candidate-core/The_Keepsake_V1.06.html) · `mediterranean-organic/candidate-core/The_Keepsake_V1.06.html`
- **The Promise** (`mediterranean-organic.promise`): [demo fijada](https://raw.githack.com/melteinvita/bodas/2d316d860f86d29d131d756e0723514e2341853a/mediterranean-organic/candidate-core/The_Promise_V1.06.html) · `mediterranean-organic/candidate-core/The_Promise_V1.06.html`
- **The Bloom** (`blooming-garden.bloom`): [demo fijada](https://raw.githack.com/melteinvita/bodas/3d094f31885d574e0d1ebcf6f1a19117abefa611/blooming-garden/v1.6/candidate/bloom.html) · `blooming-garden/v1.6/candidate/bloom.html`
- **The Petal** (`blooming-garden.petal`): [demo fijada](https://raw.githack.com/melteinvita/bodas/3d094f31885d574e0d1ebcf6f1a19117abefa611/blooming-garden/v1.6/candidate/petal.html) · `blooming-garden/v1.6/candidate/petal.html`
- **The Vow** (`blooming-garden.vow`): [demo fijada](https://raw.githack.com/melteinvita/bodas/3d094f31885d574e0d1ebcf6f1a19117abefa611/blooming-garden/v1.6/candidate/vow.html) · `blooming-garden/v1.6/candidate/vow.html`

7/7 respaldos materializados, 269/269 rutas/blobs comprobados, 21/21 demos HTTP 200 local, 25 fragmentos y 7 concatenaciones SHA-256 correctos, 3/3 ZIP íntegros. Vistas externas no comprobadas en vivo; pruebas históricas de navegador reutilizadas.