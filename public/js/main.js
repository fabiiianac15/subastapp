// ===== SUBASTAPP - JAVASCRIPT PROFESIONAL =====

// Variables globales
let usuarioActual = null;
let token = localStorage.getItem('token');
let productosActuales = [];
let paginaActual = 1;
let totalPaginas = 1;

// DOM Elements
const secciones = {
    inicio: document.getElementById('seccion-inicio'),
    registro: document.getElementById('seccion-registro'),
    login: document.getElementById('seccion-login'),
    productos: document.getElementById('seccion-productos'),
    crearProducto: document.getElementById('seccion-crear-producto'),
    misProductos: document.getElementById('seccion-mis-productos'),
    perfil: document.getElementById('seccion-perfil')
};

const navegacion = {
    inicio: document.getElementById('nav-inicio'),
    productos: document.getElementById('nav-productos'),
    crearProducto: document.getElementById('nav-crear-producto'),
    misProductos: document.getElementById('nav-mis-productos'),
    login: document.getElementById('nav-login'),
    registro: document.getElementById('nav-registro'),
    perfil: document.getElementById('nav-perfil'),
    cerrarSesion: document.getElementById('nav-cerrar-sesion')
};

const forms = {
    registro: document.getElementById('form-registro'),
    login: document.getElementById('form-login'),
    crearProducto: document.getElementById('form-crear-producto'),
    perfil: document.getElementById('form-perfil'),
    cambiarPassword: document.getElementById('form-cambiar-password')
};

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    inicializarApp();
    configurarEventos();
    verificarAutenticacion();
    cargarEstadisticasInicio();
    
    // Iniciar verificación de estados de subastas
    iniciarVerificacionEstados();
});

function inicializarApp() {
    mostrarSeccion('inicio');
    actualizarNavegacion();
}

// ===== NAVEGACIÓN MEJORADA =====
function mostrarSeccion(seccion) {
    // Ocultar todas las secciones
    Object.values(secciones).forEach(sec => {
        if (sec) {
            sec.classList.add('d-none');
            sec.classList.remove('active');
        }
    });
    
    // Mostrar la sección seleccionada
    if (secciones[seccion]) {
        secciones[seccion].classList.remove('d-none');
        secciones[seccion].classList.add('active');
    }
    
    // Actualizar navegación activa
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    if (navegacion[seccion]) {
        navegacion[seccion].classList.add('active');
    }

    // Ejecutar acciones específicas por sección
    switch(seccion) {
        case 'productos':
            if (usuarioActual) {
                cargarProductos();
            } else {
                mostrarMensaje('Debes iniciar sesión para ver las subastas', 'warning');
                mostrarSeccion('inicio');
            }
            break;
        case 'mis-productos':
            if (usuarioActual) {
                cargarDashboard();
            } else {
                mostrarMensaje('Debes iniciar sesión para acceder a tu dashboard', 'warning');
                mostrarSeccion('inicio');
            }
            break;
        case 'perfil':
            if (usuarioActual) {
                cargarPerfilUsuario();
            } else {
                mostrarMensaje('Debes iniciar sesión para ver tu perfil', 'warning');
                mostrarSeccion('inicio');
            }
            break;
        case 'inicio':
            // No cargar productos destacados en la página de inicio
            break;
    }
}

function actualizarNavegacion() {
    const navItemAuth = document.getElementById('nav-item-auth');
    const navItemRegistro = document.getElementById('nav-item-registro');
    const navItemPerfil = document.getElementById('nav-item-perfil');
    const navItemCrearProducto = document.getElementById('nav-item-crear-producto');
    const navItemMisProductos = document.getElementById('nav-item-mis-productos');
    const navProductos = document.getElementById('nav-productos');
    const heroSection = document.getElementById('hero-section');

    if (usuarioActual) {
        // Usuario logueado - ocultar hero section y mostrar todas las opciones
        if (heroSection) heroSection.classList.add('d-none');
        if (navItemAuth) navItemAuth.classList.add('d-none');
        if (navItemRegistro) navItemRegistro.classList.add('d-none');
        if (navItemPerfil) navItemPerfil.classList.remove('d-none');
        if (navProductos) navProductos.classList.remove('d-none');
        
        // Mostrar opciones según tipo de usuario
        if (usuarioActual.tipoUsuario === 'vendedor') {
            if (navItemCrearProducto) navItemCrearProducto.classList.remove('d-none');
            if (navItemMisProductos) navItemMisProductos.classList.remove('d-none');
        }
        
        // Actualizar nombre de usuario
        const userName = document.getElementById('user-name');
        if (userName) userName.textContent = usuarioActual.nombre;
    } else {
        // Usuario no logueado - mostrar hero section y solo opciones de autenticación
        if (heroSection) heroSection.classList.remove('d-none');
        if (navItemAuth) navItemAuth.classList.remove('d-none');
        if (navItemRegistro) navItemRegistro.classList.remove('d-none');
        if (navItemPerfil) navItemPerfil.classList.add('d-none');
        if (navItemCrearProducto) navItemCrearProducto.classList.add('d-none');
        if (navItemMisProductos) navItemMisProductos.classList.add('d-none');
        if (navProductos) navProductos.classList.add('d-none');
    }
}

// ===== CONFIGURACIÓN DE EVENTOS =====
function configurarEventos() {
    // Navegación principal
    Object.keys(navegacion).forEach(key => {
        if (navegacion[key]) {
            navegacion[key].addEventListener('click', (e) => {
                e.preventDefault();
                if (key === 'cerrarSesion') {
                    cerrarSesion();
                } else {
                    mostrarSeccion(key);
                }
            });
        }
    });

    // Formularios
    if (forms.registro) forms.registro.addEventListener('submit', manejarRegistro);
    if (forms.login) forms.login.addEventListener('submit', manejarLogin);
    if (forms.crearProducto) forms.crearProducto.addEventListener('submit', manejarCrearProducto);
    if (forms.perfil) forms.perfil.addEventListener('submit', manejarActualizarPerfil);
    if (forms.cambiarPassword) forms.cambiarPassword.addEventListener('submit', manejarCambiarPassword);

    // Enlaces entre formularios
    const linkLogin = document.getElementById('link-login');
    const linkRegistro = document.getElementById('link-registro');
    
    if (linkLogin) linkLogin.addEventListener('click', (e) => {
        e.preventDefault();
        mostrarSeccion('login');
    });
    
    if (linkRegistro) linkRegistro.addEventListener('click', (e) => {
        e.preventDefault();
        mostrarSeccion('registro');
    });

    // Configurar fechas mínimas
    configurarFechasMinimas();
    
    // Configurar validación en tiempo real
    configurarValidacion();
    
    // Configurar eventos de modales
    configurarEventosModales();
    
    // Configurar eventos de imágenes
    configurarEventosImagenes();
}

