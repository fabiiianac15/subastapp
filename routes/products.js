// ...existing code...
const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const upload = require('../middleware/upload');
const path = require('path');
const router = express.Router();

// Obtener todos los productos públicos
router.get('/', async (req, res) => {
    try {
        const { 
            categoria, 
            estado, 
            page = 1, 
            limit = 12, 
            precioMax, 
            precioMin,
            busqueda,
            destacados,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;
        
        const filtros = { tipoSubasta: 'publica' };
        
        // Filtros básicos
        if (categoria) filtros.categoria = categoria;
        if (estado) filtros.estado = estado;
        
        // Filtros de precio
        if (precioMin || precioMax) {
            filtros.precioBase = {};
            if (precioMin) filtros.precioBase.$gte = parseFloat(precioMin);
            if (precioMax) filtros.precioBase.$lte = parseFloat(precioMax);
        }
        
        // Búsqueda por texto
        if (busqueda) {
            filtros.$or = [
                { nombre: { $regex: busqueda, $options: 'i' } },
                { descripcion: { $regex: busqueda, $options: 'i' } }
            ];
        }
        
        // Productos destacados (con más ofertas)
        if (destacados === 'true') {
            filtros['ofertas.0'] = { $exists: true };
        }
        
        // Configurar ordenamiento
        const sortOptions = {};
        if (sortBy === 'precio') {
            sortOptions.precioBase = sortOrder === 'asc' ? 1 : -1;
        } else if (sortBy === 'ofertas') {
            sortOptions['ofertas'] = sortOrder === 'asc' ? 1 : -1;
        } else {
            sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;
        }
        
        const productos = await Product.find(filtros)
            .populate('vendedor', 'nombre email')
            .populate('ofertas.comprador', 'nombre')
            .sort(sortOptions)
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Product.countDocuments(filtros);
        
        // Calcular estadísticas adicionales
        const participantes = await Product.aggregate([
            { $match: filtros },
            { $unwind: '$ofertas' },
            { $group: { _id: '$ofertas.comprador' } },
            { $count: 'total' }
        ]);
        
        const valorTotal = productos.reduce((total, producto) => {
            if (producto.ofertas.length > 0) {
                const ofertaMasAlta = Math.max(...producto.ofertas.map(o => o.monto));
                return total + ofertaMasAlta;
            }
            return total + producto.precioBase;
        }, 0);

        res.json({
            mensaje: 'Productos obtenidos correctamente',
            productos,
            totalPaginas: Math.ceil(total / limit),
            paginaActual: parseInt(page),
            total,
            participantes: participantes[0]?.total || 0,
            valorTotal
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener productos',
            error: error.message 
        });
    }
});

// Obtener productos del vendedor
router.get('/mis-productos', auth, async (req, res) => {
    try {
        const productos = await Product.find({ vendedor: req.user._id })
            .populate('ofertas.comprador', 'nombre email')
            .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Productos obtenidos correctamente',
            productos
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener productos',
            error: error.message 
        });
    }
});

// Crear producto con imagen
router.post('/', auth, upload.single('imagen'), async (req, res) => {
    try {
        // Solo vendedores pueden crear productos
        if (req.user.tipoUsuario !== 'vendedor') {
            return res.status(403).json({ 
                mensaje: 'Solo los vendedores pueden crear productos' 
            });
        }

        // Parsear datos del body (puede venir como string si es multipart)
        let datosProducto = req.body;
        if (typeof datosProducto === 'object' && datosProducto.nombre && typeof datosProducto.nombre === 'string') {
            // Si algún campo es string pero debería ser número o fecha, convertir
            if (datosProducto.precioBase) datosProducto.precioBase = parseFloat(datosProducto.precioBase);
            if (datosProducto.incrementoMinimo) datosProducto.incrementoMinimo = parseFloat(datosProducto.incrementoMinimo);
            if (datosProducto.tiempoInicio) datosProducto.tiempoInicio = new Date(datosProducto.tiempoInicio);
            if (datosProducto.tiempoFin) datosProducto.tiempoFin = new Date(datosProducto.tiempoFin);
        }

        datosProducto.vendedor = req.user._id;

        // Si el tipo de subasta no se especifica, usar 'privada' por defecto (borrador)
        if (datosProducto.tipoSubasta === 'privada') {
            datosProducto.estado = 'borrador';
        } else {
            datosProducto.estado = 'en_subasta';
        }

        // Manejar imagen subida
        if (req.file) {
            const imageUrl = `/img/uploads/${req.file.filename}`;
            datosProducto.imagenes = [{ url: imageUrl, alt: datosProducto.nombre || '' }];
        }

        const producto = await Product.create(datosProducto);
        const productoCompleto = await Product.findById(producto._id)
            .populate('vendedor', 'nombre email');

        res.status(201).json({
            mensaje: 'Producto creado correctamente',
            producto: productoCompleto
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al crear producto',
            error: error.message 
        });
    }
});

// Obtener producto por ID
router.get('/:id', async (req, res) => {
    try {
        const producto = await Product.findById(req.params.id)
            .populate('vendedor', 'nombre email tipoUsuario')
            .populate('ofertas.comprador', 'nombre email');

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        res.json({
            mensaje: 'Producto encontrado',
            producto
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al obtener producto',
            error: error.message 
        });
    }
});

