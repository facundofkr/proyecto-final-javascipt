// Estado en memoria de la aplicación
let catalogoInstrumentos = [];
let carritoCompras = [];
let historialInstrumentos = [];
let proximoId = 1;
let descuentoActivo = 0;
let modoEmpleadoActivo = false;

// Selección de elementos del DOM
const bannerPromo = document.getElementById("banner-promo");
const tituloPromo = document.getElementById("titulo-promo");
const textoPromo = document.getElementById("texto-promo");
const btnCerrarPromo = document.getElementById("btn-cerrar-promo");
const inputBusqueda = document.getElementById("input-busqueda");
const inputPrecioMaximo = document.getElementById("input-precio-maximo");
const btnLimpiarFiltros = document.getElementById("btn-limpiar-filtros");
const estadoCarga = document.getElementById("estado-carga");
const contenedorInstrumentos = document.getElementById("contenedor-instrumentos");
const contenedorCarrito = document.getElementById("contenedor-carrito");
const resumenCarrito = document.getElementById("resumen-carrito");
const inputCupon = document.getElementById("input-cupon");
const btnAplicarCupon = document.getElementById("btn-aplicar-cupon");
const btnFinalizarCompra = document.getElementById("btn-finalizar-compra");
const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito");
const btnModoEmpleado = document.getElementById("btn-modo-empleado");
const panelEmpleados = document.getElementById("panel-empleados");
const formularioInstrumento = document.getElementById("formulario-instrumento");
const inputNombre = document.querySelector("#input-nombre");
const selectCategoria = document.querySelector("#select-categoria");
const inputPrecio = document.querySelector("#input-precio");
const inputStock = document.querySelector("#input-stock");
const mensajeFeedback = document.getElementById("mensaje-feedback");
const panelEstadisticas = document.getElementById("panel-estadisticas");
const btnRestablecer = document.getElementById("btn-restablecer");
const listaHistorial = document.getElementById("lista-historial");

// Funciones de estado, historial y actualización de vista
function mostrarFeedback(texto, tipo) {
    mostrarFeedbackEnDom(mensajeFeedback, texto, tipo);
}

function programarAvisoPromocional() {
    setTimeout(() => {
        tituloPromo.textContent = "Drummer Day";
        textoPromo.innerHTML = `
            <span class="nota-linea">Dólar referencia <strong>U$D ${cotizacionDolarHoy.toLocaleString("es-AR")}</strong></span>
            <span class="nota-cupon">Cupón <em>"${codigoCuponValido}"</em></span>
            <span class="nota-descuento">(${porcentajeCupon}% en toda la compra)</span>
        `;
        bannerPromo.classList.remove("oculto");
    }, 3000);
}

function registrarEnHistorial(textoRegistro, prefijoAgrupable = "") {
    if (prefijoAgrupable !== "" && historialInstrumentos[0]?.startsWith(prefijoAgrupable)) {
        historialInstrumentos.splice(0, 1, textoRegistro);
        return { estadoRegistro: "Registro actualizado", elementoEliminado: null };
    }

    const estadoRegistro = historialInstrumentos.includes(textoRegistro)
        ? "Registro previo en posición " + historialInstrumentos.indexOf(textoRegistro)
        : "Nuevo registro";

    historialInstrumentos.unshift(textoRegistro);
    const elementoEliminado = historialInstrumentos.length > limiteHistorial
        ? historialInstrumentos.pop()
        : null;

    return { estadoRegistro, elementoEliminado };
}

function obtenerInstrumentosFiltrados() {
    const consulta = inputBusqueda.value.trim().toLowerCase();
    const precioTexto = inputPrecioMaximo.value.trim();
    const precioMaximo = Number(precioTexto);

    return catalogoInstrumentos.filter(({ id, nombre, categoria, precio }) => {
        const coincideTexto =
            consulta === "" ||
            nombre.toLowerCase().includes(consulta) ||
            categoria.toLowerCase().includes(consulta) ||
            String(id) === consulta;

        const coincidePrecio =
            precioTexto === "" ||
            isNaN(precioMaximo) ||
            precio <= precioMaximo;

        return coincideTexto && coincidePrecio;
    });
}