// ===== AUTENTICACIÓN MEJORADA =====
async function manejarRegistro(e) {
    e.preventDefault();
    
    const formData = new FormData(forms.registro);
    const datos = Object.fromEntries(formData);

    // Validar datos
    if (!validarFormularioRegistro(datos)) {
        return;
    }

    try {
        mostrarCargando('Registrando usuario...');
        
        const response = await fetch('/api/auth/registro', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (response.ok) {
            localStorage.setItem('token', resultado.token);
            usuarioActual = resultado.usuario;
            
            mostrarMensaje('¡Registro exitoso! Bienvenido a SubastApp', 'success');
            forms.registro.reset();
            
            setTimeout(() => {
                actualizarNavegacion();
                mostrarSeccion('productos');
            }, 2000);
            
        } else {
            mostrarMensaje(resultado.mensaje || 'Error en el registro', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error de conexión. Intente nuevamente.', 'danger');
    } finally {
        ocultarCargando();
    }
}

async function manejarLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(forms.login);
    const datos = Object.fromEntries(formData);

    try {
        mostrarCargando('Iniciando sesión...');
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (response.ok) {
            localStorage.setItem('token', resultado.token);
            usuarioActual = resultado.usuario;
            
            mostrarMensaje(`¡Bienvenido ${resultado.usuario.nombre}!`, 'success');
            forms.login.reset();
            
            setTimeout(() => {
                actualizarNavegacion();
                mostrarSeccion('productos');
            }, 2000);
            
        } else {
            mostrarMensaje(resultado.mensaje || 'Error en el login', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error de conexión. Intente nuevamente.', 'danger');
    } finally {
        ocultarCargando();
    }
}

async function verificarAutenticacion() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch('/api/auth/perfil', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const resultado = await response.json();
            usuarioActual = resultado.usuario;
            actualizarNavegacion();
        } else {
            const error = await response.json();
            console.log('Error de autenticación:', error);
            
            if (error.codigo === 'TOKEN_EXPIRED' || error.codigo === 'INVALID_TOKEN') {
                localStorage.removeItem('token');
                mostrarMensaje('Sesión expirada. Por favor, inicie sesión nuevamente.', 'warning');
            }
        }
    } catch (error) {
        console.error('Error verificando autenticación:', error);
        localStorage.removeItem('token');
    }
}

function cerrarSesion() {
    localStorage.removeItem('token');
    usuarioActual = null;
    actualizarNavegacion();
    mostrarMensaje('Sesión cerrada correctamente', 'info');
    mostrarSeccion('inicio');
}

// ===== VALIDACIÓN ROBUSTA =====
function validarFormularioRegistro(datos) {
    let esValido = true;

    // Validar nombre
    if (!datos.nombre || datos.nombre.trim().length < 2) {
        mostrarErrorCampo('nombre', 'El nombre debe tener al menos 2 caracteres');
        esValido = false;
    }

    // Validar documento
    if (!datos.documento || datos.documento.trim().length < 6) {
        mostrarErrorCampo('documento', 'El documento debe tener al menos 6 caracteres');
        esValido = false;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!datos.email || !emailRegex.test(datos.email)) {
        mostrarErrorCampo('email', 'Ingrese un email válido');
        esValido = false;
    }

    // Validar teléfono
    const telefonoRegex = /^[0-9+\-\s()]+$/;
    if (!datos.telefono || datos.telefono.trim().length < 7 || !telefonoRegex.test(datos.telefono)) {
        mostrarErrorCampo('telefono', 'Ingrese un teléfono válido');
        esValido = false;
    }

    // Validar contraseña
    if (!datos.contraseña || datos.contraseña.length < 6) {
        mostrarErrorCampo('contraseña', 'La contraseña debe tener al menos 6 caracteres');
        esValido = false;
    }

    // Validar tipo de usuario
    if (!datos.tipoUsuario) {
        mostrarErrorCampo('tipoUsuario', 'Debe seleccionar un tipo de usuario');
        esValido = false;
    }

    return esValido;
}

function validarFormularioProducto(datos) {
    let esValido = true;

    // Validar fechas
    const inicio = new Date(datos.tiempoInicio);
    const fin = new Date(datos.tiempoFin);
    const ahora = new Date();

    if (inicio <= ahora) {
        mostrarErrorCampo('producto-inicio', 'La fecha de inicio debe ser futura');
        esValido = false;
    }

    if (fin <= inicio) {
        mostrarErrorCampo('producto-fin', 'La fecha de fin debe ser posterior al inicio');
        esValido = false;
    }

    // Validar precio
    if (!datos.precioBase || datos.precioBase <= 0) {
        mostrarErrorCampo('producto-precio', 'El precio base debe ser mayor a 0');
        esValido = false;
    }

    return esValido;
}

function mostrarErrorCampo(campo, mensaje) {
    const input = document.getElementById(campo);
    if (!input) return;
    
    input.classList.add('is-invalid');
    
    // Remover error anterior si existe
    const errorAnterior = input.parentNode.querySelector('.invalid-feedback');
    if (errorAnterior) {
        errorAnterior.remove();
    }
    
    // Agregar nuevo mensaje de error
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = mensaje;
    input.parentNode.appendChild(errorDiv);
}

function configurarValidacion() {
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            this.classList.remove('is-invalid');
            const error = this.parentNode.querySelector('.invalid-feedback');
            if (error) {
                error.remove();
            }
        });
    });
}

