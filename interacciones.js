// ⚠️ Cambia este número por tu número de WhatsApp (con lada 52 para México)
const TELEFONO_AVISO = "5518280683"; 

// Plantas precargadas de ejemplo (puedes editarlas con las reales de tu cliente)
const PLANTAS_INICIALES = [
  {
    id: 1,
    nombre: "Potus (Sala)",
    icono: "🪴",
    cadaDias: 3,
    nota: "Poca agua, solo humedecer la tierra.",
    ultimoRiego: obtenerFechaHaceDias(3) // Simula que le toca hoy
  },
  {
    id: 2,
    nombre: "Helecho (Baño)",
    icono: "🌿",
    cadaDias: 2,
    nota: "Mantener la tierra fresca, regar en la mañana.",
    ultimoRiego: obtenerFechaHaceDias(3) // Simula que está atrasada
  },
  {
    id: 3,
    nombre: "Sábila (Patio)",
    icono: "🌵",
    cadaDias: 7,
    nota: "Solo un chorrito de agua, no encharcar.",
    ultimoRiego: obtenerFechaHaceDias(2) // Simula que está al día
  }
];

// Cargar plantas desde la memoria del celular o usar las iniciales
let plantas = JSON.parse(localStorage.getItem("misPlantasData")) || PLANTAS_INICIALES;

// Elementos del HTML
const listaPlantas = document.getElementById("lista-plantas");
const resumenHoy = document.getElementById("resumen-hoy");
const btnWhatsapp = document.getElementById("btn-whatsapp");
const btnCalendario = document.getElementById("btn-calendario");
const btnToggleForm = document.getElementById("btn-toggle-form");
const formPlanta = document.getElementById("form-planta");
const btnCancelar = document.getElementById("btn-cancelar");

// Funciones auxiliares de fechas
function obtenerFechaHoy() {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy.toISOString();
}

function obtenerFechaHaceDias(dias) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  fecha.setHours(0, 0, 0, 0);
  return fecha.toISOString();
}

function calcularDiasTranscurridos(fechaISO) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const ultima = new Date(fechaISO);
  ultima.setHours(0, 0, 0, 0);
  const diferenciaMs = hoy - ultima;
  return Math.floor(diferenciaMs / (1000 * 60 * 60 * 24));
}

function textoUltimoRiego(diasPasados) {
  if (diasPasados === 0) return "Último riego: hoy";
  if (diasPasados === 1) return "Último riego: ayer";
  return `Último riego: hace ${diasPasados} días`;
}

function guardarDatos() {
  localStorage.setItem("misPlantasData", JSON.stringify(plantas));
}

// Dibujar las tarjetas en pantalla
function renderizarPlantas() {
  listaPlantas.innerHTML = "";

  if (plantas.length === 0) {
    listaPlantas.innerHTML = `
      <div class="mensaje-vacio">
        🌱 No hay plantas registradas.<br>
        Toca <strong>"Agregar otra planta"</strong> aquí abajo para empezar.
      </div>
    `;
    resumenHoy.textContent = "Aún no tienes plantas en tu lista.";
    return;
  }

  let pendientes = 0;

  // Ordenar para que las urgentes (rojas y amarillas) salgan primero
  const ordenadas = [...plantas].sort((a, b) => {
    const restA = a.cadaDias - calcularDiasTranscurridos(a.ultimoRiego);
    const restB = b.cadaDias - calcularDiasTranscurridos(b.ultimoRiego);
    return restA - restB;
  });

  ordenadas.forEach((planta) => {
    const diasPasados = calcularDiasTranscurridos(planta.ultimoRiego);
    const diasRestantes = planta.cadaDias - diasPasados;

    let claseEstado = "estado-verde";
    let textoEstado = "🟢 Todo bien";
    let mensajeProximo = `Vuelve a tocar en ${diasRestantes} día(s).`;
    let textoBoton = "💧 Regar de todos modos";
    let claseBoton = "btn-regar ya-regada";

    if (diasRestantes < 0) {
      claseEstado = "estado-rojo";
      textoEstado = "🔴 ¡Urgente!";
      mensajeProximo = `Se pasó por ${Math.abs(diasRestantes)} día(s).`;
      textoBoton = "💧 ¡Ya la regué!";
      claseBoton = "btn-regar";
      pendientes++;
    } else if (diasRestantes === 0) {
      claseEstado = "estado-amarillo";
      textoEstado = "🟡 Toca hoy";
      mensajeProximo = "Le corresponde agua el día de hoy.";
      textoBoton = "💧 ¡Ya la regué!";
      claseBoton = "btn-regar";
      pendientes++;
    }

    const tarjeta = document.createElement("div");
    tarjeta.className = `tarjeta-planta ${claseEstado}`;
    tarjeta.innerHTML = `
      <div class="planta-header">
        <div class="planta-nombre">${planta.icono} ${planta.nombre}</div>
        <div class="header-derecha">
          <span class="etiqueta-estado">${textoEstado}</span>
          <button class="btn-borrar" onclick="borrarPlanta(${planta.id})" title="Borrar planta">🗑️</button>
        </div>
      </div>
      <div class="planta-info">
        Cada ${planta.cadaDias} días · <strong>${mensajeProximo}</strong>
      </div>
      <div class="planta-ultimo">${textoUltimoRiego(diasPasados)}</div>
      ${planta.nota ? `<div class="planta-nota">📝 ${planta.nota}</div>` : ""}
      <button class="${claseBoton}" onclick="marcarComoRegada(${planta.id})">
        ${textoBoton}
      </button>
    `;

    listaPlantas.appendChild(tarjeta);
  });

  // Actualizar el texto de arriba
  if (pendientes === 0) {
    resumenHoy.textContent = "✅ ¡Excelente! Todas las plantas están al día hoy.";
  } else if (pendientes === 1) {
    resumenHoy.textContent = "⚠️ Hay 1 planta que necesita agua hoy.";
  } else {
    resumenHoy.textContent = `⚠️ Hay ${pendientes} plantas que necesitan agua hoy.`;
  }
}

