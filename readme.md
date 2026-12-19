# Instrumentos "Cr@zy Drumm3r"

Aplicación web interactiva de e-commerce y gestión de inventario para una tienda de instrumentos musicales, desarrollada como **Entrega Final** del curso de JavaScript en **Coderhouse** por **F. Delgado Di Stasio**.

El proyecto cuenta con una estética **grunge / hardcore de los 90** (texturas de papel envejecido, cinta adhesiva, chapa oxidada con remaches y paleta de colores tierra/oliva/ladrillo) aplicada de forma integral en toda la interfaz, incluyendo las ventanas emergentes y notificaciones.

## Demo en vivo

Podés probar la tienda publicada en GitHub Pages desde acá:
**https://facundofkr.github.io/proyecto-final-javascript/**

## Funcionamiento de la página

### Catálogo y experiencia de compra (`index.html`)
* **Carga dinámica desde JSON:** El catálogo inicial de instrumentos se obtiene de forma asíncrona desde `data/instrumentos.json` mediante `fetch` (`async/await` con manejo de errores `try/catch/finally`).
* **Filtros en tiempo real:** Búsqueda combinada por nombre, categoría o ID (la tecla `Escape` limpia los filtros) y filtro por precio máximo.
* **Promoción "Drummer Day":** Nota lateral con animación de aparición diferida que muestra la cotización de referencia (`U$D 1.500`) y el cupón de descuento `BATERO20` (`20% OFF`).
* **Acceso al carrito:** Botón lateral estilo chapa metálica grunge con contador de unidades en vivo, iluminación y animación `+1` cada vez que se agrega un instrumento.

### Carrito, checkout y comprobante (`pages/carrito.html`)
* **Gestión de ítems:** Vista dedicada para sumar (`+`), restar (`-`), eliminar un producto completo o vaciar el carrito, restaurando automáticamente el stock disponible en el catálogo.
* **Cupón de descuento:** Validación asíncrona del código promocional `BATERO20` con recálculo automático del total.
* **Checkout con datos precargados:** Formulario de datos del cliente (nombre y apellido, correo electrónico, teléfono, medio de pago y dirección de entrega) precargados y editables para agilizar pruebas, con validación previa a la confirmación.
* **Comprobante oficial:** Al confirmar la compra se genera un número de orden y se renderiza en pantalla el comprobante completo con fecha, datos del cliente, detalle de productos, descuento aplicado y total abonado.

### Modo exclusivo de empleados (`index.html`)
* **Alta, edición y baja de productos:** Panel desplegable separado de la vista del cliente que permite agregar instrumentos nuevos, editar los existentes (nombre, categoría, precio y stock) o eliminarlos con confirmación.
* **Resumen e historial:** Estadísticas en tiempo real (cantidad de instrumentos, stock total, valor del inventario y unidades en carrito), historial reciente de actividad y botón para restablecer los datos originales desde el JSON.

## Estructura del proyecto

```text
proyecto-final-javascript/
├── assets/
│   ├── imags/
│   └── logo/
├── css/
│   └── style.css
├── data/
│   └── instrumentos.json
├── js/
│   ├── carrito.js
│   ├── datos.js
│   └── main.js
├── pages/
│   └── carrito.html
├── index.html
└── readme.md
