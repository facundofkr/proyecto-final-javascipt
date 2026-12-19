let catalogoInstrumentos = [];
let carritoCompras = [];
let historialInstrumentos = [];
let proximoId = 1;
let modoEmpleadoActivo = false;
let idEnEdicion = null;
let temporizadorAnimacionCarrito = null;
let temporizadorReiniciarAnimacion = null;

const btnVerCarrito = document.getElementById("btn-ver-carrito");
const contadorCarrito = document.getElementById("contador-carrito");
const bannerPromo = document.getElementById("banner-promo");
const tituloPromo = document.getElementById("titulo-promo");
const textoPromo = document.getElementById("texto-promo");
const btnCerrarPromo = document.getElementById("btn-cerrar-promo");
const inputBusqueda = document.getElementById("input-busqueda");
const inputPrecioMaximo = document.getElementById("input-precio-maximo");
const btnLimpiarFiltros = document.getElementById("btn-limpiar-filtros");
const estadoCarga = document.getElementById("estado-carga");
const contenedorInstrumentos = document.getElementById("contenedor-instrumentos");
const btnModoEmpleado = document.getElementById("btn-modo-empleado");
const panelEmpleados = document.getElementById("panel-empleados");
const tituloFormulario = document.getElementById("titulo-formulario");
const formularioInstrumento = document.getElementById("formulario-instrumento");
const inputNombre = document.querySelector("#input-nombre");
const selectCategoria = document.querySelector("#select-categoria");
const inputPrecio = document.querySelector("#input-precio");
const inputStock = document.querySelector("#input-stock");
const btnGuardar = document.getElementById("btn-guardar");
const btnCancelarEdicion = document.getElementById("btn-cancelar-edicion");
const mensajeFeedback = document.getElementById("mensaje-feedback");
const panelEstadisticas = document.getElementById("panel-estadisticas");
const btnRestablecer = document.getElementById("btn-restablecer");
const listaHistorial = document.getElementById("lista-historial");

function guardarEstadoTienda() {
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
    btnVerCarrito.classList.toggle("carrito-con-items", totalUnidades > 0);
}

function animarCarritoAgregado() {
    clearTimeout(temporizadorReiniciarAnimacion);
    clearTimeout(temporizadorAnimacionCarrito);
    btnVerCarrito.classList.remove("carrito-destacado");

    temporizadorReiniciarAnimacion = setTimeout(() => {
        btnVerCarrito.classList.add("carrito-destacado");
    }, 20);

    temporizadorAnimacionCarrito = setTimeout(() => {
        btnVerCarrito.classList.remove("carrito-destacado");
    }, 850);
}

function registrarEnHistorial(textoRegistro) {
    historialInstrumentos.unshift(textoRegistro);

    if (historialInstrumentos.length > limiteHistorial) {
        historialInstrumentos.pop();
    }
}

function cancelarEdicion() {
    idEnEdicion = null;
    formularioInstrumento.reset();
    tituloFormulario.textContent = "Agregar o actualizar instrumento";
    btnGuardar.textContent = "+ Agregar instrumento";
    btnGuardar.className = "btn-primario";
    btnCancelarEdicion.classList.add("oculto");
}

function iniciarEdicionInstrumento(idInstrumento) {
    const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

    if (instrumento) {
        const { id, nombre, categoria, precio, stock } = instrumento;
        idEnEdicion = id;

        inputNombre.value = nombre;
        selectCategoria.value = obtenerOpcionCategoria(categoria);
        inputPrecio.value = precio;
        inputStock.value = stock;

        tituloFormulario.textContent = `Editando instrumento #${id}`;
        btnGuardar.textContent = "Guardar cambios";
        btnGuardar.className = "btn-exito";
        btnCancelarEdicion.classList.remove("oculto");

        mensajeFeedback.textContent = `Editando "${nombre}". Modificá los datos y presioná "Guardar cambios".`;
        mensajeFeedback.className = "feedback feedback-info";
        mostrarToast(`Editando: ${nombre}`, "info");

        formularioInstrumento.scrollIntoView({ behavior: "smooth", block: "center" });
        inputNombre.focus();
    }
}

