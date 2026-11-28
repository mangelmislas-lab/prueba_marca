# Impulso IA · CRM

CRM en español para organizar prospectos y clientes interesados en cursos de inteligencia artificial, construido con React, Tailwind CSS y componentes siguiendo shadcn/ui.

## Uso

1. Instala Node.js 18 o posterior.
2. Ejecuta `npm install`.
3. Ejecuta `npm run dev` y abre la dirección local que muestra Vite.

`npm run build` genera la versión de producción en `dist/`.

## Funciones

- Contactos con curso de interés, etapa comercial, canal preferido y registro de consentimiento.
- Notas e historial por contacto y tareas de seguimiento manual.
- Catálogo de cursos y plantillas de mensajes editables.
- Búsqueda y filtros de contactos.
- Panel con gráficas animadas de actividad reciente y pipeline comercial.
- Escena 3D interactiva en el inicio, con rotación lenta, controles de órbita y modelo en `public/model.glb`.

Las plantillas solo permiten copiar texto para personalizarlo; no se envían mensajes ni campañas.

## Datos y privacidad

Los datos se guardan en `localStorage` de este navegador y perfil. No se sincronizan ni se respaldan automáticamente; borrar los datos del navegador puede eliminarlos. Esta versión es local y no está diseñada para compartir información entre un equipo o dispositivos.

La escena 3D reduce el pixel ratio, desactiva el antialiasing y las sombras en pantallas móviles. Puedes sustituir `public/model.glb` por otro modelo compatible con glTF 2.0.
