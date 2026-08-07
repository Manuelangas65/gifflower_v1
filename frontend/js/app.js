// ==========================================
// GIFFLOWER
// app.js
// ==========================================


// ==========================================
// ELEMENTOS PRINCIPALES
// ==========================================

const clientesContainer =
    document.getElementById("clientes");

const btnAgregarCliente =
    document.getElementById("btnAgregarCliente");

const btnGuardar =
    document.getElementById("btnGuardar");

const btnNuevaVenta =
    document.getElementById("btnNuevaVenta");

const subtotalGeneralElement =
    document.getElementById("subtotalGeneral");

const gananciaRealElement =
    document.getElementById("gananciaReal");

const fleteInput =
    document.getElementById("flete");

const gastosInput =
    document.getElementById("gastos");

const toast =
    document.getElementById("toast");


// ==========================================
// ESTADO
// ==========================================

let contadorClientes = 0;


// ==========================================
// FORMATO DE DINERO
// ==========================================

function moneda(valor) {

    return new Intl.NumberFormat(
        "es-MX",
        {
            style: "currency",
            currency: "MXN"
        }
    ).format(valor || 0);

}


// ==========================================
// CREAR CLIENTE
// ==========================================

function crearCliente(enfocar = true) {

    contadorClientes++;

    const cliente = document.createElement("article");

    cliente.className = "cliente-card";

    cliente.innerHTML = `

        <div class="cliente-superior">

            <div class="numero-cliente">
                ${contadorClientes}
            </div>

            <input
                type="text"
                class="nombre-cliente"
                placeholder="Nombre del cliente"
                autocomplete="off"
            >

            <button
                type="button"
                class="eliminar-cliente"
            >
                Eliminar cliente
            </button>

        </div>


        <div class="tabla-wrapper">

            <div class="tabla-header">

                <div>Flor</div>

                <div>Paquetes</div>

                <div>Precio paquete</div>

                <div>Importe</div>

                <div></div>

            </div>

            <div class="filas-cliente"></div>

        </div>


        <div class="cliente-footer">

            <div class="total-cliente">

                <span>
                    TOTAL CLIENTE
                </span>

                <strong class="total-cliente-valor">
                    $0.00
                </strong>

            </div>

        </div>
    `;

    clientesContainer.appendChild(cliente);


    // --------------------------------------
    // ELIMINAR CLIENTE
    // --------------------------------------

    const btnEliminar =
        cliente.querySelector(".eliminar-cliente");

    btnEliminar.addEventListener(
        "click",
        () => eliminarCliente(cliente)
    );


    // Creamos primera fila.

    crearFila(cliente, false);


    // Enfocamos el nombre cuando el usuario
    // agrega otro cliente manualmente.

    if (enfocar) {

        cliente
            .querySelector(".nombre-cliente")
            .focus();

    }

    actualizarNumerosClientes();

}


// ==========================================
// ELIMINAR CLIENTE
// ==========================================

function eliminarCliente(cliente) {

    const cantidad =
        document.querySelectorAll(
            ".cliente-card"
        ).length;

    if (cantidad === 1) {

        mostrarToast(
            "Debe existir al menos un cliente."
        );

        return;

    }

    cliente.remove();

    actualizarNumerosClientes();
    calcularTotales();

}


// ==========================================
// ACTUALIZAR NÚMEROS
// ==========================================

function actualizarNumerosClientes() {

    document
        .querySelectorAll(".cliente-card")
        .forEach((cliente, index) => {

            cliente
                .querySelector(".numero-cliente")
                .textContent = index + 1;

        });

}


// ==========================================
// CREAR FILA DE FLOR
// ==========================================

function crearFila(
    cliente,
    enfocarFlor = true
) {

    const filas =
        cliente.querySelector(
            ".filas-cliente"
        );

    const fila =
        document.createElement("div");

    fila.className = "fila-flor";

    fila.dataset.florId = "";

    fila.innerHTML = `

        <div class="celda-flor">

            <input
                type="text"
                class="flor"
                placeholder="Escribe una flor..."
                autocomplete="off"
            >

            <div class="sugerencias"></div>

        </div>


        <input
            type="number"
            class="cantidad"
            min="0"
            step="1"
            placeholder="0"
        >


        <input
            type="number"
            class="precio"
            min="0"
            step="0.01"
            value="0"
        >


        <input
            type="text"
            class="importe"
            value="$0.00"
            readonly
            tabindex="-1"
        >


        <button
            type="button"
            class="btn-eliminar-fila"
            tabindex="-1"
            title="Eliminar flor"
        >
            ×
        </button>

    `;

    filas.appendChild(fila);

    configurarFila(
        cliente,
        fila
    );

    if (enfocarFlor) {

        fila
            .querySelector(".flor")
            .focus();

    }

}