function obtenerInstrumentosFiltrados() {
    const consulta = inputBusqueda.value.trim().toLowerCase();
    const numeroConsulta = Number(consulta);
    const precioTexto = inputPrecioMaximo.value.trim();
    const precioMaximo = Number(precioTexto);

    return catalogoInstrumentos.filter(({ id, nombre, categoria, precio }) => {
        const coincideId = consulta !== "" && !isNaN(numeroConsulta) && id === numeroConsulta;
        const coincideTexto =
            consulta === "" ||
            nombre.toLowerCase().includes(consulta) ||
            categoria.toLowerCase().includes(consulta) ||
            coincideId;
        const coincidePrecio =
            precioTexto === "" ||
            isNaN(precioMaximo) ||
            precio <= precioMaximo;

        return coincideTexto && coincidePrecio;
    });
}

function renderizarEstadisticas() {
    const totalInstrumentos = catalogoInstrumentos.length;
    const stockTotal = catalogoInstrumentos.reduce((acumulador, { stock }) => acumulador + stock, 0);
    const valorInventario = catalogoInstrumentos.reduce((acumulador, { precio, stock }) => acumulador + precio * stock, 0);
    const unidadesEnCarrito = carritoCompras.reduce((acumulador, { cantidad }) => acumulador + cantidad, 0);

    panelEstadisticas.innerHTML = `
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

function renderizarHistorial() {
    listaHistorial.innerHTML = "";

    if (historialInstrumentos.length === 0) {
        const itemVacio = document.createElement("li");
        itemVacio.className = "mensaje-vacio";
        itemVacio.textContent = "Todavía no hay compras ni movimientos registrados.";
        listaHistorial.appendChild(itemVacio);
    } else {
        historialInstrumentos.forEach((registro) => {
            const itemLista = document.createElement("li");
            itemLista.textContent = registro;
            listaHistorial.appendChild(itemLista);
        });
    }
}

function renderizarCatalogo(listaInstrumentos) {
    contenedorInstrumentos.innerHTML = "";

    if (listaInstrumentos.length === 0) {
        const mensajeVacio = document.createElement("p");
        mensajeVacio.className = "mensaje-vacio";
        mensajeVacio.textContent = "No hay instrumentos disponibles para mostrar.";
        contenedorInstrumentos.appendChild(mensajeVacio);
    } else {
        listaInstrumentos.forEach((instrumento) => {
            const { id, nombre, categoria, precio, stock, imagen } = instrumento;
            const rutaImagen = imagen || obtenerImagenPorCategoria(categoria, nombre);
            let textoEstado = "Sin stock";
            let claseEstado = "estado-agotado";

            if (stock >= 5) {
                textoEstado = "Disponible";
                claseEstado = "estado-disponible";
            } else if (stock >= 1) {
                textoEstado = "Últimas unidades";
                claseEstado = "estado-pocas";
            }

            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta-instrumento";

            const foto = document.createElement("img");
            foto.src = rutaImagen;
            foto.alt = nombre;
            foto.className = "imagen-instrumento";

            const cabecera = document.createElement("div");
            cabecera.className = "cabecera-instrumento";

            const titulo = document.createElement("h3");
            titulo.textContent = nombre;

            const etiquetaEstado = document.createElement("span");
            etiquetaEstado.className = `etiqueta-estado ${claseEstado}`;
            etiquetaEstado.textContent = textoEstado;

            cabecera.appendChild(titulo);
            cabecera.appendChild(etiquetaEstado);

            const datos = document.createElement("div");
            datos.className = "datos-instrumento";
            datos.innerHTML = `
                <p>ID: <strong>#${id}</strong></p>
                <p>Categoría: <strong>${categoria}</strong></p>
                <p>Stock disponible: <strong>${stock}</strong></p>
                <p class="precio-destacado">${formatearPrecio(precio)}</p>
            `;

            const acciones = document.createElement("div");
            acciones.className = "acciones-instrumento";

            const botonAgregar = document.createElement("button");
            botonAgregar.type = "button";
            botonAgregar.className = "btn-primario btn-agregar-card";
            botonAgregar.textContent = "+ Carrito";
            botonAgregar.disabled = stock === 0;
            botonAgregar.addEventListener("click", () => {
                agregarAlCarrito(id);
            });

            acciones.appendChild(botonAgregar);

            if (modoEmpleadoActivo) {
                const botonEditar = document.createElement("button");
                botonEditar.type = "button";
                botonEditar.className = "btn-secundario";
                botonEditar.textContent = "Editar";
                botonEditar.addEventListener("click", () => {
                    iniciarEdicionInstrumento(id);
                });

                const botonEliminar = document.createElement("button");
                botonEliminar.type = "button";
                botonEliminar.className = "btn-peligro";
                botonEliminar.textContent = "Eliminar";
                botonEliminar.addEventListener("click", () => {
                    eliminarInstrumento(id);
                });

                acciones.appendChild(botonEditar);
                acciones.appendChild(botonEliminar);
            }

            tarjeta.appendChild(foto);
            tarjeta.appendChild(cabecera);
            tarjeta.appendChild(datos);
            tarjeta.appendChild(acciones);
            contenedorInstrumentos.appendChild(tarjeta);
        });
    }
}

function actualizarVista() {
    panelEmpleados.classList.toggle("oculto", !modoEmpleadoActivo);
    btnModoEmpleado.textContent = modoEmpleadoActivo
        ? "Ocultar panel de empleados"
        : "Activar modo empleado";
    btnModoEmpleado.className = modoEmpleadoActivo ? "btn-secundario" : "btn-peligro";

    actualizarContadorCarrito();
    renderizarEstadisticas();
    renderizarHistorial();
    renderizarCatalogo(obtenerInstrumentosFiltrados());
}

async function inicializarTienda() {
    estadoCarga.classList.remove("oculto");
    contenedorInstrumentos.innerHTML = "";
    mensajeFeedback.textContent = "Cargando productos desde la base de datos...";
    mensajeFeedback.className = "feedback feedback-info";

    try {
        const catalogoRemoto = await obtenerCatalogoDesdeJson("./data/instrumentos.json");
        const catalogoGuardado = JSON.parse(localStorage.getItem(claveCatalogo));

        catalogoInstrumentos = catalogoGuardado || catalogoRemoto;
        carritoCompras = JSON.parse(localStorage.getItem(claveCarrito)) || [];
        historialInstrumentos = JSON.parse(localStorage.getItem(claveHistorial)) || [];
        proximoId = catalogoInstrumentos.reduce((maximo, { id }) => (id > maximo ? id : maximo), 0) + 1;

        guardarEstadoTienda();
        mensajeFeedback.textContent = `Productos cargados con éxito (${catalogoInstrumentos.length} instrumentos).`;
        mensajeFeedback.className = "feedback feedback-exito";
        mostrarToast(`Catálogo cargado con éxito (${catalogoInstrumentos.length} instrumentos)`, "exito");
    } catch (error) {
        catalogoInstrumentos = [];
        carritoCompras = [];
        historialInstrumentos = [];
        proximoId = 1;

        mensajeFeedback.textContent = `Error al cargar los productos: ${error.message}`;
        mensajeFeedback.className = "feedback feedback-error";
        mostrarToast("Error al conectar con la base de datos de instrumentos", "error");
        Swal.fire({
            title: "Error de carga",
            text: error.message,
            icon: "error",
            confirmButtonText: "Aceptar",
            buttonsStyling: false,
            backdrop: fondoBackdropModal,
            customClass: clasesModalPeligro
        });
    } finally {
        estadoCarga.classList.add("oculto");
        actualizarVista();
    }
}

function manejarEnvioFormulario(event) {
    event.preventDefault();

    const nombreInstrumento = inputNombre.value.trim();
    const opcionCategoria = Number(selectCategoria.value);
    const precioValor = inputPrecio.value.trim();
    const stockValor = inputStock.value.trim();
    const precio = Number(precioValor);
    const stock = Number(stockValor);
    const stockMinimo = idEnEdicion !== null ? 0 : 1;

    if (nombreInstrumento === "") {
        mensajeFeedback.textContent = "Error: debés ingresar un nombre válido para el instrumento.";
        mensajeFeedback.className = "feedback feedback-error";
        mostrarToast("Ingresá un nombre válido para el instrumento", "error");
    } else if (precioValor === "" || isNaN(precio) || precio <= 0) {
        mensajeFeedback.textContent = "Error: ingresá un precio numérico mayor a 0.";
        mensajeFeedback.className = "feedback feedback-error";
        mostrarToast("Ingresá un precio numérico mayor a 0", "error");
    } else if (stockValor === "" || isNaN(stock) || stock % 1 !== 0 || stock < stockMinimo || stock > 100) {
        mensajeFeedback.textContent = `Error: ingresá un stock entero entre ${stockMinimo} y 100.`;
        mensajeFeedback.className = "feedback feedback-error";
        mostrarToast(`Ingresá un stock entero entre ${stockMinimo} y 100`, "error");
    } else if (idEnEdicion !== null) {
        const nombreDuplicado = catalogoInstrumentos.find(
            (item) => item.id !== idEnEdicion && item.nombre.toLowerCase() === nombreInstrumento.toLowerCase()
        );

        if (nombreDuplicado) {
            mensajeFeedback.textContent = `Error: ya existe otro instrumento llamado "${nombreInstrumento}".`;
            mensajeFeedback.className = "feedback feedback-error";
            mostrarToast("Ya existe otro instrumento con ese nombre", "error");
        } else {
            const instrumentoEditar = catalogoInstrumentos.find((item) => item.id === idEnEdicion);

            if (instrumentoEditar) {
                const categoria = obtenerCategoria(opcionCategoria);
                const imagen = obtenerImagenPorCategoria(categoria, nombreInstrumento);

                instrumentoEditar.nombre = nombreInstrumento;
                instrumentoEditar.categoria = categoria;
                instrumentoEditar.precio = precio;
                instrumentoEditar.stock = stock;
                instrumentoEditar.imagen = imagen;

                const itemEnCarrito = carritoCompras.find((item) => item.id === instrumentoEditar.id);
                if (itemEnCarrito) {
                    itemEnCarrito.nombre = nombreInstrumento;
                    itemEnCarrito.categoria = categoria;
                    itemEnCarrito.precio = precio;
                    itemEnCarrito.imagen = imagen;
                }

                registrarEnHistorial(`Editado: ${nombreInstrumento} (${formatearPrecio(precio)}, stock: ${stock})`);
                guardarEstadoTienda();
                cancelarEdicion();
                mensajeFeedback.textContent = `Cambios guardados en "${nombreInstrumento}" (${formatearPrecio(precio)}).`;
                mensajeFeedback.className = "feedback feedback-exito";
                mostrarToast(`Instrumento editado: ${nombreInstrumento}`, "exito");
                actualizarVista();
            }
        }
    } else {
        const instrumentoExistente = catalogoInstrumentos.find(
            (instrumento) => instrumento.nombre.toLowerCase() === nombreInstrumento.toLowerCase()
        );

        if (instrumentoExistente) {
            instrumentoExistente.precio = precio;
            instrumentoExistente.stock += stock;

            const itemEnCarrito = carritoCompras.find((item) => item.id === instrumentoExistente.id);
            if (itemEnCarrito) {
                itemEnCarrito.precio = precio;
            }

            registrarEnHistorial(`Stock actualizado: ${instrumentoExistente.nombre} (${formatearPrecio(precio)})`);
            mensajeFeedback.textContent = `Actualizado: ${instrumentoExistente.nombre} | Stock total: ${instrumentoExistente.stock}.`;
            mensajeFeedback.className = "feedback feedback-exito";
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

            proximoId += 1;
            catalogoInstrumentos.push(nuevoInstrumento);
            registrarEnHistorial(`Nuevo: ${nuevoInstrumento.nombre} (${formatearPrecio(precio)})`);
            mensajeFeedback.textContent = `Agregado: ${nuevoInstrumento.nombre} (ID #${nuevoInstrumento.id}).`;
            mensajeFeedback.className = "feedback feedback-exito";
            mostrarToast(`Agregado al catálogo: ${nuevoInstrumento.nombre}`, "exito");
        }

        guardarEstadoTienda();
        formularioInstrumento.reset();
        actualizarVista();
    }
}