function actualizarVista() {
    actualizarEstadoPanelEmpleados(panelEmpleados, btnModoEmpleado, modoEmpleadoActivo);
    renderizarEstadisticas(panelEstadisticas, catalogoInstrumentos, carritoCompras);
    renderizarHistorial(listaHistorial, historialInstrumentos);
    renderizarCatalogo(
        contenedorInstrumentos,
        obtenerInstrumentosFiltrados(),
        modoEmpleadoActivo,
        agregarAlCarrito,
        eliminarInstrumento
    );
    renderizarCarrito(
        contenedorCarrito,
        resumenCarrito,
        carritoCompras,
        descuentoActivo,
        agregarAlCarrito,
        quitarDelCarrito
    );
}

function alternarModoEmpleado() {
    modoEmpleadoActivo = !modoEmpleadoActivo;
    actualizarVista();

    const mensaje = modoEmpleadoActivo
        ? "Modo empleado activado: panel de gestión habilitado"
        : "Modo empleado desactivado";

    mostrarToast(mensaje, "info");
}

// Inicialización asíncrona con Fetch API y manejo de errores
async function inicializarTienda() {
    estadoCarga.classList.remove("oculto");
    contenedorInstrumentos.innerHTML = "";
    mostrarFeedback("Cargando productos desde la base de datos...", "info");

    try {
        const catalogoRemoto = await obtenerCatalogoDesdeJson();
        const catalogoGuardado = leerStorageSeguro(claveCatalogo, null);

        catalogoInstrumentos = catalogoGuardado !== null
            ? instanciarCatalogo(catalogoGuardado)
            : [...catalogoRemoto];

        carritoCompras = leerStorageSeguro(claveCarrito, []);
        historialInstrumentos = leerStorageSeguro(claveHistorial, []);
        proximoId = obtenerProximoId(catalogoInstrumentos);

        guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);
        mostrarFeedback(`Productos cargados con éxito (${catalogoInstrumentos.length} instrumentos).`, "exito");
        mostrarToast(`Catálogo cargado con éxito (${catalogoInstrumentos.length} instrumentos)`, "exito");
    } catch (error) {
        catalogoInstrumentos = [];
        carritoCompras = [];
        historialInstrumentos = [];
        proximoId = 1;

        mostrarFeedback(`Error al cargar los productos: ${error.message}`, "error");
        mostrarToast("Error al conectar con la base de datos de instrumentos", "error");
        mostrarAlertaModal("Error de carga", error.message, "error");
    } finally {
        estadoCarga.classList.add("oculto");
        actualizarVista();
    }
}

