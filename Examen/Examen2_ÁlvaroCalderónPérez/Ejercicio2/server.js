import http from "node:http";
import { readFile, writeFile, rename } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const recursos = new Map([
    ["/", ["index.html", "text/html"]],
    ["/index.html", ["index.html", "text/html"]],
    ["/fichas.html", ["fichas.html", "text/html"]],
    ["/material.json", ["material.json", "application/json"]],
    ["/style.css", ["style.css", "text/css"]],
    ["/js/main.js", ["js/main.js", "text/javascript"]],
    ["/img/imagen.svg", ["img/imagen.svg", "image/svg+xml"]],
    ["/img/sonido.svg", ["img/sonido.svg", "image/svg+xml"]],
    ["/img/luces.svg", ["img/luces.svg", "image/svg+xml"]]
]);

// Guardado proporcionado. Cada operación parte de la última versión del archivo.
const archivoMaterial = fileURLToPath(new URL("./material.json", import.meta.url));
let colaGuardado = Promise.resolve();

async function guardarCambio({ codigo, anterior, nuevo }) {
    const equipos = JSON.parse(await readFile(archivoMaterial, "utf8"));
    const equipo = equipos.find((item) => item.codigo === codigo);
    if (!equipo) return { estado: 404, mensaje: "Equipo desconocido." };
    if (equipo.prestadoA !== anterior) {
        return { estado: 409, mensaje: "El préstamo ha cambiado. Recarga el catálogo." };
    }
    equipo.prestadoA = nuevo;
    const temporal = archivoMaterial + ".tmp";
    await writeFile(temporal, JSON.stringify(equipos, null, 2) + "\n", "utf8");
    await rename(temporal, archivoMaterial);
    return { estado: 200, equipos };
}

async function recibirCambio(peticion, respuesta) {
    if (peticion.headers["content-type"]?.split(";")[0] !== "application/json") {
        respuesta.writeHead(415).end("Se requiere JSON.");
        return;
    }
    const partes = [];
    let longitud = 0;
    for await (const parte of peticion) {
        longitud += parte.length;
        if (longitud > 4096) {
            respuesta.writeHead(413).end("Petición demasiado larga.");
            return;
        }
        partes.push(parte);
    }
    let cambio;
    try {
        cambio = JSON.parse(Buffer.concat(partes).toString("utf8"));
    } catch {
        respuesta.writeHead(400).end("JSON incorrecto.");
        return;
    }
    if (!cambio || typeof cambio.codigo !== "string" ||
        typeof cambio.anterior !== "string" || typeof cambio.nuevo !== "string") {
        respuesta.writeHead(400).end("Datos de préstamo incorrectos.");
        return;
    }
    cambio.nuevo = cambio.nuevo.trim();
    if ((cambio.anterior === "") === (cambio.nuevo === "")) {
        respuesta.writeHead(400).end("Indica un préstamo o una devolución.");
        return;
    }
    const tarea = colaGuardado.then(() => guardarCambio(cambio));
    colaGuardado = tarea.catch(() => {});
    const resultado = await tarea;
    if (resultado.estado !== 200) {
        respuesta.writeHead(resultado.estado).end(resultado.mensaje);
        return;
    }
    respuesta.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    respuesta.end(JSON.stringify(resultado.equipos));
}

const servidor = http.createServer(async (peticion, respuesta) => {
    const ruta = peticion.url.split("?")[0];
    if (ruta === "/prestamos" && peticion.method === "POST") {
        try {
            await recibirCambio(peticion, respuesta);
        } catch (error) {
            console.error(error.message);
            respuesta.writeHead(500).end("Error al guardar el préstamo.");
        }
        return;
    }
    const recurso = recursos.get(ruta);
    if (peticion.method !== "GET" || !recurso) {
        respuesta.writeHead(404);
        respuesta.end("Recurso no encontrado");
        return;
    }
    const [archivo, tipo] = recurso;
    try {
        const contenido = await readFile(new URL(archivo, import.meta.url));
        respuesta.writeHead(200, {
            "Content-Type": tipo + "; charset=utf-8",
            "Cache-Control": "no-store"
        });
        respuesta.end(contenido);
    } catch (error) {
        console.error(error.message);
        respuesta.writeHead(500);
        respuesta.end("Error al leer el archivo");
    }
});

servidor.listen(3000, "127.0.0.1", () => {
    console.log("Abre http://127.0.0.1:3000/ para consultar el material.");
});
