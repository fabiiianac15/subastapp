@echo off
echo 🚀 Iniciando SubastApp...

REM Verificar si estamos en el directorio correcto
if not exist "package.json" (
    echo ❌ Error: No se encontró package.json. Asegúrate de estar en el directorio del proyecto.
    pause
    exit /b 1
)

REM Verificar archivo .env
echo 🔧 Verificando configuración...
if not exist ".env" (
    echo 📝 Creando archivo .env...
    (
        echo MONGODB_URI=mongodb://localhost:27017/subastapp
        echo JWT_SECRET=tu_jwt_secret_muy_seguro_aqui_2024
        echo NODE_ENV=development
        echo PORT=3000
    ) > .env
)

REM Verificar si node_modules existe
if not exist "node_modules" (
    echo 📦 Instalando dependencias...
    npm install
)

echo ✅ Todo listo! Iniciando servidor...
echo 🌐 La aplicación estará disponible en: http://localhost:3000
echo 📡 API disponible en: http://localhost:3000/api
echo.
echo 🔑 Credenciales de prueba:
echo    Vendedor: juan@example.com / 123456
echo    Comprador: carlos@example.com / 123456
echo.
echo ⏹️  Para detener el servidor presiona Ctrl+C
echo.

REM Iniciar el servidor
npm run dev