// Acciones de catálogo, carrito, cupón y filtros
function manejarEnvioFormulario(event) {
    event.preventDefault();

    const nombreInstrumento = inputNombre.value.trim();
    const opcionCategoria = Number(selectCategoria.value);
    const precioValor = inputPrecio.value.trim();
    const stockValor = inputStock.value.trim();
    const precio = Number(precioValor);
    const stock = Number(stockValor);

    if (nombreInstrumento === "") {
        mostrarFeedback("Error: debés ingresar un nombre válido para el instrumento.", "error");
        mostrarToast("Ingresá un nombre válido para el instrumento", "error");
        return;
    }

    if (precioValor === "" || isNaN(precio) || precio <= 0) {
        mostrarFeedback("Error: ingresá un precio numérico mayor a 0.", "error");
        mostrarToast("Ingresá un precio numérico mayor a 0", "error");
        return;
    }

    if (stockValor === "" || isNaN(stock) || stock % 1 !== 0 || stock < 1 || stock > 100) {
        mostrarFeedback("Error: ingresá un stock entero entre 1 y 100.", "error");
        mostrarToast("Ingresá un stock entero entre 1 y 100", "error");
        return;
    }

    const instrumentoExistente = buscarInstrumentoObjeto(catalogoInstrumentos, nombreInstrumento);

    if (instrumentoExistente !== null) {
        instrumentoExistente.precio = precio;
        instrumentoExistente.agregarStock(stock);

        const itemEnCarrito = carritoCompras.find((item) => item.id === instrumentoExistente.id);
        if (itemEnCarrito) {
            itemEnCarrito.precio = precio;
        }

        const { estadoRegistro, elementoEliminado } = registrarEnHistorial(
            `Stock actualizado: ${instrumentoExistente.nombre} (${formatearPrecio(precio)})`
        );
        const detalleEliminado = elementoEliminado ? ` | Salió del historial: ${elementoEliminado}` : "";

        mostrarFeedback(
            `Actualizado: ${instrumentoExistente.obtenerResumen()} | ${estadoRegistro}${detalleEliminado}.`,
            "exito"
        );
        mostrarToast(`Stock actualizado: ${instrumentoExistente.nombre}`, "exito");
    } else {
        const categoria = obtenerCategoria(opcionCategoria);
        const imagen = obtenerImagenPorCategoria(categoria, nombreInstrumento);
        const nuevoInstrumento = new Instrumento(
            proximoId,
            nombreInstrumento,
            categoria,
            precio,
            stock,
            imagen
        );
        nuevoInstrumento.actualizarEstadoStock();
        proximoId++;

        catalogoInstrumentos.push(nuevoInstrumento);
        const { estadoRegistro, elementoEliminado } = registrarEnHistorial(
            `Nuevo: ${nuevoInstrumento.nombre} (${formatearPrecio(precio)})`
        );
        const detalleEliminado = elementoEliminado ? ` | Salió del historial: ${elementoEliminado}` : "";

        mostrarFeedback(
            `Agregado: ${nuevoInstrumento.obtenerResumen()} | ${estadoRegistro}${detalleEliminado}.`,
            "exito"
        );
        mostrarToast(`Agregado al catálogo: ${nuevoInstrumento.nombre}`, "exito");
    }

    guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);
    formularioInstrumento.reset();
    actualizarVista();
}

function agregarAlCarrito(idInstrumento) {
    const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

    if (!instrumento) {
        return;
    }

    const stockDescontado = instrumento.descontarStock(1);

    if (!stockDescontado) {
        mostrarFeedback(`No queda stock disponible de ${instrumento.nombre}.`, "error");
        mostrarToast(`Sin stock de ${instrumento.nombre}`, "error");
        return;
    }

    const itemExistente = carritoCompras.find((item) => item.id === idInstrumento);
    const { id, nombre, categoria, precio } = instrumento;
    let cantidadActual = 1;

    if (itemExistente) {
        itemExistente.cantidad++;
        cantidadActual = itemExistente.cantidad;
    } else {
        carritoCompras.push({ id, nombre, categoria, precio, cantidad: 1 });
    }

    registrarEnHistorial(
        `Al carrito: ${nombre} x${cantidadActual} (${formatearPrecio(precio * cantidadActual)})`,
        `Al carrito: ${nombre}`
    );
    guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);
    mostrarFeedback(`Se agregó "${nombre}" (${formatearPrecio(precio)}) al carrito.`, "exito");
    mostrarToast(`+1 ${nombre} añadido al carrito`, "exito");
    actualizarVista();
}

function quitarDelCarrito(idInstrumento) {
    const itemCarrito = carritoCompras.find((item) => item.id === idInstrumento);

    if (!itemCarrito) {
        return;
    }

    catalogoInstrumentos.find((item) => item.id === idInstrumento)?.agregarStock(1);

    itemCarrito.cantidad > 1
        ? itemCarrito.cantidad--
        : carritoCompras.splice(carritoCompras.indexOf(itemCarrito), 1);

    if (carritoCompras.length === 0) {
        descuentoActivo = 0;
        inputCupon.value = "";
    }

    guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);
    mostrarFeedback(`Se quitó 1 unidad de "${itemCarrito.nombre}" del carrito.`, "info");
    mostrarToast(`Se quitó 1 unidad de ${itemCarrito.nombre}`, "info");
    actualizarVista();
}

