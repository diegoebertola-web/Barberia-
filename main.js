// ===== NAVEGACIÓN ENTRE SECCIONES =====
function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

// ===== VENTANA DE MENSAJES =====
function dialoge(mensaje) {
    const modal = document.createElement("div");
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:9999";

    const box = document.createElement("div");
    box.style.cssText = "background:#fff;color:#000;padding:25px;border-radius:10px;max-width:420px;width:90%;box-shadow:0 10px 25px rgba(0,0,0,.4)";

    const texto = document.createElement("div");
    texto.style.cssText = "white-space:pre-line;margin-bottom:20px";
    texto.textContent = mensaje;

    const btn = document.createElement("button");
    btn.textContent = "Cerrar";
    btn.style.cssText = "padding:8px 16px;border:none;border-radius:6px;cursor:pointer;background:#8B4513;color:#fff";
    btn.onclick = () => modal.remove();

    box.append(texto, btn);
    modal.appendChild(box);
    document.body.appendChild(modal);
}

// ===== CALCULADORA DE PRECIOS =====
function serviciosElegidos() {
    return [...document.querySelectorAll(".service-checkbox:checked")]
        .map(cb => ({ nombre: cb.value, precio: Number(cb.dataset.precio) }));
}

function updatePriceCalculator() {
    const lista = document.getElementById("selectedServices");
    const elegidos = serviciosElegidos();
    const total = elegidos.reduce((suma, s) => suma + s.precio, 0);

    lista.innerHTML = elegidos.length
        ? elegidos.map(s => `
            <div class="service-item">
                <span><i class="fas fa-check-circle text-success"></i> ${s.nombre}</span>
                <span>$${s.precio.toLocaleString("es-AR")}</span>
            </div>`).join("")
        : '<p class="text-muted">Selecciona los servicios para ver el precio</p>';

    document.getElementById("totalPrice").textContent = total.toLocaleString("es-AR");
}

// ===== FECHAS =====
// "T00:00:00" hace que la fecha se lea en hora local y no en UTC
const leerFecha = valor => new Date(valor + "T00:00:00");
const estaCerrado = valor => [0, 1].includes(leerFecha(valor).getDay()); // domingo y lunes

// ===== INICIO Y RESERVA =====
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("reservaForm");
    const fechaInput = document.getElementById("fecha");

    fechaInput.min = new Date().toLocaleDateString("en-CA"); // AAAA-MM-DD local

    fechaInput.addEventListener("change", () => {
        if (fechaInput.value && estaCerrado(fechaInput.value)) {
            dialoge("❌ La barbería no atiende domingos ni lunes.");
            fechaInput.value = "";
        }
    });

    document.querySelectorAll(".service-checkbox")
        .forEach(cb => cb.addEventListener("change", updatePriceCalculator));

    // Efectos visuales
    document.querySelectorAll(".form-control, .form-select").forEach(control => {
        control.addEventListener("focus", () => control.style.transform = "scale(1.02)");
        control.addEventListener("blur", () => control.style.transform = "scale(1)");
    });
    document.querySelectorAll(".btn, .nav-link, .form-check-input").forEach(el => {
        el.addEventListener("click", () => {
            el.style.transform = "scale(0.98)";
            setTimeout(() => el.style.transform = "scale(1)", 100);
        });
    });

    form.addEventListener("submit", async e => {
        e.preventDefault();

        const nombre = document.getElementById("nombreApellido").value;
        const telefono = document.getElementById("telefono").value;
        const fecha = fechaInput.value;
        const hora = document.getElementById("hora").value;
        const barbero = document.querySelector('input[name="barbero"]:checked')?.value;
        const servicios = serviciosElegidos().map(s => s.nombre).join(", ");

        if (!servicios) return dialoge("⚠️ Por favor seleccioná al menos un servicio.");
        if (!barbero) return dialoge("⚠️ Seleccioná un barbero.");
        if (estaCerrado(fecha)) return dialoge("❌ No se puede reservar domingo ni lunes.");

        const data = { nombre, telefono, fecha, hora, barbero, servicios };
        sessionStorage.setItem("ultimaReserva", JSON.stringify(data));

        try {
            const response = await fetch("http://localhost:5000/reserva", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            const resultado = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(resultado.message || "Error en la reserva");

            const fechaTexto = leerFecha(fecha).toLocaleDateString("es-AR", {
                weekday: "long", year: "numeric", month: "long", day: "numeric"
            });
            dialoge(`🎉 ¡RESERVA CONFIRMADA! 🎉

👤 Cliente: ${nombre}
📱 Teléfono: ${telefono}
📅 Fecha: ${fechaTexto}
🕐 Hora: ${hora}
✂️ Barbero: ${barbero}
💼 Servicios: ${servicios}`);
            form.reset();
            updatePriceCalculator();
        } catch (err) {
            if (err instanceof TypeError) {
                dialoge("❌ No se pudo conectar con el servidor. ¿Está corriendo app.py?");
            } else {
                dialoge("❌ " + err.message);
            }
        }
    });
});
