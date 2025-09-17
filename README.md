# SubastApp - Plataforma Profesional de Subastas Online

Una aplicación web completa y profesional para gestionar subastas online con autenticación robusta, dashboard avanzado, sistema de ofertas y gestión completa de usuarios.

## 🚀 Características Principales

### 🔐 Autenticación y Seguridad
- **Autenticación JWT** con tokens seguros
- **Validación robusta** en frontend y backend
- **Dos tipos de usuarios**: Vendedores y Compradores
- **Gestión de perfiles** completa
- **Cambio de contraseñas** seguro

### 🎨 Interfaz Profesional
- **Diseño moderno** con gradientes y animaciones
- **Responsive design** para todos los dispositivos
- **Dashboard interactivo** con estadísticas en tiempo real
- **Navegación intuitiva** con menús dinámicos
- **Notificaciones** y feedback visual

### 📊 Dashboard Avanzado
- **Estadísticas en tiempo real** de subastas y ganancias
- **Gráficos interactivos** con Chart.js
- **Gestión completa** de productos y ofertas
- **Historial de transacciones**
- **Sistema de reputación**

### 🔍 Búsqueda y Filtros
- **Búsqueda avanzada** por texto, categoría y precio
- **Filtros múltiples** con paginación
- **Ordenamiento** por precio, fecha, ofertas
- **Productos destacados** automáticos
- **Estadísticas de búsqueda**

### 🛡️ Validación y Esquemas
- **Validación de esquemas** robusta en frontend
- **Validación de backend** con Mongoose
- **Manejo de errores** profesional
- **Códigos de error** específicos
- **Feedback inmediato** al usuario

## 📋 Requisitos Previos

- Node.js (versión 14 o superior)
- MongoDB (local o en la nube)
- npm o yarn

## 🛠️ Instalación

1. **Clonar el repositorio** (si no lo tienes ya):
   ```bash
   git clone <tu-repositorio>
   cd subastapp
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   - El archivo `.env` ya está creado con valores por defecto
   - Asegúrate de que MongoDB esté ejecutándose en `mongodb://localhost:27017`
   - Cambia el `JWT_SECRET` por una clave más segura en producción

4. **Crear datos de prueba** (opcional):
   ```bash
   npm run seed
   ```

5. **Iniciar la aplicación**:
   ```bash
   # Modo desarrollo (con nodemon)
   npm run dev
   
   # Modo producción
   npm start
   ```

6. **Acceder a la aplicación**:
   - Abre tu navegador en: `http://localhost:3000`

## 👥 Usuarios de Prueba

Si ejecutaste `npm run seed`, puedes usar estas credenciales:

### Vendedores:
- **Email**: juan@example.com | **Contraseña**: 123456
- **Email**: maria@example.com | **Contraseña**: 123456

### Compradores:
- **Email**: carlos@example.com | **Contraseña**: 123456
- **Email**: ana@example.com | **Contraseña**: 123456

## 📱 Funcionalidades Completas

### 👨‍💼 Para Vendedores:
- ✅ **Registro e inicio de sesión** con validación robusta
- ✅ **Dashboard profesional** con estadísticas en tiempo real
- ✅ **Crear subastas** con validación de fechas y precios
- ✅ **Gestionar productos** (editar, eliminar, ver estadísticas)
- ✅ **Ver ofertas recibidas** con historial completo
- ✅ **Estadísticas avanzadas** de ventas y ganancias
- ✅ **Gráficos interactivos** de rendimiento
- ✅ **Gestión de perfil** completa
- ✅ **Cambio de contraseñas** seguro

### 👤 Para Compradores:
- ✅ **Registro e inicio de sesión** con validación
- ✅ **Explorar subastas** con filtros avanzados
- ✅ **Búsqueda inteligente** por texto, categoría y precio
- ✅ **Ver detalles completos** de productos
- ✅ **Historial de ofertas** realizadas
- ✅ **Dashboard personal** con estadísticas
- ✅ **Gestión de perfil** y configuración
- 🔄 **Sistema de ofertas** (en desarrollo)

### 🌐 Funcionalidades Generales:
- ✅ **Interfaz profesional** con diseño moderno
- ✅ **Navegación responsive** para todos los dispositivos
- ✅ **Autenticación persistente** con JWT
- ✅ **Manejo de errores** profesional
- ✅ **Notificaciones** en tiempo real
- ✅ **Estadísticas globales** de la plataforma
- ✅ **Búsqueda avanzada** con múltiples filtros
- ✅ **Paginación** y ordenamiento
- ✅ **Validación de esquemas** robusta
- ✅ **API REST** completa y documentada

## 🗂️ Estructura del Proyecto