// ==========================================
// CONFIGURAR FILA
// ==========================================

function configurarFila(
    cliente,
    fila
) {

    const florInput =
        fila.querySelector(".flor");

    const cantidadInput =
        fila.querySelector(".cantidad");

    const precioInput =
        fila.querySelector(".precio");

    const importeInput =
        fila.querySelector(".importe");

    const sugerencias =
        fila.querySelector(".sugerencias");

    const eliminar =
        fila.querySelector(
            ".btn-eliminar-fila"
        );

    let opciones = [];
    let opcionSeleccionada = -1;
    let temporizadorBusqueda;


    // ======================================
    // AUTOCOMPLETE
    // ======================================

    florInput.addEventListener(
        "input",
        () => {

            // Si cambia el nombre manualmente,
            // quitamos la flor seleccionada.

            fila.dataset.florId = "";

            clearTimeout(
                temporizadorBusqueda
            );

            temporizadorBusqueda =
                setTimeout(
                    async () => {

                        opciones =
                            await buscarFlores(
                                florInput.value
                            );

                        opcionSeleccionada = -1;

                        mostrarSugerencias(
                            opciones,
                            sugerencias,
                            fila,
                            cantidadInput
                        );

                    },
                    120
                );

        }
    );


    florInput.addEventListener(
        "focus",
        async () => {

            opciones =
                await buscarFlores(
                    florInput.value
                );

            mostrarSugerencias(
                opciones,
                sugerencias,
                fila,
                cantidadInput
            );

        }
    );


    florInput.addEventListener(
        "keydown",
        (event) => {

            const items =
                sugerencias.querySelectorAll(
                    ".sugerencia"
                );


            // Flecha abajo.

            if (
                event.key === "ArrowDown"
                && items.length
            ) {

                event.preventDefault();

                opcionSeleccionada++;

                if (
                    opcionSeleccionada
                    >= items.length
                ) {

                    opcionSeleccionada = 0;

                }

                marcarSugerencia(
                    items,
                    opcionSeleccionada
                );

            }


            // Flecha arriba.

            if (
                event.key === "ArrowUp"
                && items.length
            ) {

                event.preventDefault();

                opcionSeleccionada--;

                if (
                    opcionSeleccionada < 0
                ) {

                    opcionSeleccionada =
                        items.length - 1;

                }

                marcarSugerencia(
                    items,
                    opcionSeleccionada
                );

            }


            // Enter selecciona.

            if (
                event.key === "Enter"
                && items.length
            ) {

                event.preventDefault();

                if (
                    opcionSeleccionada < 0
                ) {

                    opcionSeleccionada = 0;

                }

                items[
                    opcionSeleccionada
                ].click();

            }

        }
    );


    // ======================================
    // CÁLCULOS
    // ======================================

    cantidadInput.addEventListener(
        "input",
        () => calcularFila(
            cliente,
            fila
        )
    );


    precioInput.addEventListener(
        "input",
        () => calcularFila(
            cliente,
            fila
        )
    );


    // ======================================
    // ENTER EN CANTIDAD
    //
    // Crea inmediatamente una flor nueva.
    // ======================================

    cantidadInput.addEventListener(
        "keydown",
        (event) => {

            if (event.key === "Enter") {

                event.preventDefault();

                calcularFila(
                    cliente,
                    fila
                );

                crearFila(
                    cliente,
                    true
                );

            }

        }
    );


    // ======================================
    // ENTER EN PRECIO
    //
    // Útil si Alvin modifica excepcionalmente
    // el precio de un paquete.
    // ======================================

    precioInput.addEventListener(
        "keydown",
        (event) => {

            if (event.key === "Enter") {

                event.preventDefault();

                calcularFila(
                    cliente,
                    fila
                );

                crearFila(
                    cliente,
                    true
                );

            }

        }
    );


    // ======================================
    // ELIMINAR FILA
    // ======================================

    eliminar.addEventListener(
        "click",
        () => {

            const filasCliente =
                cliente.querySelectorAll(
                    ".fila-flor"
                );

            if (
                filasCliente.length === 1
            ) {

                // Si solamente queda una,
                // limpiamos en vez de borrarla.

                florInput.value = "";
                cantidadInput.value = "";
                precioInput.value = 0;

                importeInput.value =
                    moneda(0);

                fila.dataset.florId = "";

            }

            else {

                fila.remove();

            }

            calcularCliente(cliente);

        }
    );


    // Cierra sugerencias cuando salimos.

    florInput.addEventListener(
        "blur",
        () => {

            setTimeout(
                () => {

                    sugerencias.classList.remove(
                        "activo"
                    );

                },
                150
            );

        }
    );

}


