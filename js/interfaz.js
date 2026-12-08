// Notificaciones y modales con Toastify y SweetAlert2 (estética grunge 90s)
const mostrarToast = (texto, tipo) => {
    const claseTipo =
        tipo === "exito"
            ? "toast-grunge-exito"
            : tipo === "error"
                ? "toast-grunge-error"
                : "toast-grunge-info";

    Toastify({
        text: texto,
        duration: 3000,
        close: true,
        gravity: "top",
        position: "right",
        className: `toast-grunge ${claseTipo}`
    }).showToast();
};

const mostrarAlertaModal = (titulo, texto, icono) => {
    const claseBorde =
        icono === "success"
            ? "modal-grunge-exito"
            : icono === "error"
                ? "modal-grunge-peligro"
                : "modal-grunge-aviso";

    const claseBotonConfirmar =
        icono === "success"
            ? "btn-exito modal-grunge-btn"
            : icono === "error"
                ? "btn-peligro modal-grunge-btn"
                : "btn-primario modal-grunge-btn";

    return Swal.fire({
        title: titulo,
        text: texto,
        icon: icono,
        confirmButtonText: "Aceptar",
        buttonsStyling: false,
        backdrop: "rgba(12, 11, 10, 0.78)",
        customClass: {
            popup: `modal-grunge ${claseBorde}`,
            title: "modal-grunge-titulo",
            htmlContainer: "modal-grunge-texto",
            actions: "modal-grunge-acciones",
            confirmButton: claseBotonConfirmar
        }
    });
};

const confirmarAccionModal = (titulo, texto, textoConfirmar) =>
    Swal.fire({
        title: titulo,
        text: texto,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: textoConfirmar,
        cancelButtonText: "Cancelar",
        buttonsStyling: false,
        backdrop: "rgba(12, 11, 10, 0.78)",
        customClass: {
            popup: "modal-grunge modal-grunge-peligro",
            title: "modal-grunge-titulo",
            htmlContainer: "modal-grunge-texto",
            actions: "modal-grunge-acciones",
            confirmButton: "btn-peligro modal-grunge-btn",
            cancelButton: "btn-secundario modal-grunge-btn"
        }
    });

// Funciones de renderizado dinámico en el DOM
function mostrarFeedbackEnDom(elementoFeedback, texto, tipo) {
    elementoFeedback.textContent = texto;
    elementoFeedback.className = `feedback feedback-${tipo}`;
}

function actualizarEstadoPanelEmpleados(panelEmpleados, botonModoEmpleado, modoEmpleadoActivo) {
    panelEmpleados.classList.toggle("oculto", !modoEmpleadoActivo);
    botonModoEmpleado.textContent = modoEmpleadoActivo
        ? "Ocultar panel de empleados"
        : "Activar modo empleado";
    botonModoEmpleado.className = modoEmpleadoActivo ? "btn-secundario" : "btn-peligro";
}

function renderizarHistorial(contenedorLista, listaRegistros) {
    if (listaRegistros.length === 0) {
        contenedorLista.innerHTML = `<li class="mensaje-vacio">Todavía no hay compras ni movimientos registrados.</li>`;
        return;
    }

    let contenido = "";

    for (const registro of listaRegistros) {
        contenido += `<li>${registro}</li>`;
    }

    contenedorLista.innerHTML = contenido;
}

function renderizarEstadisticas(contenedorEstadisticas, listaObjetos, listaCarrito) {
    const totalInstrumentos = listaObjetos.length;
    const stockTotal = listaObjetos.reduce((acumulador, { stock }) => acumulador + stock, 0);
    const valorInventario = listaObjetos.reduce((acumulador, { precio, stock }) => acumulador + precio * stock, 0);
    const unidadesEnCarrito = listaCarrito.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);

    contenedorEstadisticas.innerHTML = `
        <div class="dato-estadistica">
            <span>Instrumentos</span>
            <strong>${totalInstrumentos}</strong>
        </div>
        <div class="dato-estadistica">
            <span>Stock total</span>
            <strong>${stockTotal}</strong>
        </div>
        <div class="dato-estadistica">
            <span>Valor inventario</span>
            <strong>${formatearPrecio(valorInventario)}</strong>
        </div>
        <div class="dato-estadistica">
            <span>En carrito</span>
            <strong>${unidadesEnCarrito}</strong>
        </div>
    `;
}

