let catalogoInstrumentos = [];
let carritoCompras = [];
let historialInstrumentos = [];
let descuentoActivo = 0;

const contadorCarrito = document.getElementById("contador-carrito");
const contenedorCarrito = document.getElementById("contenedor-carrito");
const resumenCarrito = document.getElementById("resumen-carrito");
const feedbackCarrito = document.getElementById("feedback-carrito");
const inputCupon = document.getElementById("input-cupon");
const btnAplicarCupon = document.getElementById("btn-aplicar-cupon");
const btnVaciarCarrito = document.getElementById("btn-vaciar-carrito");
const seccionCheckout = document.getElementById("seccion-checkout");
const formularioCheckout = document.getElementById("formulario-checkout");
const inputClienteNombre = document.getElementById("input-cliente-nombre");
const inputClienteEmail = document.getElementById("input-cliente-email");
const inputClienteTelefono = document.getElementById("input-cliente-telefono");
const selectMedioPago = document.getElementById("select-medio-pago");
const inputClienteDireccion = document.getElementById("input-cliente-direccion");
const btnConfirmarCompra = document.getElementById("btn-confirmar-compra");
const feedbackCheckout = document.getElementById("feedback-checkout");
const seccionComprobante = document.getElementById("seccion-comprobante");
const contenedorComprobante = document.getElementById("contenedor-comprobante");

function guardarEstadoCarrito() {
    localStorage.setItem(claveCatalogo, JSON.stringify(catalogoInstrumentos));
    localStorage.setItem(claveHistorial, JSON.stringify(historialInstrumentos));

    if (carritoCompras.length > 0) {
        localStorage.setItem(claveCarrito, JSON.stringify(carritoCompras));
    } else {
        localStorage.removeItem(claveCarrito);
    }
}

function actualizarContadorCarrito() {
    const totalUnidades = carritoCompras.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);
    contadorCarrito.textContent = totalUnidades;
}

