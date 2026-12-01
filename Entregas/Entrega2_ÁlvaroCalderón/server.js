import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// En módulos ES6 no existe __dirname por defecto, así que lo reconstruimos
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JSON_PATH = path.join(__dirname, "inventario.json");

const mimeTypes = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json"
};

const server = http.createServer((req, res) => {
    // API: Obtener inventario
    if (req.url === "/api/inventario" && req.method === "GET") {
        fs.readFile(JSON_PATH, "utf8", (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end("Error al leer inventario.json");
            }
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(data);
        });
        return;
    }

    // API: Guardar inventario
    if (req.url === "/api/inventario" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => (body += chunk));
        req.on("end", () => {
            fs.writeFile(JSON_PATH, JSON.stringify(JSON.parse(body), null, 2), "utf8", err => {
                if (err) {
                    res.writeHead(500);
                    return res.end("Error al guardar inventario.json");
                }
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true }));
            });
        });
        return;
    }

    // Servir archivos estáticos
    let filePath = path.join(__dirname, req.url === "/" ? "index.html" : req.url);
    const ext = path.extname(filePath);

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            return res.end("Archivo no encontrado");
        }
        res.writeHead(200, { "Content-Type": mimeTypes[ext] || "text/plain" });
        res.end(content);
    });
});

server.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});