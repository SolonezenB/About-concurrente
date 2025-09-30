const contenedor = document.getElementById("miembros");
const egg = document.getElementById("easter-egg");

// Render del equipo
function renderEquipo(lista) {
  contenedor.innerHTML = "";
  lista.forEach(m => {
    let card = document.createElement("div");
    card.className = "miembro";
    card.innerHTML = `<h3>${m.nombre}</h3><p>${m.rol}</p>`;
    contenedor.appendChild(card);
  });
}

// Conexión WebSocket
const ws = new WebSocket("ws://localhost:3000");

ws.onmessage = (event) => {
  let data = JSON.parse(event.data);

  if (data.type === "init" || data.type === "update") {
    renderEquipo(data.equipo);
  }
};

// Enviar nuevo miembro (Productor)
function enviar() {
  const nombre = document.getElementById("nombre").value;
  const rol = document.getElementById("rol").value;

  if (nombre && rol) {
    ws.send(JSON.stringify({ type: "update", miembro: { nombre, rol } }));
    document.getElementById("nombre").value = "";
    document.getElementById("rol").value = "";
  }
}

// Easter egg: Ctrl+Shift+E
document.addEventListener("keydown", e => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "e") {
    egg.style.display = egg.style.display === "block" ? "none" : "block";
    alert("🥚 Easter Egg activado!");
  }
});
