# 🚀 INICIO RÁPIDO - SubastApp

## ⚡ **Para Mostrar la Aplicación (Método Más Rápido)**

### **1. Abrir Terminal**
```bash
cd /home/fabian/Escritorio/subastapp
```

### **2. Ejecutar Script Automático**
```bash
./start.sh
```

**¡Eso es todo!** 🎉

---

## 📋 **Pasos Manuales (Si el Script No Funciona)**

### **1. Verificar MongoDB**
```bash
sudo systemctl start mongod
```

### **2. Navegar al Proyecto**
```bash
cd /home/fabian/Escritorio/subastapp
```

### **3. Verificar .env**
```bash
# Si no existe, crearlo:
cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/subastapp
JWT_SECRET=tu_jwt_secret_muy_seguro_aqui_2024
NODE_ENV=development
PORT=3000
EOF
```

### **4. Instalar Dependencias (solo primera vez)**
```bash
npm install
```

### **5. Poblar Base de Datos**
```bash
npm run seed
```

### **6. Iniciar Servidor**
```bash
npm run dev
```

### **7. Abrir Navegador**
- **URL:** http://localhost:3000

---

## 🔑 **Credenciales de Prueba**

### **Vendedores:**
- **Email:** `juan@example.com` | **Contraseña:** `123456`
- **Email:** `maria@example.com` | **Contraseña:** `123456`

### **Compradores:**
- **Email:** `carlos@example.com` | **Contraseña:** `123456`
- **Email:** `ana@example.com` | **Contraseña:** `123456`

---

## 🎯 **Funcionalidades para Demostrar**

### **Como Vendedor:**
1. ✅ Iniciar sesión con `juan@example.com`
2. ✅ Ir a "Mi Dashboard" para ver estadísticas
3. ✅ Crear una nueva subasta
4. ✅ Ver y gestionar productos existentes
5. ✅ Actualizar perfil de usuario

### **Como Comprador:**
1. ✅ Iniciar sesión con `carlos@example.com`
2. ✅ Explorar subastas activas
3. ✅ Usar filtros de búsqueda
4. ✅ Ver detalles de productos
5. ✅ Ver historial de ofertas

### **Funcionalidades Generales:**
1. ✅ Diseño responsive (probar en móvil)
2. ✅ Navegación intuitiva
3. ✅ Validación de formularios
4. ✅ Notificaciones y feedback
5. ✅ Estadísticas en tiempo real

---

## ⏹️ **Para Detener el Servidor**
Presiona `Ctrl+C` en la terminal

---

## 🆘 **Solución de Problemas**

### **Error de MongoDB:**
```bash
sudo systemctl start mongod
```

### **Error de Puerto en Uso:**
```bash
# Matar proceso en puerto 3000
sudo lsof -ti:3000 | xargs kill -9
```

### **Error de Permisos:**
```bash
chmod +x start.sh
```

### **Reinstalar Dependencias:**
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📱 **URLs Importantes**

- **Aplicación:** http://localhost:3000
- **API:** http://localhost:3000/api
- **Estadísticas:** http://localhost:3000/api/stats
- **Test API:** http://localhost:3000/api/test

---

**¡Tu aplicación SubastApp está lista para impresionar! 🎊**