async function vaciarCarrito() {
    if (carritoCompras.length === 0) {
        mostrarFeedback("El carrito ya está vacío.", "info");
        mostrarToast("El carrito ya está vacío", "info");
        return;
    }

    const resultado = await confirmarAccionModal(
        "¿Vaciar el carrito?",
        "Se devolverán todas las unidades al stock disponible.",
        "Sí, vaciar"
    );

    if (!resultado.isConfirmed) {
        return;
    }

    carritoCompras.forEach(({ id, cantidad }) => {
        catalogoInstrumentos.find((prod) => prod.id === id)?.agregarStock(cantidad);
    });

    carritoCompras.splice(0, carritoCompras.length);
    descuentoActivo = 0;
    inputCupon.value = "";

    guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);
    mostrarFeedback("Carrito vaciado. Se restauró el stock al catálogo.", "info");
    mostrarToast("Carrito vaciado y stock restaurado", "info");
    actualizarVista();
}

async function aplicarCupon() {
    btnAplicarCupon.disabled = true;
    btnAplicarCupon.textContent = "Validando...";
    mostrarFeedback("Validando cupón de descuento...", "info");

    try {
        const { codigo, porcentaje } = await validarCuponAsincrono(inputCupon.value);
        descuentoActivo = porcentaje;
        mostrarFeedback(`Cupón ${codigo} aplicado: tenés un ${porcentaje}% de descuento en tu carrito.`, "exito");
        mostrarToast(`Cupón ${codigo} aplicado (${porcentaje}% OFF)`, "exito");
    } catch (error) {
        descuentoActivo = 0;
        mostrarFeedback(error.message, "error");
        mostrarToast(error.message, "error");
    } finally {
        btnAplicarCupon.disabled = false;
        btnAplicarCupon.textContent = "Aplicar cupón";
        renderizarCarrito(
            contenedorCarrito,
            resumenCarrito,
            carritoCompras,
            descuentoActivo,
            agregarAlCarrito,
            quitarDelCarrito
        );
    }
}

async function finalizarCompra() {
    btnFinalizarCompra.disabled = true;
    btnFinalizarCompra.textContent = "Procesando...";
    mostrarFeedback("Procesando tu operación de compra...", "info");

    try {
        const { numeroOrden, unidades, totalFinal, descuento, detalleProductos } = await procesarCompraAsincrona(
            carritoCompras,
            descuentoActivo
        );
        const detalleAhorro = descuento > 0 ? ` (ahorraste ${formatearPrecio(descuento)})` : "";
        const mensajeExito = `Orden ${numeroOrden}: ${unidades} instrumento(s) por ${formatearPrecio(totalFinal)}${detalleAhorro}.`;

        registrarEnHistorial(
            `Compra ${numeroOrden}: ${detalleProductos} | Total: ${formatearPrecio(totalFinal)}`
        );

        carritoCompras.splice(0, carritoCompras.length);
        descuentoActivo = 0;
        inputCupon.value = "";
        guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);

        mostrarFeedback(`¡Compra confirmada! ${mensajeExito}`, "exito");
        await mostrarAlertaModal("¡Compra confirmada!", mensajeExito, "success");
    } catch (error) {
        mostrarFeedback(`No se pudo procesar la operación: ${error.message}`, "error");
        await mostrarAlertaModal("No se pudo finalizar", error.message, "error");
    } finally {
        btnFinalizarCompra.disabled = false;
        btnFinalizarCompra.textContent = "Finalizar compra";
        actualizarVista();
    }
}

