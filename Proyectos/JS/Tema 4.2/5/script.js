// 1. Tercer curso añadido
const cursos = [
    { titulo: "Curso DOM", plazas: 0, nivel: "intermedio" },
    { titulo: "Curso CSS", plazas: 5, nivel: "inicial" },
    { titulo: "Curso JavaScript", plazas: 3, nivel: "avanzado" }
];

function crearFicha(curso) {
    const ficha = document.createElement("article");
    ficha.classList.add("curso");
    // Se conserva el nivel en dataset
    ficha.dataset.nivel = curso.nivel;

    const titulo = document.createElement("h2");
    titulo.textContent = curso.titulo;

    // 1. Nivel mostrado como texto en la ficha
    const nivel = document.createElement("p");
    nivel.textContent = "Nivel: " + curso.nivel;

    const estado = document.createElement("p");
    const completo = curso.plazas === 0;
    estado.textContent = completo
        ? "Curso completo"
        : "Plazas disponibles: " + curso.plazas;
    ficha.classList.toggle("completo", completo);

    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = "Inscribirme";
    boton.disabled = completo;

    ficha.append(titulo, nivel, estado, boton);
    return ficha;
}

function renderizarCursos(listaCursos) {
    const catalogo = document.querySelector("#catalogo");
    const aviso = document.querySelector("#sin-cursos");
    catalogo.replaceChildren();
    for (const curso of listaCursos) {
        catalogo.append(crearFicha(curso));
    }
    aviso.hidden = listaCursos.length > 0;
}

// 2. Array con los cursos que tienen plazas y renderizado
const cursosConPlazas = cursos.filter((curso) => curso.plazas > 0);
renderizarCursos(cursosConPlazas);

// 3. Seleccionar un botón, localizar su ficha con closest() y leer su nivel
const boton = document.querySelector(".curso button");
const fichaDelBoton = boton.closest(".curso");
console.log("Nivel de la ficha:", fichaDelBoton.dataset.nivel);

// 3. Comprobación al alternar entre catálogo completo y filtrado
renderizarCursos(cursos);
console.log("Catálogo completo:", document.querySelectorAll(".curso").length); // 3

renderizarCursos(cursosConPlazas);
console.log("Catálogo filtrado:", document.querySelectorAll(".curso").length); // 2

renderizarCursos(cursos);
console.log("Catálogo completo de nuevo:", document.querySelectorAll(".curso").length); // 3