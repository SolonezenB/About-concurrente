// Servidor WebSocket básico
const WebSocket = require("ws");
const http = require("http");
const fs = require("fs");
const path = require("path");

const server = http.createServer((req, res) => {
  let filePath = req.url === "/" ? "./index.html" : "." + req.url;
  const ext = path.extname(filePath);
  let contentType = "text/html";

  if (ext === ".js") contentType = "text/javascript";
  if (ext === ".css") contentType = "text/css";

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("Archivo no encontrado");
    } else {
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content, "utf-8");
    }
  });
});

const wss = new WebSocket.Server({ server });

// Estado compartido
let equipo = [
  { nombre: "Brian", rol: "Frontend Dev" },
  { nombre: "Ana", rol: "UX Designer" }
];

// Mutex simple
let bloqueado = false;

wss.on("connection", (ws) => {
  console.log("Cliente conectado ✅");

  // Enviar equipo actual al nuevo cliente
  ws.send(JSON.stringify({ type: "init", equipo }));

  ws.on("message", (msg) => {
    let data = JSON.parse(msg);

    if (data.type === "update") {
      if (!bloqueado) {
        bloqueado = true;

        equipo.push(data.miembro);

        // Notificar a todos los clientes
        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: "update", equipo }));
          }
        });

        bloqueado = false;
      }
    }
  });
});

// Servidor en puerto 3000
server.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});