function renderizarCarrito() {
    contenedorCarrito.innerHTML = "";
    actualizarContadorCarrito();

    if (carritoCompras.length === 0) {
        const contenedorVacio = document.createElement("div");
        contenedorVacio.className = "carrito-vacio";

        const textoVacio = document.createElement("p");
        textoVacio.className = "mensaje-vacio";
        textoVacio.textContent = "Tu carrito está vacío. Agregá instrumentos desde el catálogo.";

        const enlaceVolver = document.createElement("a");
        enlaceVolver.href = "../index.html";
        enlaceVolver.className = "btn-nav-volver";
        enlaceVolver.textContent = "Ir al catálogo";

        contenedorVacio.appendChild(textoVacio);
        contenedorVacio.appendChild(enlaceVolver);
        contenedorCarrito.appendChild(contenedorVacio);

        resumenCarrito.innerHTML = "<span>Total a pagar (0 unidades):</span><strong>$0</strong>";
        seccionCheckout.classList.add("oculto");
        btnAplicarCupon.disabled = true;
        btnVaciarCarrito.disabled = true;
    } else {
        seccionCheckout.classList.remove("oculto");
        seccionComprobante.classList.add("oculto");
        btnAplicarCupon.disabled = false;
        btnVaciarCarrito.disabled = false;

        carritoCompras.forEach((item) => {
            const { id, nombre, categoria, precio, imagen, cantidad } = item;
            const subtotal = precio * cantidad;
            const rutaImagen = imagen ? `../${imagen}` : `../${obtenerImagenPorCategoria(categoria, nombre)}`;

            const fila = document.createElement("div");
            fila.className = "item-carrito";

            const bloqueInfo = document.createElement("div");
            bloqueInfo.className = "item-carrito-principal";

            const miniatura = document.createElement("img");
            miniatura.src = rutaImagen;
            miniatura.alt = nombre;
            miniatura.className = "imagen-carrito";

            const infoTexto = document.createElement("div");
            infoTexto.className = "info-item-carrito";
            infoTexto.innerHTML = `
                <h3>${nombre}</h3>
                <p>${categoria} | Unitario: ${formatearPrecio(precio)} | Cantidad: ${cantidad}</p>
            `;

            bloqueInfo.appendChild(miniatura);
            bloqueInfo.appendChild(infoTexto);

            const bloqueAcciones = document.createElement("div");
            bloqueAcciones.className = "acciones-item-carrito";

            const subtotalTexto = document.createElement("span");
            subtotalTexto.className = "subtotal-item";
            subtotalTexto.textContent = formatearPrecio(subtotal);

            const controlesCantidad = document.createElement("div");
            controlesCantidad.className = "controles-cantidad";

            const botonRestar = document.createElement("button");
            botonRestar.type = "button";
            botonRestar.className = "btn-secundario btn-cantidad";
            botonRestar.textContent = "-";
            botonRestar.addEventListener("click", () => {
                quitarUnidadDelCarrito(id);
            });

            const botonSumar = document.createElement("button");
            botonSumar.type = "button";
            botonSumar.className = "btn-primario btn-cantidad";
            botonSumar.textContent = "+";
            botonSumar.addEventListener("click", () => {
                sumarUnidadAlCarrito(id);
            });

            const botonBorrar = document.createElement("button");
            botonBorrar.type = "button";
            botonBorrar.className = "btn-peligro btn-eliminar-item";
            botonBorrar.textContent = "Eliminar";
            botonBorrar.addEventListener("click", () => {
                eliminarItemDelCarrito(id);
            });

            controlesCantidad.appendChild(botonRestar);
            controlesCantidad.appendChild(botonSumar);
            controlesCantidad.appendChild(botonBorrar);

            bloqueAcciones.appendChild(subtotalTexto);
            bloqueAcciones.appendChild(controlesCantidad);

            fila.appendChild(bloqueInfo);
            fila.appendChild(bloqueAcciones);
            contenedorCarrito.appendChild(fila);
        });

        const totalUnidades = carritoCompras.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);
        const subtotalPagar = carritoCompras.reduce((acumulador, { precio, cantidad }) => acumulador + precio * cantidad, 0);
        const montoDescuento = descuentoActivo > 0 ? subtotalPagar * (descuentoActivo / 100) : 0;
        const totalPagar = subtotalPagar - montoDescuento;
        const detalleDescuento = descuentoActivo > 0
            ? ` | Cupón ${codigoCuponValido} (-${formatearPrecio(montoDescuento)})`
            : "";

        resumenCarrito.innerHTML = `
            <span>Total a pagar (${totalUnidades} unidades${detalleDescuento}):</span>
            <strong>${formatearPrecio(totalPagar)}</strong>
        `;
    }
}

async function inicializarCarrito() {
    try {
        const catalogoGuardado = JSON.parse(localStorage.getItem(claveCatalogo));
        catalogoInstrumentos = catalogoGuardado || await obtenerCatalogoDesdeJson("../data/instrumentos.json");
        carritoCompras = JSON.parse(localStorage.getItem(claveCarrito)) || [];
        historialInstrumentos = JSON.parse(localStorage.getItem(claveHistorial)) || [];
    } catch (error) {
        catalogoInstrumentos = [];
        carritoCompras = [];
        historialInstrumentos = [];
        mostrarToast("No se pudo recuperar el inventario local", "error");
    } finally {
        renderizarCarrito();
    }
}