async function eliminarInstrumento(idInstrumento) {
    const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

    if (!instrumento) {
        return;
    }

    const { id, nombre } = instrumento;
    const resultado = await confirmarAccionModal(
        `¿Eliminar "${nombre}"?`,
        "El instrumento se quitará del catálogo y del almacenamiento local.",
        "Sí, eliminar"
    );

    if (!resultado.isConfirmed) {
        return;
    }

    catalogoInstrumentos.splice(catalogoInstrumentos.indexOf(instrumento), 1);

    const indiceCarrito = carritoCompras.findIndex((item) => item.id === idInstrumento);
    indiceCarrito !== -1 && carritoCompras.splice(indiceCarrito, 1);

    if (carritoCompras.length === 0) {
        descuentoActivo = 0;
        inputCupon.value = "";
    }

    registrarEnHistorial(`Eliminado: ${nombre} (ID #${id})`);
    guardarEstadoEnStorage(catalogoInstrumentos, carritoCompras, historialInstrumentos);
    mostrarFeedback(`Se eliminó "${nombre}" (ID #${id}) del catálogo y del almacenamiento local.`, "info");
    mostrarToast(`Eliminado: ${nombre}`, "info");
    actualizarVista();
}

async function restablecerTienda() {
    const resultado = await confirmarAccionModal(
        "¿Restablecer la tienda?",
        "Se borrarán los cambios guardados y se volverá a cargar el catálogo original desde JSON.",
        "Sí, restablecer"
    );

    if (!resultado.isConfirmed) {
        return;
    }

    limpiarStorageTienda();

    descuentoActivo = 0;
    inputCupon.value = "";
    inputBusqueda.value = "";
    inputPrecioMaximo.value = "";

    inicializarTienda();
}

function manejarFiltroTeclado() {
    const filtrados = obtenerInstrumentosFiltrados();
    const hayResultados = filtrados.some((instrumento) => instrumento.id > 0);

    renderizarCatalogo(
        contenedorInstrumentos,
        filtrados,
        modoEmpleadoActivo,
        agregarAlCarrito,
        eliminarInstrumento
    );

    if (inputBusqueda.value.trim() === "" && inputPrecioMaximo.value.trim() === "") {
        mostrarFeedback(`Mostrando todos los instrumentos (${catalogoInstrumentos.length}).`, "info");
    } else if (hayResultados) {
        mostrarFeedback(`Filtro activo: se encontraron ${filtrados.length} instrumento(s).`, "info");
    } else {
        mostrarFeedback("Filtro activo: ningún instrumento coincide con la búsqueda.", "error");
    }
}

function limpiarFiltros() {
    inputBusqueda.value = "";
    inputPrecioMaximo.value = "";
    renderizarCatalogo(
        contenedorInstrumentos,
        catalogoInstrumentos,
        modoEmpleadoActivo,
        agregarAlCarrito,
        eliminarInstrumento
    );
    mostrarFeedback(`Filtros limpiados. Mostrando ${catalogoInstrumentos.length} instrumento(s).`, "info");
}

// Registro de eventos globales e inicialización con Fetch API
btnCerrarPromo.addEventListener("click", () => {
    bannerPromo.classList.add("oculto");
});
btnModoEmpleado.addEventListener("click", alternarModoEmpleado);
formularioInstrumento.addEventListener("submit", manejarEnvioFormulario);
inputBusqueda.addEventListener("keyup", manejarFiltroTeclado);
inputBusqueda.addEventListener("keydown", (event) => {
    event.key === "Escape" && limpiarFiltros();
});
inputPrecioMaximo.addEventListener("keyup", manejarFiltroTeclado);
inputPrecioMaximo.addEventListener("change", manejarFiltroTeclado);
btnLimpiarFiltros.addEventListener("click", limpiarFiltros);
btnAplicarCupon.addEventListener("click", aplicarCupon);
btnVaciarCarrito.addEventListener("click", vaciarCarrito);
btnFinalizarCompra.addEventListener("click", finalizarCompra);
btnRestablecer.addEventListener("click", restablecerTienda);

inicializarTienda();
programarAvisoPromocional();