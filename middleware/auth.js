const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        // Obtener token del header Authorization
        const authHeader = req.header('Authorization');
        
        if (!authHeader) {
            return res.status(401).json({ 
                mensaje: 'Acceso denegado. Token requerido.',
                codigo: 'NO_TOKEN'
            });
        }

        // Verificar formato del token
        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                mensaje: 'Formato de token inválido. Use: Bearer <token>',
                codigo: 'INVALID_FORMAT'
            });
        }

        const token = authHeader.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ 
                mensaje: 'Token vacío.',
                codigo: 'EMPTY_TOKEN'
            });
        }

        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Buscar usuario en la base de datos
        const user = await User.findById(decoded.id).select('-contraseña');
        
        if (!user) {
            return res.status(401).json({ 
                mensaje: 'Usuario no encontrado.',
                codigo: 'USER_NOT_FOUND'
            });
        }

        if (!user.activo) {
            return res.status(401).json({ 
                mensaje: 'Usuario inactivo. Contacte al administrador.',
                codigo: 'USER_INACTIVE'
            });
        }

        // Agregar usuario a la request
        req.user = user;
        next();
        
    } catch (error) {
        console.error('Error en middleware de autenticación:', error);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                mensaje: 'Token inválido.',
                codigo: 'INVALID_TOKEN'
            });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                mensaje: 'Token expirado. Inicie sesión nuevamente.',
                codigo: 'TOKEN_EXPIRED'
            });
        }
        
        res.status(500).json({ 
            mensaje: 'Error interno del servidor.',
            codigo: 'INTERNAL_ERROR'
        });
    }
};

module.exports = auth;