function sumarUnidadAlCarrito(idInstrumento) {
    const itemCarrito = carritoCompras.find((item) => item.id === idInstrumento);
    const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

    if (itemCarrito && instrumento) {
        if (instrumento.stock === 0) {
            feedbackCarrito.textContent = `No queda más stock disponible de "${itemCarrito.nombre}".`;
            feedbackCarrito.className = "feedback feedback-error";
            mostrarToast(`Sin más stock de ${itemCarrito.nombre}`, "error");
        } else {
            instrumento.stock -= 1;
            itemCarrito.cantidad += 1;
            guardarEstadoCarrito();
            feedbackCarrito.textContent = `Se sumó 1 unidad de "${itemCarrito.nombre}".`;
            feedbackCarrito.className = "feedback feedback-exito";
            mostrarToast(`+1 ${itemCarrito.nombre}`, "exito");
            renderizarCarrito();
        }
    }
}

function quitarUnidadDelCarrito(idInstrumento) {
    const itemCarrito = carritoCompras.find((item) => item.id === idInstrumento);

    if (itemCarrito) {
        const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);
        if (instrumento) {
            instrumento.stock += 1;
        }

        if (itemCarrito.cantidad > 1) {
            itemCarrito.cantidad -= 1;
        } else {
            const indice = carritoCompras.findIndex((item) => item.id === idInstrumento);
            if (indice !== -1) {
                carritoCompras.splice(indice, 1);
            }
        }

        if (carritoCompras.length === 0) {
            descuentoActivo = 0;
            inputCupon.value = "";
        }

        guardarEstadoCarrito();
        feedbackCarrito.textContent = `Se quitó 1 unidad de "${itemCarrito.nombre}".`;
        feedbackCarrito.className = "feedback feedback-info";
        mostrarToast(`-1 ${itemCarrito.nombre}`, "info");
        renderizarCarrito();
    }
}

function eliminarItemDelCarrito(idInstrumento) {
    const indice = carritoCompras.findIndex((item) => item.id === idInstrumento);

    if (indice !== -1) {
        const itemEliminado = carritoCompras[indice];
        const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

        if (instrumento) {
            instrumento.stock += itemEliminado.cantidad;
        }

        carritoCompras.splice(indice, 1);

        if (carritoCompras.length === 0) {
            descuentoActivo = 0;
            inputCupon.value = "";
        }

        guardarEstadoCarrito();
        feedbackCarrito.textContent = `Se eliminó "${itemEliminado.nombre}" (${itemEliminado.cantidad} u.) del carrito y se devolvió su stock.`;
        feedbackCarrito.className = "feedback feedback-info";
        mostrarToast(`Eliminado del carrito: ${itemEliminado.nombre}`, "info");
        renderizarCarrito();
    }
}

async function vaciarCarrito() {
    if (carritoCompras.length > 0) {
        const resultado = await Swal.fire({
            title: "¿Vaciar el carrito?",
            text: "Se devolverán todas las unidades al stock disponible.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, vaciar",
            cancelButtonText: "Cancelar",
            buttonsStyling: false,
            backdrop: fondoBackdropModal,
            customClass: clasesModalPeligro
        });

        if (resultado.isConfirmed) {
            carritoCompras.forEach(({ id, cantidad }) => {
                const instrumento = catalogoInstrumentos.find((item) => item.id === id);
                if (instrumento) {
                    instrumento.stock += cantidad;
                }
            });

            carritoCompras = [];
            descuentoActivo = 0;
            inputCupon.value = "";

            guardarEstadoCarrito();
            feedbackCarrito.textContent = "Carrito vaciado. Se restauró todo el stock al catálogo.";
            feedbackCarrito.className = "feedback feedback-info";
            mostrarToast("Carrito vaciado y stock restaurado", "info");
            renderizarCarrito();
        }
    }
}

