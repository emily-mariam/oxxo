
// Recuperar datos guardados

function leer(clave, defecto) {
    try {
        return JSON.parse(localStorage.getItem(clave)) ?? defecto;
    } catch {
        return defecto;
    }
}

let carrito = leer("oxxoCarrito", []);
let saldo = leer("oxxoSaldo", 850);
let puntos = leer("oxxoPuntos", 350);
let pedidos = leer("oxxoPedidos", []);
let cupones = leer("oxxoCupones", []);

let temporizador;

// Guardar información

function guardar() {
    localStorage.setItem("oxxoCarrito", JSON.stringify(carrito));
    localStorage.setItem("oxxoSaldo", JSON.stringify(saldo));
    localStorage.setItem("oxxoPuntos", JSON.stringify(puntos));
    localStorage.setItem("oxxoPedidos", JSON.stringify(pedidos));
    localStorage.setItem("oxxoCupones", JSON.stringify(cupones));
}

// Notificación sin ventanas emergentes

function notificar(mensaje) {
    document.querySelector(".notificacion")?.remove();

    clearTimeout(temporizador);

    const aviso = document.createElement("div");
    aviso.className = "notificacion";
    aviso.setAttribute("role", "status");
    aviso.textContent = mensaje;

    document.body.appendChild(aviso);

    temporizador = setTimeout(() => {
        aviso.remove();
    }, 2500);
}

// Navegación

function mostrar(seccion) {
    document.querySelectorAll(".pantalla").forEach(pantalla => {
        pantalla.classList.remove("activa");
    });

    document.getElementById(seccion).classList.add("activa");

    if (seccion === "pedidos") {
        mostrarPedidos();
    }

    window.scrollTo(0, 0);
}

// Agregar productos

function agregar(nombre, precio) {
    carrito.push({ nombre, precio });

    guardar();
    actualizarCarrito();

    notificar("✓ " + nombre + " agregado al carrito");
}

// Eliminar productos

function quitar(indice) {
    carrito.splice(indice, 1);

    guardar();
    actualizarCarrito();

    notificar("Producto eliminado del carrito");
}

// Calcular total

function calcularTotal() {
    return carrito.reduce((suma, producto) => {
        return suma + producto.precio;
    }, 0);
}

// Actualizar carrito

function actualizarCarrito() {
    const lista = document.getElementById("carrito");

    lista.innerHTML = "";

    if (carrito.length === 0) {
        lista.textContent = "Tu carrito está vacío.";
    }

    carrito.forEach((producto, indice) => {
        const fila = document.createElement("li");

        fila.className = "fila-carrito";

        const texto = document.createElement("span");

        texto.textContent =
            producto.nombre + " — $" + producto.precio.toFixed(2);

        const boton = document.createElement("button");

        boton.className = "eliminar";
        boton.textContent = "Quitar";
        boton.onclick = () => quitar(indice);

        fila.append(texto, boton);
        lista.appendChild(fila);
    });

    document.getElementById("total").textContent =
        calcularTotal().toFixed(2);
}

// Confirmar compra

function comprar() {
    const total = calcularTotal();

    if (carrito.length === 0) {
        notificar("Agrega productos antes de comprar");
        return;
    }

    if (total > saldo) {
        notificar("Saldo insuficiente");
        return;
    }

    saldo -= total;
    puntos += Math.floor(total);

    const pedido = {
        id: Date.now(),
        fecha: new Date().toLocaleString("es-MX"),
        productos: [...carrito],
        total: total,
        estado: 0
    };

    pedidos.unshift(pedido);

    carrito = [];

    guardar();
    actualizarCarrito();
    actualizarSaldo();
    mostrarPedidos();
    mostrar("pedidos");

    notificar("✓ ¡Compra realizada correctamente!");
}

// Mostrar historial de pedidos

function mostrarPedidos() {
    const historial = document.getElementById("historial");

    if (pedidos.length === 0) {
        historial.innerHTML = `
            <div class="vacio">
                <span>📦</span>
                <h2>Aún no tienes pedidos</h2>
                <p>Realiza tu primera compra y recógela en OXXO.</p>
                <button onclick="mostrar('comprar')">
                    Explorar productos
                </button>
            </div>
        `;
        return;
    }

    const estados = [
        "Preparando pedido",
        "Listo para recoger",
        "Entregado"
    ];

    historial.innerHTML = pedidos.map(pedido => `
        <div class="pedido">

            <div class="pedido-encabezado">
                <h2>Pedido #${String(pedido.id).slice(-6)}</h2>

                <span class="estado ${
                    pedido.estado === 1 ? "listo" :
                    pedido.estado === 2 ? "entregado" : ""
                }">
                    ${estados[pedido.estado]}
                </span>
            </div>

            <p>${pedido.fecha}</p>

            <div class="seguimiento">
                <div class="paso completo">
                    ✓ Confirmado
                </div>

                <div class="paso ${pedido.estado >= 1 ? "completo" : ""}">
                    📦 Listo
                </div>

                <div class="paso ${pedido.estado === 2 ? "completo" : ""}">
                    🏪 Entregado
                </div>
            </div>

            <h3>Productos</h3>

            ${pedido.productos.map(producto => `
                <p>${producto.nombre} — $${producto.precio.toFixed(2)}</p>
            `).join("")}

            <p class="pedido-total">
                Total: $${pedido.total.toFixed(2)} MXN
            </p>

            <p>📍 Sucursal de demostración: OXXO Centro, Toluca</p>

            ${pedido.estado < 2 ? `
                <button onclick="avanzarPedido(${pedido.id})">
                    ${pedido.estado === 0
                        ? "Simular pedido listo"
                        : "Confirmar recolección"}
                </button>
            ` : "<p>✓ Gracias por tu compra</p>"}

        </div>
    `).join("");
}