// ==========================================
// BUSCAR FLORES EN FASTAPI
// ==========================================

async function buscarFlores(texto) {

    try {

        const respuesta =
            await fetch(
                `/api/flores?buscar=${encodeURIComponent(texto)}`
            );

        if (!respuesta.ok) {

            return [];

        }

        return await respuesta.json();

    }

    catch (error) {

        console.error(
            "Error buscando flores:",
            error
        );

        return [];

    }

}


// ==========================================
// MOSTRAR SUGERENCIAS
// ==========================================

function mostrarSugerencias(
    flores,
    contenedor,
    fila,
    cantidadInput
) {

    contenedor.innerHTML = "";

    if (!flores.length) {

        contenedor.classList.remove(
            "activo"
        );

        return;

    }

    flores.forEach(flor => {

        const opcion =
            document.createElement("div");

        opcion.className =
            "sugerencia";

        opcion.innerHTML = `

            <span>
                ${escaparHTML(flor.nombre)}
            </span>

            <span class="sugerencia-precio">
                ${moneda(flor.precio_paquete)}
            </span>
        `;

        opcion.addEventListener(
            "mousedown",
            (event) => {

                // Evita que blur cierre la lista
                // antes de seleccionar.

                event.preventDefault();

            }
        );

        opcion.addEventListener(
            "click",
            () => {

                seleccionarFlor(
                    fila,
                    flor
                );

                contenedor.classList.remove(
                    "activo"
                );

                cantidadInput.focus();
                cantidadInput.select();

            }
        );

        contenedor.appendChild(opcion);

    });

    contenedor.classList.add(
        "activo"
    );

}


// ==========================================
// SELECCIONAR FLOR
// ==========================================

function seleccionarFlor(
    fila,
    flor
) {

    fila.dataset.florId =
        flor.id;

    fila
        .querySelector(".flor")
        .value =
        flor.nombre;

    fila
        .querySelector(".precio")
        .value =
        flor.precio_paquete;

}


// ==========================================
// MARCAR SUGERENCIA CON FLECHAS
// ==========================================

function marcarSugerencia(
    items,
    index
) {

    items.forEach(
        item =>
            item.classList.remove(
                "seleccionada"
            )
    );

    items[index]
        .classList.add(
            "seleccionada"
        );

    items[index]
        .scrollIntoView({
            block: "nearest"
        });

}


// ==========================================
// CALCULAR FILA
// ==========================================

function calcularFila(
    cliente,
    fila
) {

    const cantidad =
        Number(
            fila.querySelector(
                ".cantidad"
            ).value
        ) || 0;

    const precio =
        Number(
            fila.querySelector(
                ".precio"
            ).value
        ) || 0;

    const importe =
        cantidad * precio;

    fila.querySelector(
        ".importe"
    ).value =
        moneda(importe);

    fila.dataset.importe =
        importe;

    calcularCliente(cliente);

}


// ==========================================
// TOTAL DE CLIENTE
// ==========================================

function calcularCliente(cliente) {

    let total = 0;

    cliente
        .querySelectorAll(
            ".fila-flor"
        )
        .forEach(fila => {

            total +=
                Number(
                    fila.dataset.importe
                ) || 0;

        });

    cliente.dataset.total =
        total;

    cliente
        .querySelector(
            ".total-cliente-valor"
        )
        .textContent =
        moneda(total);

    calcularTotales();

}


// ==========================================
// TOTAL GENERAL
// ==========================================

function calcularTotales() {

    let subtotal = 0;

    document
        .querySelectorAll(
            ".cliente-card"
        )
        .forEach(cliente => {

            subtotal +=
                Number(
                    cliente.dataset.total
                ) || 0;

        });

    const flete =
        Number(
            fleteInput.value
        ) || 0;

    const gastos =
        Number(
            gastosInput.value
        ) || 0;

    const gananciaReal =
        subtotal
        - flete
        - gastos;

    subtotalGeneralElement
        .textContent =
        moneda(subtotal);

    gananciaRealElement
        .textContent =
        moneda(gananciaReal);

}


// ==========================================
// AGREGAR CLIENTE
// ==========================================

btnAgregarCliente.addEventListener(
    "click",
    () => crearCliente(true)
);


// ==========================================
// GASTOS Y FLETE
// ==========================================

fleteInput.addEventListener(
    "input",
    calcularTotales
);

gastosInput.addEventListener(
    "input",
    calcularTotales
);


// ==========================================
// GUARDAR VENTA
// ==========================================