function renderizarCatalogo(contenedorCatalogo, listaObjetos, modoEmpleadoActivo, alAgregar, alEliminar) {
    contenedorCatalogo.innerHTML = "";

    if (listaObjetos.length === 0) {
        contenedorCatalogo.innerHTML = `<p class="mensaje-vacio">No hay instrumentos disponibles para mostrar.</p>`;
        return;
    }

    const tarjetasHtml = listaObjetos.map(({ id, nombre, categoria, precio, stock, imagen, estadoStock }) => {
        const claseEstado = obtenerClaseEstado(estadoStock);
        const atributoDeshabilitado = stock === 0 ? "disabled" : "";
        const rutaImagen = imagen || obtenerImagenPorCategoria(categoria, nombre);
        const botonEliminarHtml = modoEmpleadoActivo
            ? `<button type="button" class="btn-peligro btn-eliminar" data-id="${id}">Eliminar</button>`
            : "";

        return `
            <article class="tarjeta-instrumento">
                <img src="${rutaImagen}" alt="${nombre}" class="imagen-instrumento">
                <div class="cabecera-instrumento">
                    <h3>${nombre}</h3>
                    <span class="etiqueta-estado ${claseEstado}">${estadoStock}</span>
                </div>
                <div class="datos-instrumento">
                    <p>ID: <strong>#${id}</strong></p>
                    <p>Categoría: <strong>${categoria}</strong></p>
                    <p>Stock disponible: <strong>${stock}</strong></p>
                    <p class="precio-destacado">${formatearPrecio(precio)}</p>
                </div>
                <div class="acciones-instrumento">
                    <button type="button" class="btn-primario btn-agregar-carrito" data-id="${id}" ${atributoDeshabilitado}>
                        + Carrito
                    </button>
                    ${botonEliminarHtml}
                </div>
            </article>
        `;
    });

    contenedorCatalogo.innerHTML = tarjetasHtml.join("");

    const botonesAgregar = contenedorCatalogo.querySelectorAll(".btn-agregar-carrito");
    const botonesEliminar = contenedorCatalogo.querySelectorAll(".btn-eliminar");

    botonesAgregar.forEach((boton) => {
        boton.addEventListener("click", (event) => {
            alAgregar(Number(event.currentTarget.dataset.id));
        });
    });

    botonesEliminar.forEach((boton) => {
        boton.addEventListener("click", (event) => {
            alEliminar(Number(event.currentTarget.dataset.id));
        });
    });
}

function renderizarCarrito(contenedorItems, contenedorResumen, listaCarrito, descuentoActivo, alSumar, alQuitar) {
    contenedorItems.innerHTML = "";

    if (listaCarrito.length === 0) {
        contenedorItems.innerHTML = `<p class="mensaje-vacio">Tu carrito está vacío. Agregá instrumentos desde el catálogo.</p>`;
        contenedorResumen.innerHTML = `<span>Total a pagar (0 unidades):</span><strong>$0</strong>`;
        return;
    }

    const itemsHtml = listaCarrito.map(({ id, nombre, categoria, precio, cantidad }) => {
        const subtotal = precio * cantidad;

        return `
            <div class="item-carrito">
                <div class="info-item-carrito">
                    <h3>${nombre}</h3>
                    <p>${categoria} | Precio unitario: ${formatearPrecio(precio)} | Cantidad: ${cantidad}</p>
                </div>
                <div class="acciones-item-carrito">
                    <span class="subtotal-item">${formatearPrecio(subtotal)}</span>
                    <div class="controles-cantidad">
                        <button type="button" class="btn-peligro btn-cantidad btn-quitar-carrito" data-id="${id}">-</button>
                        <button type="button" class="btn-primario btn-cantidad btn-sumar-carrito" data-id="${id}">+</button>
                    </div>
                </div>
            </div>
        `;
    });

    const totalUnidades = listaCarrito.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);
    const subtotalPagar = listaCarrito.reduce((acumulador, { precio, cantidad }) => acumulador + precio * cantidad, 0);
    const montoDescuento = subtotalPagar * (descuentoActivo / 100);
    const totalPagar = subtotalPagar - montoDescuento;
    const detalleDescuento = descuentoActivo > 0
        ? ` | Cupón ${codigoCuponValido} (-${formatearPrecio(montoDescuento)})`
        : "";

    contenedorItems.innerHTML = itemsHtml.join("");
    contenedorResumen.innerHTML = `
        <span>Total a pagar (${totalUnidades} unidades${detalleDescuento}):</span>
        <strong>${formatearPrecio(totalPagar)}</strong>
    `;

    const botonesQuitar = contenedorItems.querySelectorAll(".btn-quitar-carrito");
    const botonesSumar = contenedorItems.querySelectorAll(".btn-sumar-carrito");

    botonesQuitar.forEach((boton) => {
        boton.addEventListener("click", (event) => {
            alQuitar(Number(event.currentTarget.dataset.id));
        });
    });

    botonesSumar.forEach((boton) => {
        boton.addEventListener("click", (event) => {
            alSumar(Number(event.currentTarget.dataset.id));
        });
    });
}