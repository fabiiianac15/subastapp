const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Generar JWT
const generarToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// Registro de usuario
router.post('/registro', async (req, res) => {
    try {
        const { nombre, documento, email, telefono, contraseña, tipoUsuario } = req.body;

        // Verificar si el usuario ya existe
        const usuarioExiste = await User.findOne({ 
            $or: [{ email }, { documento }] 
        });

        if (usuarioExiste) {
            return res.status(400).json({ 
                mensaje: 'El email o documento ya están registrados' 
            });
        }

        // Crear nuevo usuario
        const usuario = await User.create({
            nombre,
            documento,
            email,
            telefono,
            contraseña,
            tipoUsuario
        });

        // Generar token
        const token = generarToken(usuario._id);

        res.status(201).json({
            mensaje: 'Registro exitoso',
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                tipoUsuario: usuario.tipoUsuario
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ 
            mensaje: 'Error en el servidor',
            error: error.message 
        });
    }
});

// Login de usuario
router.post('/login', async (req, res) => {
    try {
        const { email, contraseña } = req.body;

        // Verificar si el usuario existe y está activo
        const usuario = await User.findOne({ email, activo: true });
        
        if (!usuario) {
            return res.status(401).json({ 
                mensaje: 'Credenciales inválidas' 
            });
        }

        // Verificar contraseña
        const contraseñaValida = await usuario.compararContraseña(contraseña);
        
        if (!contraseñaValida) {
            return res.status(401).json({ 
                mensaje: 'Credenciales inválidas' 
            });
        }

        // Generar token
        const token = generarToken(usuario._id);

        res.json({
            mensaje: 'Login exitoso',
            token,
            usuario: {
                id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                tipoUsuario: usuario.tipoUsuario
            }
        });

    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error en el servidor',
            error: error.message 
        });
    }
});

// Obtener perfil del usuario
router.get('/perfil', auth, async (req, res) => {
    res.json({
        usuario: {
            id: req.user._id,
            nombre: req.user.nombre,
            email: req.user.email,
            documento: req.user.documento,
            telefono: req.user.telefono,
            tipoUsuario: req.user.tipoUsuario
        }
    });
});

module.exports = router;
