const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre del producto es obligatorio'],
        trim: true,
        maxlength: [50, 'El nombre no puede exceder 50 caracteres']
    },
    descripcion: {
        type: String,
        required: [true, 'La descripción es obligatoria'],
        trim: true,
        maxlength: [255, 'La descripción no puede exceder 255 caracteres']
    },
    categoria: {
        type: String,
        required: [true, 'La categoría es obligatoria'],
        enum: ['electronica', 'hogar', 'ropa', 'deportes', 'libros', 'arte', 'vehiculos', 'otros']
    },
    precioBase: {
        type: Number,
        required: [true, 'El precio base es obligatorio'],
        min: [1, 'El precio base debe ser mayor a 0']
    },
    incrementoMinimo: {
        type: Number,
        default: function() {
            return this.precioBase * 0.05; // 5% del precio base
        },
        min: [1, 'El incremento mínimo debe ser mayor a 0']
    },
    tiempoInicio: {
        type: Date,
        required: [true, 'La fecha de inicio es obligatoria']
    },
    tiempoFin: {
        type: Date,
        required: [true, 'La fecha de fin es obligatoria'],
        validate: {
            validator: function(v) {
                return v > this.tiempoInicio;
            },
            message: 'La fecha de fin debe ser posterior a la fecha de inicio'
        }
    },
    tipoSubasta: {
        type: String,
        enum: ['publica', 'privada'],
        required: [true, 'El tipo de subasta es obligatorio'],
        default: 'publica'
    },
    estado: {
        type: String,
        enum: ['borrador', 'en_subasta', 'vendido', 'cancelado'],
        default: 'borrador'
    },
    vendedor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    imagenes: [{
        url: String,
        alt: String
    }],
    ofertas: [{
        comprador: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        monto: {
            type: Number,
            required: true,
            min: [1, 'El monto debe ser mayor a 0']
        },
        fecha: {
            type: Date,
            default: Date.now
        },
        comentario: {
            type: String,
            maxlength: [200, 'El comentario no puede exceder 200 caracteres']
        }
    }],
    ganador: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    montoFinal: {
        type: Number,
        min: 0
    }
}, {
    timestamps: true
});

// Índices para optimizar búsquedas
productSchema.index({ vendedor: 1, estado: 1 });
productSchema.index({ categoria: 1, estado: 1 });
productSchema.index({ tiempoFin: 1, estado: 1 });
productSchema.index({ 'ofertas.comprador': 1 });

// Método para obtener la oferta más alta
productSchema.methods.obtenerOfertaMasAlta = function() {
    if (this.ofertas.length === 0) return this.precioBase;
    
    return Math.max(...this.ofertas.map(oferta => oferta.monto));
};

// Método para verificar si el usuario puede ofertar
productSchema.methods.puedeOfertar = function(usuarioId) {
    // No puede ofertar en su propio producto
    if (this.vendedor.toString() === usuarioId.toString()) {
        return { puede: false, mensaje: 'No puedes ofertar en tu propio producto' };
    }
    
    // Debe estar en subasta
    if (this.estado !== 'en_subasta') {
        return { puede: false, mensaje: 'El producto no está disponible para ofertar' };
    }
    
    // Verificar si la subasta está activa
    const ahora = new Date();
    if (ahora < this.tiempoInicio || ahora > this.tiempoFin) {
        return { puede: false, mensaje: 'La subasta no está activa' };
    }
    
    return { puede: true };
};

// Middleware para cancelar productos sin ofertas después de 30 días
productSchema.statics.cancelarProductosSinOfertas = async function() {
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);
    
    const result = await this.updateMany(
        {
            estado: 'en_subasta',
            ofertas: { $size: 0 },
            createdAt: { $lte: hace30Dias }
        },
        { estado: 'cancelado' }
    );
    
    return result;
};

module.exports = mongoose.model('Product', productSchema);
