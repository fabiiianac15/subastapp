const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const router = express.Router();

// Obtener estadísticas generales de la plataforma
router.get('/', async (req, res) => {
    try {
        // Contar usuarios activos
        const totalUsuarios = await User.countDocuments({ activo: true });
        
        // Contar productos en subasta
        const totalProductos = await Product.countDocuments({ estado: 'en_subasta' });
        
        // Contar total de ofertas
        const productosConOfertas = await Product.find({ 'ofertas.0': { $exists: true } });
        const totalOfertas = productosConOfertas.reduce((total, producto) => {
            return total + producto.ofertas.length;
        }, 0);
        
        // Calcular valor total de productos en subasta
        const productos = await Product.find({ estado: 'en_subasta' });
        const valorTotal = productos.reduce((total, producto) => {
            if (producto.ofertas.length > 0) {
                const ofertaMasAlta = Math.max(...producto.ofertas.map(o => o.monto));
                return total + ofertaMasAlta;
            }
            return total + producto.precioBase;
        }, 0);
        
        // Estadísticas por categoría
        const categorias = await Product.aggregate([
            { $match: { estado: 'en_subasta' } },
            { $group: { _id: '$categoria', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        
        // Usuarios por tipo
        const usuariosPorTipo = await User.aggregate([
            { $match: { activo: true } },
            { $group: { _id: '$tipoUsuario', count: { $sum: 1 } } }
        ]);
        
        res.json({
            mensaje: 'Estadísticas obtenidas correctamente',
            estadisticas: {
                usuarios: totalUsuarios,
                productos: totalProductos,
                ofertas: totalOfertas,
                valorTotal: valorTotal,
                categorias: categorias,
                usuariosPorTipo: usuariosPorTipo
            }
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener estadísticas',
            error: error.message 
        });
    }
});

// Obtener estadísticas de productos destacados
router.get('/destacados', async (req, res) => {
    try {
        // Obtener productos con más ofertas
        const productosDestacados = await Product.find({ 
            estado: 'en_subasta',
            'ofertas.0': { $exists: true }
        })
        .populate('vendedor', 'nombre email')
        .sort({ 'ofertas': -1 })
        .limit(6);
        
        res.json({
            mensaje: 'Productos destacados obtenidos correctamente',
            productos: productosDestacados
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener productos destacados',
            error: error.message 
        });
    }
});

module.exports = router;
