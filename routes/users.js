const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const router = express.Router();

// Obtener perfil del usuario autenticado
router.get('/perfil', auth, async (req, res) => {
    try {
        res.json({
            mensaje: 'Perfil obtenido correctamente',
            usuario: {
                id: req.user._id,
                nombre: req.user.nombre,
                email: req.user.email,
                documento: req.user.documento,
                telefono: req.user.telefono,
                tipoUsuario: req.user.tipoUsuario,
                activo: req.user.activo,
                createdAt: req.user.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener perfil',
            error: error.message 
        });
    }
});

// Actualizar perfil del usuario autenticado
router.put('/perfil', auth, async (req, res) => {
    try {
        const { nombre, email, telefono } = req.body;
        
        // Validar datos
        if (!nombre || nombre.trim().length < 2) {
            return res.status(400).json({ 
                mensaje: 'El nombre debe tener al menos 2 caracteres' 
            });
        }
        
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ 
                mensaje: 'Ingrese un email válido' 
            });
        }
        
        if (!telefono || telefono.trim().length < 7) {
            return res.status(400).json({ 
                mensaje: 'Ingrese un teléfono válido' 
            });
        }
        
        // Verificar si el email ya existe en otro usuario
        const emailExiste = await User.findOne({ 
            email: email.toLowerCase(),
            _id: { $ne: req.user._id }
        });
        
        if (emailExiste) {
            return res.status(400).json({ 
                mensaje: 'El email ya está registrado por otro usuario' 
            });
        }
        
        // Actualizar usuario
        const usuarioActualizado = await User.findByIdAndUpdate(
            req.user._id,
            { 
                nombre: nombre.trim(),
                email: email.toLowerCase().trim(),
                telefono: telefono.trim()
            },
            { new: true, runValidators: true }
        ).select('-contraseña');
        
        res.json({
            mensaje: 'Perfil actualizado correctamente',
            usuario: usuarioActualizado
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al actualizar perfil',
            error: error.message 
        });
    }
});

// Cambiar contraseña
router.put('/cambiar-password', auth, async (req, res) => {
    try {
        const { passwordActual, passwordNueva, passwordConfirmar } = req.body;
        
        // Validar datos
        if (!passwordActual || !passwordNueva || !passwordConfirmar) {
            return res.status(400).json({ 
                mensaje: 'Todos los campos son obligatorios' 
            });
        }
        
        if (passwordNueva !== passwordConfirmar) {
            return res.status(400).json({ 
                mensaje: 'Las contraseñas no coinciden' 
            });
        }
        
        if (passwordNueva.length < 6) {
            return res.status(400).json({ 
                mensaje: 'La nueva contraseña debe tener al menos 6 caracteres' 
            });
        }
        
        // Obtener usuario con contraseña
        const usuario = await User.findById(req.user._id);
        
        // Verificar contraseña actual
        const contraseñaValida = await usuario.compararContraseña(passwordActual);
        
        if (!contraseñaValida) {
            return res.status(400).json({ 
                mensaje: 'La contraseña actual es incorrecta' 
            });
        }
        
        // Actualizar contraseña
        usuario.contraseña = passwordNueva;
        await usuario.save();
        
        res.json({
            mensaje: 'Contraseña cambiada correctamente'
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al cambiar contraseña',
            error: error.message 
        });
    }
});

// Obtener estadísticas del usuario
router.get('/estadisticas', auth, async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Estadísticas de productos (para vendedores)
        const productos = await Product.find({ vendedor: userId });
        const productosActivos = productos.filter(p => p.estado === 'en_subasta').length;
        const productosVendidos = productos.filter(p => p.estado === 'vendido').length;
        
        // Calcular ganancias totales
        const ganancias = productos.reduce((total, producto) => {
            if (producto.ofertas.length > 0) {
                const ofertaMasAlta = Math.max(...producto.ofertas.map(o => o.monto));
                return total + ofertaMasAlta;
            }
            return total;
        }, 0);
        
        // Estadísticas de ofertas (para compradores)
        const ofertas = await Product.find({ 
            'ofertas.comprador': userId 
        });
        
        const totalOfertas = ofertas.reduce((total, producto) => {
            return total + producto.ofertas.filter(o => o.comprador.toString() === userId.toString()).length;
        }, 0);
        
        res.json({
            mensaje: 'Estadísticas obtenidas correctamente',
            estadisticas: {
                productos: {
                    total: productos.length,
                    activos: productosActivos,
                    vendidos: productosVendidos
                },
                ganancias: ganancias,
                ofertas: totalOfertas,
                reputacion: 4.8 // Placeholder
            }
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener estadísticas',
            error: error.message 
        });
    }
});

