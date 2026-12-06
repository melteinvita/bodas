# French Romance V2 · Lettres d’Amour

La plantilla conserva el identificador `french-romance`. La composición aprobada utiliza diez WebP de papel, correspondencia, flores y paisaje. La carta principal recibe los nombres, fecha y lugar de la boda. La foto y las secciones opcionales siguen los datos de la invitación.

## Visualización local

Desde la raíz de la rama `feature/french-romance-v2`, ejecutar:

```sh
python -m http.server 8147 --bind 127.0.0.1
```

Abrir [la demo](http://127.0.0.1:8147/invitacion.html?demo=french-romance). Para repetir la apertura, añadir `&replay=1`. Si el puerto está ocupado, elegir otro y sustituirlo también en la URL.

## Funcionalidades

- Sobre interactivo con lacre, solapa móvil y carta emergente. El sello admite teclado y hay un botón para saltar la apertura. Al terminar se habilita el desplazamiento y el foco pasa al título.
- La apertura dura aproximadamente 1,55 segundos. La preferencia de movimiento reducido activa una transición breve. El navegador recuerda la apertura mediante almacenamiento local, con claves separadas para demo, vista previa e invitación.
- Portada, cuenta atrás, historia, lugar y tarjeta RSVP comparten papel marfil, rosa empolvado y Cormorant Garamond. El cierre incluye firma dinámica, fecha, WhatsApp y enlaces legales.
- El HTML y el controlador compartido se encuentran en `invitacion.html` y `js/invite.js`. Los estilos específicos están en `css/french-lettres.css`, los recursos en `img/plantillas/french-romance/` y las fuentes alojadas en el repositorio en `fonts/`.
- Se reutilizan el selector de castellano, valenciano e inglés y el formulario RSVP del motor. El modo demo guarda la respuesta de prueba en el navegador.

## Pendiente de integración con MELTEINVITA CORE

- Validar en un entorno de pruebas de CORE una boda servida por su identificador real, incluidas las fotos, la configuración de secciones y los tres idiomas.
- Verificar allí el recorrido completo de asistencia: confirmación y ausencia, acompañantes, consentimiento y recepción de la respuesta en el panel correspondiente.
- Revisar la selección de esta versión desde el catálogo o editor de CORE y aprobar su publicación por separado.