// Actualizar producto

router.put('/:id', auth, upload.single('imagen'), async (req, res) => {
    try {
        const producto = await Product.findById(req.params.id);
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }
        // Solo el vendedor puede actualizar su producto
        if (producto.vendedor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ mensaje: 'No tienes permisos para actualizar este producto' });
        }
        // No se puede actualizar si ya tiene ofertas
        if (producto.ofertas.length > 0) {
            return res.status(400).json({ mensaje: 'No se puede modificar un producto que ya tiene ofertas' });
        }

        // Parsear datos del body (puede venir como string si es multipart)
        // Solo actualizar campos permitidos
        const camposPermitidos = [
            'nombre', 'descripcion', 'categoria', 'precioBase', 'incrementoMinimo', 'tiempoInicio', 'tiempoFin', 'tipoSubasta', 'estado'
        ];
        let datosActualizados = {};
        for (const campo of camposPermitidos) {
            const valor = req.body[campo];
            if (valor !== undefined && valor !== null && valor !== '') {
                // Convertir tipos solo si el valor es válido
                if ((campo === 'precioBase' || campo === 'incrementoMinimo') && !isNaN(parseFloat(valor))) {
                    datosActualizados[campo] = parseFloat(valor);
                } else if ((campo === 'tiempoInicio' || campo === 'tiempoFin') && !isNaN(Date.parse(valor))) {
                    datosActualizados[campo] = new Date(valor);
                } else {
                    datosActualizados[campo] = valor;
                }
            }
        }

        // Manejar imagen subida o eliminación
        if (req.file) {
            const imageUrl = `/img/uploads/${req.file.filename}`;
            datosActualizados.imagenes = [{ url: imageUrl, alt: datosActualizados.nombre || producto.nombre || '' }];
        } else if (req.body.eliminarImagen === 'true') {
            datosActualizados.imagenes = [];
        }

        // Si no se envía imagen ni eliminarImagen, no modificar el campo imagenes
        const updateQuery = Object.assign({}, datosActualizados);
        if (!('imagenes' in datosActualizados)) {
            delete updateQuery.imagenes;
        }

        const productoActualizado = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: updateQuery },
            { new: true, runValidators: true }
        ).populate('vendedor', 'nombre email');

        res.json({
            mensaje: 'Producto actualizado correctamente',
            producto: productoActualizado
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al actualizar producto',
            error: error.message 
        });
    }
});

// Eliminar producto
router.delete('/:id', auth, async (req, res) => {
    try {
        const producto = await Product.findById(req.params.id);
        
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        // Solo el vendedor puede eliminar su producto
        if (producto.vendedor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ 
                mensaje: 'No tienes permisos para eliminar este producto' 
            });
        }

        // No se puede eliminar si ya tiene ofertas
        if (producto.ofertas.length > 0) {
            return res.status(400).json({ 
                mensaje: 'No se puede eliminar un producto que ya tiene ofertas' 
            });
        }

        await Product.findByIdAndDelete(req.params.id);

        res.json({
            mensaje: 'Producto eliminado correctamente',
            producto: { id: req.params.id }
        });
    } catch (error) {
        res.status(500).json({ 
            mensaje: 'Error al eliminar producto',
            error: error.message 
        });
    }
});

module.exports = router;

// Realizar una oferta sobre un producto
router.post('/oferta', auth, async (req, res) => {
    try {
        const { productoId, monto, mensaje } = req.body;
        if (!productoId || !monto) {
            return res.status(400).json({ mensaje: 'Faltan datos para ofertar' });
        }

        const producto = await Product.findById(productoId).populate('vendedor', 'nombre email tipoUsuario');
        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' });
        }

        // No permitir que el vendedor oferte en su propio producto
        if (producto.vendedor._id.toString() === req.user._id.toString()) {
            return res.status(403).json({ mensaje: 'No puedes ofertar en tu propio producto' });
        }

        // Solo compradores pueden ofertar
        if (req.user.tipoUsuario !== 'comprador') {
            return res.status(403).json({ mensaje: 'Solo los compradores pueden ofertar' });
        }

        // El producto debe estar en subasta y activa
        if (producto.estado !== 'en_subasta') {
            return res.status(400).json({ mensaje: 'La subasta no está activa' });
        }
        const ahora = new Date();
        if (ahora < producto.tiempoInicio || ahora > producto.tiempoFin) {
            return res.status(400).json({ mensaje: 'La subasta no está activa en este momento' });
        }

        // Validar monto
        let ofertaActual = producto.precioBase;
        if (producto.ofertas.length > 0) {
            ofertaActual = Math.max(...producto.ofertas.map(o => o.monto));
        }
        const incrementoMinimo = producto.incrementoMinimo || 1;
        if (parseFloat(monto) < ofertaActual + incrementoMinimo) {
            return res.status(400).json({ mensaje: `La oferta debe ser al menos $${(ofertaActual + incrementoMinimo).toFixed(2)}` });
        }

        // Agregar la oferta
        producto.ofertas.push({
            comprador: req.user._id,
            monto: parseFloat(monto),
            comentario: mensaje || ''
        });
        await producto.save();

        res.json({ mensaje: 'Oferta realizada exitosamente', producto });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al procesar la oferta', error: error.message });
    }
});