```
subastapp/
├── config/
│   └── database.js          # Configuración avanzada de MongoDB
├── middleware/
│   └── auth.js              # Middleware de autenticación robusto
├── models/
│   ├── User.js              # Modelo de usuario con validaciones
│   └── Product.js           # Modelo de producto con esquemas
├── routes/
│   ├── auth.js              # Rutas de autenticación
│   ├── products.js          # Rutas de productos con búsqueda avanzada
│   ├── users.js             # Rutas CRUD completas de usuarios
│   └── stats.js             # Rutas de estadísticas
├── scripts/
│   └── seedData.js          # Script para datos de prueba
├── public/
│   ├── css/
│   │   └── styles.css       # Estilos profesionales con CSS moderno
│   ├── js/
│   │   └── main.js          # JavaScript modular y profesional
│   └── index.html           # Página principal con diseño moderno
├── .env                     # Variables de entorno
├── server.js                # Servidor principal con manejo de errores
├── package.json             # Dependencias y scripts
└── README.md                # Documentación completa
```

## 🔧 Scripts Disponibles

- `npm start` - Iniciar servidor en modo producción
- `npm run dev` - Iniciar servidor en modo desarrollo (con nodemon)
- `npm run seed` - Crear datos de prueba en la base de datos

## 🐛 Solución de Problemas

### MongoDB no se conecta:
1. Verifica que MongoDB esté ejecutándose: `sudo systemctl status mongod`
2. Inicia MongoDB si no está corriendo: `sudo systemctl start mongod`
3. Verifica la URL en el archivo `.env`

### Error de autenticación:
1. Verifica que el `JWT_SECRET` esté definido en `.env`
2. Limpia el localStorage del navegador
3. Reinicia el servidor

### Productos no se muestran:
1. Verifica que tengas productos creados
2. Ejecuta `npm run seed` para crear datos de prueba
3. Verifica la consola del navegador para errores

## ✨ Mejoras Implementadas

### 🎨 Diseño y UX
- **Interfaz completamente rediseñada** con tema profesional
- **Gradientes y animaciones** modernas
- **Navegación mejorada** con menús dinámicos
- **Responsive design** optimizado para móviles
- **Feedback visual** mejorado con notificaciones

### 🔧 Backend Robusto
- **Validación de esquemas** completa en frontend y backend
- **Manejo de errores** profesional con códigos específicos
- **API REST** expandida con nuevas funcionalidades
- **Búsqueda avanzada** con múltiples filtros
- **Estadísticas en tiempo real** de la plataforma

### 📊 Dashboard Profesional
- **Estadísticas interactivas** para vendedores
- **Gráficos con Chart.js** para visualización de datos
- **Gestión completa** de productos y ofertas
- **Historial de transacciones** detallado
- **Sistema de reputación** implementado

### 🛡️ Seguridad y Validación
- **Validación robusta** de formularios
- **Autenticación mejorada** con JWT
- **Manejo seguro** de contraseñas
- **Validación de permisos** granular
- **Protección contra errores** comunes

## 🚧 Próximas Funcionalidades

- [ ] Sistema de ofertas en tiempo real con WebSockets
- [ ] Notificaciones push y email
- [ ] Subida de imágenes para productos
- [ ] Sistema de pagos integrado
- [ ] Chat entre usuarios
- [ ] Panel de administración completo
- [ ] Sistema de calificaciones y reseñas
- [ ] Integración con redes sociales

## 🚀 **Inicio Rápido - Pasos para Mostrar la Aplicación**

### **Método Súper Rápido (Recomendado)**

#### **En Linux/Mac:**
```bash
# 1. Navegar al directorio del proyecto
cd /home/fabian/Escritorio/subastapp

# 2. Ejecutar script de inicio automático
./start.sh
```

#### **En Windows:**
```cmd
# 1. Navegar al directorio del proyecto
cd C:\ruta\a\tu\proyecto\subastapp

# 2. Ejecutar script de inicio automático
start.bat
```

### **Método Manual (Paso a Paso)**

#### **1. Verificar MongoDB**
```bash
# Verificar si MongoDB está corriendo
sudo systemctl status mongod

# Si no está corriendo, iniciarlo
sudo systemctl start mongod
```

#### **2. Navegar al Proyecto**
```bash
cd /home/fabian/Escritorio/subastapp
```

#### **3. Verificar Configuración**
```bash
# Verificar que existe el archivo .env
ls -la .env

# Si no existe, crearlo:
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/subastapp
JWT_SECRET=tu_jwt_secret_muy_seguro_aqui_2024
NODE_ENV=development
PORT=3000
EOF
```

#### **4. Instalar Dependencias (solo la primera vez)**
```bash
npm install
```

#### **5. Poblar Base de Datos**
```bash
npm run seed
```

#### **6. Iniciar Servidor**
```bash
npm run dev
```

#### **7. Acceder a la Aplicación**
- **URL:** `http://localhost:3000`
- **API:** `http://localhost:3000/api`

### **🔑 Credenciales de Prueba**
- **Vendedor:** `juan@example.com` / `123456`
- **Comprador:** `carlos@example.com` / `123456`

### **⏹️ Para Detener el Servidor**
Presiona `Ctrl+C` en la terminal donde está ejecutándose.

## 📝 Notas de Desarrollo

- La aplicación usa JWT para autenticación
- Los tokens expiran en 30 días
- Las contraseñas se encriptan con bcrypt
- La aplicación es responsive y funciona en móviles
- Se incluye manejo de errores robusto

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia ISC.
