# Instrumentos "Cr@zy Drumm3r"

Aplicación web interactiva de e-commerce y gestión de inventario para una tienda de instrumentos musicales, desarrollada como **Entrega Final** del curso de JavaScript en **Coderhouse** por **F. Delgado Di Stasio**.

El proyecto cuenta con una estética **grunge / hardcore de los 90** (texturas de papel envejecido, cinta adhesiva, chapa oxidada y paleta de colores tierra/oliva/ladrillo) aplicada de forma integral en toda la interfaz, incluyendo las ventanas emergentes y notificaciones.

---

## Funcionamiento de la página

La aplicación simula el circuito comercial completo de una tienda online y suma un panel de administración sin requerir registro ni login:

### 1. Vista de Cliente
* **Catálogo dinámico:** Muestra los instrumentos disponibles con su fotografía, ID, categoría, precio, stock disponible y etiqueta visual de estado (`Disponible`, `Últimas unidades` o `Sin stock`).
* **Búsqueda y filtros en tiempo real:** Permite filtrar por nombre, categoría o ID (la tecla `Esc` limpia los filtros) y establecer un precio máximo.
* **Nota promocional ("Drummer Day"):** Aparece de forma diferida a los 3 segundos en el margen lateral (o superior en pantallas chicas) informando el dólar de referencia (`U$D 1.500`) y el cupón de descuento activo (`BATERO20` para un **20% OFF**).
* **Carrito de compras:** Permite agregar productos desde el catálogo (descontando stock en vivo), sumar o restar unidades (`+` / `-`), vaciar el carrito restaurando el stock, validar el cupón de descuento de forma asíncrona y finalizar la compra generando un número de orden (`BL-XXXX`).

### 2. Panel "Uso exclusivo Empleados" (desplegable)
Ubicado en la parte superior para facilitar su acceso sin ensuciar la vista del cliente. Al activar el modo empleado:
* Se habilita el botón **Eliminar** en cada tarjeta del catálogo.
* **Agregar o actualizar instrumento:** Formulario con validaciones personalizadas (`novalidate`). Si el nombre ya existe, actualiza su precio y suma el nuevo stock; si es nuevo, lo crea asignándole una imagen según su categoría y nombre.
* **Resumen de la tienda:** Muestra métricas en tiempo real (cantidad de instrumentos, stock total, valor del inventario y unidades en carrito) e incluye el botón **Restablecer datos** para limpiar `localStorage` y recargar el catálogo original desde el archivo JSON.
* **Historial reciente de actividad:** Registra cronológicamente los últimos 20 movimientos (altas, bajas, actualizaciones de stock, agregados al carrito y compras confirmadas).

---

## Aspectos técnicos y arquitectura

### Estructura de archivos
```text
├── index.html                  # Documento principal (único archivo en raíz)
├── assets/
│   ├── imags/                  # Fondo grunge y fotografías de instrumentos
│   └── logo/                   # Logo de la marca y banner metálico del título
├── css/
│   └── style.css               # Estilos propios, diseño responsive y temas de librerías
├── data/
│   └── instrumentos.json       # Base de datos simulada del catálogo inicial
└── js/
    ├── datos.js                # Modelo (clase Instrumento), Fetch API, promesas y localStorage
    ├── interfaz.js             # Renderizado dinámico del DOM, SweetAlert2 y Toastify
    └── main.js                 # Estado en memoria, eventos y lógica de negocio
```

### Tecnologías y conceptos aplicados
* **HTML5 semántico:** Scripts enlazados en el `<head>` con el atributo `defer` y favicon personalizado.
* **CSS3:** Variables CSS (`:root`), Flexbox, CSS Grid, diseño responsive mediante `@media`, y personalización de librerías externas por especificidad de selectores (sin uso de `!important`).
* **JavaScript ES6+ modularizado:** Separación de responsabilidades en 3 archivos (`datos.js`, `interfaz.js`, `main.js`) con nomenclatura semántica en `camelCase`.
* **Programación Orientada a Objetos:** Clase `Instrumento` con métodos propios para gestionar stock, estado y resumen.
* **DOM y Eventos:** Interacción 100% a través de la interfaz (`click`, `submit`, `keyup`, `keydown`, `change`), sin utilizar `alert`, `prompt` ni `confirm` nativos.
* **Funciones de orden superior:** Uso de `map`, `filter`, `reduce`, `find`, `findIndex`, `some` y `forEach` para búsquedas, cálculos y renderizado.
* **Sintaxis avanzada:** Operadores ternarios, operador lógico `OR` (`||`), encadenamiento opcional (`?.`), destructuring y spread operator.
* **Persistencia de datos (`localStorage`):** Operaciones completas de guardado, modificación, eliminación y vaciado/restablecimiento del estado de la tienda (catálogo, carrito e historial).
* **Asincronismo y Fetch API:** Carga inicial desde `data/instrumentos.json` mediante `fetch` con `async/await` y manejo de errores con `try/catch/finally`, además de promesas asíncronas (`Promise` + `setTimeout`) para la validación de cupones y el procesamiento de compras.
* **Librerías externas:**
  * [SweetAlert2](https://sweetalert2.github.io/) para modales de confirmación, éxito y error.
  * [Toastify JS](https://apvarun.github.io/toastify-js/) para notificaciones no intrusivas.

---

## Cómo ejecutar el proyecto localmente

Al consumir un archivo `.json` local mediante `fetch`, es necesario abrir el proyecto a través de un servidor local (no abriendo `index.html` directamente desde el explorador de archivos):

1. Clonar o descargar el repositorio.
2. Abrir la carpeta en **Visual Studio Code**.
3. Ejecutar `index.html` con la extensión **Live Server** (o cualquier servidor local).