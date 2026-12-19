const claveCatalogo = "crazyDrummerCatalogo";
const claveCarrito = "crazyDrummerCarrito";
const claveHistorial = "crazyDrummerHistorial";
const codigoCuponValido = "BATERO20";
const porcentajeCupon = 20;
const cotizacionDolarHoy = 1500;
const limiteHistorial = 20;
const fondoBackdropModal = "rgba(12, 11, 10, 0.78)";

const clasesModalExito = {
    popup: "modal-grunge modal-grunge-exito",
    title: "modal-grunge-titulo",
    htmlContainer: "modal-grunge-texto",
    actions: "modal-grunge-acciones",
    confirmButton: "btn-exito modal-grunge-btn"
};

const clasesModalPeligro = {
    popup: "modal-grunge modal-grunge-peligro",
    title: "modal-grunge-titulo",
    htmlContainer: "modal-grunge-texto",
    actions: "modal-grunge-acciones",
    confirmButton: "btn-peligro modal-grunge-btn",
    cancelButton: "btn-secundario modal-grunge-btn"
};

class Instrumento {
    constructor(id, nombre, categoria, precio, stock, imagen) {
        this.id = id;
        this.nombre = nombre;
        this.categoria = categoria;
        this.precio = precio;
        this.stock = stock;
        this.imagen = imagen || obtenerImagenPorCategoria(categoria, nombre);
    }
}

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

function obtenerOpcionCategoria(nombreCategoria) {
    let opcion = "1";

    switch (nombreCategoria) {
        case "Batería":
            opcion = "1";
            break;
        case "Bajo":
            opcion = "2";
            break;
        case "Guitarra":
            opcion = "3";
            break;
        case "Violín":
            opcion = "4";
            break;
        default:
            opcion = "1";
            break;
    }

    return opcion;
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

function formatearPrecio(monto) {
    return "$" + Math.round(monto).toLocaleString("es-AR");
}

function mostrarToast(texto, tipo) {
    let claseTipo = "toast-grunge-info";

    if (tipo === "exito") {
        claseTipo = "toast-grunge-exito";
    } else if (tipo === "error") {
        claseTipo = "toast-grunge-error";
    }

    Toastify({
        text: texto,
        duration: 3000,
        close: true,
        gravity: "top",
        position: "right",
        className: `toast-grunge ${claseTipo}`
    }).showToast();
}

async function obtenerCatalogoDesdeJson(rutaJson) {
    const respuesta = await fetch(rutaJson);

    if (!respuesta.ok) {
        throw new Error(`No se pudo cargar la base de datos (HTTP ${respuesta.status}).`);
    }

    const datosJson = await respuesta.json();
    return datosJson;
}

function validarCuponAsincrono(codigoIngresado) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const codigoLimpio = codigoIngresado.trim().toUpperCase();

            if (codigoLimpio === "") {
                reject(new Error("Ingresá un código de cupón antes de validar."));
            } else if (codigoLimpio !== codigoCuponValido) {
                reject(new Error(`El cupón "${codigoLimpio}" no es válido. Probá con ${codigoCuponValido}.`));
            } else {
                resolve({ codigo: codigoLimpio, porcentaje: porcentajeCupon });
            }
        }, 500);
    });
}

function procesarCompraAsincrona(listaCarrito, porcentajeDescuento) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (listaCarrito.length === 0) {
                reject(new Error("El carrito está vacío. Agregá al menos un instrumento para comprar."));
            } else {
                const subtotal = listaCarrito.reduce((acumulador, { precio, cantidad }) => acumulador + precio * cantidad, 0);
                const unidades = listaCarrito.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);
                const descuento = porcentajeDescuento > 0 ? subtotal * (porcentajeDescuento / 100) : 0;
                const totalFinal = subtotal - descuento;
                const numeroOrden = "CD-" + Math.floor(1000 + Math.random() * 9000);
                const fecha = new Date().toLocaleString("es-AR");

                resolve({ numeroOrden, fecha, unidades, subtotal, descuento, totalFinal });
            }
        }, 800);
    });
}