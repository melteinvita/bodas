# Foto Cotidiana V5.1

Desde la raíz del repositorio, ejecutar `python -m http.server 8782 --bind 127.0.0.1 --directory prototypes/foto-cotidiana`. Abrir por HTTP local para que Chrome permita exportar la postal desde canvas.

- [The Story](http://127.0.0.1:8782/v4.1/index.html)
- [The Moment](http://127.0.0.1:8782/v5/moment.html)
- [The Essence](http://127.0.0.1:8782/v5/essence.html)

Las entradas HTML conservan sus rutas. Las tres composiciones comparten `../css/`, `../js/` y `../img/`. Los fotogramas del sobre están en `../img/sobre/` y mantienen el orden original. La rama `feature/foto-cotidiana-adaptive-v5` conserva la instantánea, los generadores y sus sumas históricas en el commit `654c32efafb9fd0a14d94b22150e0f1a178293d7`.

| HTML | V5 (bytes) | V5.1 (bytes) |
| --- | ---: | ---: |
| The Story | 3.710.903 | 19.973 |
| The Moment | 2.458.060 | 20.080 |
| The Essence | 2.458.036 | 20.015 |

Medición en UTF-8 con saltos LF y sin compresión HTTP. Los tres HTML pasan de 8.626.999 a 60.068 bytes (−99,30 %). Con los recursos de ejecución contados una vez por archivo, el total pasa de 8.826.477 a 2.854.084 bytes (−67,66 %). Se excluyen capturas y documentos de prueba. La línea más larga en los HTML pasa de 1.950.471 a 3.154 caracteres.

En Chrome automatizado se compararon el sobre y la página completa a 320, 390 y 1440 px. La apertura táctil llegó al fotograma 48 en las tres composiciones. Se verificaron la cuenta atrás, el RSVP, las peticiones musicales, el desbloqueo de mensajes, las vistas de mesas y álbum, la proyección, la descarga PNG de la postal, el aniversario y el cierre en V5 y V5.1.

Los scripts de verificación se ejecutan desde `v5/` con Playwright, Chrome y el servidor local activo. La [auditoría CORE](auditoria-core.md) recoge también las limitaciones funcionales de la demo. Los datos se guardan en el navegador. La integración con el backend compartido y el valenciano sigue pendiente.

## Cierre de la optimización

Las 18 comparaciones de capturas de las tres composiciones (sobre e interior a tres anchos) coincidieron píxel a píxel en Chrome con renderizado por software. En las tres se verificaron también la asignación y el cambio de mesa tras recargar, y la publicación y retirada de fotos mediante moderación. Los seis recorridos táctiles emulados en Chrome con perfiles iPhone 13 y Pixel 7 pasaron las pruebas de apertura, giro, RSVP y recarga. El usuario confirmó apertura, giro y RSVP de The Essence en Android físico.

Para repetir las comprobaciones adicionales, ejecutar `python verificar-movil.py` y `python verificar-mesas-album.py` desde esta carpeta con Playwright para Python y Google Chrome instalados. Cada prueba inicia su propio servidor local.