function agregarAlCarrito(idInstrumento) {
    const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

    if (instrumento) {
        if (instrumento.stock === 0) {
            mensajeFeedback.textContent = `No queda stock disponible de ${instrumento.nombre}.`;
            mensajeFeedback.className = "feedback feedback-error";
            mostrarToast(`Sin stock de ${instrumento.nombre}`, "error");
        } else {
            instrumento.stock -= 1;

            const itemExistente = carritoCompras.find((item) => item.id === idInstrumento);
            const { id, nombre, categoria, precio, imagen } = instrumento;

            if (itemExistente) {
                itemExistente.cantidad += 1;
            } else {
                carritoCompras.push({ id, nombre, categoria, precio, imagen, cantidad: 1 });
            }

            registrarEnHistorial(`Al carrito: ${nombre} (${formatearPrecio(precio)})`);
            guardarEstadoTienda();
            mensajeFeedback.textContent = `Se agregó "${nombre}" (${formatearPrecio(precio)}) al carrito.`;
            mensajeFeedback.className = "feedback feedback-exito";
            mostrarToast(`+1 ${nombre} añadido al carrito`, "exito");
            actualizarVista();
            animarCarritoAgregado();
        }
    }
}

async function eliminarInstrumento(idInstrumento) {
    const instrumento = catalogoInstrumentos.find((item) => item.id === idInstrumento);

    if (instrumento) {
        const { id, nombre } = instrumento;
        const resultado = await Swal.fire({
            title: `¿Eliminar "${nombre}"?`,
            text: "El instrumento se quitará del catálogo y del almacenamiento local.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar",
            buttonsStyling: false,
            backdrop: fondoBackdropModal,
            customClass: clasesModalPeligro
        });

        if (resultado.isConfirmed) {
            const indiceCatalogo = catalogoInstrumentos.findIndex((item) => item.id === idInstrumento);
            if (indiceCatalogo !== -1) {
                catalogoInstrumentos.splice(indiceCatalogo, 1);
            }

            const indiceCarrito = carritoCompras.findIndex((item) => item.id === idInstrumento);
            if (indiceCarrito !== -1) {
                carritoCompras.splice(indiceCarrito, 1);
            }

            if (idEnEdicion === idInstrumento) {
                cancelarEdicion();
            }

            registrarEnHistorial(`Eliminado: ${nombre} (ID #${id})`);
            guardarEstadoTienda();
            mensajeFeedback.textContent = `Se eliminó "${nombre}" (ID #${id}) del catálogo.`;
            mensajeFeedback.className = "feedback feedback-info";
            mostrarToast(`Eliminado: ${nombre}`, "info");
            actualizarVista();
        }
    }
}