// Simular seguimiento

function avanzarPedido(id) {
    const pedido = pedidos.find(p => p.id === id);

    if (!pedido || pedido.estado >= 2) return;

    pedido.estado++;

    guardar();
    mostrarPedidos();

    notificar(
        pedido.estado === 1
            ? "📦 Tu pedido está listo para recoger"
            : "✓ Pedido entregado correctamente"
    );
}

// Actualizar saldo y recompensas

function actualizarSaldo() {
    document.getElementById("saldo").textContent =
        saldo.toFixed(2);

    document.getElementById("puntos").textContent =
        puntos;

    document.querySelector("progress").value =
        Math.min(puntos, 500);
}

// Operaciones financieras simuladas

function operacion(tipo) {
    mostrar("dinero");

    document.getElementById("formularioOperacion")?.remove();

    const formulario = document.createElement("form");

    formulario.id = "formularioOperacion";
    formulario.className = "tarjeta";

    formulario.innerHTML = `
        <h2>${tipo}</h2>
        <p>Ingresa un monto simulado en pesos.</p>

        <input
            type="number"
            id="montoOperacion"
            min="1"
            max="100000"
            step="0.01"
            required
            placeholder="$0.00"
            style="padding:14px;border:1px solid #ccc;
            border-radius:10px;width:100%;margin-bottom:15px;"
        >

        <button type="submit">Confirmar operación</button>

        <button type="button"
            onclick="this.parentElement.remove()">
            Cancelar
        </button>
    `;

    document.getElementById("dinero").appendChild(formulario);

    formulario.onsubmit = function(evento) {
        evento.preventDefault();

        const cantidad = Number(
            document.getElementById("montoOperacion").value
        );

        if (!Number.isFinite(cantidad) || cantidad <= 0) {
            notificar("Ingresa una cantidad válida");
            return;
        }

        if (tipo === "Depósito") {
            saldo += cantidad;
        } else {
            if (cantidad > saldo) {
                notificar("Saldo insuficiente");
                return;
            }

            saldo -= cantidad;
        }

        saldo = Math.round(saldo * 100) / 100;

        guardar();
        actualizarSaldo();

        formulario.remove();

        notificar("✓ " + tipo + " realizado correctamente");
    };

    formulario.scrollIntoView({ behavior: "smooth" });
}

// Activar cupones

function activar(boton) {
    const cupon = boton.parentElement.querySelector("h2").textContent;

    if (!cupones.includes(cupon)) {
        cupones.push(cupon);
    }

    boton.textContent = "✓ Cupón activado";
    boton.style.background = "#218838";
    boton.disabled = true;

    guardar();

    notificar("🎁 Tu cupón ha sido activado");
}

// Guardar privacidad

function guardarPrivacidad() {
    localStorage.setItem("oxxoPermisos", JSON.stringify({
        promociones: document.getElementById("permiso1").checked,
        notificaciones: document.getElementById("permiso2").checked
    }));

    notificar("🔒 Preferencias guardadas correctamente");
}

// Restablecer datos de demostración

function eliminarDatos() {
    if (document.getElementById("confirmarBorrado")) return;

    const aviso = document.createElement("div");

    aviso.id = "confirmarBorrado";
    aviso.className = "tarjeta";

    aviso.innerHTML = `
        <h3>¿Restablecer tus datos?</h3>
        <p>Se eliminarán tus pedidos, carrito y preferencias.</p>
        <button id="borrarDatos">Sí, restablecer</button>
        <button onclick="this.parentElement.remove()">
            Cancelar
        </button>
    `;

    document.getElementById("privacidad").appendChild(aviso);

    document.getElementById("borrarDatos").onclick = () => {
        [
            "oxxoCarrito",
            "oxxoSaldo",
            "oxxoPuntos",
            "oxxoPedidos",
            "oxxoCupones",
            "oxxoPermisos"
        ].forEach(clave => localStorage.removeItem(clave));

        location.reload();
    };
}

// Cargar preferencias guardadas

const permisos = leer("oxxoPermisos", {});

document.getElementById("permiso1").checked =
    permisos.promociones === true;

document.getElementById("permiso2").checked =
    permisos.notificaciones === true;

// Recuperar cupones activados

document.querySelectorAll("#promociones .tarjeta button")
    .forEach(boton => {
        const cupon = boton.parentElement.querySelector("h2").textContent;

        if (cupones.includes(cupon)) {
            boton.textContent = "✓ Cupón activado";
            boton.style.background = "#218838";
            boton.disabled = true;
        }
    });

// Iniciar aplicación

actualizarCarrito();
actualizarSaldo();
mostrarPedidos();