// Obtener historial de ofertas del usuario
router.get('/ofertas', auth, async (req, res) => {
    try {
        const userId = req.user._id;
        
        const productos = await Product.find({ 
            'ofertas.comprador': userId 
        }).populate('vendedor', 'nombre email');
        
        const ofertas = [];
        
        productos.forEach(producto => {
            const ofertasUsuario = producto.ofertas.filter(
                oferta => oferta.comprador.toString() === userId.toString()
            );
            
            ofertasUsuario.forEach(oferta => {
                ofertas.push({
                    id: oferta._id,
                    monto: oferta.monto,
                    fecha: oferta.fecha,
                    comentario: oferta.comentario,
                    producto: {
                        id: producto._id,
                        nombre: producto.nombre,
                        imagen: producto.imagenes?.[0]?.url || null
                    },
                    vendedor: producto.vendedor,
                    estado: producto.estado
                });
            });
        });
        
        // Ordenar por fecha descendente
        ofertas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
        
        res.json({
            mensaje: 'Ofertas obtenidas correctamente',
            ofertas
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener ofertas',
            error: error.message 
        });
    }
});

// Desactivar cuenta (soft delete)
router.put('/desactivar', auth, async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { activo: false });
        
        res.json({
            mensaje: 'Cuenta desactivada correctamente'
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al desactivar cuenta',
            error: error.message 
        });
    }
});

// Obtener todos los usuarios (solo para administradores)
router.get('/', auth, async (req, res) => {
    try {
        // Verificar si es administrador (puedes agregar un campo admin al modelo User)
        // Por ahora, solo permitir a vendedores ver la lista
        if (req.user.tipoUsuario !== 'vendedor') {
            return res.status(403).json({ 
                mensaje: 'No tienes permisos para acceder a esta información' 
            });
        }
        
        const { page = 1, limit = 10, tipoUsuario, activo } = req.query;
        
        const filtros = {};
        if (tipoUsuario) filtros.tipoUsuario = tipoUsuario;
        if (activo !== undefined) filtros.activo = activo === 'true';
        
        const usuarios = await User.find(filtros)
            .select('-contraseña')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await User.countDocuments(filtros);
        
        res.json({
            mensaje: 'Usuarios obtenidos correctamente',
            usuarios,
            totalPaginas: Math.ceil(total / limit),
            paginaActual: page,
            total
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener usuarios',
            error: error.message 
        });
    }
});

// Obtener usuario por ID (solo para administradores)
router.get('/:id', auth, async (req, res) => {
    try {
        // Verificar permisos
        if (req.user.tipoUsuario !== 'vendedor' && req.user._id.toString() !== req.params.id) {
            return res.status(403).json({ 
                mensaje: 'No tienes permisos para acceder a esta información' 
            });
        }
        
        const usuario = await User.findById(req.params.id).select('-contraseña');
        
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        
        res.json({
            mensaje: 'Usuario obtenido correctamente',
            usuario
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener usuario',
            error: error.message 
        });
    }
});

// Actualizar usuario por ID (solo para administradores)
router.put('/:id', auth, async (req, res) => {
    try {
        // Verificar permisos
        if (req.user.tipoUsuario !== 'vendedor' && req.user._id.toString() !== req.params.id) {
            return res.status(403).json({ 
                mensaje: 'No tienes permisos para modificar este usuario' 
            });
        }
        
        const { nombre, email, telefono, tipoUsuario, activo } = req.body;
        
        const datosActualizacion = {};
        if (nombre) datosActualizacion.nombre = nombre.trim();
        if (email) datosActualizacion.email = email.toLowerCase().trim();
        if (telefono) datosActualizacion.telefono = telefono.trim();
        if (tipoUsuario) datosActualizacion.tipoUsuario = tipoUsuario;
        if (activo !== undefined) datosActualizacion.activo = activo;
        
        const usuario = await User.findByIdAndUpdate(
            req.params.id,
            datosActualizacion,
            { new: true, runValidators: true }
        ).select('-contraseña');
        
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        
        res.json({
            mensaje: 'Usuario actualizado correctamente',
            usuario
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al actualizar usuario',
            error: error.message 
        });
    }
});

// Eliminar usuario (solo para administradores)
router.delete('/:id', auth, async (req, res) => {
    try {
        // Verificar permisos
        if (req.user.tipoUsuario !== 'vendedor') {
            return res.status(403).json({ 
                mensaje: 'No tienes permisos para eliminar usuarios' 
            });
        }
        
        // No permitir auto-eliminación
        if (req.user._id.toString() === req.params.id) {
            return res.status(400).json({ 
                mensaje: 'No puedes eliminar tu propia cuenta' 
            });
        }
        
        const usuario = await User.findByIdAndDelete(req.params.id);
        
        if (!usuario) {
            return res.status(404).json({ mensaje: 'Usuario no encontrado' });
        }
        
        res.json({
            mensaje: 'Usuario eliminado correctamente'
        });
        
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al eliminar usuario',
            error: error.message 
        });
    }
});

module.exports = router;