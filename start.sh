#!/bin/bash

echo "🚀 Iniciando SubastApp..."

# Verificar si estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encontró package.json. Asegúrate de estar en el directorio del proyecto."
    exit 1
fi

# Verificar si MongoDB está corriendo
echo "🔍 Verificando MongoDB..."
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB no está corriendo. Iniciando..."
    sudo systemctl start mongod
    sleep 3
fi

# Verificar archivo .env
echo "🔧 Verificando configuración..."
if [ ! -f ".env" ]; then
    echo "📝 Creando archivo .env..."
    cat > .env << EOF
MONGODB_URI=mongodb://localhost:27017/subastapp
JWT_SECRET=tu_jwt_secret_muy_seguro_aqui_2024
NODE_ENV=development
PORT=3000
EOF
fi

# Verificar si node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

# Verificar si hay datos en la base de datos
echo "🗄️  Verificando datos de prueba..."
DATA_COUNT=$(node -e "
const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI).then(async () => {
    const User = require('./models/User');
    const count = await User.countDocuments();
    console.log(count);
    process.exit(0);
}).catch(() => {
    console.log('0');
    process.exit(0);
});
" 2>/dev/null)

if [ "$DATA_COUNT" -eq 0 ]; then
    echo "🌱 Poblando base de datos con datos de prueba..."
    npm run seed
fi

echo "✅ Todo listo! Iniciando servidor..."
echo "🌐 La aplicación estará disponible en: http://localhost:3000"
echo "📡 API disponible en: http://localhost:3000/api"
echo ""
echo "🔑 Credenciales de prueba:"
echo "   Vendedor: juan@example.com / 123456"
echo "   Comprador: carlos@example.com / 123456"
echo ""
echo "⏹️  Para detener el servidor presiona Ctrl+C"
echo ""

# Iniciar el servidor
npm run dev
