// EJERCICIO 2 · PRÉSTAMO DE MATERIAL

// 2.1 · 1,5 pt
// Crea y devuelve un article de clase ficha con el código como id. Añade, en este orden,
// una imagen con foto como src y nombre como alt, un h3 con el nombre, un span de clase
// codigo con el código y un enlace «Ver ficha» cuyo href sea url. Esta función no inserta
// el article en la página.
function crearFicha(equipo) {
    // Completa esta función.
    const article = document.createElement("article");
    article.className = "ficha";
    article.id = equipo.codigo;

    const img = document.createElement("img");
    img.src = equipo.foto;
    img.alt = equipo.nombre;

    const h3 = document.createElement("h3");
    h3.textContent = equipo.nombre;

    const span = document.createElement("span");
    span.className = "codigo";
    span.textContent = equipo.codigo;

    const enlace = document.createElement("a");
    enlace.href = equipo.url;
    enlace.textContent = "Ver ficha";

    article.append(img, h3, span, enlace);
    return article;
}

// 2.2 · 1,25 pt
// Añade a la ficha recibida un p de clase estado. Si prestadoA está vacío, escribe
// «Disponible» y añade a la ficha la clase libre. En caso contrario, escribe «Prestado a »
// seguido del valor de equipo.prestadoA y añade a la ficha la clase prestado.
// Añade al final un botón de clase prestar con texto «Prestar» si está libre,
// o uno de clase devolver con texto «Devolver» si está prestado.
function marcarEstado(ficha, equipo) {
    // Completa esta función.
    const pEstado = document.createElement("p");
    pEstado.className = "estado";

    const boton = document.createElement("button");
    boton.type = "button";

    if (equipo.prestadoA === "") {
        pEstado.textContent = "Disponible";
        ficha.classList.add("libre");
        boton.className = "prestar";
        boton.textContent = "Prestar";
    } else {
        pEstado.textContent = `Prestado a ${equipo.prestadoA}`;
        ficha.classList.add("prestado");
        boton.className = "devolver";
        boton.textContent = "Devolver";
    }

    ficha.append(pEstado, boton);
}

// 2.3 · 1 pt
// Vacía solo los contenedores .lista. Recorre equipos, llama a crearFicha y a
// marcarEstado para cada objeto e inserta la ficha en la lista de su sección. El valor de
// seccion coincide con el id del section. Respeta el orden del array dentro de cada grupo
// y evita duplicados al repetir la llamada.
function pintarCatalogo(equipos) {
    // Completa esta función.
    document.querySelectorAll("#catalogo .lista").forEach((lista) => {
        lista.replaceChildren();
    });

    //bucle que opera sobre valores de un objeto iterable
    for (const equipo of equipos) {
        const ficha = crearFicha(equipo);
        marcarEstado(ficha, equipo);
        const listaSeccion = document.querySelector(`#${equipo.seccion} .lista`);
        if (listaSeccion) {
            listaSeccion.append(ficha);
        }
    }
}

// 2.4 · 1 pt
// Trabaja con las fichas del DOM. En el .resumen de cada sección muestra las libres y el
// total con el formato «1 de 3 disponibles». Añade la clase agotada a las secciones sin
// equipos libres y quítala en las demás. Actualiza también los tres contadores globales
// #total, #prestados y #disponibles.
function resumirSecciones() {
    // Completa esta función.
    document.getElementById('total').textContent = document.querySelectorAll('#catalogo article').length;

}

// 2.5 · 1,25 pt
// Vacía #registro y recorre las fichas prestadas en el orden del DOM. Por cada una crea
// un li con un enlace interno a la ficha. Usa el formato
// «{código} · {nombre del equipo} · Prestado a {persona}» con los datos de cada ficha.
// El href será «#{código}». Si no hay préstamos, muestra un único li con «Sin préstamos activos».
function crearRegistro() {
    // Completa esta función.
    const registro = document.querySelector("#registro");
    registro.replaceChildren();

    const fichasPrestadas = document.querySelectorAll("#catalogo article.ficha.prestado");

    if (fichasPrestadas.length === 0) {
        const li = document.createElement("li");
        li.textContent = "Sin préstamos activos";
        registro.append(li);
        return;
    }

    for (const ficha of fichasPrestadas) {
        const codigo = ficha.id;
        const nombre = ficha.querySelector("h3").textContent;
        const estado = ficha.querySelector(".estado").textContent;

        const enlace = document.createElement("a");
        enlace.href = `#${codigo}`;
        enlace.textContent = `${codigo} · ${nombre} · ${estado}`;

        const li = document.createElement("li");
        li.append(enlace);
        registro.append(li);
    }
}

// Arranque proporcionado. El catálogo se dibuja después de recibir el JSON.
async function iniciarPrestamos() {
    let equipos;
    try {
        const respuesta = await fetch("./material.json");
        if (!respuesta.ok) throw new Error("Error HTTP " + respuesta.status);
        equipos = await respuesta.json();
    } catch (error) {
        document.querySelector("#avisoCarga").textContent =
            "No se pudo cargar material.json. Abre la dirección que indica node server.js.";
        console.error(error);
        return;
    }
    function actualizarPantalla() {
        pintarCatalogo(equipos);
        resumirSecciones();
        crearRegistro();
    }
    actualizarPantalla();

    // Diálogo y listeners proporcionados. El formulario devuelve el nombre al confirmar.
    const dialogo = document.querySelector("#dialogoPrestamo");
    const formulario = document.querySelector("#formPrestamo");
    const nombre = document.querySelector("#nombrePrestamo");
    document.querySelector("#cancelarPrestamo").addEventListener("click", () => dialogo.close());

    function pedirNombre(equipo) {
        formulario.reset();
        dialogo.returnValue = "";
        document.querySelector("#equipoPrestamo").textContent = equipo.codigo + " · " + equipo.nombre;
        return new Promise((resolver) => {
            dialogo.addEventListener("close", () => {
                resolver(dialogo.returnValue === "confirmar" ? nombre.value.trim() : "");
            }, { once: true });
            dialogo.showModal();
        });
    }

    let guardando = false;
    // Listener de clic y guardado proporcionados. También funciona con las fichas recién creadas.
    document.querySelector("#catalogo").addEventListener("click", async (evento) => {
        if (guardando) return;
        const boton = evento.target.closest("button.prestar, button.devolver");
        if (!boton) return;
        const ficha = boton.closest("article.ficha");
        if (!ficha) return;
        const equipo = equipos.find((item) => item.codigo === ficha.id);
        if (!equipo) return;

        let nuevo;
        if (boton.classList.contains("prestar") && equipo.prestadoA === "") {
            nuevo = await pedirNombre(equipo);
            if (!nuevo) return;
        } else if (boton.classList.contains("devolver") && equipo.prestadoA !== "") {
            nuevo = "";
        } else {
            return;
        }
        guardando = true;
        const aviso = document.querySelector("#avisoCarga");
        aviso.textContent = "";
        try {
            const respuesta = await fetch("./prestamos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ codigo: equipo.codigo, anterior: equipo.prestadoA, nuevo })
            });
            if (!respuesta.ok) throw new Error(await respuesta.text());
            equipos = await respuesta.json();
        } catch (error) {
            aviso.textContent = "No se ha podido confirmar el cambio. " + error.message;
            return;
        } finally {
            guardando = false;
        }
        actualizarPantalla();
        document.getElementById(equipo.codigo)?.querySelector("button")?.focus();
    });
}
iniciarPrestamos();
