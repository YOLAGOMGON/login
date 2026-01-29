# Sistema de Gestión de Pedidos - Módulo de Login

Sistema web de gestión de pedidos para restaurante. Este proyecto incluye únicamente el módulo de **Login** con autenticación simulada usando JSON Server.

## 🚀 Características del Login

- ✅ Validación de credenciales contra API (JSON Server)
- ✅ Manejo de roles (admin/user)
- ✅ Persistencia de sesión con LocalStorage
- ✅ Redirección automática según rol
- ✅ Interfaz moderna con Bootstrap 5
- ✅ Validación de formularios
- ✅ Mostrar/ocultar contraseña
- ✅ Mensajes de error y éxito
- ✅ Diseño responsivo

## 📋 Requisitos Previos

- Node.js (v14 o superior)
- npm (v6 o superior)

## 🛠️ Instalación

1. Instala las dependencias:
```bash
npm install
```

## ▶️ Ejecución

**IMPORTANTE:** No abras `index.html` directamente desde el sistema de archivos. Debes usar un servidor HTTP local.

### Opción 1: Usar el servidor HTTP incluido (Recomendado)

1. Inicia el servidor JSON Server (en una terminal):
```bash
npm start
```

2. En otra terminal, inicia el servidor HTTP:
```bash
npm run serve
```

3. Abre tu navegador en: `http://localhost:8080`

### Opción 2: Usar Live Server (VS Code)

1. Instala la extensión "Live Server" en VS Code
2. Inicia el servidor JSON Server:
```bash
npm start
```
3. Haz clic derecho en `index.html` y selecciona "Open with Live Server"

### Opción 3: Usar Python (si tienes Python instalado)

1. Inicia el servidor JSON Server:
```bash
npm start
```

2. En otra terminal, ejecuta:
```bash
# Python 3
python -m http.server 8080

# O Python 2
python -m SimpleHTTPServer 8080
```

3. Abre tu navegador en: `http://localhost:8080`

## 👤 Credenciales de Prueba

### Administrador
- **Email:** admin@restaurante.com
- **Contraseña:** admin123

### Usuario
- **Email:** usuario@test.com
- **Contraseña:** user123

## 📁 Estructura del Proyecto

```
prueba/
├── index.html          # Página de login
├── css/
│   └── styles.css      # Estilos personalizados
├── js/
│   ├── auth.js         # Módulo de autenticación
│   └── login.js        # Lógica del formulario de login
├── db.json             # Base de datos simulada (JSON Server)
├── package.json        # Configuración y dependencias
└── README.md           # Este archivo
```

## 🔐 Funcionalidades de Autenticación

### Módulo `auth.js`

Proporciona las siguientes funciones:

- `login(email, password)` - Inicia sesión con credenciales
- `logout()` - Cierra sesión y redirige al login
- `getSession()` - Obtiene la sesión actual
- `isAuthenticated()` - Verifica si hay sesión activa
- `getUserRole()` - Obtiene el rol del usuario actual
- `redirectByRole(role)` - Redirige según el rol
- `protectRoute(requiredRole, redirectPath)` - Protege rutas por rol

### Flujo de Autenticación

1. Usuario ingresa email y contraseña
2. Se valida contra la API (JSON Server)
3. Si es válido, se guarda la sesión en LocalStorage
4. Se redirige según el rol:
   - **Admin** → `admin/dashboard.html`
   - **User** → `user/menu.html`

## 🔒 Seguridad

- Las contraseñas se validan contra la base de datos
- La sesión se almacena en LocalStorage (sin contraseña)
- Validación de formularios en cliente
- Protección de rutas por rol (preparado para implementar)

## 📝 Notas

- Este es solo el módulo de login. Las páginas de destino (dashboard admin, menú usuario) deben ser creadas posteriormente.
- El sistema usa JSON Server para simular una API REST.
- Las sesiones persisten en LocalStorage del navegador.

## 🐛 Solución de Problemas

### Error: "Not allowed to load local resource: file:///..."
**Solución:** Este error ocurre cuando abres el HTML directamente desde el sistema de archivos. Debes usar un servidor HTTP local:
- Usa `npm run serve` para iniciar el servidor HTTP incluido
- O usa Live Server en VS Code
- O usa un servidor HTTP de Python
- Luego accede a `http://localhost:8080` (o el puerto que uses)

### El servidor no inicia
- Verifica que el puerto 3000 (JSON Server) o 8080 (HTTP Server) no estén en uso
- Asegúrate de tener Node.js instalado
- Cierra otros procesos que puedan estar usando esos puertos

### Error al validar credenciales
- Verifica que JSON Server esté corriendo en `http://localhost:3000`
- Revisa la consola del navegador para más detalles
- Asegúrate de que `db.json` tenga los usuarios de prueba

### No redirige después del login
- Verifica que las páginas de destino existan (`admin/dashboard.html` y `user/menu.html`)
- Revisa la consola del navegador para errores
- Asegúrate de estar usando un servidor HTTP (no abrir archivos directamente)

## 📄 Licencia

Este proyecto es parte de un simulacro de prueba de desempeño.

