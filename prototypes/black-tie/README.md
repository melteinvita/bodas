# Black Tie V3 — The Editorial

Demo independiente. Abrir editorial.html por HTTP local. reference.html externaliza sin cambiar el contenido aprobado; ambos comparten CSS/JS originales y 14 recursos binarios. Los encuadres, tratamientos y fotos adicionales se configuran en editorial-config.js, preparado para el futuro panel, no es un panel universal. Datos ficticios, sin backend. No desplegar ni fusionar.

## The Private Moment — fase 4

Abrir `private-moment.html` por HTTP local. Comparte `original-1.css`, `original-1.js` y `assets/` con The Editorial. Su identidad de correspondencia se define en `private-moment.css`. En `private-moment-config.js`, `main` acepta un objeto `{src, alt, treatment, crop?}` o null y `additional` acepta una lista de objetos con `caption` opcional. `treatment` es `mono` o `none`; `crop` tiene `width`, `height`, `x`, `y` (porcentajes para el foco), con dimensiones limitadas por la imagen original. El modo predeterminado conserva proporciones y limita el tamaño a 164×168 px sin ampliar imágenes pequeñas. Si falta o falla una imagen, se retira su marco. No hay retratos de reemplazo. Datos demo y guardado local; el panel común y el CORE completo se integrarán en fase 6.

## The Signature — fase 5

Abrir `signature.html` por HTTP local. Composición sin fotografías de los novios: monograma, nombres, fecha, promesas y firma. Comparte estuche, CSS/JS originales y recursos decorativos con las otras dos composiciones. `signature-config.js` permite personalizar `signatureLead` y `signaturePromise` por idioma (es/en/val); texto plano escapado antes de insertarse con el motor compartido. Nombres y fecha usan los datos de boda existentes. No es un panel universal. El álbum de invitados se conserva como previsualización local; no se sustituye por fotos de pareja ni se cargan retratos de ejemplo. CORE real pendiente de fase 6.
