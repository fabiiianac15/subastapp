require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Conectado a MongoDB');
    } catch (error) {
        console.error('❌ Error conectando a MongoDB:', error);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        // Limpiar datos existentes
        await User.deleteMany({});
        await Product.deleteMany({});
        console.log('🧹 Datos existentes eliminados');

        // Crear usuarios de prueba
        const usuarios = [
            {
                nombre: 'Juan Pérez',
                documento: '12345678',
                email: 'juan@example.com',
                telefono: '3001234567',
                contraseña: '123456',
                tipoUsuario: 'vendedor'
            },
            {
                nombre: 'María García',
                documento: '87654321',
                email: 'maria@example.com',
                telefono: '3007654321',
                contraseña: '123456',
                tipoUsuario: 'vendedor'
            },
            {
                nombre: 'Carlos López',
                documento: '11223344',
                email: 'carlos@example.com',
                telefono: '3001122334',
                contraseña: '123456',
                tipoUsuario: 'comprador'
            },
            {
                nombre: 'Ana Martínez',
                documento: '44332211',
                email: 'ana@example.com',
                telefono: '3004433221',
                contraseña: '123456',
                tipoUsuario: 'comprador'
            }
        ];

        const usuariosCreados = await User.insertMany(usuarios);
        console.log(`👥 ${usuariosCreados.length} usuarios creados`);

        // Crear productos de prueba
        const ahora = new Date();
        const productos = [
            {
                nombre: 'iPhone 14 Pro',
                descripcion: 'iPhone 14 Pro en excelente estado, con caja y accesorios originales. Pantalla de 6.1 pulgadas, cámara de 48MP.',
                categoria: 'electronica',
                precioBase: 2500000,
                incrementoMinimo: 50000,
                tiempoInicio: new Date(ahora.getTime() + 60000), // 1 minuto en el futuro
                tiempoFin: new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 días
                tipoSubasta: 'publica',
                estado: 'en_subasta',
                vendedor: usuariosCreados[0]._id
            },
            {
                nombre: 'Sofá 3 Puestos',
                descripcion: 'Sofá moderno de 3 puestos, color gris, tela resistente. Perfecto estado, solo 6 meses de uso.',
                categoria: 'hogar',
                precioBase: 800000,
                incrementoMinimo: 20000,
                tiempoInicio: new Date(ahora.getTime() + 2 * 60 * 60 * 1000), // 2 horas en el futuro
                tiempoFin: new Date(ahora.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 días
                tipoSubasta: 'publica',
                estado: 'en_subasta',
                vendedor: usuariosCreados[1]._id
            },
            {
                nombre: 'Bicicleta de Montaña',
                descripcion: 'Bicicleta de montaña Trek, 21 velocidades, frenos de disco. Ideal para senderos y ciudad.',
                categoria: 'deportes',
                precioBase: 1200000,
                incrementoMinimo: 30000,
                tiempoInicio: new Date(ahora.getTime() + 30 * 60 * 1000), // 30 minutos en el futuro
                tiempoFin: new Date(ahora.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 días
                tipoSubasta: 'publica',
                estado: 'en_subasta',
                vendedor: usuariosCreados[0]._id
            },
            {
                nombre: 'Colección de Libros',
                descripcion: 'Colección de 15 libros de literatura clásica, incluye obras de García Márquez, Vargas Llosa y otros.',
                categoria: 'libros',
                precioBase: 150000,
                incrementoMinimo: 5000,
                tiempoInicio: new Date(ahora.getTime() + 4 * 60 * 60 * 1000), // 4 horas en el futuro
                tiempoFin: new Date(ahora.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 días
                tipoSubasta: 'publica',
                estado: 'en_subasta',
                vendedor: usuariosCreados[1]._id
            },
            {
                nombre: 'Laptop Gaming',
                descripcion: 'Laptop ASUS ROG, Intel i7, 16GB RAM, GTX 1660 Ti, SSD 512GB. Perfecta para gaming y trabajo.',
                categoria: 'electronica',
                precioBase: 3200000,
                incrementoMinimo: 100000,
                tiempoInicio: new Date(ahora.getTime() + 6 * 60 * 60 * 1000), // 6 horas en el futuro
                tiempoFin: new Date(ahora.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 días
                tipoSubasta: 'publica',
                estado: 'en_subasta',
                vendedor: usuariosCreados[0]._id
            }
        ];

        const productosCreados = await Product.insertMany(productos);
        console.log(`📦 ${productosCreados.length} productos creados`);

        // Agregar algunas ofertas de prueba
        const productosConOfertas = await Product.find({ estado: 'en_subasta' }).limit(3);
        
        for (let i = 0; i < productosConOfertas.length; i++) {
            const producto = productosConOfertas[i];
            const comprador = usuariosCreados[2 + (i % 2)]; // Alternar entre compradores
            
            // Agregar 2-3 ofertas por producto
            const numOfertas = Math.floor(Math.random() * 2) + 2;
            
            for (let j = 0; j < numOfertas; j++) {
                const montoOferta = producto.precioBase + (j + 1) * producto.incrementoMinimo;
                
                producto.ofertas.push({
                    comprador: comprador._id,
                    monto: montoOferta,
                    fecha: new Date(ahora.getTime() - (numOfertas - j) * 60 * 60 * 1000), // Ofertas en el pasado
                    comentario: `Oferta ${j + 1} - Excelente producto`
                });
            }
            
            await producto.save();
        }

        console.log('💰 Ofertas de prueba agregadas');
        console.log('✅ Datos de prueba creados exitosamente');
        
        // Mostrar resumen
        console.log('\n📊 Resumen de datos creados:');
        console.log(`👥 Usuarios: ${usuariosCreados.length}`);
        console.log(`📦 Productos: ${productosCreados.length}`);
        console.log(`💰 Productos con ofertas: ${productosConOfertas.length}`);
        
        console.log('\n🔑 Credenciales de prueba:');
        console.log('Vendedor 1: juan@example.com / 123456');
        console.log('Vendedor 2: maria@example.com / 123456');
        console.log('Comprador 1: carlos@example.com / 123456');
        console.log('Comprador 2: ana@example.com / 123456');

    } catch (error) {
        console.error('❌ Error creando datos de prueba:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Conexión cerrada');
        process.exit(0);
    }
};

// Ejecutar el script
connectDB().then(() => {
    seedData();
});
