// Importación de módulos nativos de Node.js (sintaxis ES6)
import http from "http"; // Permite crear el servidor web y gestionar peticiones/respuestas HTTP
import fs from "fs"; // Permite leer y escribir archivos en el disco duro (File System)
import path from "path"; // Ayuda a construir rutas de archivos compatibles con Windows, Mac y Linux
import { fileURLToPath } from "url"; // Convierte una URL de archivo en una ruta de sistema normal

// En módulos ES6 no existe __dirname por defecto, así que reconstruimos la ruta de la carpeta actual
const __filename = fileURLToPath(import.meta.url); // Ruta completa de este archivo (server.js)
const __dirname = path.dirname(__filename); // Ruta de la carpeta donde está guardado server.js

// Configuración básica del servidor
const PORT = 3000; // Puerto en el que escuchará el servidor local
const JSON_PATH = path.join(__dirname, "inventario.json"); // Ruta absoluta hacia el archivo de datos

// Diccionario de tipos MIME para indicar al navegador cómo interpretar cada archivo
const mimeTypes = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json"
};

// Creación del servidor: esta función se ejecuta cada vez que el navegador hace una petición
const server = http.createServer((req, res) => {

    // ========================================================
    // 1. RUTA API (GET): Leer y enviar el inventario al cliente
    // ========================================================
    if (req.url === "/api/inventario" && req.method === "GET") {
        // Leemos inventario.json como texto UTF-8
        fs.readFile(JSON_PATH, "utf8", (err, data) => {
            if (err) {
                // Si falla la lectura (ej. archivo borrado), devolvemos error 500
                res.writeHead(500);
                return res.end("Error al leer inventario.json");
            }
            // Enviamos código 200 (OK) indicando que la respuesta es JSON
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(data);
        });
        return; // Cortamos la ejecución para que no pase al bloque de archivos estáticos
    }

    // ========================================================
    // 2. RUTA API (POST): Recibir cambios y guardarlos en JSON
    // ========================================================
    if (req.url === "/api/inventario" && req.method === "POST") {
        let body = "";

        // En Node.js los datos de un POST llegan por trozos (chunks); los vamos juntando
        req.on("data", chunk => (body += chunk));

        // Cuando terminan de llegar todos los trozos, procesamos y guardamos el archivo
        req.on("end", () => {
            // Parseamos y volvemos a formatear el JSON con sangría de 2 espacios para que sea legible
            const formattedJson = JSON.stringify(JSON.parse(body), null, 2);

            // Sobrescribimos inventario.json en el disco duro
            fs.writeFile(JSON_PATH, formattedJson, "utf8", err => {
                if (err) {
                    res.writeHead(500);
                    return res.end("Error al guardar inventario.json");
                }
                // Confirmamos al navegador que el guardado se completó correctamente
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ ok: true }));
            });
        });
        return; // Evitamos que continúe hacia la búsqueda de archivos estáticos
    }

    // ========================================================
    // 3. ARCHIVOS ESTÁTICOS: Servir HTML, CSS y JavaScript
    // ========================================================
    // Si la URL es "/", cargamos index.html; en otro caso, buscamos el archivo pedido (ej. /styles.css)
    let filePath = path.join(__dirname, req.url === "/" ? "index.html" : req.url);

    // Obtenemos la extensión del archivo solicitado (.html, .css, .js...)
    const ext = path.extname(filePath);

    // Leemos el archivo del disco y lo enviamos al navegador
    fs.readFile(filePath, (err, content) => {
        if (err) {
            // Si el archivo no existe en la carpeta, devolvemos error 404 (Not Found)
            res.writeHead(404);
            return res.end("Archivo no encontrado");
        }
        // Enviamos el archivo con su cabecera MIME correspondiente (o texto plano por defecto)
        res.writeHead(200, { "Content-Type": mimeTypes[ext] || "text/plain" });
        res.end(content);
    });
});

// Arrancamos el servidor para que quede a la escucha en el puerto configurado
server.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});

server.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
