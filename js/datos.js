// Configuración general, ruta JSON y claves de persistencia
const urlCatalogoJson = "./data/instrumentos.json";
const claveCatalogo = "bateroLocoCatalogoProyectoFinal";
const claveCarrito = "bateroLocoCarritoProyectoFinal";
const claveHistorial = "bateroLocoHistorialProyectoFinal";
const codigoCuponValido = "BATERO20";
const porcentajeCupon = 20;
const cotizacionDolarHoy = 1500;
const limiteHistorial = 20;

// Definición de la clase Instrumento
class Instrumento {
    constructor(id, nombre, categoria, precio, stock, imagen) {
        this.id = id;
        this.nombre = nombre;
        this.categoria = categoria;
        this.precio = precio;
        this.stock = stock;
        this.imagen = imagen || obtenerImagenPorCategoria(categoria, nombre);
        this.estadoStock = "Sin evaluar";
    }

    actualizarEstadoStock() {
        this.estadoStock = evaluarEstadoStock(this.stock);
    }

    agregarStock(cantidadNueva) {
        this.stock += cantidadNueva;
        this.actualizarEstadoStock();
    }

    descontarStock(cantidad) {
        if (this.stock < cantidad) {
            return false;
        }

        this.stock -= cantidad;
        this.actualizarEstadoStock();
        return true;
    }

    obtenerResumen() {
        const { id, nombre, categoria, precio, stock, estadoStock } = this;

        return (
            "ID: " + id +
            " | Instrumento: " + nombre +
            " | Categoría: " + categoria +
            " | Precio: " + formatearPrecio(precio) +
            " | Stock: " + stock +
            " | Estado: " + estadoStock
        );
    }
}

// Funciones auxiliares de datos y categorías
function obtenerCategoria(opcionCategoria) {
    let categoria = "";

    switch (opcionCategoria) {
        case 1:
            categoria = "Batería";
            break;
        case 2:
            categoria = "Bajo";
            break;
        case 3:
            categoria = "Guitarra";
            break;
        case 4:
            categoria = "Violín";
            break;
        default:
            categoria = "Instrumento general";
            break;
    }

    return categoria;
}

function obtenerImagenPorCategoria(categoria, nombre = "") {
    const nombreNormalizado = nombre.toLowerCase();
    let rutaImagen = "";

    switch (categoria) {
        case "Batería":
            rutaImagen =
                nombreNormalizado.includes("electrónica") || nombreNormalizado.includes("electronica")
                    ? "assets/imags/bateria_electronica.jpg"
                    : "assets/imags/bateria.jpg";
            break;
        case "Bajo":
            rutaImagen = "assets/imags/bajo.jpg";
            break;
        case "Guitarra":
            rutaImagen =
                nombreNormalizado.includes("criolla") || nombreNormalizado.includes("clásica") || nombreNormalizado.includes("clasica")
                    ? "assets/imags/guitarra_criolla.jpg"
                    : "assets/imags/guitarra.jpg";
            break;
        case "Violín":
            rutaImagen = "assets/imags/violin.jpg";
            break;
        default:
            rutaImagen = "assets/logo/logo.png";
            break;
    }

    return rutaImagen;
}

const formatearPrecio = (monto) => "$" + Math.round(monto).toLocaleString("es-AR");

const evaluarEstadoStock = (stock) =>
    stock >= 5 ? "Disponible" : stock >= 1 ? "Últimas unidades" : "Sin stock";

const obtenerClaseEstado = (estadoStock) =>
    estadoStock === "Disponible"
        ? "estado-disponible"
        : estadoStock === "Últimas unidades"
            ? "estado-pocas"
            : "estado-agotado";

const buscarInstrumentoObjeto = (listaObjetos, nombreBuscado) =>
    listaObjetos.find((instrumento) => instrumento.nombre.toLowerCase() === nombreBuscado.toLowerCase()) || null;

const instanciarCatalogo = (listaPlana) =>
    listaPlana.map(({ id, nombre, categoria, precio, stock, imagen }) => {
        const instrumento = new Instrumento(id, nombre, categoria, precio, stock, imagen);
        instrumento.actualizarEstadoStock();
        return instrumento;
    });

const obtenerProximoId = (listaObjetos) =>
    listaObjetos.reduce((maximo, { id }) => (id > maximo ? id : maximo), 0) + 1;

// Operaciones de persistencia en localStorage
const leerStorageSeguro = (clave, valorPorDefecto) => {
    try {
        const contenido = localStorage.getItem(clave);
        return contenido !== null ? JSON.parse(contenido) || valorPorDefecto : valorPorDefecto;
    } catch (error) {
        return valorPorDefecto;
    }
};

function guardarEstadoEnStorage(listaCatalogo, listaCarrito, listaHistorial) {
    localStorage.setItem(claveCatalogo, JSON.stringify(listaCatalogo));
    localStorage.setItem(claveHistorial, JSON.stringify(listaHistorial));

    listaCarrito.length > 0
        ? localStorage.setItem(claveCarrito, JSON.stringify(listaCarrito))
        : localStorage.removeItem(claveCarrito);
}

function limpiarStorageTienda() {
    localStorage.removeItem(claveCatalogo);
    localStorage.removeItem(claveCarrito);
    localStorage.removeItem(claveHistorial);
}

// Consumo de JSON local con Fetch API y promesas asíncronas
async function obtenerCatalogoDesdeJson() {
    const response = await fetch(urlCatalogoJson);

    if (!response.ok) {
        throw new Error(`No se pudo cargar la base de datos (HTTP ${response.status}).`);
    }

    const datosJson = await response.json();
    return instanciarCatalogo(datosJson);
}

const validarCuponAsincrono = (codigoIngresado) =>
    new Promise((resolve, reject) => {
        setTimeout(() => {
            const codigoLimpio = codigoIngresado.trim().toUpperCase();

            if (codigoLimpio === "") {
                reject(new Error("Ingresá un código de cupón antes de validar."));
                return;
            }

            if (codigoLimpio !== codigoCuponValido) {
                reject(new Error(`El cupón "${codigoLimpio}" no es válido. Probá con ${codigoCuponValido}.`));
                return;
            }

            resolve({ codigo: codigoLimpio, porcentaje: porcentajeCupon });
        }, 500);
    });

const procesarCompraAsincrona = (listaCarrito, porcentajeDescuento) =>
    new Promise((resolve, reject) => {
        setTimeout(() => {
            if (listaCarrito.length === 0) {
                reject(new Error("El carrito está vacío. Agregá al menos un instrumento para comprar."));
                return;
            }

            const subtotal = listaCarrito.reduce((acumulador, { precio, cantidad }) => acumulador + precio * cantidad, 0);
            const unidades = listaCarrito.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);
            const descuento = subtotal * (porcentajeDescuento / 100);
            const totalFinal = subtotal - descuento;
            const numeroOrden = "BL-" + Math.floor(1000 + Math.random() * 9000);
            const detalleProductos = listaCarrito
                .map(({ nombre, cantidad }) => `${cantidad}x ${nombre}`)
                .join(", ");

            resolve({ numeroOrden, unidades, totalFinal, descuento, detalleProductos });
        }, 900);
    });