async function aplicarCupon() {
    btnAplicarCupon.disabled = true;
    btnAplicarCupon.textContent = "Validando...";
    feedbackCarrito.textContent = "Validando cupón de descuento...";
    feedbackCarrito.className = "feedback feedback-info";

    try {
        const { codigo, porcentaje } = await validarCuponAsincrono(inputCupon.value);
        descuentoActivo = porcentaje;
        feedbackCarrito.textContent = `Cupón ${codigo} aplicado: tenés un ${porcentaje}% de descuento en tu compra.`;
        feedbackCarrito.className = "feedback feedback-exito";
        mostrarToast(`Cupón ${codigo} aplicado (${porcentaje}% OFF)`, "exito");
    } catch (error) {
        descuentoActivo = 0;
        feedbackCarrito.textContent = error.message;
        feedbackCarrito.className = "feedback feedback-error";
        mostrarToast(error.message, "error");
    } finally {
        btnAplicarCupon.disabled = carritoCompras.length === 0;
        btnAplicarCupon.textContent = "Aplicar cupón";
        renderizarCarrito();
    }
}

function renderizarComprobante(datosOrden, datosCliente, itemsComprados) {
    const { numeroOrden, fecha, unidades, subtotal, descuento, totalFinal } = datosOrden;
    const { nombre, email, telefono, direccion, medioPago } = datosCliente;

    contenedorComprobante.innerHTML = "";

    const cabecera = document.createElement("div");
    cabecera.className = "comprobante-cabecera";
    cabecera.innerHTML = `
        <span class="etiqueta-comprobante">Compra confirmada</span>
        <h2>Comprobante de compra #${numeroOrden}</h2>
        <p>Fecha de emisión: ${fecha}</p>
    `;

    const bloqueCliente = document.createElement("div");
    bloqueCliente.className = "comprobante-datos";
    bloqueCliente.innerHTML = `
        <h3>Datos del cliente</h3>
        <p><strong>Cliente:</strong> ${nombre}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Teléfono:</strong> ${telefono}</p>
        <p><strong>Dirección:</strong> ${direccion}</p>
        <p><strong>Medio de pago:</strong> ${medioPago}</p>
    `;

    const tituloDetalle = document.createElement("h3");
    tituloDetalle.className = "comprobante-subtitulo";
    tituloDetalle.textContent = `Detalle de instrumentos (${unidades} unidades)`;

    const listaItems = document.createElement("ul");
    listaItems.className = "comprobante-lista";

    itemsComprados.forEach(({ nombre: nombreProducto, precio, cantidad }) => {
        const filaDetalle = document.createElement("li");
        const textoProducto = document.createElement("span");
        textoProducto.textContent = `${cantidad}x ${nombreProducto} (${formatearPrecio(precio)} c/u)`;
        const montoLinea = document.createElement("strong");
        montoLinea.textContent = formatearPrecio(precio * cantidad);

        filaDetalle.appendChild(textoProducto);
        filaDetalle.appendChild(montoLinea);
        listaItems.appendChild(filaDetalle);
    });

    const bloqueTotales = document.createElement("div");
    bloqueTotales.className = "comprobante-totales";
    const lineaDescuento = descuento > 0
        ? `<p><span>Descuento (${codigoCuponValido}):</span><strong>-${formatearPrecio(descuento)}</strong></p>`
        : "";

    bloqueTotales.innerHTML = `
        <p><span>Subtotal:</span><strong>${formatearPrecio(subtotal)}</strong></p>
        ${lineaDescuento}
        <p class="comprobante-total-final"><span>Total abonado:</span><strong>${formatearPrecio(totalFinal)}</strong></p>
    `;

    const acciones = document.createElement("div");
    acciones.className = "comprobante-acciones";

    const enlaceSeguir = document.createElement("a");
    enlaceSeguir.href = "../index.html";
    enlaceSeguir.className = "btn-nav-volver";
    enlaceSeguir.textContent = "Volver al catálogo";
    acciones.appendChild(enlaceSeguir);

    contenedorComprobante.appendChild(cabecera);
    contenedorComprobante.appendChild(bloqueCliente);
    contenedorComprobante.appendChild(tituloDetalle);
    contenedorComprobante.appendChild(listaItems);
    contenedorComprobante.appendChild(bloqueTotales);
    contenedorComprobante.appendChild(acciones);

    seccionComprobante.classList.remove("oculto");
    seccionComprobante.scrollIntoView({ behavior: "smooth" });
}

