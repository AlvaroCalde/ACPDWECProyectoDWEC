// EJERCICIO 1 · JORNADAS AUDIOVISUALES

// 1.1 · 0,75 pt
// Recorre las sesiones de #programa. Escribe en .estado «Cancelada» si el article tiene
// la clase cancelada, aunque marque cero plazas. En las demás, lee .plazas. Con cero,
// añade la clase completa y escribe «Completa». Con plazas, añade disponible y escribe
// «Disponible». Conserva el resto de la ficha.
function clasificarSesiones() {
    // Completa esta función.
    const sesiones = document.querySelectorAll('#programa .sesion');

    sesiones.forEach((sesion) => {
        const estado = sesion.querySelector('.estado');

        if (sesion.classList.contains('cancelada')) {
            estado.textContent = 'Cancelada';
            return;
        }

        const plazas = Number(sesion.querySelector('.plazas').textContent.trim());

        if (plazas === 0) {
            sesion.classList.add('completa');
            estado.textContent = 'Completa';
        } else {
            sesion.classList.add('disponible');
            estado.textContent = 'Disponible';
        }
    });
}

// 1.2 · 0,5 pt
// Antes de mover fichas, escribe en #total el número de sesiones, en #libres el de
// disponibles, en #llenas el de completas y en #bajas el de canceladas. Cuenta sesiones
// por su clase, no sumes las plazas.
function actualizarResumen() {
    // Completa esta función.

    //lo hago así para ahorrar poner variables
    document.getElementById('total').textContent = document.querySelectorAll('#programa .sesion').length;
    document.getElementById('libres').textContent = document.querySelectorAll('#programa .sesion.disponible').length;
    document.getElementById('llenas').textContent = document.querySelectorAll('#programa .sesion.completa').length;
    document.getElementById('bajas').textContent = document.querySelectorAll('#programa .sesion.cancelada').length;
}

// 1.3 · 0,75 pt
// Localiza las sesiones canceladas de #programa. Desde cada una, busca su sala y lee el
// h2. Crea un span de clase origen con el nombre de la sala, añádelo a la ficha y mueve
// el article original al final de #cancelaciones. Respeta el orden de aparición y evita
// duplicados.
function moverCanceladas() {
    // Completa esta función.
    const canceladas=document.querySelectorAll('#programa .sesion.cancelada');
    const contenedorCancelaciones = document.getElementById('cancelaciones');

    canceladas.forEach((sesion) => {
        const sala = sesion.closest('.sala');
        const nombreSala = sala.querySelector('h2').textContent.trim();

        if (!sesion.querySelector('.origen')) {
            const spanOrigen = document.createElement('span');
            spanOrigen.className = 'origen';
            spanOrigen.textContent = nombreSala;
            sesion.appendChild(spanOrigen);
        }

        contenedorCancelaciones.appendChild(sesion);
    })
}

// 1.4 · 1 pt
// En cada sala, busca la primera sesión disponible y añade a su article la clase
// destacada. Escribe en .proxima su hora y título, por ejemplo «09:00 · Luz natural». Si
// no hay disponibles, escribe «Sin plazas» y añade a la sala la clase cerrada. Si la
// destacada tiene un hermano anterior, añade a ese hermano la clase previa.
function destacarPorSala() {
    // Completa esta función.
    const salas=document.querySelectorAll("#programa .sala");

    salas.forEach((sala) => {
    const proxima = sala.querySelector('.proxima');
    const primeraDisponible = sala.querySelector('.sesion.disponible');

    if (!primeraDisponible) {
        proxima.textContent = 'Sin plazas';
        sala.classList.add('cerrada');
        return;
    }

    primeraDisponible.classList.add('destacada');

    const hora = primeraDisponible.querySelector('time').textContent.trim();
    const titulo = primeraDisponible.querySelector('h3').textContent.trim();
    proxima.textContent = `${hora} · ${titulo}`;

    const hermanoAnterior = primeraDisponible.previousElementSibling;
    if (hermanoAnterior) {
        hermanoAnterior.classList.add('previa');
    }
});
    

}

// 1.5 · 1 pt
// Vacía #guia. Por cada sesión disponible crea un li con el formato «Sala Hufflepuff · 09:00 · Luz
// natural (4 plazas)». Obtén la sala desde la ficha y conserva el orden del programa. Si
// no queda ninguna disponible, crea un único li con «Sin sesiones disponibles».
function crearGuia() {
    // Completa esta función.
    const guia = document.getElementById('guia');

    //hago esto para quiar el sin actualizar
    guia.innerHTML='';

    const disponibles = document.querySelectorAll('#programa .sesion.disponible');

    if (disponibles.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Sin sesiones disponibles';
        guia.appendChild(li);
        return;
    }

    disponibles.forEach((sesion) => {
        const sala = sesion.closest('.sala').querySelector('h2').textContent.trim();
        const hora = sesion.querySelector('time').textContent.trim();
        const titulo = sesion.querySelector('h3').textContent.trim();
        const plazas = sesion.querySelector('.plazas').textContent.trim();

        const li = document.createElement('li');
        li.textContent = `${sala} · ${hora} · ${titulo} (${plazas} plazas)`;
        guia.appendChild(li);
    });
}

// Ejecución inicial. Mantén este orden.
clasificarSesiones();
actualizarResumen();
moverCanceladas();
destacarPorSala();
crearGuia();