// Acción del botón gigante "¡Ya la regué!"
function marcarComoRegada(id) {
  const planta = plantas.find((p) => p.id === id);
  if (planta) {
    planta.ultimoRiego = obtenerFechaHoy();
    guardarDatos();
    renderizarPlantas();
  }
}

// Acción para borrar una planta con confirmación
function borrarPlanta(id) {
  const planta = plantas.find((p) => p.id === id);
  if (!planta) return;

  const confirmar = confirm(`¿Seguro que quieres borrar "${planta.nombre}" de la lista?`);
  if (confirmar) {
    plantas = plantas.filter((p) => p.id !== id);
    guardarDatos();
    renderizarPlantas();
  }
}

// Botón de WhatsApp para avisarte qué se regó hoy
btnWhatsapp.addEventListener("click", () => {
  const regadasHoy = plantas
    .filter((p) => calcularDiasTranscurridos(p.ultimoRiego) === 0)
    .map((p) => `- ${p.nombre}`);

  let mensaje = "Hola, te paso el reporte de las plantas 🌱:\n\n";
  if (regadasHoy.length > 0) {
    mensaje += "Hoy ya regué:\n" + regadasHoy.join("\n");
  } else {
    mensaje += "Hoy todavía no he registrado riegos.";
  }

  const url = `https://wa.me/${TELEFONO_AVISO}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});

// Botón para abrir Google Calendar con un recordatorio diario a las 9:00 AM
btnCalendario.addEventListener("click", () => {
  const titulo = encodeURIComponent("Revisar riego de plantas 🌿");
  const detalles = encodeURIComponent("Abrir la página de Control de Riego para ver cuáles tocan hoy.");
  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titulo}&details=${detalles}&recur=RRULE:FREQ=DAILY`;
  window.open(url, "_blank");
});

// Mostrar / Ocultar formulario para agregar planta nueva
btnToggleForm.addEventListener("click", () => {
  formPlanta.classList.remove("oculto");
  btnToggleForm.classList.add("oculto");
});

btnCancelar.addEventListener("click", () => {
  formPlanta.classList.add("oculto");
  btnToggleForm.classList.remove("oculto");
});

formPlanta.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = document.getElementById("nombre").value.trim();
  const cadaDias = parseInt(document.getElementById("dias").value, 10);
  const nota = document.getElementById("notas").value.trim();

  plantas.push({
    id: Date.now(),
    nombre,
    icono: "🌱",
    cadaDias,
    nota,
    ultimoRiego: obtenerFechaHoy()
  });

  guardarDatos();
  renderizarPlantas();
  formPlanta.reset();
  formPlanta.classList.add("oculto");
  btnToggleForm.classList.remove("oculto");
});

// Iniciar la aplicación
renderizarPlantas();