async function restablecerTienda() {
    const resultado = await Swal.fire({
        title: "¿Restablecer la tienda?",
        text: "Se vaciará el almacenamiento local y se volverá a cargar el catálogo original desde JSON.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, restablecer",
        cancelButtonText: "Cancelar",
        buttonsStyling: false,
        backdrop: fondoBackdropModal,
        customClass: clasesModalPeligro
    });

    if (resultado.isConfirmed) {
        cancelarEdicion();
        localStorage.clear();
        inputBusqueda.value = "";
        inputPrecioMaximo.value = "";
        inicializarTienda();
    }
}

function manejarFiltroTeclado() {
    const filtrados = obtenerInstrumentosFiltrados();
    renderizarCatalogo(filtrados);

    if (inputBusqueda.value.trim() === "" && inputPrecioMaximo.value.trim() === "") {
        mensajeFeedback.textContent = `Mostrando todos los instrumentos (${catalogoInstrumentos.length}).`;
        mensajeFeedback.className = "feedback feedback-info";
    } else if (filtrados.length > 0) {
        mensajeFeedback.textContent = `Filtro activo: se encontraron ${filtrados.length} instrumento(s).`;
        mensajeFeedback.className = "feedback feedback-info";
    } else {
        mensajeFeedback.textContent = "Filtro activo: ningún instrumento coincide con la búsqueda.";
        mensajeFeedback.className = "feedback feedback-error";
    }
}