// ===== PRODUCTOS MEJORADOS =====
async function cargarProductos() {
    try {
        const categoria = document.getElementById('filtro-categoria')?.value || '';
        const estado = document.getElementById('filtro-estado')?.value || '';
        const precioMax = document.getElementById('filtro-precio')?.value || '';
        const busqueda = document.getElementById('filtro-busqueda')?.value || '';
        
        let url = `/api/products?page=${paginaActual}&limit=12`;
        if (categoria) url += `&categoria=${categoria}`;
        if (estado) url += `&estado=${estado}`;
        if (precioMax) url += `&precioMax=${precioMax}`;
        if (busqueda) url += `&busqueda=${busqueda}`;
        
        const response = await fetch(url);
        const resultado = await response.json();

        if (response.ok) {
            productosActuales = resultado.productos;
            totalPaginas = resultado.totalPaginas;
            mostrarProductos(resultado.productos);
            actualizarEstadisticasProductos(resultado);
            generarPaginacion();
        } else {
            mostrarMensaje('Error al cargar productos', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar productos', 'danger');
    }
}

function mostrarProductos(productos) {
    const contenedor = document.getElementById('lista-productos');
    if (!contenedor) return;
    
    console.log('Mostrando productos:', productos);
    
    if (productos.length === 0) {
        contenedor.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="fas fa-search fa-3x text-muted mb-3"></i>
                <h4 class="text-muted">No se encontraron productos</h4>
                <p class="text-muted">Intenta ajustar los filtros de búsqueda</p>
            </div>
        `;
        return;
    }

    contenedor.innerHTML = productos.map(producto => {
        console.log('Renderizando producto:', producto.nombre, 'Imagen:', producto.imagen);
        
        const ofertaMasAlta = producto.ofertas.length > 0 
            ? Math.max(...producto.ofertas.map(o => o.monto))
            : producto.precioBase;
            
        const tiempoRestante = calcularTiempoRestante(producto.tiempoFin);
        const estadoBadge = {
            'en_subasta': 'badge bg-success',
            'vendido': 'badge bg-secondary',
            'cancelado': 'badge bg-danger',
            'borrador': 'badge bg-warning'
        };

        return `
            <div class="product-card">
                <div class="product-image">
                    ${renderizarImagenProducto(producto)}
                    <div class="product-badge ${producto.estado}">
                        ${producto.estado.replace('_', ' ').toUpperCase()}
                    </div>
                </div>
                <div class="product-content">
                    <h5 class="product-title">${producto.nombre}</h5>
                    <p class="product-description">${producto.descripcion}</p>
                    <div class="product-price">$${ofertaMasAlta.toLocaleString()}</div>
                    <div class="product-meta">
                        <span><i class="fas fa-tag me-1"></i>${producto.categoria}</span>
                        <span><i class="fas fa-gavel me-1"></i>${producto.ofertas.length} ofertas</span>
                    </div>
                    <div class="auction-timer">
                        <div class="timer-display">${tiempoRestante}</div>
                        <div class="timer-label">Tiempo restante</div>
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-primary btn-sm" onclick="verDetalleProducto('${producto._id || producto.id}')">
                            <i class="fas fa-eye me-1"></i>Ver Detalles
                        </button>
                        ${producto.estado === 'en_subasta' ? `
                        <button class="btn btn-success btn-sm" onclick="hacerOferta('${producto._id || producto.id}')">
                            <i class="fas fa-gavel me-1"></i>Ofertar
                        </button>
                        ` : ''}
                        ${usuarioActual && usuarioActual.tipoUsuario === 'vendedor' ? `
                            <button class="btn btn-outline-warning btn-sm" onclick="editarProducto('${producto._id || producto.id}')">
                                <i class="fas fa-edit me-1"></i>Editar
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="eliminarProducto('${producto._id || producto.id}')">
                                <i class="fas fa-trash me-1"></i>Eliminar
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function calcularTiempoRestante(fechaFin) {
    const ahora = new Date();
    const fin = new Date(fechaFin);
    const diferencia = fin - ahora;
    
    if (diferencia <= 0) {
        return 'Finalizada';
    }
    
    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    
    if (dias > 0) {
        return `${dias}d ${horas}h`;
    } else if (horas > 0) {
        return `${horas}h ${minutos}m`;
    } else {
        return `${minutos}m`;
    }
}

function obtenerIconoCategoria(categoria) {
    const iconos = {
        'electronica': 'laptop',
        'hogar': 'home',
        'ropa': 'tshirt',
        'deportes': 'futbol',
        'libros': 'book',
        'arte': 'palette',
        'vehiculos': 'car',
        'otros': 'box'
    };
    return iconos[categoria] || 'box';
}

// ===== DASHBOARD PROFESIONAL =====
async function cargarDashboard() {
    console.log('Cargando dashboard...');
    console.log('Usuario actual:', usuarioActual);
    
    if (!usuarioActual) {
        console.log('No hay usuario autenticado');
        return;
    }
    
    try {
        console.log('Haciendo petición a /api/products/mis-productos');
        // Cargar productos del usuario
        const response = await fetch('/api/products/mis-productos', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        const resultado = await response.json();
        console.log('Response data:', resultado);
        // Asegurar que productos sea siempre un array
        let productos = [];
        if (response.ok) {
            if (Array.isArray(resultado.productos)) {
                productos = resultado.productos;
            } else if (resultado.productos && typeof resultado.productos === 'object') {
                productos = [resultado.productos];
            } // si es null o undefined, queda []
            console.log('Dashboard cargado exitosamente');
            mostrarMisProductos(productos);
            actualizarEstadisticasDashboard(productos);
        } else {
            console.error('Error del servidor:', resultado);
            mostrarMensaje('Error al cargar dashboard: ' + (resultado.mensaje || 'Error desconocido'), 'danger');
            mostrarMisProductos([]);
            actualizarEstadisticasDashboard([]);
        }
    } catch (error) {
        console.error('Error en cargarDashboard:', error);
        mostrarMensaje('Error al cargar dashboard: ' + error.message, 'danger');
        mostrarMisProductos([]);
        actualizarEstadisticasDashboard([]);
    }
}

function mostrarMisProductos(productos) {
    const contenedor = document.getElementById('mis-productos-contenido');
    if (!contenedor) return;
    if (!Array.isArray(productos)) productos = [];

    // Filtros y búsqueda
    const filtroActivo = document.querySelector('.filter-buttons-modern .btn.active')?.getAttribute('data-filter') || 'all';
    const busqueda = document.getElementById('search-products')?.value?.toLowerCase() || '';
    let productosFiltrados = productos;
    if (filtroActivo !== 'all') {
        if (filtroActivo === 'activas') productosFiltrados = productosFiltrados.filter(p => p.estado === 'en_subasta');
        if (filtroActivo === 'finalizadas') productosFiltrados = productosFiltrados.filter(p => p.estado === 'vendido');
        if (filtroActivo === 'borrador') productosFiltrados = productosFiltrados.filter(p => p.estado === 'borrador');
    }
    if (busqueda) {
        productosFiltrados = productosFiltrados.filter(p =>
            p.nombre.toLowerCase().includes(busqueda) ||
            p.descripcion.toLowerCase().includes(busqueda) ||
            p.categoria.toLowerCase().includes(busqueda)
        );
    }
    if (productosFiltrados.length === 0) {
        contenedor.innerHTML = `
            <div class="text-center py-5">
                <i class="fas fa-gavel fa-3x text-muted mb-3"></i>
                <h4 class="text-muted">No se encontraron subastas</h4>
                <p class="text-muted">Prueba con otros filtros o crea una nueva subasta</p>
                <button class="btn btn-success btn-lg" onclick="mostrarSeccion('crear-producto')">
                    <i class="fas fa-plus me-2"></i>Nueva Subasta
                </button>
            </div>
        `;
        return;
    }
    contenedor.innerHTML = productosFiltrados.map(producto => {
        const ofertaMasAlta = producto.ofertas.length > 0 
            ? Math.max(...producto.ofertas.map(o => o.monto))
            : producto.precioBase;
        const tiempoRestante = calcularTiempoRestante(producto.tiempoFin);
        const badgeClass = {
            'en_subasta': 'bg-success',
            'vendido': 'bg-secondary',
            'cancelado': 'bg-danger',
            'borrador': 'bg-warning'
        }[producto.estado] || 'bg-light';
        return `
            <div class="product-card glass-effect shadow-lg">
                <div class="product-image position-relative">
                    ${renderizarImagenProducto(producto)}
                    <span class="badge position-absolute top-0 end-0 m-2 ${badgeClass}">
                        ${producto.estado.replace('_', ' ').toUpperCase()}
                    </span>
                </div>
                <div class="product-content p-3">
                    <h5 class="product-title gradient-text">${producto.nombre}</h5>
                    <p class="product-description">${producto.descripcion}</p>
                    <div class="product-price fw-bold fs-5 mb-2">$${ofertaMasAlta.toLocaleString()}</div>
                    <div class="product-meta mb-2">
                        <span class="me-3"><i class="fas fa-tag me-1"></i>${producto.categoria}</span>
                        <span class="me-3"><i class="fas fa-gavel me-1"></i>${producto.ofertas.length} ofertas</span>
                    </div>
                    <div class="auction-timer mb-2">
                        <span class="timer-display badge bg-dark text-white p-2">${tiempoRestante}</span>
                        <span class="timer-label ms-2 text-muted">Tiempo restante</span>
                    </div>
                    <div class="product-actions mt-3">
                        <button class="btn btn-primary btn-sm" onclick="verDetalleProducto('${producto._id || producto.id}')">
                            <i class="fas fa-eye me-1"></i>Ver Detalles
                        </button>
                        ${producto.estado === 'en_subasta' ? `
                        <button class="btn btn-success btn-sm" onclick="hacerOferta('${producto._id || producto.id}')">
                            <i class="fas fa-gavel me-1"></i>Ofertar
                        </button>
                        ` : ''}
                        ${usuarioActual && usuarioActual.tipoUsuario === 'vendedor' ? `
                            <button class="btn btn-outline-warning btn-sm" onclick="editarProducto('${producto._id || producto.id}')">
                                <i class="fas fa-edit me-1"></i>Editar
                            </button>
                            <button class="btn btn-outline-danger btn-sm" onclick="eliminarProducto('${producto._id || producto.id}')">
                                <i class="fas fa-trash me-1"></i>Eliminar
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    // Eventos para filtros y búsqueda
    document.querySelectorAll('.filter-buttons-modern .btn').forEach(btn => {
        btn.onclick = function() {
            document.querySelectorAll('.filter-buttons-modern .btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            mostrarMisProductos(productos);
        };
    });
    const searchInput = document.getElementById('search-products');
    if (searchInput && !searchInput._listenerAdded) {
        searchInput.addEventListener('input', () => mostrarMisProductos(productos));
        searchInput._listenerAdded = true;
    }
}

function actualizarEstadisticasDashboard(productos) {
    console.log('Actualizando estadísticas del dashboard con productos:', productos);
    
    const subastasActivas = productos.filter(p => p.estado === 'en_subasta').length;
    const ganancias = productos.reduce((total, p) => {
        if (p.ofertas.length > 0) {
            return total + Math.max(...p.ofertas.map(o => o.monto));
        }
        return total;
    }, 0);
    
    console.log('Estadísticas calculadas:', {
        subastasActivas,
        ganancias,
        totalProductos: productos.length
    });
    
    // Actualizar elementos del dashboard moderno
    const totalSubastas = document.getElementById('total-subastas');
    const subastasActivasEl = document.getElementById('subastas-activas');
    const subastasFinalizadas = document.getElementById('subastas-finalizadas');
    const ingresosTotales = document.getElementById('ingresos-totales');
    
    if (totalSubastas) totalSubastas.textContent = productos.length;
    if (subastasActivasEl) subastasActivasEl.textContent = subastasActivas;
    if (subastasFinalizadas) subastasFinalizadas.textContent = productos.filter(p => p.estado === 'vendido').length;
    if (ingresosTotales) ingresosTotales.textContent = `$${ganancias.toLocaleString()}`;
    
    // También actualizar elementos del dashboard antiguo si existen
    const misSubastasActivas = document.getElementById('mis-subastas-activas');
    const misGanancias = document.getElementById('mis-ganancias');
    const misVisitas = document.getElementById('mis-visitas');
    const miReputacion = document.getElementById('mi-reputacion');
    
    if (misSubastasActivas) misSubastasActivas.textContent = subastasActivas;
    if (misGanancias) misGanancias.textContent = `$${ganancias.toLocaleString()}`;
    if (misVisitas) misVisitas.textContent = productos.reduce((total, p) => total + (p.visitas || 0), 0);
    if (miReputacion) miReputacion.textContent = '4.8'; // Placeholder
}

// ===== PERFIL DE USUARIO =====
async function cargarPerfilUsuario() {
    if (!usuarioActual) return;
    
    // Cargar datos del perfil
    document.getElementById('profile-name').textContent = usuarioActual.nombre;
    document.getElementById('profile-role').textContent = usuarioActual.tipoUsuario === 'vendedor' ? 'Vendedor' : 'Comprador';
    
    // Llenar formulario
    document.getElementById('perfil-nombre').value = usuarioActual.nombre;
    document.getElementById('perfil-email').value = usuarioActual.email;
    document.getElementById('perfil-telefono').value = usuarioActual.telefono;
    document.getElementById('perfil-documento').value = usuarioActual.documento;
}

async function manejarActualizarPerfil(e) {
    e.preventDefault();
    
    const formData = new FormData(forms.perfil);
    const datos = Object.fromEntries(formData);

    try {
        mostrarCargando('Actualizando perfil...');
        
        const response = await fetch('/api/users/perfil', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (response.ok) {
            usuarioActual = { ...usuarioActual, ...resultado.usuario };
            mostrarMensaje('Perfil actualizado correctamente', 'success');
            cargarPerfilUsuario();
        } else {
            mostrarMensaje(resultado.mensaje || 'Error al actualizar perfil', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al actualizar perfil', 'danger');
    } finally {
        ocultarCargando();
    }
}

async function manejarCambiarPassword(e) {
    e.preventDefault();
    
    const formData = new FormData(forms.cambiarPassword);
    const datos = Object.fromEntries(formData);

    if (datos.passwordNueva !== datos.passwordConfirmar) {
        mostrarMensaje('Las contraseñas no coinciden', 'danger');
        return;
    }

    try {
        mostrarCargando('Cambiando contraseña...');
        
        const response = await fetch('/api/users/cambiar-password', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (response.ok) {
            mostrarMensaje('Contraseña cambiada correctamente', 'success');
            forms.cambiarPassword.reset();
        } else {
            mostrarMensaje(resultado.mensaje || 'Error al cambiar contraseña', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cambiar contraseña', 'danger');
    } finally {
        ocultarCargando();
    }
}

// ===== PRODUCTOS Y OFERTAS =====
async function manejarCrearProducto(e) {
    e.preventDefault();
    const formData = new FormData(forms.crearProducto);
    // Obtener opción de inicio
    const inicioOpcion = document.getElementById('producto-inicio-opcion')?.value;
    let tiempoInicio;
    if (inicioOpcion === 'ahora') {
        // Fecha/hora actual en formato compatible con backend (UTC ISO)
        tiempoInicio = new Date().toISOString();
        formData.set('tiempoInicio', tiempoInicio);
    } else {
        // Usar el valor del input datetime-local
        const inputInicio = document.getElementById('producto-inicio');
        tiempoInicio = inputInicio?.value;
        formData.set('tiempoInicio', tiempoInicio);
    }
    // Validar fechas
    const datos = Object.fromEntries(formData);
    const inicio = new Date(datos.tiempoInicio);
    const fin = new Date(datos.tiempoFin);
    const ahora = new Date();
    // Permitir que la subasta inicie ahora mismo (no solo en el futuro)
    if (inicio < ahora - 60000) { // 1 minuto de margen
        mostrarMensaje('La fecha de inicio no puede ser en el pasado', 'danger');
        return;
    }
    if (fin <= inicio) {
        mostrarMensaje('La fecha de fin debe ser posterior al inicio', 'danger');
        return;
    }
    try {
        mostrarCargando('Creando subasta...');
        // Si hay imagen, enviar como FormData (multipart), si no, igual
        const tieneImagen = formData.get('imagen') && formData.get('imagen').name;
        let response;
        if (tieneImagen) {
            // Quitar campos vacíos de incrementoMinimo
            if (!formData.get('incrementoMinimo')) formData.delete('incrementoMinimo');
            // Quitar campos vacíos de tipoSubasta
            if (!formData.get('tipoSubasta')) formData.set('tipoSubasta', 'publica');
            response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });
        } else {
            // Si no hay imagen, enviar como JSON
            const datosEnvio = {
                nombre: datos.nombre,
                categoria: datos.categoria,
                descripcion: datos.descripcion,
                precioBase: parseFloat(datos.precioBase),
                incrementoMinimo: parseFloat(datos.incrementoMinimo) || null,
                tiempoInicio: datos.tiempoInicio,
                tiempoFin: datos.tiempoFin,
                tipoSubasta: datos.tipoSubasta || 'publica'
            };
            response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(datosEnvio)
            });
        }
        const resultado = await response.json();
        if (response.ok) {
            mostrarMensaje('Subasta creada exitosamente', 'success');
            forms.crearProducto.reset();
            document.getElementById('imagen-preview').style.display = 'none';
            cargarDashboard();
            setTimeout(() => {
                mostrarSeccion('mis-productos');
            }, 1000);
        } else {
            console.error('Error del servidor:', resultado);
            mostrarMensaje(resultado.mensaje || 'Error al crear subasta', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error de conexión. Intente nuevamente.', 'danger');
    } finally {
        ocultarCargando();
    }
}

async function eliminarProducto(id) {
    // Crear modal de confirmación personalizado
    const confirmModal = `
        <div class="modal fade" id="modalConfirmarEliminar" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title">
                            <i class="fas fa-exclamation-triangle me-2"></i>Confirmar Eliminación
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p>¿Está seguro que desea eliminar esta subasta?</p>
                        <p class="text-muted small">Esta acción no se puede deshacer.</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-danger" id="btnConfirmarEliminar">
                            <i class="fas fa-trash me-1"></i>Eliminar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal anterior si existe
    const modalAnterior = document.getElementById('modalConfirmarEliminar');
    if (modalAnterior) {
        modalAnterior.remove();
    }
    
    // Agregar modal al DOM
    document.body.insertAdjacentHTML('beforeend', confirmModal);
    
    const modal = new bootstrap.Modal(document.getElementById('modalConfirmarEliminar'));
    modal.show();
    
    // Configurar evento de confirmación
    document.getElementById('btnConfirmarEliminar').onclick = async () => {
        try {
            mostrarCargando('Eliminando subasta...');
            
            const response = await fetch(`/api/products/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const resultado = await response.json();

            if (response.ok) {
                mostrarMensaje('Subasta eliminada correctamente', 'success');
                modal.hide();
                
                // Recargar ambas secciones para asegurar consistencia
                cargarDashboard();
                cargarProductos();
            } else {
                mostrarMensaje(resultado.mensaje || 'Error al eliminar subasta', 'danger');
            }
            
        } catch (error) {
            console.error('Error:', error);
            mostrarMensaje('Error al eliminar subasta', 'danger');
        } finally {
            ocultarCargando();
        }
    };
}

// ===== FUNCIONES DE CONSULTA, MODIFICACIÓN Y ELIMINACIÓN =====
async function verDetalleProducto(id) {
    try {
        mostrarCargando('Cargando detalles...');
        
        const response = await fetch(`/api/products/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        const resultado = await response.json();
        
        if (response.ok) {
            mostrarDetalleProducto(resultado.producto);
        } else {
            mostrarMensaje('Error al cargar detalles de la subasta', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar detalles', 'danger');
    } finally {
        ocultarCargando();
    }
}

function mostrarDetalleProducto(producto) {
    const modal = new bootstrap.Modal(document.getElementById('modalDetalleSubasta'));
    const contenido = document.getElementById('modalDetalleContenido');
    const btnOferta = document.getElementById('btnHacerOferta');
    
    const ofertaMasAlta = producto.ofertas.length > 0 
        ? Math.max(...producto.ofertas.map(o => o.monto))
        : producto.precioBase;
    
    const tiempoRestante = calcularTiempoRestante(producto.tiempoFin);
    const puedeOfertar = producto.estado === 'en_subasta' && usuarioActual && usuarioActual.tipoUsuario === 'comprador';
    
    // Usar imagen principal si existe en el array imagenes
    let url = '';
    if (Array.isArray(producto.imagenes) && producto.imagenes.length > 0 && producto.imagenes[0].url) {
        url = producto.imagenes[0].url;
    } else if (producto.imagen && producto.imagen !== '' && producto.imagen !== null) {
        url = producto.imagen;
    }
    contenido.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <div class="product-image-detail mb-3">
                    ${url ? 
                        `<img src="${url}" alt="${producto.nombre}" class="img-fluid rounded">` :
                        `<i class="fas fa-${obtenerIconoCategoria(producto.categoria)} fa-5x text-center d-block"></i>`
                    }
                </div>
                <div class="product-badges mb-3">
                    <span class="badge bg-${producto.estado === 'en_subasta' ? 'success' : 'secondary'} me-2">
                        ${producto.estado.replace('_', ' ').toUpperCase()}
                    </span>
                    <span class="badge bg-info">${producto.categoria.toUpperCase()}</span>
                </div>
            </div>
            <div class="col-md-6">
                <h4 class="mb-3">${producto.nombre}</h4>
                <p class="text-muted mb-3">${producto.descripcion}</p>
                
                <div class="auction-info mb-3">
                    <div class="row">
                        <div class="col-6">
                            <div class="info-item">
                                <small class="text-muted">Precio Base</small>
                                <div class="fw-bold">$${producto.precioBase.toLocaleString()}</div>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="info-item">
                                <small class="text-muted">Oferta Actual</small>
                                <div class="fw-bold text-success">$${ofertaMasAlta.toLocaleString()}</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="timer-section mb-3">
                    <div class="auction-timer text-center">
                        <div class="timer-display">${tiempoRestante}</div>
                        <div class="timer-label">Tiempo restante</div>
                    </div>
                </div>
                
                <div class="auction-stats">
                    <div class="row text-center">
                        <div class="col-4">
                            <div class="stat-item">
                                <div class="stat-number">${producto.ofertas.length}</div>
                                <div class="stat-label">Ofertas</div>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="stat-item">
                                <div class="stat-number">${producto.visitas || 0}</div>
                                <div class="stat-label">Visitas</div>
                            </div>
                        </div>
                        <div class="col-4">
                            <div class="stat-item">
                                <div class="stat-number">${producto.incrementoMinimo || '5%'}</div>
                                <div class="stat-label">Incremento</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="mt-4">
            <h5><i class="fas fa-history me-2"></i>Historial de Ofertas</h5>
            <div class="bid-history" style="max-height: 200px; overflow-y: auto;">
                ${producto.ofertas.length > 0 ? 
                    producto.ofertas.map(oferta => `
                        <div class="bid-item">
                            <div class="bid-info">
                                <div class="bid-amount">$${oferta.monto.toLocaleString()}</div>
                                <div class="bid-user">${oferta.usuario?.nombre || 'Usuario'}</div>
                            </div>
                            <div class="bid-time">${new Date(oferta.fecha).toLocaleString()}</div>
                        </div>
                    `).join('') : 
                    '<div class="text-center text-muted py-3">No hay ofertas aún</div>'
                }
            </div>
        </div>
    `;
    
    // Configurar botón de oferta
    if (puedeOfertar) {
        btnOferta.style.display = 'inline-block';
        btnOferta.onclick = () => {
            modal.hide();
            hacerOferta(producto._id);
        };
    } else {
        btnOferta.style.display = 'none';
    }
    
    modal.show();
}

async function hacerOferta(id) {
    try {
        // Obtener detalles del producto para validar
        const response = await fetch(`/api/products/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        const resultado = await response.json();
        
        if (response.ok) {
            const producto = resultado.producto;
            const ofertaActual = producto.ofertas.length > 0 
                ? Math.max(...producto.ofertas.map(o => o.monto))
                : producto.precioBase;
            
            // Configurar modal de oferta
            document.getElementById('productoIdOferta').value = id;
            document.getElementById('montoOferta').min = ofertaActual + 0.01;
            document.getElementById('montoOferta').value = ofertaActual + 1;
            
            console.log('Configurando oferta para producto:', id, 'Oferta actual:', ofertaActual);
            
            const modal = new bootstrap.Modal(document.getElementById('modalOferta'));
            modal.show();
        } else {
            mostrarMensaje('Error al cargar información de la subasta', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar información', 'danger');
    }
}

async function editarProducto(id) {
    try {
        mostrarCargando('Cargando información...');
        
        const response = await fetch(`/api/products/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        });
        
        const resultado = await response.json();
        
        if (response.ok) {
            const producto = resultado.producto;
            
            // Verificar si puede editar (no debe tener ofertas)
            if (producto.ofertas.length > 0) {
                mostrarMensaje('No se puede editar una subasta que ya tiene ofertas', 'warning');
                return;
            }
            
            // Llenar formulario de edición
            document.getElementById('productoIdEditar').value = id;
            document.getElementById('editNombre').value = producto.nombre;
            document.getElementById('editCategoria').value = producto.categoria;
            document.getElementById('editDescripcion').value = producto.descripcion;
            document.getElementById('editPrecio').value = producto.precioBase;
            document.getElementById('editIncremento').value = producto.incrementoMinimo || '';
            
            // Limpiar los inputs de fecha para que no se editen
            document.getElementById('editInicio').value = '';
            document.getElementById('editFin').value = '';
            
            const modal = new bootstrap.Modal(document.getElementById('modalEditarSubasta'));
            modal.show();
        } else {
            mostrarMensaje('Error al cargar información de la subasta', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al cargar información', 'danger');
    } finally {
        ocultarCargando();
    }
}

// ===== ESTADÍSTICAS Y UTILIDADES =====
async function cargarEstadisticasInicio() {
    try {
        const response = await fetch('/api/stats');
        if (response.ok) {
            const stats = await response.json();
            document.getElementById('total-productos').textContent = stats.productos || 0;
            document.getElementById('total-usuarios').textContent = stats.usuarios || 0;
            document.getElementById('total-ofertas').textContent = stats.ofertas || 0;
        }
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

async function cargarProductosDestacados() {
    try {
        const response = await fetch('/api/products?limit=6&destacados=true');
        if (response.ok) {
            const resultado = await response.json();
            mostrarProductosDestacados(resultado.productos);
        }
    } catch (error) {
        console.error('Error cargando productos destacados:', error);
    }
}

function mostrarProductosDestacados(productos) {
    const contenedor = document.getElementById('destacadas-container');
    if (!contenedor || productos.length === 0) return;
    
    contenedor.innerHTML = productos.slice(0, 3).map(producto => {
        const ofertaMasAlta = producto.ofertas.length > 0 
            ? Math.max(...producto.ofertas.map(o => o.monto))
            : producto.precioBase;
            
        return `
            <div class="product-card">
                <div class="product-image">
                    <i class="fas fa-${obtenerIconoCategoria(producto.categoria)}"></i>
                    <div class="product-badge en_subasta">DESTACADO</div>
                </div>
                <div class="product-content">
                    <h5 class="product-title">${producto.nombre}</h5>
                    <p class="product-description">${producto.descripcion}</p>
                    <div class="product-price">$${ofertaMasAlta.toLocaleString()}</div>
                    <div class="product-meta">
                        <span><i class="fas fa-gavel me-1"></i>${producto.ofertas.length} ofertas</span>
                    </div>
                    <button class="btn btn-primary btn-sm w-100" onclick="verDetalleProducto('${producto._id}')">
                        <i class="fas fa-eye me-1"></i>Ver Detalles
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function actualizarEstadisticasProductos(resultado) {
    document.getElementById('total-subastas').textContent = resultado.total || 0;
    document.getElementById('total-participantes').textContent = resultado.participantes || 0;
    document.getElementById('valor-total').textContent = `$${resultado.valorTotal?.toLocaleString() || 0}`;
    document.getElementById('tiempo-promedio').textContent = resultado.tiempoPromedio || '0h';
}

function generarPaginacion() {
    const contenedor = document.getElementById('pagination-container');
    if (!contenedor || totalPaginas <= 1) {
        contenedor.innerHTML = '';
        return;
    }
    
    let paginacion = '';
    
    // Botón anterior
    if (paginaActual > 1) {
        paginacion += `<li class="page-item"><a class="page-link" href="#" onclick="cambiarPagina(${paginaActual - 1})">Anterior</a></li>`;
    }
    
    // Páginas
    for (let i = 1; i <= totalPaginas; i++) {
        if (i === paginaActual) {
            paginacion += `<li class="page-item active"><span class="page-link">${i}</span></li>`;
        } else {
            paginacion += `<li class="page-item"><a class="page-link" href="#" onclick="cambiarPagina(${i})">${i}</a></li>`;
        }
    }
    
    // Botón siguiente
    if (paginaActual < totalPaginas) {
        paginacion += `<li class="page-item"><a class="page-link" href="#" onclick="cambiarPagina(${paginaActual + 1})">Siguiente</a></li>`;
    }
    
    contenedor.innerHTML = paginacion;
}

function cambiarPagina(pagina) {
    paginaActual = pagina;
    cargarProductos();
}

function configurarFechasMinimas() {
    const ahora = new Date();
    // Formato compatible con input datetime-local (sin segundos)
    const ahoraLocal = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const inicioInput = document.getElementById('producto-inicio');
    const finInput = document.getElementById('producto-fin');
    // Permitir que la subasta inicie ya mismo
    if (inicioInput) {
        inicioInput.min = ahoraLocal;
        inicioInput.value = ahoraLocal;
    }
    if (finInput) {
        finInput.min = ahoraLocal;
    }
}

// ===== UTILIDADES DE UI =====
function mostrarMensaje(mensaje, tipo) {
    const container = document.getElementById('mensaje-container');
    if (!container) return;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${tipo} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    container.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

function mostrarCargando(mensaje) {
    const container = document.getElementById('mensaje-container');
    if (!container) return;
    
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading-message';
    loadingDiv.className = 'alert alert-info';
    loadingDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <div class="spinner-border spinner-border-sm me-2" role="status"></div>
            ${mensaje}
        </div>
    `;
    
    container.appendChild(loadingDiv);
}

function ocultarCargando() {
    const loading = document.getElementById('loading-message');
    if (loading) {
        loading.remove();
    }
}

// ===== CONFIGURACIÓN DE MODALES =====
function configurarEventosModales() {
    // Evento para confirmar oferta
    const btnConfirmarOferta = document.getElementById('btnConfirmarOferta');
    if (btnConfirmarOferta) {
        btnConfirmarOferta.addEventListener('click', manejarConfirmarOferta);
    }
    
    // Evento para guardar edición
    const btnGuardarEdicion = document.getElementById('btnGuardarEdicion');
    if (btnGuardarEdicion) {
        btnGuardarEdicion.addEventListener('click', manejarGuardarEdicion);
    }
}

// ===== CONFIGURACIÓN DE IMÁGENES =====
function configurarEventosImagenes() {
    // Vista previa para crear producto
    const inputImagen = document.getElementById('producto-imagen');
    if (inputImagen) {
        inputImagen.addEventListener('change', function(e) {
            mostrarVistaPrevia(e.target, 'imagen-preview', 'preview-img');
        });
    }
    
    // Vista previa para editar producto
    const inputEditImagen = document.getElementById('editImagen');
    if (inputEditImagen) {
        inputEditImagen.addEventListener('change', function(e) {
            mostrarVistaPrevia(e.target, 'edit-imagen-preview', 'edit-preview-img');
        });
    }
}

function mostrarVistaPrevia(input, previewId, imgId) {
    const file = input.files[0];
    const preview = document.getElementById(previewId);
    const img = document.getElementById(imgId);
    
    if (file) {
        // Validar tamaño (5MB máximo)
        if (file.size > 5 * 1024 * 1024) {
            mostrarMensaje('La imagen debe ser menor a 5MB', 'danger');
            input.value = '';
            return;
        }
        
        // Validar tipo de archivo
        if (!file.type.startsWith('image/')) {
            mostrarMensaje('Solo se permiten archivos de imagen', 'danger');
            input.value = '';
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            img.src = e.target.result;
            preview.style.display = 'block';
        };
        reader.readAsDataURL(file);
    } else {
        preview.style.display = 'none';
    }
}

function removerImagen() {
    const input = document.getElementById('producto-imagen');
    const preview = document.getElementById('imagen-preview');
    
    if (input) {
        input.value = '';
    }
    if (preview) {
        preview.style.display = 'none';
    }
}

// ===== MANEJO DE OFERTAS =====
async function manejarConfirmarOferta() {
    const formData = new FormData(document.getElementById('formOferta'));
    const datos = Object.fromEntries(formData);
    
    console.log('Datos de oferta:', datos);
    
    if (!datos.monto || parseFloat(datos.monto) <= 0) {
        mostrarMensaje('Ingrese un monto válido', 'danger');
        return;
    }
    
    if (!datos.productoId) {
        mostrarMensaje('Error: ID de producto no encontrado', 'danger');
        return;
    }
    
    try {
        mostrarCargando('Procesando oferta...');
        
        const response = await fetch('/api/products/oferta', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                productoId: datos.productoId,
                monto: parseFloat(datos.monto),
                mensaje: datos.mensaje || ''
            })
        });
        
        const resultado = await response.json();
        
        if (response.ok) {
            mostrarMensaje('¡Oferta realizada exitosamente!', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalOferta')).hide();
            
            // Recargar ambas secciones para asegurar consistencia
            cargarProductos();
            cargarDashboard();
        } else {
            mostrarMensaje(resultado.mensaje || 'Error al realizar la oferta', 'danger');
        }
        
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al procesar la oferta', 'danger');
    } finally {
        ocultarCargando();
    }
}

// ===== MANEJO DE EDICIÓN =====
async function manejarGuardarEdicion() {
    const form = document.getElementById('formEditarSubasta');
    const productoId = form.productoId.value;
    const campos = ['nombre', 'descripcion', 'categoria', 'precioBase', 'incrementoMinimo', 'tiempoInicio', 'tiempoFin', 'tipoSubasta', 'estado'];
    const formData = new FormData();
    let hayCambios = false;

    // Agregar solo los campos que no sean fechas
    campos.forEach(campo => {
        if (campo === 'tiempoInicio' || campo === 'tiempoFin') return; // Omitir fechas
        const valor = form[campo]?.value;
        if (valor !== undefined && valor !== null && valor !== '') {
            formData.append(campo, valor);
            hayCambios = true;
        }
    });

    // Imagen
    const imagenInput = document.getElementById('editImagen');
    if (imagenInput && imagenInput.files && imagenInput.files[0]) {
        formData.append('imagen', imagenInput.files[0]);
        hayCambios = true;
    }

    // Si no hay cambios, no enviar petición
    if (!hayCambios) {
        mostrarMensaje('No hay cambios para guardar', 'warning');
        return;
    }

    try {
        mostrarCargando('Guardando cambios...');
        const response = await fetch(`/api/products/${productoId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });
        const resultado = await response.json();
        if (response.ok) {
            mostrarMensaje('Subasta actualizada exitosamente', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalEditarSubasta')).hide();
            document.getElementById('edit-imagen-preview').style.display = 'none';
            cargarDashboard();
            if (document.getElementById('seccion-productos').classList.contains('active')) {
                cargarProductos();
            }
        } else {
            mostrarMensaje(resultado.mensaje || 'Error al actualizar la subasta', 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('Error al actualizar la subasta', 'danger');
    } finally {
        ocultarCargando();
    }
}

// ===== VERIFICACIÓN DE ESTADOS DE SUBASTAS =====
function iniciarVerificacionEstados() {
    // Verificar estados cada 30 segundos
    setInterval(verificarEstadosSubastas, 30000);
}

async function verificarEstadosSubastas() {
    // Esta función está deshabilitada porque la ruta /api/products/verificar-estados no existe en el backend
    // Si implementas la ruta en el futuro, puedes restaurar este código
    // try {
    //     const response = await fetch('/api/products/verificar-estados', {
    //         method: 'POST',
    //         headers: {
    //             'Authorization': `Bearer ${localStorage.getItem('token')}`
    //         }
    //     });
    //     
    //     if (response.ok) {
    //         const resultado = await response.json();
    //         if (resultado.actualizados > 0) {
    //             // Recargar productos si estamos en esa sección
    //             if (document.getElementById('seccion-productos').classList.contains('active')) {
    //                 cargarProductos();
    //             }
    //             if (document.getElementById('seccion-mis-productos').classList.contains('active')) {
    //                 cargarDashboard();
    //             }
    //         }
    //     }
    // } catch (error) {
    //     console.error('Error verificando estados:', error);
    // }
}

// ===== FUNCIONES AUXILIARES =====
function renderizarImagenProducto(producto) {
    // Usar imagen principal si existe en el array imagenes
    let url = '';
    if (Array.isArray(producto.imagenes) && producto.imagenes.length > 0 && producto.imagenes[0].url) {
        url = producto.imagenes[0].url;
    } else if (producto.imagen && producto.imagen !== '' && producto.imagen !== null) {
        url = producto.imagen;
    }
    if (url) {
        return `<img src="${url}" alt="${producto.nombre}" class="product-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="fallback-icon" style="display: none; align-items: center; justify-content: center; height: 100%; width: 100%;">
                    <i class="fas fa-${obtenerIconoCategoria(producto.categoria)}"></i>
                </div>`;
    } else {
        return `<i class="fas fa-${obtenerIconoCategoria(producto.categoria)}"></i>`;
    }
}

// ===== FUNCIONES GLOBALES =====
window.mostrarSeccion = mostrarSeccion;
window.cargarProductos = cargarProductos;
window.verDetalleProducto = verDetalleProducto;
window.hacerOferta = hacerOferta;
window.editarProducto = editarProducto;
window.eliminarProducto = eliminarProducto;
window.cambiarPagina = cambiarPagina;
window.removerImagen = removerImagen;