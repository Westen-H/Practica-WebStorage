// #region: 1️_ ========= CONSTANTES GLOBALES =========
    // Clave para el almacenamiento local /localStorage
    const STORAGE_KEY = "listaDeProductos"; // Clave única para localStorage
// #endregion de constantes globales 


// 2️_ ========= Variables globales =========
    // Aquí van las variables que podrían cambiar y que necesitas en todo el archivo
        // (Sin variables globales en uso, todo se gestiona mediante funciones)

// #region: 3️_ FUNCIONES AUXILIARES / UTILIDADES
    // Funciones independientes / no dependen del DOM ni de eventos

        // #region ============= FUNCIÓN ACTUALIZAR =============
        function obtenerProductos() {
            // Cargar los productos desde localStorage
            const datosGuardados = localStorage.getItem(STORAGE_KEY);

            // Si no hay nada guardado, devolver un array vacio 
            if (!datosGuardados || datosGuardados === "undefined") {
                console.log(`Actualmente no hay datos almacenados en el localStorage para la clave "${STORAGE_KEY}".`);
                return [];
            }

            try {
                const parse = JSON.parse(datosGuardados);

                // Comprobar que lo que hay realmente sea un array
                if (!Array.isArray(parse)) {
                    console.warn(`Los datos en el localStorage no son un array. Valor`, parse);
                    return [];
                }
                return parse;

            } catch (error) {
                console.error(`Error al parsear JSON de localStorage:`, error, "Valor bruto", datosGuardados);
                return [];
            }
        }

        // Prueba de la función:
        // console.log("Probando obtenerProductos()", obtenerProductos());
    //#endregion    


        // #region============= FUNCIÓN GUARDAR  =============
        function guardarProductos(listaProductos) {
            // Validar parametro antes de guardar, para no pillar undefine o null
            if (!Array.isArray(listaProductos)) {
                console.warn(`No se guardó nada: el válor no es un array valido.`, listaProductos);
                return;
            }

            // Ahora se intenta guardar en el localStorage
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(listaProductos));
            } catch (error) {
                console.error("No se ha podido guardar el producto", error)
            }
        }
    // #endregion 
    
    
        // #region ============= FUNCIÓN AGREGAR  =============
        /**
         * Esta función agrega un producto a una 'lista de productos' guardada.
         * Si el producto existe, aumenta su cantidad en 1. 
         * Si no existe, lo agrega con cantidad 1.
         * Actualiza el almacenamiento con los cambios
         * @param {string} nombre - Nombre del producto a agregar
         */
        function agregarProducto(nombre) {
            const productos = obtenerProductos(); // Cargar los productos actuales

            // Verificar si ya existe para evitar duplicado
            const existente = productos.find(producto => producto.nombre === nombre);

            if (existente) {
                // Si existe se suma uno a la cantidad
                existente.cantidad ++;
            } else {
                // Si no existe, se crea en cantidad 1 (objeto)
                productos.push({ nombre: nombre, cantidad: 1});
            }
            // Guardar los cambioscon la suma o el nuevo producto
            guardarProductos(productos);
        }
        // Probando la funcion
        // console.log("Probando guardarProductoss()", guardarProductos([{ nombre: "Pan", cantidad: 1 }]));
    // #endregion 


        // #region ============= FUNCIÓN ELIMINAR =============
        /**
         * 
         * @param {string} nombre - Nombre del producto a eliminar
         * @returns 
         */
        function eliminarProducto(nombre) {
            // Opbtener la lista actualizada de los productos
            const productos = obtenerProductos();

            // Bucar el producto con ese nombre, por medio de su indice
            const indice = productos.findIndex(producto => producto.nombre === nombre);

            if (indice === -1) {
                console.warn(`No se encontró el producto "${nombre}" para eliminar.`);
                return;
            }
        
            // Restar 1 a la cantidad
            productos[indice].cantidad--;

            // Si la cantidad del producto es 0 o menos, eliminar el producto del array
            if (productos[indice].cantidad <= 0 ) {
                console.log(`Producto: "${nombre}" eliminado completamente.`);
                productos.splice(indice, 1)
            } else {
                console.log(`Cantidad reducida(${productos[indice].nombre}: ${productos[indice].cantidad})`)
            }
            // Guardar los cambios en el localStorage
            guardarProductos(productos);
        }
    // #endregion 


        // #region ============= FUNCIÓN MOSTRAR =============
        function mostrarProductos() {
            const productos = obtenerProductos();

            // Seleccionar <tbody> y <tfooter>
            const tfoot = document.querySelector("tfoot");

            if (!tbody || !tfoot) {
                console.log("No se encontro <tbody> y <tfoot> de la tabla");
                return;
            }

            // Verificar el contenido de tbody
            tbody.innerHTML = "";

            // Si no hay productos, mostrar el footer con el mensaje y salir
            if (productos.length === 0) {
                tfoot.style.display = "table-footer-group"; 
                return; 
            } else {
                tfoot.style.display = "none" // Ocultar el mensaje
            }

            // Cuando hay productos crear una fila por fada uno
            productos.forEach(producto => {
                const fila = document.createElement("tr");

                fila.innerHTML = `
                    <td><span class="producto">${producto.nombre}</span></td>
                    <td><span class="cantidad">${producto.cantidad}</span></td>
                    <td>
                        <button class="btn btn-anadir" type="button" data-action="quitar" data-nombre="${producto.nombre}">➖</button>
                        <button class="btn btn-quitar" type="button" data-action="sumar" data-nombre="${producto.nombre}">➕</button>
                    </td>
                
                `;
                tbody.appendChild(fila);
            });
        }
    //#endregion 

