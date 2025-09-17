const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Configurar opciones de conexión
        const options = {
            maxPoolSize: 10, // Mantener hasta 10 conexiones socket
            serverSelectionTimeoutMS: 5000, // Mantener intentando enviar operaciones por 5 segundos
            socketTimeoutMS: 45000, // Cerrar sockets después de 45 segundos de inactividad
        };

        const conn = await mongoose.connect(process.env.MONGODB_URI, options);
        console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
        console.log(`📊 Base de datos: ${conn.connection.name}`);
        
        // Manejar eventos de conexión
        mongoose.connection.on('error', (err) => {
            console.error('❌ Error de MongoDB:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.log('⚠️  MongoDB desconectado');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('🔄 MongoDB reconectado');
        });

        // Manejar cierre graceful
        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('🔌 Conexión a MongoDB cerrada por terminación de la aplicación');
            process.exit(0);
        });

    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error.message);
        console.error('💡 Verifica que:');
        console.error('   1. MongoDB esté ejecutándose');
        console.error('   2. La URL de conexión sea correcta en .env');
        console.error('   3. No haya problemas de red');
        process.exit(1);
    }
};

module.exports = connectDB;
