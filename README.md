# Página privada

Este servicio protege `index.html` con autenticación HTTP Basic. En Render, el tráfico usa HTTPS; no guardes la contraseña en el repositorio.

## Desplegar en Render

1. En Render, crea un **Web Service** y conecta el repositorio `BlackGhostDark/NY-`.
2. Usa el runtime **Node**, el comando de compilación `npm install` y el comando de inicio `npm start`.
3. En **Environment**, añade `SITE_PASSWORD` y pega ahí una contraseña larga elegida por ti. No añadas comillas.
4. Despliega el servicio. Render te dará una URL `onrender.com`; al abrirla, el navegador pedirá usuario y contraseña. Puedes escribir cualquier usuario y la contraseña que configuraste.

El servidor falla al iniciar si falta `SITE_PASSWORD`, en vez de publicar la página sin protección. `PORT` lo configura Render automáticamente.

## Prueba local

```sh
SITE_PASSWORD='una-clave-local-de-prueba' npm start
```

Después abre `http://localhost:3000`. No uses la contraseña de producción en pruebas locales.
