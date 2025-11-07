
Poppy Seed - Proyecto (Frontend + Minimal Backend)
=====================================

Contenido:
- server.js              -> Express server that serves the frontend and provides /api endpoints for auth
- package.json           -> npm dependencies
- /public                -> static multipage frontend (HTML, CSS, JS, images)
- /data/users.db         -> SQLite DB (created at runtime)

Cómo correr localmente (Linux / Windows con Node.js installed):
1. Descomprime el proyecto y entra en la carpeta:
   cd poppyseed-git
2. Instala dependencias:
   npm install
3. Ejecuta el servidor:
   npm start
4. Abre en tu navegador: http://localhost:3000/
5. Usa el formulario de registro (en la interfaz) para crear usuarios. Login permitirá ver "Bienvenido, <usuario>".

Notas de seguridad:
- Esta es una demo simple. Para producción debes usar HTTPS, un store de sessions persistente y proteger las cookies.
- Las contraseñas se almacenan hasheadas con bcrypt pero la base SQLite y la sesión en memoria no son adecuadas para producción.

Subir a GitHub:
1. Inicializa repo y sube:
   git init
   git add .
   git commit -m "Poppy Seed - multipage + backend demo"
   gh repo create poppyseed --public --source=. --push   (o crea repo manualmente en GitHub y empuja)