function limpiarFiltros() {
    inputBusqueda.value = "";
    inputPrecioMaximo.value = "";
    renderizarCatalogo(catalogoInstrumentos);
    mensajeFeedback.textContent = `Filtros limpiados. Mostrando ${catalogoInstrumentos.length} instrumento(s).`;
    mensajeFeedback.className = "feedback feedback-info";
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

btnCerrarPromo.addEventListener("click", () => {
    bannerPromo.classList.add("oculto");
});

btnModoEmpleado.addEventListener("click", () => {
    modoEmpleadoActivo = !modoEmpleadoActivo;

    if (!modoEmpleadoActivo) {
        cancelarEdicion();
    }

    actualizarVista();
    const mensaje = modoEmpleadoActivo
        ? "Modo empleado activado: panel de gestión habilitado"
        : "Modo empleado desactivado";
    mostrarToast(mensaje, "info");
});

btnCancelarEdicion.addEventListener("click", () => {
    cancelarEdicion();
    mensajeFeedback.textContent = "Edición cancelada.";
    mensajeFeedback.className = "feedback feedback-info";
    mostrarToast("Edición cancelada", "info");
});

formularioInstrumento.addEventListener("submit", manejarEnvioFormulario);
inputBusqueda.addEventListener("keyup", manejarFiltroTeclado);
inputBusqueda.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        limpiarFiltros();
    }
});
inputPrecioMaximo.addEventListener("keyup", manejarFiltroTeclado);
inputPrecioMaximo.addEventListener("change", manejarFiltroTeclado);
btnLimpiarFiltros.addEventListener("click", limpiarFiltros);
btnRestablecer.addEventListener("click", restablecerTienda);

inicializarTienda();
programarAvisoPromocional();