async function manejarCheckout(event) {
    event.preventDefault();

    const nombre = inputClienteNombre.value.trim();
    const email = inputClienteEmail.value.trim();
    const telefono = inputClienteTelefono.value.trim();
    const direccion = inputClienteDireccion.value.trim();
    const medioPago = selectMedioPago.value;

    if (nombre.length < 3) {
        feedbackCheckout.textContent = "Error: ingresá tu nombre y apellido completo.";
        feedbackCheckout.className = "feedback feedback-error";
        mostrarToast("Ingresá un nombre y apellido válido", "error");
    } else if (!email.includes("@") || !email.includes(".")) {
        feedbackCheckout.textContent = "Error: ingresá un correo electrónico válido.";
        feedbackCheckout.className = "feedback feedback-error";
        mostrarToast("Ingresá un correo electrónico válido", "error");
    } else if (telefono.length < 7 || isNaN(Number(telefono))) {
        feedbackCheckout.textContent = "Error: ingresá un teléfono numérico válido (mínimo 7 dígitos).";
        feedbackCheckout.className = "feedback feedback-error";
        mostrarToast("Ingresá un teléfono numérico válido", "error");
    } else if (direccion.length < 5) {
        feedbackCheckout.textContent = "Error: ingresá una dirección de entrega válida.";
        feedbackCheckout.className = "feedback feedback-error";
        mostrarToast("Ingresá una dirección de entrega", "error");
    } else {
        btnConfirmarCompra.disabled = true;
        btnConfirmarCompra.textContent = "Procesando...";
        feedbackCheckout.textContent = "Procesando tu compra y generando el comprobante...";
        feedbackCheckout.className = "feedback feedback-info";

        try {
            const datosOrden = await procesarCompraAsincrona(carritoCompras, descuentoActivo);
            const itemsComprados = [...carritoCompras];
            const datosCliente = { nombre, email, telefono, direccion, medioPago };

            historialInstrumentos.unshift(
                `Compra ${datosOrden.numeroOrden}: ${nombre} (${datosOrden.unidades} u.) | Total: ${formatearPrecio(datosOrden.totalFinal)}`
            );
            if (historialInstrumentos.length > limiteHistorial) {
                historialInstrumentos.pop();
            }

            carritoCompras = [];
            descuentoActivo = 0;
            inputCupon.value = "";
            formularioCheckout.reset();
            feedbackCheckout.classList.add("oculto");
            feedbackCarrito.classList.add("oculto");

            guardarEstadoCarrito();
            renderizarCarrito();
            renderizarComprobante(datosOrden, datosCliente, itemsComprados);

            await Swal.fire({
                title: "¡Compra confirmada!",
                text: `Orden ${datosOrden.numeroOrden} generada para ${nombre} por ${formatearPrecio(datosOrden.totalFinal)}.`,
                icon: "success",
                confirmButtonText: "Ver comprobante",
                buttonsStyling: false,
                backdrop: fondoBackdropModal,
                customClass: clasesModalExito
            });
        } catch (error) {
            feedbackCheckout.textContent = error.message;
            feedbackCheckout.className = "feedback feedback-error";
            await Swal.fire({
                title: "No se pudo finalizar",
                text: error.message,
                icon: "error",
                confirmButtonText: "Aceptar",
                buttonsStyling: false,
                backdrop: fondoBackdropModal,
                customClass: clasesModalPeligro
            });
        } finally {
            btnConfirmarCompra.disabled = false;
            btnConfirmarCompra.textContent = "Confirmar compra";
        }
    }
}

btnAplicarCupon.addEventListener("click", aplicarCupon);
btnVaciarCarrito.addEventListener("click", vaciarCarrito);
formularioCheckout.addEventListener("submit", manejarCheckout);

inicializarCarrito();