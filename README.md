# GRAVECROWN

Roguelike deckbuilder por turnos de estetica grimdark ambientado en una Europa que nunca existio. Una torre-cripta infinita generada por semilla donde cada tramo cambia de bioma, enemigos y maldiciones.

## Caracteristicas tecnicas

- **Backend**: Node.js puro en CommonJS (`app.js`), compatible con Node 18, 20, 22 y 24, sin dependencias npm obligatorias.
- **Almacenamiento autodetectado (`lib/db.js`)**:
  - En Node 22.5+ usa `node:sqlite` integrado con tablas e indices creados automaticamente.
  - En versiones anteriores (Node 18/20) o si se fija `DB_ENGINE=json`, usa un almacen JSON con escrituras atomicas (temporal + rename), cola contra carreras e indices en memoria.
  - Migracion automatica de una sola vez desde archivos JSON hacia SQLite al actualizar de Node.
- **Cliente**: HTML5, CSS y JavaScript vanilla en modulos ES (`public/`), audio procedural Web Audio API e iconos/ilustraciones SVG inline sin imagenes externas ni emojis.

---

## Despliegue paso a paso en Dinahosting (Hosting Node.js compartido con Passenger)

Sigue estos pasos en orden para subir y poner en marcha GRAVECROWN sin modificar codigo:

### 1. Habilitar Node.js en el Panel de Control de Dinahosting
1. Entra en tu Panel de Control de Dinahosting y abre la gestion del hosting de tu dominio.
2. Ve a **Aplicaciones / Node.js** y activa Node.js para el dominio o subdominio elegido.
3. Crea la aplicacion indicando el directorio raiz de la aplicacion (por ejemplo `/home/tu_usuario/gravecrown`).

### 2. Comprobar la version de Node.js
- Comprueba la version disponible en tu plan desde el panel o por SSH (`node -v`).
- Si tu plan ofrece Node 22.5 o superior, el backend elegira automaticamente el motor **sqlite** (`node:sqlite`).
- Si la version del panel es antigua (Node 18 o 20), puedes instalar/seleccionar una version personalizada siguiendo la guia de Dinahosting o **dejar que el backend use automaticamente el almacen JSON atomico**, que funciona sin configuracion extra.

### 3. Subir archivos por SFTP (sin `node_modules` ni `data`)
Sube por SFTP (FileZilla o similar) los siguientes directorios y archivos al directorio raiz de tu aplicacion:
- `package.json`
- `app.js`
- `lib/`
- `public/`
- `scripts/`
- `.env.example` (renombralo a `.env` en el servidor si quieres fijar variables por archivo)

**No subas** carpetas locales `data/` ni `node_modules/` (el proyecto no necesita paquetes externos).

### 4. Indicar `app.js` como archivo de arranque
En la configuracion de la aplicacion Node.js del panel de Dinahosting:
- Archivo de inicio (Startup file): `app.js`
- El servidor escucha automaticamente en `process.env.PORT || 3000`, compatible con Passenger.

### 5. Configurar `DATA_DIR` fuera de `public/`
Crea una carpeta persistente fuera de `public/` (por ejemplo `/home/tu_usuario/gravecrown_data`) con permisos de escritura para tu usuario.
Fija en las variables de entorno del panel o en `.env`:
```env
DATA_DIR=/home/tu_usuario/gravecrown_data
TRUST_PROXY=1
DB_ENGINE=auto
```
**Importante:** Si `DATA_DIR` apunta dentro de `public/`, el servidor abortara por seguridad para no exponer datos ni claves.

### 6. Reiniciar y verificar `/api/health`
1. Pulsa **Reiniciar aplicacion** en el panel de Dinahosting.
2. Abre `https://tudominio.com/api/health` en el navegador.
3. Debes recibir un JSON similar a:
   ```json
   {
     "ok": true,
     "engine": "sqlite",
     "nodeVersion": "v22.x.x",
     "writable": true,
     "uptime": 4
   }
   ```
   Si `engine` es `"json"` y `writable` es `true`, el juego tambien funciona al 100%.

### 7. Activar HTTPS obligatorio (Let's Encrypt)
Dado que las cuentas opcionales envian contrasenas al registrarse o iniciar sesion:
1. Ve a **Seguridad / Certificados SSL** en el Panel de Control de Dinahosting.
2. Activa el certificado **Let's Encrypt** gratuito para tu dominio.
3. Activa la redireccion automatica de HTTP a HTTPS.

### 8. Programar copias de seguridad y descarga por SFTP
El proyecto incluye `scripts/backup.js`, que crea copias fechadas en `DATA_DIR/backups/backup-YYYY-MM-DD-HHMMSS/` y conserva automaticamente las ultimas 14.
1. En el Panel de Dinahosting abre **Tareas programadas (Cron)**.
2. Crea una tarea diaria (por ejemplo a las 04:00):
   ```bash
   /usr/bin/node /home/tu_usuario/gravecrown/scripts/backup.js
   ```
   (Ajusta la ruta del binario `node` si usas una version personalizada).
3. Periodicamante, conectate por SFTP y descarga la carpeta `/home/tu_usuario/gravecrown_data/backups/` a tu equipo.

### 9. Problemas frecuentes en Dinahosting
- **La aplicacion no arranca**: Verifica que el archivo de arranque sea exactamente `app.js`, que `package.json` no tenga `"type": "module"` y que no hayas subido errores de sintaxis en `.env`.
- **Error 502 Bad Gateway**: Suele ocurrir si el proceso fallo al arrancar. Revisa los logs de Node/Passenger en el panel; causa comun: fijar `DATA_DIR` dentro de `public/` o usar un `PORT` bloqueado en `.env` (en Dinahosting deja que Passenger inyecte `PORT` o no lo fuerces en `.env` si el panel lo gestiona).
- **Faltan permisos de escritura (`writable: false`)**: El servidor arranca igual en modo invitado para no caer, pero no guarda cuentas en servidor. Comprueba permisos `750` o `755` en `DATA_DIR`.
- **Los datos desaparecen al redesplegar**: Asegurate de que `DATA_DIR` apunta a una ruta fuera de la carpeta que sobreescribes por SFTP (ejemplo `/home/tu_usuario/gravecrown_data`) y no dentro de `gravecrown/`.
- **Version de Node incorrecta**: Si `DB_ENGINE=sqlite` falla en Node 18/20, cambia a `DB_ENGINE=auto` o `DB_ENGINE=json` para usar el almacen JSON atomico.

---

## Despliegue alternativo en VPS (pm2 o systemd)

### Con `pm2`
```bash
cp .env.example .env
# Edita .env con DATA_DIR fuera de public/ y TRUST_PROXY=1 detras de Nginx
pm2 start app.js --name gravecrown
pm2 save
```

### Con `systemd`
```ini
[Unit]
Description=GRAVECROWN Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/gravecrown
EnvironmentFile=/opt/gravecrown/.env
ExecStart=/usr/bin/node /opt/gravecrown/app.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Configura Nginx o Caddy delante con TLS (Let's Encrypt) haciendo `proxy_pass http://127.0.0.1:3000` y pasando `X-Forwarded-For`.

### Opcion Docker (no usada en Dinahosting)
En `extras/Dockerfile` hay una imagen opcional para despliegues propios en contenedores. No debe usarse en Dinahosting compartido.

---

## Ejecucion local
```bash
npm start
```
Abre `http://localhost:3000`.