async function guardarVenta() {

    const clientes = [];

    let subtotal = 0;


    document
        .querySelectorAll(
            ".cliente-card"
        )
        .forEach(clienteElemento => {

            const nombre =
                clienteElemento
                    .querySelector(
                        ".nombre-cliente"
                    )
                    .value
                    .trim();

            const flores = [];


            clienteElemento
                .querySelectorAll(
                    ".fila-flor"
                )
                .forEach(fila => {

                    const nombreFlor =
                        fila
                            .querySelector(
                                ".flor"
                            )
                            .value
                            .trim();

                    const cantidad =
                        Number(
                            fila
                                .querySelector(
                                    ".cantidad"
                                )
                                .value
                        ) || 0;

                    const precio =
                        Number(
                            fila
                                .querySelector(
                                    ".precio"
                                )
                                .value
                        ) || 0;


                    // Ignoramos filas vacías.

                    if (
                        !nombreFlor
                        || cantidad <= 0
                    ) {

                        return;

                    }

                    flores.push({

                        flor_id:
                            fila.dataset.florId
                                ? Number(
                                    fila.dataset.florId
                                )
                                : null,

                        nombre_flor:
                            nombreFlor,

                        cantidad_paquetes:
                            cantidad,

                        precio_paquete:
                            precio,

                        importe:
                            cantidad * precio

                    });

                });


            if (
                nombre
                && flores.length
            ) {

                const totalCliente =
                    flores.reduce(
                        (acumulado, flor) =>
                            acumulado
                            + flor.importe,
                        0
                    );

                subtotal +=
                    totalCliente;

                clientes.push({

                    nombre:
                        nombre,

                    total:
                        totalCliente,

                    flores:
                        flores

                });

            }

        });


    if (!clientes.length) {

        mostrarToast(
            "Agrega por lo menos un cliente con flores."
        );

        return;

    }


    const flete =
        Number(
            fleteInput.value
        ) || 0;

    const gastos =
        Number(
            gastosInput.value
        ) || 0;


    const venta = {

        clientes:
            clientes,

        subtotal:
            subtotal,

        flete:
            flete,

        gastos:
            gastos,

        ganancia_real:
            subtotal
            - flete
            - gastos

    };


    try {

        btnGuardar.disabled = true;
        btnGuardar.textContent =
            "Guardando...";


        const respuesta =
            await fetch(
                "/api/ventas",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            venta
                        )
                }
            );


        const resultado =
            await respuesta.json();


        if (!respuesta.ok) {

            throw new Error(
                resultado.detail
                || "No se pudo guardar."
            );

        }


        mostrarToast(
            `Venta #${resultado.venta_id} guardada correctamente.`
        );

    }

    catch (error) {

        console.error(error);

        mostrarToast(
            "Ocurrió un error al guardar la venta."
        );

    }

    finally {

        btnGuardar.disabled = false;
        btnGuardar.textContent =
            "Guardar";

    }

}


btnGuardar.addEventListener(
    "click",
    guardarVenta
);


// ==========================================
// NUEVA VENTA
// ==========================================

function nuevaVenta() {

    const tieneDatos =
        Array
            .from(
                document.querySelectorAll(
                    ".nombre-cliente"
                )
            )
            .some(
                input =>
                    input.value.trim()
            );


    if (tieneDatos) {

        const confirmar =
            window.confirm(
                "¿Deseas limpiar la venta actual?"
            );

        if (!confirmar) {
            return;
        }

    }


    clientesContainer.innerHTML =
        "";

    contadorClientes = 0;

    fleteInput.value = 0;
    gastosInput.value = 0;

    crearCliente(true);

    calcularTotales();

}


btnNuevaVenta.addEventListener(
    "click",
    nuevaVenta
);


// ==========================================
// ATAJOS DEL TECLADO
// ==========================================

document.addEventListener(
    "keydown",
    event => {

        // CTRL + S
        // Guardar.

        if (
            event.ctrlKey
            && event.key.toLowerCase() === "s"
        ) {

            event.preventDefault();

            guardarVenta();

        }


        // CTRL + N
        // Nueva venta.

        if (
            event.ctrlKey
            && event.key.toLowerCase() === "n"
        ) {

            event.preventDefault();

            nuevaVenta();

        }

    }
);


// ==========================================
// TOAST
// ==========================================

let temporizadorToast;


function mostrarToast(mensaje) {

    clearTimeout(
        temporizadorToast
    );

    toast.textContent =
        mensaje;

    toast.classList.add(
        "visible"
    );

    temporizadorToast =
        setTimeout(
            () => {

                toast.classList.remove(
                    "visible"
                );

            },
            3000
        );

}


// ==========================================
// SEGURIDAD BÁSICA AL PINTAR HTML
// ==========================================

function escaparHTML(texto) {

    const elemento =
        document.createElement("div");

    elemento.textContent =
        texto;

    return elemento.innerHTML;

}


// ==========================================
// PRIMER CLIENTE
// ==========================================

crearCliente(true);

calcularTotales();