//#endregion de funciones auxiliares


// #region: 4️_ ========= REFERENCIAS AL DOM =========
    // Referencias por ID: form, input, button-submit
    const form = document.getElementById("form-productos")
    const inputProductos = document.getElementById("producto");
    const tbody = document.querySelector("tbody");
    const btnAgregar = document.getElementById("btn-agregar");
    const btnVaciar = document.getElementById("btn-vaciar")
// #endregion de referencias al DOM 


// 5️_ ========= Funciones que manejan el DOM y eventos =========
    // Funciones que manipulan el DOM o que se ejecutan ante eventos (click, submit, etc.)
        // Actualmente no precisa

// #region:  6️_ ========= REGISTROS DE EVENTOS =========
    // Asignar listeners a botones, formularios u otros elementos del DOM
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const nombre = inputProductos.value.trim();
        if (!nombre) return;

        agregarProducto(nombre);
        inputProductos.value = "";
        mostrarProductos(); // volver a pintar
    })

    tbody.addEventListener("click", (ev) => {
        const botones = ev.target.closest("button[data-action]");
        if (!botones) return;

        const action = botones.dataset.action;
        const nombre = botones.dataset.nombre;

        if (action === "sumar") {
            agregarProducto(nombre);
        } else if (action === "quitar") {
            eliminarProducto(nombre);
        }
        mostrarProductos();
    })

    /* Delegar evento de escucha al Body
    document.body.addEventListener('click', (ev) => {
        const boton = ev.target.closest("button[data-action]");
        if (!boton) return;

        const action = boton.dataset.action;
        const nombre = boton.dataset.nombre;

        if (action === "sumar") {
            agregarProducto(nombre);
        } else if (action === "quitar") {
            eliminarProducto(nombre);
        }
        mostrarProductos();
    })
    */

    if (btnVaciar) {
        btnVaciar.addEventListener("click", () => {
            const confirmar = confirm("¿Seguro que desea vaciar toda la lista?");
            if (!confirmar) return;

            localStorage.removeItem(STORAGE_KEY); // borrar solo esta lista (STORAGE_KEY)
            mostrarProductos(); // Volver a pintar tabla vacia 
        })
    }

    document.addEventListener('DOMContentLoaded', () => {
        mostrarProductos();
    })
// #endregion de registro de eventos


// 7️_ ========= Código de inicialización =========
    // Ejecutar funciones necesarias al cargar la página o inicializar componentes
        // (Aquí se ejecutarían funciones iniciales al arrancar la app)

